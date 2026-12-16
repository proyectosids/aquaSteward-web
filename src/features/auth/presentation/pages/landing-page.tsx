import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ButtonFormat } from '../../../../core/components/button-format';
import { ContainerFormat } from '../../../../core/components/container-format';
import { TankFormat } from '../../../../core/components/tank_format';
import { WaterRippleBg } from '../../../../core/components/water-ripple-bg';
import { AppIcon } from '../../../../core/theme/app_icon';
import { useAuth } from '../hooks/useAuth';
import styles from './landing-page.module.css';

const features = [
  { title: 'Gestión de depósitos', description: 'Define dimensiones, ubicación y umbrales personalizados por sensor.', icon: <AppIcon.deposit /> },
  { title: 'Monitoreo en tiempo real', description: 'Visualización continua de nivel, pH y turbidez desde cualquier lugar.', icon: <AppIcon.waterDrop /> },
  { title: 'Historial de lecturas', description: 'Consulta tendencias por día, semana o mes en gráficas interactivas.', icon: <AppIcon.chart /> },
  { title: 'Sistema de alertas', description: 'Notificaciones inmediatas cuando un parámetro sale de rango seguro.', icon: <AppIcon.notification /> },
  { title: 'Acceso colaborativo', description: 'Invita a tu equipo con roles específicos y control por depósito.', icon: <AppIcon.team /> },
  { title: 'Reportes y exportación', description: 'Genera reportes en PDF y exporta lecturas históricas en CSV.', icon: <AppIcon.pdf /> },
];

const kits = [
  { title: 'Kit modular', price: '$300 MXN', description: 'Configuración flexible para monitorear uno o dos parámetros específicos del agua.', image: '/kit-modular.svg', paymentUrl: 'https://buy.stripe.com/test_4gM5kFfgMbbSdnh4121Nu00', items: ['Elección de 1 o 2 sensores (nivel, pH o turbidez)'] },
  { title: 'Kit completo de monitoreo', price: '$1,000 MXN', description: 'Supervisión total y continua con los tres sensores esenciales integrados.', image: '/kit-completo.svg', paymentUrl: 'https://buy.stripe.com/test_14A7sN5Gc7ZGab55561Nu01', items: ['Sensor de nivel', 'Sensor de pH', 'Sensor de turbidez'] },
  { title: 'Kit controlado', price: '$1,500 MXN', description: 'Monitoreo completo con control de llenado y vaciado del depósito desde la aplicación.', image: '/kit-automatizacion.svg', paymentUrl: 'https://buy.stripe.com/test_9B6fZj6Kg1Biab55561Nu02', items: ['Tres sensores (nivel, pH y turbidez)', 'Control de bombas y dosificadores'] },
];

// Capturas de la aplicación mostradas en el scroll inferior (agrega aquí nuevas imágenes de public/)
const screenshots = [
  { src: '/app-web.webp', alt: 'Panel de monitoreo en tiempo real AquaSteward' },
  { src: '/deposits.webp', alt: 'Administración de depósitos y estado en vivo' },
  { src: '/report.webp', alt: 'Generación y vista previa de reportes en PDF' },
];

