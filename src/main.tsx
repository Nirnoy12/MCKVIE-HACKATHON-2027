import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

// Keep the faculty preview independent of the production shell and its effects.
const entry = /^\/preview\/nextgen\/?$/.test(window.location.pathname)
  ? import('./nextgen/Preview')
  : /^\/preview\/midnight\/?$/.test(window.location.pathname)
  ? import('./midnight/Midnight')
  : import('./App');

entry.then(({ default: App }) => {
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
