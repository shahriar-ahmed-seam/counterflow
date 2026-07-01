import React from 'react';
import { LayoutDashboard, ShoppingCart, Package, Download, History, Settings, Laptop, LogOut } from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, shopSettings, onExit }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', name: 'POS Terminal', icon: ShoppingCart },
    { id: 'inventory', name: 'Inventory Stock', icon: Package },
    { id: 'import', name: 'Import Catalog', icon: Download },
    { id: 'history', name: 'Sales History', icon: History },
    { id: 'settings', name: 'Shop Settings', icon: Settings },
  ];

  const shopName = shopSettings.shop_name || 'CounterFlow Hardware';

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
          <Laptop size={20} color="#fff" />
        </span>
        <span className="sidebar-title">Counter<span>Flow</span></span>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={`sidebar-item ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(item.id)}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span className="shop-name-indicator">{shopName}</span>
        <div className="shop-status-indicator">
          <div className="status-dot"></div>
          <span>Offline · saved in browser</span>
        </div>
        <div className="sidebar-item" style={{ marginTop: 10, padding: '10px 14px' }} onClick={onExit}>
          <LogOut size={16} />
          <span>Back to site</span>
        </div>
      </div>
    </div>
  );
}
