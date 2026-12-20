import type { ReactNode } from 'react';
import { ButtonFormat } from '../../../../core/components/button-format';
import { ContainerFormat } from '../../../../core/components/container-format';
import { TankFormat } from '../../../../core/components/tank_format';
import { AppIcon } from '../../../../core/theme/app_icon';
import { formatCleanNumber } from '../../../../core/utils/number_format';
import type { Deposit } from '../../domain/entities/deposit.entity';
import type { RealTimeSensorValues } from '../hooks/useDepositRealTime';
import styles from './deposit-status-card.module.css';

interface DepositStatusCardProps {
  title: string;
  deposit?: Deposit;
  realTime?: RealTimeSensorValues;
  wideLayout?: boolean;
  action?: ReactNode;
}

// Tarjeta reutilizable con tanque, volumen en litros y parámetros circulares
export function DepositStatusCard({ title, deposit, realTime, wideLayout = false, action }: DepositStatusCardProps) {
  const isLive = Boolean(realTime?.isLive);
  const level = isLive ? (realTime?.level ?? 0) : 0;
  const ph = realTime?.ph ?? 0;
  const turbidity = realTime?.turbidity ?? 0;

  const hasSensor = (type: string) => Boolean(deposit?.sensors?.some((s) => s.type === type && s.state !== false));
  const hasLevel = hasSensor('HC-SR04');
  const volumeText = isLive && deposit?.capacity ? `${formatCleanNumber((deposit.capacity * level) / 100)} L` : '-- L';

  const parameters = [
    { type: 'PH-4502C', label: 'pH', icon: <AppIcon.ph />, value: isLive && ph > 0 ? `${ph} pH` : '-- pH', toneClass: styles.circlePh },
    { type: 'TS300B', label: 'Turbidez', icon: <AppIcon.water />, value: isLive && turbidity > 0 ? `${turbidity} NTU` : '-- NTU', toneClass: styles.circleTurbidity },
  ].filter((param) => hasSensor(param.type));

  const noSensors = !hasLevel && parameters.length === 0;

  return (
    <ContainerFormat variant="primary" className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        <span className={`status-badge ${styles.badge} ${isLive ? 'status-online' : 'status-offline'}`}>
          <span className="status-dot" /> {isLive ? 'Activo' : 'Inactivo'}
        </span>
      </div>

      <div className={`${styles.body} ${wideLayout ? styles.dashboardBody : ''}`}>
        {noSensors ? (
          <p className={styles.emptySensors}>Sin sensores activos</p>
        ) : (
          <>
            {hasLevel && (
              <div className={styles.tankBox}>
                <TankFormat nivel={level} capacidadLitros={deposit?.capacity || 100} compact />
                <div className={styles.volumeBlock}>
                  <span className={styles.volumeValue}>{volumeText}</span>
                  <span className={styles.volumeCap}>/ {deposit?.capacity ?? '--'} L</span>
                </div>
              </div>
            )}

            {parameters.length > 0 && (
              <div className={styles.paramsGroup}>
                {parameters.map((param) => (
                  <div key={param.label} className={styles.paramItem}>
                    <div className={`${styles.paramCircle} ${param.toneClass}`}>{param.icon}</div>
                    <h4 className={styles.paramValue}>{param.value}</h4>
                    <p className={styles.paramLabel}>{param.label}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {action}
    </ContainerFormat>
  );
}

// Placeholder skeleton con la estructura exacta de DepositStatusCard
export function DepositStatusCardSkeleton({ wideLayout = false, showAction = false }: { wideLayout?: boolean; showAction?: boolean }) {
  return (
    <ContainerFormat variant="primary" className={styles.card}>
      <div className={styles.header}>
        <div className={`skeleton-box ${styles.skTitle}`} />
        <div className={`skeleton-pill ${styles.skBadge}`} />
      </div>

      <div className={`${styles.body} ${wideLayout ? styles.dashboardBody : ''}`}>
        <div className={styles.tankBox}>
          <div className={`skeleton-box ${styles.skTank}`} />
          <div className={`skeleton-box ${styles.skVolume}`} />
        </div>

        <div className={styles.paramsGroup}>
          {[0, 1].map((idx) => (
            <div key={idx} className={styles.paramItem}>
              <div className={`skeleton-pill ${styles.paramCircle}`} />
              <div className={`skeleton-box ${styles.skValue}`} />
              <div className={`skeleton-box ${styles.skLabel}`} />
            </div>
          ))}
        </div>
      </div>

      {showAction && <ButtonFormat variant="secondary" fullWidth disabled>Ver detalle</ButtonFormat>}
    </ContainerFormat>
  );
}
