import React, { useState, useEffect } from 'react';
import { Search, Download, Check, AlertCircle } from 'lucide-react';

export default function ImportCatalog() {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [importingId, setImportingId] = useState(null);
  
  // Custom price / stock setting form
  const [importForm, setImportForm] = useState({
    sell_price: 0,
    buy_price: 0,
    stock_quantity: 20
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    
    setLoading(true);
    try {
      // Direct call to Electron database IPC
      const items = await window.api.searchCatalog(search);
      setResults(items);
    } catch (err) {
      alert(`Error searching catalog: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const startImport = (product) => {
    setImportingId(product.id);
    const sell = product.price || 0;
    setImportForm({
      sell_price: sell,
      buy_price: Math.round(sell * 0.9), // default 10% margin
      stock_quantity: 25
    });
  };

  const handleImportSubmit = async (e, product) => {
    e.preventDefault();
    try {
      await window.api.importCatalogItem({
        startech_id: product.id,
        sell_price: importForm.sell_price,
        buy_price: importForm.buy_price,
        stock_quantity: importForm.stock_quantity
      });
      
      alert(`Successfully imported "${product.name}" to POS inventory.`);
      setImportingId(null);
      // Mark as imported in local results list
      setResults(prev => prev.map(item => item.id === product.id ? { ...item, imported: true } : item));
    } catch (err) {
      alert(`Import failed: ${err.message}`);
    }
  };

  return (
    <div className="main-content" style={{ padding: '32px', overflowY: 'auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', fontFamily: 'var(--font-title)' }}>Import from StarTech Database</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Search the scraped database containing thousands of components. Import them instantly without manual typing.
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="glass-panel" style={{ padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} size={16} />
          <input
            type="text"
            placeholder="Type hardware name (e.g. RTX 4060, DDR5, Ryzen 5) to search StarTech catalog..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: '38px', height: '40px' }}
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ padding: '0 24px' }} disabled={loading}>
          {loading ? 'Searching...' : 'Search Catalog'}
        </button>
      </form>

      {/* Results grid */}
      {results.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '40%', color: 'var(--text-muted)' }}>
          <AlertCircle size={32} style={{ marginBottom: '8px' }} />
          <span>Enter a search query to browse StarTech scraped products.</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {results.map((product) => {
            const isImporting = importingId === product.id;
            return (
              <div
                key={product.id}
                className="glass-panel"
                style={{
                  padding: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: product.imported ? '1px solid var(--success)' : '1px solid var(--border)'
                }}
              >
                <div style={{ flex: 1, marginRight: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      {product.brand} | {product.main_category} &gt; {product.sub_category}
                    </span>
                    {product.imported && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--success)', fontWeight: '600', background: 'rgba(16,185,129,0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                        <Check size={10} /> Active Inventory
                      </span>
                    )}
                  </div>
                  <h4 style={{ fontSize: '15px', fontWeight: '600', marginTop: '6px', color: 'white' }}>{product.name}</h4>
                  <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <span>Catalog Price: <strong style={{ color: 'var(--accent)' }}>৳{product.price?.toLocaleString()}</strong></span>
                    <span>Product Code: <strong>{product.product_code || 'N/A'}</strong></span>
                    <span>Status: <strong style={{ color: product.status === 'In Stock' ? 'var(--success)' : 'var(--warning)' }}>{product.status}</strong></span>
                  </div>
                </div>

                {/* Import controls */}
                <div style={{ minWidth: '180px', display: 'flex', justifyContent: 'flex-end' }}>
                  {product.imported ? (
                    <button className="btn btn-secondary" disabled style={{ opacity: 0.6 }}>
                      Imported
                    </button>
                  ) : !isImporting ? (
                    <button className="btn btn-primary" onClick={() => startImport(product)}>
                      <Download size={14} /> Import to POS
                    </button>
                  ) : (
                    <form onSubmit={(e) => handleImportSubmit(e, product)} style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--bg-primary)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>Cost (৳)</label>
                          <input
                            type="number"
                            value={importForm.buy_price}
                            onChange={(e) => setImportForm(prev => ({ ...prev, buy_price: Number(e.target.value) }))}
                            style={{ width: '80px', height: '28px', fontSize: '12px', padding: '2px 6px' }}
                            required
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>Retail (৳)</label>
                          <input
                            type="number"
                            value={importForm.sell_price}
                            onChange={(e) => setImportForm(prev => ({ ...prev, sell_price: Number(e.target.value) }))}
                            style={{ width: '80px', height: '28px', fontSize: '12px', padding: '2px 6px' }}
                            required
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>Stock</label>
                          <input
                            type="number"
                            value={importForm.stock_quantity}
                            onChange={(e) => setImportForm(prev => ({ ...prev, stock_quantity: Number(e.target.value) }))}
                            style={{ width: '60px', height: '28px', fontSize: '12px', padding: '2px 6px' }}
                            required
                          />
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', marginTop: '4px' }}>
                        <button type="button" className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => setImportingId(null)}>
                          Cancel
                        </button>
                        <button type="submit" className="btn btn-success" style={{ padding: '4px 10px', fontSize: '11px' }}>
                          Confirm
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