// Pantalla principal de bienvenida y presentación del sistema
export function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [demo, setDemo] = useState({ level: 80 });

  const alertMessage =
    demo.level === 0 ? '¡Depósito vacío! El sistema detectó 0% de agua y envió una alerta inmediata para evitar quedarte sin suministro.' :
      demo.level === 100 ? '¡Capacidad máxima alcanzada (100%)! Alerta enviada para prevenir desbordamientos y desperdicio de agua.' : '';

  const sliders = [
    { key: 'level' as const, label: 'Nivel', valueText: `${demo.level}%`, min: 0, max: 100, step: 1, accent: 'var(--color-parameter-aqua)' },

  ];

  return (
    <div className={styles.landingContainer}>
      <WaterRippleBg className={styles.rippleCanvas} />
      {/* Sección principal: texto a la izquierda y simulador interactivo a la derecha */}
      <section className={styles.heroSection}>
        <div className={styles.heroGrid}>
          <div className={styles.heroContent}>
            <h1><span>El agua de tus depósitos, </span><span className={styles.titleBlue}>siempre bajo control.</span></h1>
            <p className={styles.description}>Supervisa nivel, pH y turbidez en tiempo real, recibe alertas al instante y colabora con tu equipo desde cualquier lugar.</p>
            <div className={styles.homeAction}>
              <ButtonFormat size="lg" variant="primary" onClick={() => navigate(user ? '/dashboard' : '/signin')}>Acceder a plataforma <AppIcon.arrowRight /></ButtonFormat>
              {!user && <ButtonFormat size="lg" variant="secondary" onClick={() => navigate('/signup')}>Crear Cuenta</ButtonFormat>}
            </div>
          </div>

          <ContainerFormat variant="primary" className={styles.demoCard}>
            <div className={styles.demoBody}>
              <TankFormat nivel={demo.level} capacidadLitros={1100} compact />
              <div className="col-gap">
                <div><h3>Pruébalo en vivo</h3><p>Desliza los valores para simular el monitoreo y alertas.</p></div>
                {sliders.map((s) => (
                  <label key={s.key} className={styles.demoSlider}>
                    <div className="row-between"><span className="font-semibold">{s.label}</span><span>{s.valueText}</span></div>
                    <input type="range" min={s.min} max={s.max} step={s.step} value={demo[s.key]} onChange={(e) => setDemo((d) => ({ ...d, [s.key]: Number(e.target.value) }))} />
                  </label>
                ))}
              </div>
            </div>
            {alertMessage && (
              <div className={styles.demoAlert} role="status">
                <AppIcon.notification color="var(--color-error)" />
                <span>{alertMessage}</span>
              </div>
            )}
          </ContainerFormat>
        </div>

        {/* Scroll horizontal inferior de vistas de la app */}
        <div className={styles.screenshotsStrip}>
          {screenshots.map((shot) => <img key={shot.src} src={shot.src} alt={shot.alt} className={styles.mockupImage} />)}
        </div>
      </section>

      {/* Características de la app */}
      <section className={styles.landingSection}>
        <h2 className="section-center">Características principales</h2>
        <div className={styles.featuresGrid}>
          {features.map((item) => (
            <div key={item.title} className={styles.featureItem}>
              <div className={styles.featureIconBox}>{item.icon}</div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kits con tarjeta 3D que se voltea solo con CSS */}
      <section className={styles.landingSection}>
        <h2 className="section-center">Kits disponibles</h2>
        <div className={styles.kitsGrid}>
          {kits.map((kit, idx) => (
            <div key={kit.title} className={styles.cardContainer} tabIndex={0}>
              <div className={styles.cardInner}>
                <ContainerFormat variant="primary" className={`${styles.cardFace} ${idx === 1 ? styles.kitFeatured : ''}`}>
                  <div className={styles.kitImageWrapper}><img src={kit.image} alt={kit.title} className={styles.kitImage} /></div>
                  <h3>{kit.title}</h3>
                  <p className="font-semibold">{kit.price}</p>
                  <p className={styles.kitCloudNote}>Membresía $50 MXN/mes · 1er mes gratis</p>
                </ContainerFormat>

                <div className={`${styles.cardFace} ${styles.cardBack}`}>
                  <h3>Detalles</h3>
                  <p>{kit.description}</p>
                  <ul className={styles.kitFeaturesList}>
                    {kit.items.map((item) => (<li key={item} className={styles.kitFeatureItem}><AppIcon.done color="var(--color-accent)" /><span>{item}</span></li>))}
                  </ul>
                  <h3>{kit.price}</h3>
                  <p className={styles.kitCloudBack}>Membresía $50 MXN/mes (1er mes gratis)</p>
                  <ButtonFormat fullWidth variant="secondary" onClick={() => window.open(user?.email ? `${kit.paymentUrl}?prefilled_email=${encodeURIComponent(user.email)}` : kit.paymentUrl, '_blank', 'noopener,noreferrer')}>Elegir kit</ButtonFormat>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="footerNote text-center">
        © 2026 AquaSteward – IDS · <button type="button" className={styles.linkBtn} onClick={() => navigate('/privacy')}>Política de privacidad</button>
      </p>
    </div>
  );
}

export default LandingPage;
