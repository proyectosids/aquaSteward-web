import { useLocation, useNavigate } from 'react-router-dom';
import { ButtonFormat } from './button-format';
import styles from './site-header.module.css';
import { useAuth } from '../../features/auth/presentation/hooks/useAuth';
import { AppIcon } from '../theme/app_icon';

const navOptions = [
  { path: "/signin", etiqueta: "Iniciar Sesión" },
  { path: "/signup", etiqueta: "Registrarse" },
];

// Barra superior de navegación e identidad de marca con React Router
export function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <button className={styles.brand} type="button" onClick={() => navigate("/")} aria-label="Ir a la página principal">
          <img src="/logo_C_AquaSteward.webp" alt="AquaSteward Logo" className={styles.brandLogo} width={48} height={48} />
          <span className={styles.brandText}>AquaSteward</span>
        </button>

        <nav className={styles.nav} aria-label="Navegación principal">
          <ButtonFormat variant={location.pathname === "/app" ? "primary" : "ghost"} onClick={() => navigate("/app")} className={styles.navButton}><AppIcon.phone /> App móvil</ButtonFormat>
          <ButtonFormat variant={location.pathname === "/membership" ? "primary" : "ghost"} onClick={() => navigate("/membership")} className={styles.navButton}><AppIcon.membership /> Membresía</ButtonFormat>
          {!user && navOptions.map(({ path, etiqueta }) => {
            const isActive = location.pathname === path;
            return <ButtonFormat key={path} variant={isActive ? "primary" : "ghost"} onClick={() => navigate(path)} className={styles.navButton}>{etiqueta}</ButtonFormat>;
          })}


        </nav>
      </div>
    </header>
  );
}
