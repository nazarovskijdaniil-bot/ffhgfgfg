import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { BootSplash } from './components/BootSplash';
import { ProfileProvider } from './profile';
import { BankProvider } from './bank';
import './styles/global.css';

/* PWA: поводимось як застосунок, а не як звичайна веб-сторінка */
if (typeof window !== 'undefined') {
  // iOS: блокуємо pinch-to-zoom (Safari ігнорує user-scalable=no)
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

  // на тач-пристроях прибираємо контекстне меню від довгого натискання
  if (window.matchMedia('(pointer: coarse)').matches) {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('dragstart', (e) => e.preventDefault());
  }

  // service worker — тільки в production (GitHub Pages).
  // У dev прибираємо старі SW/кеші, щоб localhost не показував стару версію.
  if ('serviceWorker' in navigator) {
    if (import.meta.env.PROD) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
          /* у звичайному http-браузері SW недоступний — це нормально */
        });
      });
    } else {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((r) => r.unregister()))
        .catch(() => undefined);
      if ('caches' in window) {
        caches
          .keys()
          .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
          .catch(() => undefined);
      }
    }
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProfileProvider>
      <BankProvider>
        <BootSplash />
        <App />
      </BankProvider>
    </ProfileProvider>
  </StrictMode>,
);
