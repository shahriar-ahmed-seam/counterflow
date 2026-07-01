import React, { useState, useEffect } from 'react';
import { TrendingUp, Receipt, Boxes, Sparkles, RefreshCw, AlertTriangle, DollarSign } from 'lucide-react';
import { generateInsight } from '../lib/ai';

function Stat({ icon: Icon, label, value, color }) {
  return (
    <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.04)', color }}>
        <Icon size={24} />
      </div>
      <div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</div>
        <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--font-title)' }}>{value}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [insight, setInsight] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const load = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const s = await window.api.getDailySummary(today);
    const products = await window.api.getProducts({ lowStockOnly: true, limit: 100 });
    setSummary(s);
    setLowStock(products.products);
  };

  useEffect(() => { load(); }, []);

  const runInsight = async () => {
    setLoadingAi(true);
    const products = await window.api.getProducts({ limit: 200 });
    const top = products.products.slice().sort((a, b) => b.sell_price - a.sell_price)[0];
    const snapshot = {
      todayRevenue: summary?.total_revenue || 0,
      todayProfit: summary?.profit || 0,
      todaySales: summary?.total_sales || 0,
      lowStock: lowStock.map((p) => p.name),
      topProduct: top?.name,
    };
    const res = await generateInsight(snapshot);
    setInsight(res);
    setLoadingAi(false);
  };

  const cur = '৳';

  return (
    <div className="main-content" style={{ padding: 32, overflowY: 'auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-title)' }}>Today at a glance</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
          {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid-cols-4" style={{ marginBottom: 24 }}>
        <Stat icon={Receipt} label="Sales today" value={summary?.total_sales ?? '—'} color="var(--primary)" />
        <Stat icon={DollarSign} label="Revenue" value={`${cur}${(summary?.total_revenue ?? 0).toLocaleString()}`} color="var(--accent)" />
        <Stat icon={TrendingUp} label="Gross profit" value={`${cur}${(summary?.profit ?? 0).toLocaleString()}`} color="var(--success)" />
        <Stat icon={Boxes} label="Items sold" value={summary?.total_items ?? '—'} color="var(--warning)" />
      </div>

      <div className="grid-cols-2">
        {/* AI insight */}
        <div className="glass-panel" style={{ border: '1px solid rgba(168,85,247,0.25)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg,#a855f7,#6366f1)' }}>
              <Sparkles size={19} color="#fff" />
            </span>
            <div>
              <div style={{ fontWeight: 600 }}>CounterFlow AI</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {insight?.source === 'ollama' ? 'Gemma 3 · live' : insight?.source === 'heuristic' ? 'Heuristic engine' : 'Close-of-day analyst'}
              </div>
            </div>
            <button className="btn btn-secondary" style={{ marginLeft: 'auto', padding: '8px 14px' }} onClick={runInsight} disabled={loadingAi}>
              <RefreshCw size={14} className={loadingAi ? 'cf-float' : ''} /> {insight ? 'Regenerate' : 'Analyze day'}
            </button>
          </div>
          <p style={{ marginTop: 18, lineHeight: 1.7, color: 'var(--text-secondary)', minHeight: 60 }}>
            {loadingAi ? 'Analyzing today’s numbers…' : insight ? insight.text : 'Generate a plain-language read of today’s trading — revenue, profit and what to restock next.'}
          </p>
        </div>

        {/* Low stock */}
        <div className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <AlertTriangle size={18} className="text-warning" />
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Needs restocking</h3>
          </div>
          {lowStock.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>All products are above their alert level. 🎉</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lowStock.slice(0, 6).map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.brand}</div>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--danger)', background: 'rgba(251,113,133,0.12)', padding: '3px 10px', borderRadius: 999 }}>{p.stock_quantity} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
