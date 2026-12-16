import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChartFormat } from '../../../../core/components/area-chart-format';
import { ButtonFormat } from '../../../../core/components/button-format';
import { ContainerFormat } from '../../../../core/components/container-format';
import { MapFormat } from '../../../../core/components/map-format';
import { TabBarFormat } from '../../../../core/components/tab-bar-format';
import { AppIcon } from '../../../../core/theme/app_icon';
import { DepositStatusCard, DepositStatusCardSkeleton } from '../components/deposit-status-card';
import { useDeposits } from '../hooks/useDeposits';
import { useDepositRealTime } from '../hooks/useDepositRealTime';
import { useReadings } from '../../../reading/presentation/hooks/useReadings';
import { METRIC_TABS, PERIOD_TABS, SENSOR_COLORS, SENSOR_UNITS, type SensorFilter, type SensorTypeCode } from '../types/dashboard.types';
import styles from './dashboard-page.module.css';

const WEEK_DAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

// Página principal de Inicio: resumen contextual de depósitos, métricas y gráficas
export function DashboardPage() {
  const navigate = useNavigate();
  const [activeMetric, setActiveMetric] = useState<SensorTypeCode>('HC-SR04');
  const [activePeriod, setActivePeriod] = useState<SensorFilter>('Mes');
  const [selectedDepositId, setSelectedDepositId] = useState('');

  const { deposits, isLoading: isDepositsLoading } = useDeposits();
  const { readings, isLoading: isReadingsLoading, getReadings } = useReadings();

  const activeDepositId = selectedDepositId || deposits[0]?.id || deposits[0]?._id || '';
  const currentDeposit = deposits.find((d) => (d.id || d._id) === activeDepositId) || deposits[0];
  const realTime = useDepositRealTime(currentDeposit);

  const findSensor = (type: SensorTypeCode) => currentDeposit?.sensors?.find((s) => s.type === type && s.state !== false);
  const levelSensor = findSensor('HC-SR04');
  const phSensor = findSensor('PH-4502C');
  const turbiditySensor = findSensor('TS300B');

  const activeMetricTabs = METRIC_TABS.filter((t) => findSensor(t.id as SensorTypeCode));
  const currentMetric = activeMetricTabs.some((t) => t.id === activeMetric) ? activeMetric : ((activeMetricTabs[0]?.id as SensorTypeCode) || 'HC-SR04');

  useEffect(() => {
    if (activeDepositId) getReadings({ depositId: activeDepositId, sensorType: currentMetric, filter: activePeriod });
  }, [activeDepositId, currentMetric, activePeriod, getReadings]);

  const thresholdRows = [
    levelSensor && { label: 'Nivel', value: `${levelSensor.min_value ?? 0} - ${levelSensor.max_value ?? 100} %` },
    phSensor && { label: 'pH', value: `${phSensor.min_value ?? 0} - ${phSensor.max_value ?? 14} pH` },
    turbiditySensor && { label: 'Turbidez', value: `0 - ${turbiditySensor.max_value ?? 0} NTU` },
  ].filter((r): r is { label: string; value: string } => Boolean(r));

  const infoSections = [
    {
      title: 'Medidas',
      rows: [
        { label: 'Capacidad', value: currentDeposit?.capacity ? `${currentDeposit.capacity} L` : '-- L' },
        { label: 'Altura', value: currentDeposit?.installation_height ? `${currentDeposit.installation_height} cm` : '-- cm' },
        { label: 'Espacio del sensor', value: currentDeposit?.fill_gap ? `${currentDeposit.fill_gap} cm` : '-- cm' },
      ],
    },
    {
      title: 'Umbrales configurados',
      rows: thresholdRows.length > 0 ? thresholdRows : [{ label: 'Sensores', value: 'Sin sensores activos' }],
    },
  ];

  return (
    <section className={styles.dashboardPage}>
      <header className="page-header"><h2>Inicio</h2><p>Monitoreo y calidad del agua en tiempo real</p></header>

      <div className={styles.topBar}>
        <div className={styles.selectorGroup}>
          <p>Depósito de agua:</p>
          <select value={activeDepositId} onChange={(e) => setSelectedDepositId(e.target.value)} className="app-select font-semibold" aria-label="Seleccionar depósito" disabled={isDepositsLoading && deposits.length === 0}>
            {deposits.length === 0 ? (
              <option value="">{isDepositsLoading ? 'Cargando depósitos...' : 'Sin depósitos'}</option>
            ) : (
              deposits.map((d) => { const id = d.id || d._id || ''; return <option key={id} value={id}>{d.name}</option>; })
            )}
          </select>
        </div>
        <ButtonFormat variant="secondary" disabled={!activeDepositId} onClick={() => navigate(`/deposit/${activeDepositId}`)}><AppIcon.settings /> Gestionar depósito</ButtonFormat>
      </div>

      <div className={styles.dashboardGrid}>
        {isDepositsLoading && deposits.length === 0 ? (
          <>
            <div className={styles.overviewRow}>
              <DepositStatusCardSkeleton wideLayout />
              <ContainerFormat variant="primary">
                <div className={`skeleton-box ${styles.skCardTitle}`} />
                <div className="col-gap">
                  {[0, 1].map((sec) => (
                    <div key={sec} className={styles.infoGroup}>
                      <div className={`skeleton-box ${styles.skGroupTitle}`} />
                      {[0, 1, 2].map((row) => (
                        <div key={row} className={styles.infoRow}>
                          <span className={`skeleton-box ${styles.skLabel}`} />
                          <span className={`skeleton-box ${styles.skValue}`} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </ContainerFormat>
            </div>

            <div className={styles.detailsRow}>
              <ContainerFormat variant="primary" className={styles.historyCard}>
                <div className="row-between">
                  <div className={`skeleton-box ${styles.skGroupTitle}`} />
                  <div className="row-gap">
                    <div className={`skeleton-box ${styles.skTabs}`} />
                    <div className={`skeleton-box ${styles.skTabs}`} />
                  </div>
                </div>
                <div className={styles.chartWrap}><div className={`skeleton-box ${styles.chartSkeleton}`} /></div>
                <div className="row-end">
                  <ButtonFormat variant="secondary" disabled>Exportar CSV</ButtonFormat>
                  <ButtonFormat variant="primary" disabled>Generar reporte</ButtonFormat>
                </div>
              </ContainerFormat>

              <ContainerFormat variant="primary" className={styles.historyCard}>
                <div className={`skeleton-box ${styles.skMap}`} />
                <div className={`skeleton-box ${styles.skCoords}`} />
              </ContainerFormat>
            </div>
          </>
        ) : (
          <>
            {/* Fila 1: Resumen de métricas e información del depósito */}
            <div className={styles.overviewRow}>
              <DepositStatusCard title="Estado actual" deposit={currentDeposit} realTime={realTime} wideLayout />

              <ContainerFormat variant="primary">
                <h3>Información del depósito</h3>
                <div className="col-gap">
                  {infoSections.map((section) => (
                    <div key={section.title} className={styles.infoGroup}>
                      <h4>{section.title}</h4>
                      {section.rows.map((row) => (
                        <div key={row.label} className={styles.infoRow}><span>{row.label}</span><span className="font-semibold">{row.value}</span></div>
                      ))}
                    </div>
                  ))}
                </div>
              </ContainerFormat>
            </div>

            {/* Fila 2: Gráfico histórico y ubicación del depósito */}
            <div className={styles.detailsRow}>
              <ContainerFormat variant="primary" className={styles.historyCard}>
                <div className="row-between">
                  <h3>Historial</h3>
                  <div className="row-gap">
                    {activeMetricTabs.length > 0 && <TabBarFormat tabs={activeMetricTabs} activeTab={currentMetric} onChange={(id) => setActiveMetric(id as SensorTypeCode)} />}
                    <TabBarFormat tabs={PERIOD_TABS} activeTab={activePeriod} onChange={(id) => setActivePeriod(id as SensorFilter)} />
                  </div>
                </div>

                <div className={styles.chartWrap}>
                  {isReadingsLoading ? (
                    <div className={`skeleton-box ${styles.chartSkeleton}`} />
                  ) : (
                    <AreaChartFormat
                      color={SENSOR_COLORS[currentMetric]}
                      unit={SENSOR_UNITS[currentMetric]}
                      xLabel={activePeriod === 'Dia' ? 'Horas' : 'Días'}
                      data={readings}
                      dataKey="value"
                      xAxisKey={activePeriod === 'Dia' ? 'hour' : 'day'}
                      xFormatter={(val) => (activePeriod === 'Semana' ? WEEK_DAYS[Number(val)] : String(val))}
                      height="100%"
                    />
                  )}
                </div>

                <div className="row-end">
                  <ButtonFormat variant="secondary" disabled={!activeDepositId} onClick={() => navigate(`/deposit/${activeDepositId}?tab=reportes`)}>Exportar CSV</ButtonFormat>
                  <ButtonFormat variant="primary" disabled={!activeDepositId} onClick={() => navigate(`/deposit/${activeDepositId}?tab=reportes`)}>Generar reporte</ButtonFormat>
                </div>
              </ContainerFormat>

              <MapFormat latitude={currentDeposit?.latitude} longitude={currentDeposit?.longitude} name={currentDeposit?.name} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default DashboardPage;
