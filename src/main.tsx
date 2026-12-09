import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { BootSplash } from './components/BootSplash';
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

  // service worker — встановлення PWA та робота офлайн
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
        /* у звичайному http-браузері SW недоступний — це нормально */
      });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BootSplash />
    <App />
  </StrictMode>,
);
