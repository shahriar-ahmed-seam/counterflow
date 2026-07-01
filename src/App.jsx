import React, { useState, useEffect } from 'react';
import Landing from './components/Landing';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Inventory from './pages/Inventory';
import ImportCatalog from './pages/ImportCatalog';
import History from './pages/History';
import Settings from './pages/Settings';

export default function App() {
  const [mode, setMode] = useState(() => (window.location.hash === '#app' ? 'app' : 'landing'));
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [shopSettings, setShopSettings] = useState({});

  const fetchSettings = async () => {
    try {
      const settings = await window.api.getSettings();
      setShopSettings(settings);
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const launchApp = () => {
    window.location.hash = 'app';
    setMode('app');
  };

  const exitApp = () => {
    window.location.hash = '';
    setMode('landing');
  };

  if (mode === 'landing') {
    return <Landing onLaunch={launchApp} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'pos': return <POS shopSettings={shopSettings} />;
      case 'inventory': return <Inventory />;
      case 'import': return <ImportCatalog />;
      case 'history': return <History shopSettings={shopSettings} />;
      case 'settings': return <Settings shopSettings={shopSettings} fetchSettings={fetchSettings} />;
      default: return <Dashboard />;
    }
  };

  const getPageTitle = () => ({
    dashboard: 'Dashboard Overview',
    pos: 'POS Checkout Register',
    inventory: 'Inventory Stock Logs',
    import: 'Import Hardware Catalog',
    history: 'Transaction Invoices',
    settings: 'Shop Configurations',
  }[currentPage] || 'Dashboard');

  return (
    <div className="app-container">
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        shopSettings={shopSettings}
        onExit={exitApp}
      />
      <div className="main-content">
        <div className="content-header">
          <h1 className="page-title">{getPageTitle()}</h1>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Cashier Mode | {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          {renderPage()}
        </div>
      </div>
    </div>
  );
}
