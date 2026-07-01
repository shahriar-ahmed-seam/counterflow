import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { installApi } from './lib/store.js';
import './index.css';

// Install the offline data bridge before the app mounts.
installApi();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
