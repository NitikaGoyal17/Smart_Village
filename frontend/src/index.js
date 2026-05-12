import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Ignore browser extension runtime errors in development overlay
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    if (typeof event?.filename === 'string' && event.filename.startsWith('chrome-extension://')) {
      event.preventDefault();
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    const message = String(event?.reason?.message || event?.reason || '');
    const stack = String(event?.reason?.stack || '');
    if (message.includes('Origin not allowed') && stack.includes('chrome-extension://')) {
      event.preventDefault();
    }
  });
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
