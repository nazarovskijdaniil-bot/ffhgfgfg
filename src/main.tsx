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

  /* ── Блокування повороту екрана: застосунок завжди у портреті ──
     В установлених PWA (Android/Chrome) орієнтацію фіксує manifest ("portrait").
     У звичайному браузері не можна примусово повернути екран, тому у ландшафті
     на телефонах показуємо завісі «Поверніть пристрій», а макет лишається 430px. */
  const lockStyle = document.createElement('style');
  lockStyle.textContent = `
    #rotate-lock {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: none;
      background: #050505;
      color: #fff;
      font-family: system-ui, sans-serif;
    }
    #rotate-lock .rl-inner {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 18px;
      text-align: center;
      padding: 24px;
    }
    #rotate-lock svg { width: 64px; height: 64px; opacity: 0.9; }
    #rotate-lock .rl-text { font-size: 17px; font-weight: 500; line-height: 1.4; }
    @media (orientation: landscape) and (max-width: 949px) {
      #rotate-lock { display: block; }
    }
  `;
  document.head.appendChild(lockStyle);
  const lock = document.createElement('div');
  lock.id = 'rotate-lock';
  lock.innerHTML =
    '<div class="rl-inner">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="7" y="3" width="10" height="18" rx="2.2"></rect>' +
    '<path d="M11 18.5h2"></path>' +
    '</svg>' +
    '<div class="rl-text">Поверніть пристрій вертикально</div>' +
    '</div>';
  document.body.appendChild(lock);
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
