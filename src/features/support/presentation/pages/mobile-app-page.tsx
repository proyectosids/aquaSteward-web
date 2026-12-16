import { useNavigate } from 'react-router-dom';
import { ButtonFormat } from '../../../../core/components/button-format';
import { ContainerFormat } from '../../../../core/components/container-format';
import { AppIcon } from '../../../../core/theme/app_icon';
import { useAuth } from '../../../auth/presentation/hooks/useAuth';
import styles from './mobile-app-page.module.css';

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.aquasteward.app';

const KEY_FEATURES = [
  'Monitoreo en tiempo real del nivel, pH y turbidez del agua.',
  'Gráficos interactivos con registros diarios, semanales y mensuales.',
  'Alertas automáticas al superar los umbrales personalizados por sensor.',
  'Reportes en PDF y exportación de lecturas en formato CSV.',
  'Gestión en equipo con asignación de roles (propietario, administrador y analista) por depósito.',
];

const BENEFITS = [
  'Previene el desperdicio de agua al detectar anomalías en el nivel.',
  'Permite identificar cambios en el pH y la turbidez antes de que el agua deje de ser apta para su uso.',
  'Facilita la toma de decisiones mediante alertas e informes claros para cualquier tipo de usuario.',
  'Ayuda a llevar un control histórico del depósito para planificar limpiezas y revisar patrones de consumo.',
];

// Pantalla informativa de la aplicación móvil inspirada en Play Store
export function MobileAppPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <section className={styles.appPage}>
      <div className={styles.heroRow}>
        <ContainerFormat variant="primary" className={styles.heroCard}>
          <div className={styles.appHeader}>
            <img src="/logo_C_AquaSteward.webp" alt="AquaSteward App" className={styles.appIcon} width={68} height={68} />
            <div>
              <h2>AquaSteward</h2>
              <p>AquaSteward es una aplicación para el monitoreo en tiempo real del nivel, pH y turbidez del agua en depósitos como tanques y cisternas.</p>
            </div>
          </div>

          <div className={styles.metaGrid}>
            <div><p className="font-semibold">Tiempo real</p><span className={styles.metaLabel}>Nivel, pH y turbidez</span></div>
            <div><p className="font-semibold">Alertas</p><span className={styles.metaLabel}>Avisos al instante</span></div>
            <div><p className="font-semibold">Android</p><span className={styles.metaLabel}>1er mes gratis</span></div>
          </div>

          <div className={styles.actionsRow}>
            <ButtonFormat size="lg" variant="primary" onClick={() => window.open(PLAY_STORE_URL, '_blank', 'noopener,noreferrer')}><AppIcon.phone /> Obtener en Google Play</ButtonFormat>
            <ButtonFormat size="lg" variant="secondary" onClick={() => navigate(user ? '/dashboard' : '/signin')}>Usar versión web <AppIcon.arrowRight /></ButtonFormat>
          </div>
        </ContainerFormat>

        <div className={styles.previewWrap}>
          <img src="/1-left.png" alt="Vista previa de AquaSteward en móvil" className={styles.previewImage} />
        </div>
      </div>

      <div className={styles.detailsRow}>
        <ContainerFormat variant="primary" className={styles.infoCard}>
          <h3>Funciones clave</h3>
          <ul className={styles.highlightsList}>
            {KEY_FEATURES.map((item) => (
              <li key={item} className={styles.highlightRow}><span className={styles.highlightIcon}><AppIcon.done /></span><span>{item}</span></li>
            ))}
          </ul>
        </ContainerFormat>

        <ContainerFormat variant="primary" className={styles.infoCard}>
          <h3>Beneficios</h3>
          <ul className={styles.highlightsList}>
            {BENEFITS.map((item) => (
              <li key={item} className={styles.highlightRow}><span className={styles.highlightIcon}><AppIcon.waterDrop /></span><span>{item}</span></li>
            ))}
          </ul>
        </ContainerFormat>
      </div>
    </section>
  );
}

export default MobileAppPage;
