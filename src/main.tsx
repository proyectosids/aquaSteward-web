import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Inicializa el tema (sistema, claro u oscuro) y escucha cambios del sistema operativo
const media = window.matchMedia('(prefers-color-scheme: dark)');
const applyTheme = () => {
  const pref = localStorage.getItem('pref_theme') || 'system';
  document.documentElement.dataset.theme = pref === 'system' ? (media.matches ? 'dark' : 'light') : pref;
};
applyTheme();
media.addEventListener('change', applyTheme);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
