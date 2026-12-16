import { ContainerFormat } from '../../../../core/components/container-format';
import { AppIcon } from '../../../../core/theme/app_icon';
import styles from './membership-page.module.css';

const MEMBERSHIP_BENEFITS = [
  'Consulta el nivel, pH y turbidez de tus depósitos en todo momento.',
  'Recibe alertas automáticas en tu celular y en la web.',
  'Revisa tu historial por día, semana o mes para planificar limpiezas.',
  'Descarga reportes en PDF y exporta tus lecturas en CSV.',
  'Comparte el control de tus depósitos con tu familia o equipo.',
  'Tu primer mes es gratis al activar cualquier kit AquaSteward.',
];

// Página informativa de la membresía mensual para usar la plataforma
export function MembershipPage() {

  return (
    <section className={styles.membershipPage}>
      <header className="page-header mb-0">
        <h2>Membresía AquaSteward</h2>
        <p>Mantén activos tus depósitos, alertas e historial desde cualquier lugar.</p>
      </header>

      <ContainerFormat variant="primary" className={styles.planCard}>
        <div className={styles.priceHeader}>
          <div className="row-between">
            <h3>Plan Mensual</h3>
            <span className="font-semibold">1er mes gratis</span>
          </div>
          <div className={styles.priceRow}>
            <span className={styles.priceAmount}>$50 MXN</span>
            <p>/ mes</p>
          </div>
          <p>Al adquirir tu kit disfrutas el primer mes sin costo. La membresía cubre la operación continua de la app y resguarda tus registros para que siempre tengas el control del agua.</p>
        </div>

        <div className="col-gap">
          <h4>¿Qué incluye?</h4>
          <ul className={styles.benefitsGrid}>
            {MEMBERSHIP_BENEFITS.map((item) => (
              <li key={item} className={styles.benefitRow}><span className={styles.benefitIcon}><AppIcon.done /></span><span>{item}</span></li>
            ))}
          </ul>
        </div>


      </ContainerFormat>
    </section>
  );
}

export default MembershipPage;
