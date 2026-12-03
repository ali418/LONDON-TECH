import { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import './i18n/i18n';
import App from './App';
import store from './redux/store';
import './index.css';
import SplashLoader from './components/SplashLoader';

// Capture PWA beforeinstallprompt early before React renders
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__deferredInstallPrompt = e;
  window.dispatchEvent(new Event('pwa:prompt-ready'));
});

// Attempt to reload all translations on application startup
if (window.i18n && typeof window.i18n.reloadAllTranslations === 'function') {
  console.log('Reloading all translations on application startup...');
  window.i18n.reloadAllTranslations();
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <Provider store={store}>
    <BrowserRouter>
      <Suspense fallback={<SplashLoader />}>
        <App />
      </Suspense>
    </BrowserRouter>
  </Provider>,
);

// ── PWA Service Worker Registration ──────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('[PWA] Service Worker registered:', reg.scope);
      })
      .catch((err) => {
        console.warn('[PWA] Service Worker registration failed:', err);
      });
  });
}