import React, { useState, useEffect } from 'react';
import { Save, CheckCircle, Info } from 'lucide-react';

export default function Settings({ shopSettings, fetchSettings }) {
  const [formData, setFormData] = useState({
    shop_name: '',
    shop_address: '',
    shop_phone: '',
    currency_symbol: '৳',
    receipt_footer: '',
    low_stock_threshold: '5'
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (shopSettings) {
      setFormData({
        shop_name: shopSettings.shop_name || '',
        shop_address: shopSettings.shop_address || '',
        shop_phone: shopSettings.shop_phone || '',
        currency_symbol: shopSettings.currency_symbol || '৳',
        receipt_footer: shopSettings.receipt_footer || '',
        low_stock_threshold: shopSettings.low_stock_threshold || '5'
      });
    }
  }, [shopSettings]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await window.api.saveSettings(formData);
      setSaveSuccess(true);
      fetchSettings(); // Refresh settings state in App.jsx
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert(`Failed to save settings: ${err.message}`);
    }
  };

  return (
    <div className="main-content" style={{ padding: '32px', overflowY: 'auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', fontFamily: 'var(--font-title)' }}>Shop Configurations</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Configure shop metadata details printed on thermal receipts and active alerts.
        </p>
      </div>

      <div className="grid-cols-2">
        {/* Left Column: Form */}
        <form onSubmit={handleSubmit} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>General Information</h3>
          
          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Store Name</label>
            <input
              type="text"
              name="shop_name"
              value={formData.shop_name}
              onChange={handleChange}
              style={{ width: '100%' }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Store Address (printed on receipt)</label>
            <textarea
              name="shop_address"
              value={formData.shop_address}
              onChange={handleChange}
              style={{ width: '100%', height: '80px', resize: 'none' }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Contact Phone</label>
            <input
              type="text"
              name="shop_phone"
              value={formData.shop_phone}
              onChange={handleChange}
              style={{ width: '100%' }}
              required
            />
          </div>

          <h3 style={{ fontSize: '18px', fontWeight: '600', marginTop: '12px', marginBottom: '4px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>Receipt &amp; Stock Settings</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Currency Symbol</label>
              <input
                type="text"
                name="currency_symbol"
                value={formData.currency_symbol}
                onChange={handleChange}
                style={{ width: '100%' }}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Low Stock Alert Limit</label>
              <input
                type="number"
                name="low_stock_threshold"
                value={formData.low_stock_threshold}
                onChange={handleChange}
                style={{ width: '100%' }}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Receipt Footer Disclaimer</label>
            <textarea
              name="receipt_footer"
              value={formData.receipt_footer}
              onChange={handleChange}
              style={{ width: '100%', height: '70px', resize: 'none' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginTop: '12px' }}>
            <button type="submit" className="btn btn-primary" style={{ height: '42px', padding: '0 24px' }}>
              <Save size={16} /> Save Settings
            </button>
            {saveSuccess && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontWeight: '600', fontSize: '14px' }}>
                <CheckCircle size={16} /> Settings saved successfully!
              </span>
            )}
          </div>
        </form>

        {/* Right Column: Informative Tips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ background: 'var(--primary-light)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            <h4 style={{ fontSize: '16px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}>
              <Info size={18} className="text-primary" /> Offline Database Info
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', marginTop: '10px' }}>
              This application operates directly using a local SQLite database file (<strong>pos.db</strong>). 
              Stock decreases are recorded immediately. All databases are safely stored locally in this project's folder.
            </p>
          </div>

          <div className="glass-panel">
            <h4 style={{ fontSize: '16px', fontWeight: '600', color: 'white', marginBottom: '8px' }}>Thermal Printer Printing Format</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              Receipt layout is configured for standard <strong>58mm width thermal POS ticket rolls</strong>, commonly used in physical retail hardware shops. 
              The system automatically bypasses the OS print dialog and triggers printing immediately to your default printer when a sale is finalized.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
