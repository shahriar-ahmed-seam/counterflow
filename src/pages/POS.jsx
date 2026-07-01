import React, { useState, useEffect, useRef } from 'react';
import { Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, DollarSign, RefreshCw, CheckCircle, Smartphone } from 'lucide-react';
import useBarcodeScanner from '../hooks/useBarcodeScanner';
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts';

export default function POS({ shopSettings }) {
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paidAmount, setPaidAmount] = useState('');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);
  
  const searchInputRef = useRef(null);
  const paidInputRef = useRef(null);

  // sound synthesis for barcode scans
  const playBeep = (type = 'success') => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      if (type === 'success') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(1000, audioCtx.currentTime); // High pitch beep
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
      } else if (type === 'error') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(220, audioCtx.currentTime); // Buzz sound
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.35);
      }
    } catch (e) {
      console.error('Audio beep error:', e);
    }
  };

  // Fetch initial products
  const fetchProducts = async (term = '') => {
    try {
      const res = await window.api.getProducts({ search: term, limit: 12 });
      setProducts(res.products);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    fetchProducts(e.target.value);
  };

  // Add item to cart
  const addToCart = (product) => {
    if (product.stock_quantity <= 0) {
      playBeep('error');
      alert(`Product "${product.name}" is out of stock!`);
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock_quantity) {
          playBeep('error');
          alert(`Cannot add more. Only ${product.stock_quantity} units available in stock.`);
          return prevCart;
        }
        playBeep('success');
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      playBeep('success');
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // Handle hardware barcode scanner scan
  const handleBarcodeScan = async (barcode) => {
    console.log('Barcode scanned:', barcode);
    try {
      const product = await window.api.getProductByBarcode(barcode);
      if (product) {
        addToCart(product);
      } else {
        playBeep('error');
        // If not found in POS, search Startech reference catalog
        alert(`Barcode "${barcode}" not found in POS database. Navigate to 'Import Catalog' page to import it.`);
      }
    } catch (err) {
      console.error(err);
      playBeep('error');
    }
  };

  useBarcodeScanner(handleBarcodeScan);

  // Cart Adjustments
  const updateQuantity = (productId, delta) => {
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (item.id === productId) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return item;
          if (newQty > item.stock_quantity) {
            playBeep('error');
            alert(`Only ${item.stock_quantity} units in stock.`);
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const clearSale = () => {
    setCart([]);
    setDiscountAmount(0);
    setPaidAmount('');
    setPaymentMethod('cash');
    setSuccessInfo(null);
    if (searchInputRef.current) searchInputRef.current.focus();
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.sell_price * item.quantity, 0);
  const total = Math.max(0, subtotal - Number(discountAmount));
  const change = paidAmount ? Math.max(0, Number(paidAmount) - total) : 0;

  // Keyboard Shortcuts
  const shortcuts = {
    F1: () => clearSale(),
    F2: () => {
      if (cart.length > 0) {
        setShowCheckoutModal(true);
      }
    },
    F4: () => {
      if (searchInputRef.current) searchInputRef.current.focus();
    },
    Escape: () => {
      setShowCheckoutModal(false);
      setSuccessInfo(null);
    }
  };
  useKeyboardShortcuts(shortcuts);

  // Focus input when modal opens
  useEffect(() => {
    if (showCheckoutModal && paidInputRef.current) {
      setTimeout(() => paidInputRef.current.focus(), 100);
      setPaidAmount(total); // default to exact amount
    }
  }, [showCheckoutModal, total]);

  // Complete Sale & Print Receipt
  const handleCheckoutSubmit = async (e) => {
    if (e) e.preventDefault();
    if (Number(paidAmount) < total) {
      alert(`Paid amount must be at least total price (৳${total.toLocaleString()})`);
      return;
    }

    try {
      const saleData = {
        customer_name: 'Walk-in Customer',
        items: cart,
        discount_amount: Number(discountAmount),
        payment_method: paymentMethod,
        paid_amount: Number(paidAmount)
      };

      const result = await window.api.createSale(saleData);
      console.log('Sale saved:', result);

      // Generate HTML Receipt for Thermal Printer
      const dateStr = new Date().toLocaleString();
      const shopName = shopSettings.shop_name || 'TechMart BD';
      const shopAddress = shopSettings.shop_address || 'Dhaka, Bangladesh';
      const shopPhone = shopSettings.shop_phone || '01700000000';
      const footer = shopSettings.receipt_footer || 'Thank you for shopping!';
      const currencySymbol = shopSettings.currency_symbol || '৳';

      let itemsHtml = '';
      cart.forEach((item) => {
        const itemTotal = item.sell_price * item.quantity;
        itemsHtml += `
          <tr>
            <td colspan="3" style="font-weight: bold;">${item.name}</td>
          </tr>
          <tr>
            <td>${item.quantity} x ${currencySymbol}${item.sell_price.toLocaleString()}</td>
            <td></td>
            <td class="text-right">${currencySymbol}${itemTotal.toLocaleString()}</td>
          </tr>
        `;
      });

      const receiptHtml = `
        <div class="text-center bold" style="font-size: 14px;">${shopName}</div>
        <div class="text-center">${shopAddress}</div>
        <div class="text-center">Phone: ${shopPhone}</div>
        <div class="divider"></div>
        <div>Invoice: ${result.invoice_number}</div>
        <div>Date: ${dateStr}</div>
        <div>Cashier: Admin</div>
        <div class="divider"></div>
        <table>
          <thead>
            <tr style="border-bottom: 1px dashed #000;">
              <th align="left">Item</th>
              <th></th>
              <th align="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        <div class="divider"></div>
        <table>
          <tr>
            <td>Subtotal:</td>
            <td class="text-right">${currencySymbol}${subtotal.toLocaleString()}</td>
          </tr>
          ${Number(discountAmount) > 0 ? `
          <tr>
            <td>Discount:</td>
            <td class="text-right">-${currencySymbol}${Number(discountAmount).toLocaleString()}</td>
          </tr>
          ` : ''}
          <tr class="bold" style="font-size: 12px;">
            <td>TOTAL:</td>
            <td class="text-right">${currencySymbol}${total.toLocaleString()}</td>
          </tr>
          <tr>
            <td>Paid (${paymentMethod.toUpperCase()}):</td>
            <td class="text-right">${currencySymbol}${Number(paidAmount).toLocaleString()}</td>
          </tr>
          <tr class="bold">
            <td>Change:</td>
            <td class="text-right">${currencySymbol}${result.change_amount.toLocaleString()}</td>
          </tr>
        </table>
        <div class="divider"></div>
        <div class="text-center" style="margin-top: 10px; font-size: 10px;">
          ${footer}
        </div>
      `;

      // Trigger silent printing
      try {
        await window.api.printReceipt(receiptHtml);
      } catch (printErr) {
        console.error('Silent print failed, fallback:', printErr);
        // Silent printing might fail if no printer is connected, but the database transaction was successful.
      }

      // Show success screen inside modal
      setSuccessInfo({
        invoiceNumber: result.invoice_number,
        total: total,
        paid: Number(paidAmount),
        change: result.change_amount
      });
      playBeep('success');
      
      // Update local product inventory stock quantities displayed in the grid
      fetchProducts(search);

    } catch (err) {
      console.error(err);
      playBeep('error');
      alert(`Checkout failed: ${err.message}`);
    }
  };

  return (
    <div className="main-content" style={{ display: 'flex', flexDirection: 'row', height: '100%' }}>
      {/* LEFT: Product Catalog Browser */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px', borderRight: '1px solid var(--border)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} size={18} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search products by name, brand, SKU or scan barcode... (F4)"
              value={search}
              onChange={handleSearchChange}
              style={{ width: '100%', paddingLeft: '40px', height: '42px', borderRadius: 'var(--radius-md)' }}
            />
          </div>
          <button className="btn btn-secondary" onClick={() => { setSearch(''); fetchProducts(''); }}>
            Clear
          </button>
        </div>

        {/* Product Grid */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
          {products.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60%', color: 'var(--text-muted)' }}>
              <span>No products found in stock.</span>
              <span style={{ fontSize: '12px', marginTop: '4px' }}>Try searching a different item or check catalog catalog sync.</span>
            </div>
          ) : (
            <div className="grid-cols-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="glass-panel"
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    border: '1px solid var(--border)',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  {p.stock_quantity <= 5 && (
                    <div style={{ position: 'absolute', top: 0, right: 0, backgroundColor: 'var(--warning)', color: 'black', fontSize: '9px', fontWeight: 'bold', padding: '2px 8px', borderBottomLeftRadius: '6px' }}>
                      LOW STOCK: {p.stock_quantity}
                    </div>
                  )}
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>{p.brand} | {p.category}</span>
                    <h4 style={{ fontSize: '14px', fontWeight: '600', marginTop: '4px', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden', height: '40px', lineHeight: '1.4' }}>{p.name}</h4>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '700', color: 'var(--accent)' }}>৳{p.sell_price.toLocaleString()}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Qty: {p.stock_quantity}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div style={{ marginTop: '16px', display: 'flex', gap: '16px', color: 'var(--text-muted)', fontSize: '12px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <div><span className="shortcut-badge">F1</span> New Sale</div>
          <div><span className="shortcut-badge">F2</span> Checkout</div>
          <div><span className="shortcut-badge">F4</span> Focus Search</div>
          <div><span className="shortcut-badge">ESC</span> Close Modals</div>
        </div>
      </div>

      {/* RIGHT: Active Checkout Cart Panel */}
      <div style={{ width: '420px', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)', height: '100%' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ShoppingCart className="text-primary" size={24} />
          <h3 style={{ fontSize: '18px', fontWeight: '600' }}>Cashier Cart</h3>
        </div>

        {/* Cart Item List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {cart.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
              <span>Cart is empty</span>
              <span style={{ fontSize: '11px', marginTop: '4px', textAlign: 'center' }}>Scan hardware barcode or search and click products on left.</span>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--bg-primary)',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ flex: 1, marginRight: '12px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.brand}</span>
                  <h5 style={{ fontSize: '13px', fontWeight: '500', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: '1.3' }}>{item.name}</h5>
                  <span style={{ fontSize: '13px', color: 'var(--accent)', fontWeight: '600', display: 'block', marginTop: '4px' }}>৳{(item.sell_price * item.quantity).toLocaleString()}</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    style={{ background: 'var(--bg-tertiary)', border: 'none', color: 'white', width: '26px', height: '26px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <Minus size={12} />
                  </button>
                  <span style={{ width: '24px', textAlign: 'center', fontSize: '14px', fontWeight: '600' }}>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    style={{ background: 'var(--bg-tertiary)', border: 'none', color: 'white', width: '26px', height: '26px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <Plus size={12} />
                  </button>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--danger)', marginLeft: '6px', cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pricing Summaries */}
        <div style={{ padding: '24px', borderTop: '1px solid var(--border)', background: 'var(--bg-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            <span>Subtotal:</span>
            <span>৳{subtotal.toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Discount (৳):</span>
            <input
              type="number"
              value={discountAmount || ''}
              onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value)))}
              style={{ width: '100px', height: '32px', textAlign: 'right', padding: '4px 8px' }}
              placeholder="0"
            />
          </div>

          <div style={{ borderTop: '1px dashed var(--border)', padding: '16px 0', display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '700', color: 'white' }}>
            <span>TOTAL DUE:</span>
            <span className="text-accent">৳{total.toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
            <button className="btn btn-secondary" onClick={clearSale} style={{ flex: 1 }}>
              Reset (F1)
            </button>
            <button
              className="btn btn-primary"
              disabled={cart.length === 0}
              onClick={() => setShowCheckoutModal(true)}
              style={{ flex: 2, height: '44px' }}
            >
              Checkout (F2)
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: Payment Checkout Sheet */}
      {showCheckoutModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '480px', padding: '32px', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
            
            {/* SUCCESS screen */}
            {successInfo ? (
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <CheckCircle className="text-success" size={54} style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '8px' }}>Sale Completed!</h3>
                <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Invoice: {successInfo.invoiceNumber}</span>
                
                <div style={{ background: 'var(--bg-primary)', padding: '20px', borderRadius: 'var(--radius-md)', margin: '24px 0', border: '1px solid var(--border)', textAlign: 'left' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Total Due:</span>
                    <span style={{ fontWeight: '600' }}>৳{successInfo.total.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Amount Paid:</span>
                    <span style={{ fontWeight: '600' }}>৳{successInfo.paid.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent)', fontWeight: '700', fontSize: '18px', borderTop: '1px dashed var(--border)', paddingTop: '10px', marginTop: '10px' }}>
                    <span>Change:</span>
                    <span>৳{successInfo.change.toLocaleString()}</span>
                  </div>
                </div>

                <button className="btn btn-primary" style={{ width: '100%', height: '42px' }} onClick={clearSale}>
                  Done (F1 / Enter)
                </button>
              </div>
            ) : (
              /* ACTIVE CHECKOUT form */
              <form onSubmit={handleCheckoutSubmit}>
                <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CreditCard size={22} className="text-primary" /> Confirm Transaction
                </h3>

                {/* Total due badge */}
                <div style={{ background: 'var(--primary-light)', border: '1px solid rgba(99, 102, 241, 0.3)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: '24px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Invoice Net Total</span>
                  <div style={{ fontSize: '28px', fontWeight: '800', color: 'white', marginTop: '4px' }}>৳{total.toLocaleString()}</div>
                </div>

                {/* Payment Methods */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Payment Method</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                    <div
                      onClick={() => setPaymentMethod('cash')}
                      style={{
                        padding: '12px 6px',
                        textAlign: 'center',
                        background: paymentMethod === 'cash' ? 'var(--primary)' : 'var(--bg-primary)',
                        border: '1px solid ' + (paymentMethod === 'cash' ? 'var(--primary)' : 'var(--border)'),
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: '500',
                        fontSize: '13px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <DollarSign size={16} /> Cash
                    </div>
                    <div
                      onClick={() => setPaymentMethod('bkash')}
                      style={{
                        padding: '12px 6px',
                        textAlign: 'center',
                        background: paymentMethod === 'bkash' ? 'var(--primary)' : 'var(--bg-primary)',
                        border: '1px solid ' + (paymentMethod === 'bkash' ? 'var(--primary)' : 'var(--border)'),
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: '500',
                        fontSize: '13px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Smartphone size={16} /> bKash
                    </div>
                    <div
                      onClick={() => setPaymentMethod('card')}
                      style={{
                        padding: '12px 6px',
                        textAlign: 'center',
                        background: paymentMethod === 'card' ? 'var(--primary)' : 'var(--bg-primary)',
                        border: '1px solid ' + (paymentMethod === 'card' ? 'var(--primary)' : 'var(--border)'),
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: '500',
                        fontSize: '13px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <CreditCard size={16} /> Card
                    </div>
                  </div>
                </div>

                {/* Paid Amount */}
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: '500' }}>Received Amount (৳)</label>
                  <input
                    ref={paidInputRef}
                    type="number"
                    value={paidAmount || ''}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    style={{ width: '100%', height: '44px', fontSize: '18px', fontWeight: '600' }}
                    required
                  />
                </div>

                {/* Change Due Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '20px', marginBottom: '24px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Change Returned:</span>
                  <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--success)' }}>৳{change.toLocaleString()}</span>
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowCheckoutModal(false)}>
                    Cancel (Esc)
                  </button>
                  <button type="submit" className="btn btn-success" style={{ flex: 2, height: '42px' }}>
                    Print & Complete (Enter)
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
