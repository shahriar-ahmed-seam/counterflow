import React, { useState, useEffect } from 'react';
import { Search, Plus, AlertTriangle, Edit, Trash2, Check, X, ShieldAlert } from 'lucide-react';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Add Form State
  const [formData, setFormData] = useState({
    name: '', sku: '', barcode: '', brand: '', category: '', sub_category: '',
    buy_price: 0, sell_price: 0, stock_quantity: 0, low_stock_alert: 5, warranty_days: 0, notes: ''
  });

  const fetchInventory = async (term = '') => {
    try {
      const res = await window.api.getProducts({ search: term, limit: 100 });
      setProducts(res.products);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchInventory(e.target.value);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.endsWith('_price') || name === 'stock_quantity' || name === 'low_stock_alert' || name === 'warranty_days'
        ? Number(value)
        : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Auto-assign SKU and barcode if empty
      const payload = { ...formData };
      if (!payload.sku) payload.sku = `SKU-${Date.now()}`;
      if (!payload.barcode) payload.barcode = payload.sku;

      await window.api.saveProduct(payload);
      setShowAddModal(false);
      resetForm();
      fetchInventory(search);
    } catch (err) {
      alert(`Error saving product: ${err.message}`);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', sku: '', barcode: '', brand: '', category: '', sub_category: '',
      buy_price: 0, sell_price: 0, stock_quantity: 0, low_stock_alert: 5, warranty_days: 0, notes: ''
    });
    setEditingId(null);
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setFormData(product);
    setShowAddModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to discontinue this product? It will no longer show in POS, but sales history will remain intact.')) {
      try {
        await window.api.deleteProduct(id);
        fetchInventory(search);
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Count low stock items
  const lowStockCount = products.filter(p => p.stock_quantity <= p.low_stock_alert).length;

  return (
    <div className="main-content" style={{ padding: '32px', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', fontFamily: 'var(--font-title)' }}>Product Inventory</h2>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowAddModal(true); }}>
          <Plus size={16} /> Add Custom Product
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: 'var(--primary-light)', borderRadius: '8px', color: 'var(--primary)' }}>
            <Search size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Total Tracked Items</div>
            <div style={{ fontSize: '24px', fontWeight: '700' }}>{products.length}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', color: 'var(--danger)' }}>
            <ShieldAlert size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Low Stock Warning</div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: lowStockCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
              {lowStockCount} items
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: 'rgba(20, 184, 166, 0.1)', borderRadius: '8px', color: 'var(--accent)' }}>
            <Plus size={24} />
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Active Inventory Value</div>
            <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--accent)' }}>
              ৳{products.reduce((sum, p) => sum + (p.sell_price * p.stock_quantity), 0).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '16px', marginBottom: '24px', display: 'flex', gap: '16px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} size={16} />
          <input
            type="text"
            placeholder="Search inventory by name, brand, SKU or code..."
            value={search}
            onChange={handleSearch}
            style={{ width: '100%', paddingLeft: '38px', height: '40px' }}
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '16px' }}>Product Details</th>
              <th style={{ padding: '16px' }}>SKU/Barcode</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Cost Price</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Retail Price</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Current Stock</th>
              <th style={{ padding: '16px' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No inventory products found. Try adding custom products or sync catalogs.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const isLow = p.stock_quantity <= p.low_stock_alert;
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.01)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ fontWeight: '600', color: 'white' }}>{p.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {p.brand} | {p.category} &gt; {p.sub_category}
                      </div>
                    </td>
                    <td style={{ padding: '16px', fontFamily: 'monospace', fontSize: '12px' }}>
                      <div>S: {p.sku}</div>
                      <div style={{ color: 'var(--text-muted)', marginTop: '2px' }}>B: {p.barcode}</div>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: '500' }}>৳{p.buy_price.toLocaleString()}</td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: 'var(--accent)' }}>৳{p.sell_price.toLocaleString()}</td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontWeight: '600',
                        color: isLow ? 'var(--danger)' : 'var(--success)'
                      }}>
                        {isLow && <AlertTriangle size={14} />}
                        {p.stock_quantity}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '600',
                        background: p.status === 'active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: p.status === 'active' ? 'var(--success)' : 'var(--danger)'
                      }}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '6px 10px' }} onClick={() => startEdit(p)}>
                          <Edit size={14} />
                        </button>
                        <button className="btn btn-danger" style={{ padding: '6px 10px', background: 'rgba(239,68,68,0.15)', color: 'var(--danger)' }} onClick={() => handleDelete(p.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL: ADD / EDIT PRODUCT FORM */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '640px', padding: '32px', borderRadius: 'var(--radius-lg)' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>
              {editingId ? 'Edit Product Details' : 'Add Custom Product'}
            </h3>
            
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '20px' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Product Title *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} style={{ width: '100%' }} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Brand</label>
                  <input type="text" name="brand" value={formData.brand} onChange={handleInputChange} style={{ width: '100%' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Category</label>
                  <input type="text" name="category" value={formData.category} onChange={handleInputChange} style={{ width: '100%' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>SKU (Unique)</label>
                  <input type="text" name="sku" value={formData.sku} onChange={handleInputChange} style={{ width: '100%' }} placeholder="Auto-generated if blank" />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Barcode (Scanner)</label>
                  <input type="text" name="barcode" value={formData.barcode} onChange={handleInputChange} style={{ width: '100%' }} placeholder="Auto-generated if blank" />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Cost Price (৳) *</label>
                  <input type="number" name="buy_price" value={formData.buy_price || ''} onChange={handleInputChange} style={{ width: '100%' }} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Selling Price (৳) *</label>
                  <input type="number" name="sell_price" value={formData.sell_price || ''} onChange={handleInputChange} style={{ width: '100%' }} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Current Stock Qty *</label>
                  <input type="number" name="stock_quantity" value={formData.stock_quantity || '0'} onChange={handleInputChange} style={{ width: '100%' }} required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Low Stock Alert Qty</label>
                  <input type="number" name="low_stock_alert" value={formData.low_stock_alert || '5'} onChange={handleInputChange} style={{ width: '100%' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '32px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
