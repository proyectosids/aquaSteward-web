import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { NotificationPanel } from '../../features/notification/presentation/components/notification-panel';
import { useNotifications } from '../../features/notification/presentation/hooks/useNotifications';
import { AppIcon } from '../theme/app_icon';
import styles from './side-bar-format.module.css';

export interface SideBarItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const mainItems: SideBarItem[] = [
  { path: "/dashboard", label: "Inicio", icon: <AppIcon.dashboard /> },
  { path: "/deposit", label: "Depósitos", icon: <AppIcon.deposit /> },
];

const secondaryItems: SideBarItem[] = [
  { path: "/plan", label: "Membresía", icon: <AppIcon.membership /> },
];

// Barra lateral colapsable en escritorio / barra inferior en móvil con indicador deslizante
export function SideBarFormat() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showAlerts, setShowAlerts] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const notificationState = useNotifications();
  const unreadCount = notificationState.notifications.filter((n) => n.state === 'activa').length;

  useEffect(() => { setShowAlerts(false); }, [location.pathname]);
  useEffect(() => {
    if (!showAlerts) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowAlerts(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAlerts]);

  const syncIndicator = useCallback(() => {
    const aside = asideRef.current;
    const indicator = indicatorRef.current;
    if (!aside || !indicator) return;
    const activeEl = aside.querySelector<HTMLElement>('[data-active="true"]');
    if (!activeEl) { indicator.style.opacity = '0'; return; }
    const aRect = aside.getBoundingClientRect();
    const tRect = activeEl.getBoundingClientRect();
    indicator.style.opacity = '1';
    indicator.style.width = `${tRect.width}px`;
    indicator.style.height = `${tRect.height}px`;
    indicator.style.transform = `translate3d(${tRect.left - aRect.left}px, ${tRect.top - aRect.top}px, 0)`;
  }, []);

  useLayoutEffect(() => {
    syncIndicator();
    const aside = asideRef.current;
    const ro = aside ? new ResizeObserver(syncIndicator) : null;
    if (aside && ro) ro.observe(aside);
    window.addEventListener('resize', syncIndicator);
    return () => { ro?.disconnect(); window.removeEventListener('resize', syncIndicator); };
  }, [syncIndicator, location.pathname, showAlerts, expanded]);

  const renderItem = (item: SideBarItem) => {
    const isActive = !showAlerts && (location.pathname === item.path || location.pathname.startsWith(`${item.path}/`));
    return (
      <button key={item.path} type="button" data-active={isActive ? 'true' : undefined} onClick={() => navigate(item.path)} className={`${styles.navItem} ${isActive ? styles.active : ''}`} title={!expanded ? item.label : undefined}>
        <span className={styles.iconWrap}>{item.icon}</span>
        <span className={styles.label}>{item.label}</span>
      </button>
    );
  };

  const isProfileActive = !showAlerts && location.pathname === '/profile';

  return (
    <>
      <aside ref={asideRef} className={`${styles.sidebar} ${expanded ? styles.expanded : ''}`} aria-label="Navegación lateral de la aplicación">
        <span ref={indicatorRef} className={styles.activeIndicator} aria-hidden="true" />

        <div className={styles.topRow}>
          <button className={styles.brand} type="button" onClick={() => navigate("/")} aria-label="Ir a la página principal">
            <img src="/logo_C_AquaSteward.webp" alt="AquaSteward" className={styles.brandLogo} />
            <span className={styles.brandText}>AquaSteward</span>
          </button>
          <button type="button" className={styles.toggleBtn} onClick={() => setExpanded((v) => !v)} aria-label={expanded ? 'Colapsar barra lateral' : 'Expandir barra lateral'} aria-expanded={expanded}>
            <span className={styles.toggleIcon}>{expanded ? <AppIcon.arrowRight /> : <AppIcon.menu />}</span>
          </button>
        </div>

        <nav className={styles.nav}>
          {mainItems.map(renderItem)}
          <button type="button" data-active={showAlerts ? 'true' : undefined} onClick={() => setShowAlerts((v) => !v)} className={`${styles.navItem} ${showAlerts ? styles.active : ''}`} title={!expanded ? 'Alertas' : undefined}>
            <span className={styles.iconWrap}>
              <AppIcon.notification />
              {unreadCount > 0 && <span className={styles.badge}>{unreadCount > 99 ? '99+' : unreadCount}</span>}
            </span>
            <span className={styles.label}>Alertas</span>
          </button>
          {secondaryItems.map(renderItem)}
        </nav>

        <div className={styles.footer}>
          <button type="button" data-active={isProfileActive ? 'true' : undefined} onClick={() => navigate("/profile")} className={`${styles.navItem} ${isProfileActive ? styles.active : ''}`} aria-label="Perfil y preferencias" title={!expanded ? 'Perfil' : undefined}>
            <span className={styles.iconWrap}><AppIcon.profile /></span>
            <span className={styles.label}>Perfil</span>
          </button>
        </div>
      </aside>

      {showAlerts && (
        <>
          <div className={styles.alertsBackdrop} onClick={() => setShowAlerts(false)} />
          <div className={`${styles.alertsPopover} ${expanded ? styles.alertsPopoverExpanded : ''}`} role="dialog" aria-label="Notificaciones">
            <NotificationPanel {...notificationState} />
          </div>
        </>
      )}
    </>
  );
}
