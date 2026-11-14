import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // слушать на всех интерфейсах — доступ с телефона
    port: 5173,
    open: false,
    allowedHosts: ['.ts.net'], // MagicDNS-имена Tailscale (IP-адреса разрешены по умолчанию)
  },
});
