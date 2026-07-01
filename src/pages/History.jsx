import React, { useState, useEffect } from 'react';
import { Search, Printer, RotateCcw, AlertTriangle, Eye, Calendar, X } from 'lucide-react';

export default function History({ shopSettings }) {
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [activeSale, setActiveSale] = useState(null);

  const fetchSales = async () => {
    try {
      const res = await window.api.getSales({
        search,
        dateFrom,
        dateTo
      });
      setSales(res.sales);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [search, dateFrom, dateTo]);

  const showDetails = async (saleId) => {
    try {
      const details = await window.api.getSaleDetails(saleId);
      setActiveSale(details);
    } catch (err) {
      alert(`Failed to load sale details: ${err.message}`);
    }
  };

  const handleReprint = async (sale) => {
    try {
      // Fetch details with line items
      const fullSale = await window.api.getSaleDetails(sale.id);
      if (!fullSale) return;

      const dateStr = new Date(fullSale.created_at).toLocaleString();
      const shopName = shopSettings.shop_name || 'TechMart BD';
      const shopAddress = shopSettings.shop_address || 'Dhaka, Bangladesh';
      const shopPhone = shopSettings.shop_phone || '01700000000';
      const footer = shopSettings.receipt_footer || 'Thank you for shopping!';
      const currencySymbol = shopSettings.currency_symbol || '৳';

      let itemsHtml = '';
      fullSale.items.forEach((item) => {
        const itemTotal = item.unit_price * item.quantity;
        itemsHtml += `
          <tr>
            <td colspan="3" style="font-weight: bold;">${item.product_name}</td>
          </tr>
          <tr>
            <td>${item.quantity} x ${currencySymbol}${item.unit_price.toLocaleString()}</td>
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
        <div class="text-center bold">** DUPLICATE COPY **</div>
        <div>Invoice: ${fullSale.invoice_number}</div>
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
            <td class="text-right">${currencySymbol}${fullSale.subtotal.toLocaleString()}</td>
          </tr>
          ${fullSale.discount_amount > 0 ? `
          <tr>
            <td>Discount:</td>
            <td class="text-right">-${currencySymbol}${fullSale.discount_amount.toLocaleString()}</td>
          </tr>
          ` : ''}
          <tr class="bold" style="font-size: 12px;">
            <td>TOTAL:</td>
            <td class="text-right">${currencySymbol}${fullSale.total_amount.toLocaleString()}</td>
          </tr>
          <tr>
            <td>Paid (${fullSale.payment_method.toUpperCase()}):</td>
            <td class="text-right">${currencySymbol}${fullSale.paid_amount.toLocaleString()}</td>
          </tr>
          <tr class="bold">
            <td>Change:</td>
            <td class="text-right">${currencySymbol}${fullSale.change_amount.toLocaleString()}</td>
          </tr>
        </table>
        <div class="divider"></div>
        <div class="text-center" style="margin-top: 10px; font-size: 10px;">
          ${footer}
        </div>
      `;

      await window.api.printReceipt(receiptHtml);
      alert('Receipt sent to default printer.');
    } catch (err) {
      alert(`Print failed: ${err.message}`);
    }
  };

  const handleVoid = async (saleId, invoiceNum) => {
    if (confirm(`WARNING: Are you sure you want to VOID invoice ${invoiceNum}? This will delete the transaction and RESTORE the items back into inventory stock!`)) {
      try {
        await window.api.voidSale(saleId);
        alert('Sale voided successfully. Inventory stock has been restored.');
        setActiveSale(null);
        fetchSales();
      } catch (err) {
        alert(`Failed to void sale: ${err.message}`);
      }
    }
  };

  return (
    <div className="main-content" style={{ padding: '32px', overflowY: 'auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', fontFamily: 'var(--font-title)' }}>Sales Transaction Logs</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Browse, reprint invoices, or void transactions. Voiding automatically restores item quantities.
        </p>
      </div>

      {/* Filter panel */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px', display: 'flex', gap: '20px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} size={16} />
          <input
            type="text"
            placeholder="Search invoice number or walk-in customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: '38px', height: '40px' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={16} className="text-muted" />
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={{ height: '40px' }}
          />
          <span style={{ color: 'var(--text-muted)' }}>to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={{ height: '40px' }}
          />
        </div>

        {(search || dateFrom || dateTo) && (
          <button className="btn btn-secondary" onClick={() => { setSearch(''); setDateFrom(''); setDateTo(''); }} style={{ height: '40px' }}>
            Clear Filters
          </button>
        )}
      </div>

      {/* History table */}
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '16px' }}>Invoice Number</th>
              <th style={{ padding: '16px' }}>Date &amp; Time</th>
              <th style={{ padding: '16px' }}>Customer</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Total Net</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Method</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sales.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No sales transactions matching filters found.
                </td>
              </tr>
            ) : (
              sales.map((sale) => (
                <tr key={sale.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.01)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '16px', fontWeight: '600', color: 'white', fontFamily: 'monospace' }}>{sale.invoice_number}</td>
                  <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>{new Date(sale.created_at).toLocaleString()}</td>
                  <td style={{ padding: '16px' }}>{sale.customer_name}</td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '700', color: 'var(--accent)' }}>৳{sale.total_amount.toLocaleString()}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '600',
                      background: 'rgba(99,102,241,0.12)',
                      color: 'var(--primary)',
                      textTransform: 'uppercase'
                    }}>
                      {sale.payment_method}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button className="btn btn-secondary" style={{ padding: '6px 10px' }} onClick={() => showDetails(sale.id)}>
                        <Eye size={14} /> View Details
                      </button>
                      <button className="btn btn-secondary" style={{ padding: '6px 10px' }} onClick={() => handleReprint(sale)}>
                        <Printer size={14} /> Print
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL: INVOICE DETAILS & VOID SHEET */}
      {activeSale && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '560px', padding: '32px', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
            <button style={{ position: 'absolute', right: '20px', top: '20px', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setActiveSale(null)}>
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '4px', fontFamily: 'var(--font-title)' }}>Invoice Summary</h3>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{activeSale.invoice_number}</span>

            {/* Meta */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', margin: '20px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <div>Date: <strong>{new Date(activeSale.created_at).toLocaleString()}</strong></div>
              <div>Customer: <strong>{activeSale.customer_name}</strong></div>
              <div>Payment: <strong>{activeSale.payment_method.toUpperCase()}</strong></div>
              <div>Status: <strong style={{ color: 'var(--success)' }}>Paid</strong></div>
            </div>

            {/* Items table */}
            <div style={{ background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', padding: '16px', maxHeight: '200px', overflowY: 'auto', marginBottom: '24px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', paddingBottom: '8px', color: 'var(--text-muted)' }}>
                    <th style={{ paddingBottom: '8px' }}>Product</th>
                    <th style={{ paddingBottom: '8px', textAlign: 'center' }}>Qty</th>
                    <th style={{ paddingBottom: '8px', textAlign: 'right' }}>Price</th>
                    <th style={{ paddingBottom: '8px', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSale.items.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.01)' }}>
                      <td style={{ padding: '8px 0', fontWeight: '500', color: 'white' }}>{item.product_name}</td>
                      <td style={{ padding: '8px 0', textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ padding: '8px 0', textAlign: 'right' }}>৳{item.unit_price.toLocaleString()}</td>
                      <td style={{ padding: '8px 0', textAlign: 'right' }}>৳{item.total_price.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pricing Summary */}
            <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Subtotal:</span>
                <span>৳{activeSale.subtotal.toLocaleString()}</span>
              </div>
              {activeSale.discount_amount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <span>Discount:</span>
                  <span>-৳{activeSale.discount_amount.toLocaleString()}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '700', color: 'white', marginTop: '4px' }}>
                <span>Total Net:</span>
                <span className="text-accent">৳{activeSale.total_amount.toLocaleString()}</span>
              </div>
            </div>

            {/* Void warning & action */}
            <div style={{ borderTop: '1px solid var(--border)', marginTop: '24px', paddingTop: '20px', display: 'flex', gap: '12px' }}>
              <button
                type="button"
                className="btn btn-danger"
                style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '8px', marginRight: 'auto' }}
                onClick={() => handleVoid(activeSale.id, activeSale.invoice_number)}
              >
                <RotateCcw size={14} /> Void Invoice
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setActiveSale(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
