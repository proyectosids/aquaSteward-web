import { useState } from 'react';
import { ButtonFormat } from '../../../../core/components/button-format';
import { ContainerFormat } from '../../../../core/components/container-format';
import { SnackBarFormat } from '../../../../core/components/snack-bar-format';
import { TextFieldFormat } from '../../../../core/components/text-field-format';
import { AppIcon } from '../../../../core/theme/app_icon';
import { AppValidators } from '../../../../core/utils/app_validators';
import { roundTo1Decimal } from '../../../../core/utils/number_format';
import type { CreateDepositDto } from '../../data/models/deposit.dto';
import type { AlertRule, Deposit } from '../../domain/entities/deposit.entity';
import { DEPOSIT_FIELDS, SENSOR_RANGES, type SensorTypeCode } from '../types/dashboard.types';
import styles from '../pages/details_deposit-page.module.css';

type FormKey = typeof DEPOSIT_FIELDS[number]['key'] | 'latitude' | 'longitude' | 'ip';
interface SensorForm { state: boolean; rules: AlertRule[]; }
interface DepositFormData extends Record<FormKey, string> { sensors: Record<SensorTypeCode, SensorForm>; }

export interface DepositFormProps {
  initialDeposit?: Deposit;
  submitLabel: string;
  isLoading: boolean;
  error?: string | null;
  onSubmit: (dto: CreateDepositDto) => Promise<boolean | Deposit | null>;
}

const HINTS: Record<typeof DEPOSIT_FIELDS[number]['key'], string> = { name: 'Nombre para identificar tu depósito.', capacity: 'Rango: 0 - 100000 L', installation_height: 'Rango: 0 - 1000 cm', fill_gap: 'Rango: 0 - 100 cm' };
const SENSOR_CODES = Object.keys(SENSOR_RANGES) as SensorTypeCode[];
const DEFAULT_RULES: Record<SensorTypeCode, AlertRule[]> = {
  'HC-SR04': [{ condition: 'eq', value: 10 }, { condition: 'eq', value: 90 }],
  'PH-4502C': [{ condition: 'eq', value: 6.5 }, { condition: 'eq', value: 8.5 }],
  'TS300B': [{ condition: 'eq', value: 5 }, { condition: 'eq', value: 100 }],
};
const SENSOR_META: Record<SensorTypeCode, { label: string; active: string; icon: (a: boolean) => React.ReactNode }> = {
  'HC-SR04': { label: 'Sensor de nivel', active: styles.sensorActiveLevel, icon: (a) => <AppIcon.waterDrop color={a ? 'var(--color-parameter-aqua)' : 'var(--color-text-secondary)'} /> },
  'PH-4502C': { label: 'Sensor de pH', active: styles.sensorActivePh, icon: (a) => <AppIcon.ph color={a ? 'var(--color-parameter-ph)' : 'var(--color-text-secondary)'} /> },
  'TS300B': { label: 'Sensor de turbidez', active: styles.sensorActiveTurbidity, icon: (a) => <AppIcon.water color={a ? 'var(--color-parameter-turbidity)' : 'var(--color-text-secondary)'} /> },
};

const sortRules = (rules: AlertRule[]): AlertRule[] =>
  [...rules].map((r) => ({ ...r, value: roundTo1Decimal(r.value) })).sort((a, b) => a.value - b.value);

const dedupeAndSortRules = (rules: AlertRule[]): AlertRule[] => {
  const seen = new Set<number>();
  return sortRules(rules).filter((r) => {
    if (seen.has(r.value)) return false;
    seen.add(r.value);
    return true;
  });
};

const initRules = (c: SensorTypeCode, s?: Deposit['sensors'] extends (infer U)[] | undefined ? U : never): AlertRule[] => {
  if (s?.alert_rules && s.alert_rules.length > 0) return dedupeAndSortRules(s.alert_rules);
  if (s) {
    const derived: AlertRule[] = [];
    if (s.min_value != null) derived.push({ condition: 'lte', value: s.min_value });
    if (s.max_value != null) derived.push({ condition: 'gte', value: s.max_value });
    if (derived.length > 0) return dedupeAndSortRules(derived);
  }
  return sortRules(DEFAULT_RULES[c]);
};

const initForm = (d?: Deposit): DepositFormData => ({
  name: d?.name || '', ip: d?.ip || '',
  capacity: String(d?.capacity ?? 1000), installation_height: String(d?.installation_height ?? 120), fill_gap: String(d?.fill_gap ?? 10),
  latitude: d?.latitude != null ? String(d.latitude) : '', longitude: d?.longitude != null ? String(d.longitude) : '',
  sensors: Object.fromEntries(SENSOR_CODES.map((c) => {
    const s = d?.sensors?.find((x) => x.type === c);
    return [c, { state: s?.state ?? true, rules: initRules(c, s) }];
  })) as Record<SensorTypeCode, SensorForm>,
});

// Formulario modular de depósito separado en tarjetas ContainerFormat
export function DepositForm({ initialDeposit, submitLabel, isLoading, error, onSubmit }: DepositFormProps) {
  const [form, setForm] = useState<DepositFormData>(() => initForm(initialDeposit));
  const [notice, setNotice] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const setField = (key: FormKey, val: string) => setForm((f) => ({ ...f, [key]: val }));
  const setSensor = (c: SensorTypeCode, patch: Partial<SensorForm>) => setForm((f) => ({ ...f, sensors: { ...f.sensors, [c]: { ...f.sensors[c], ...patch } } }));

  const handleLocate = () => localStorage.getItem('pref_location') === 'false'
    ? setNotice({ message: 'Activa el permiso de ubicación en tu Perfil.', type: 'error' })
    : navigator.geolocation?.getCurrentPosition(
      ({ coords }) => setForm((f) => ({ ...f, latitude: coords.latitude.toFixed(6), longitude: coords.longitude.toFixed(6) })),
      () => setNotice({ message: 'No fue posible acceder a tu ubicación actual.', type: 'error' }),
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!SENSOR_CODES.some((c) => form.sensors[c].state)) return setNotice({ message: 'Activa al menos un sensor.', type: 'error' });
    if (!form.latitude || !form.longitude) return setNotice({ message: 'Obtén la ubicación del depósito antes de guardar.', type: 'error' });
    const ok = await onSubmit({
      name: form.name.trim(), ip: form.ip.trim() || undefined,
      capacity: Number(form.capacity), installation_height: Number(form.installation_height), fill_gap: Number(form.fill_gap),
      latitude: Number(form.latitude), longitude: Number(form.longitude),
      sensors: SENSOR_CODES.map((c) => {
        const rules = dedupeAndSortRules(form.sensors[c].rules);
        const ltes = rules.filter((r) => r.condition === 'lte').map((r) => r.value);
        const gtes = rules.filter((r) => r.condition === 'gte').map((r) => r.value);
        return {
          type: c, unit: SENSOR_RANGES[c].unit, state: form.sensors[c].state,
          min_value: c !== 'TS300B' && ltes.length > 0 ? Math.min(...ltes) : undefined,
          max_value: gtes.length > 0 ? Math.max(...gtes) : SENSOR_RANGES[c].max,
          alert_rules: rules,
        };
      }),
    });
    if (ok) setNotice({ message: 'Información guardada correctamente.', type: 'success' });
  };

  return (
    <form onSubmit={handleSubmit} className="col-gap">
      {(notice || error) && <SnackBarFormat message={error || notice!.message} type={error ? 'error' : notice!.type} />}

      <ContainerFormat variant="primary">
        <h3>Información del kit y medidas</h3>
        <p>Valores necesarios para identificar tu kit y calcular el nivel del depósito.</p>
        <div className={styles.formGrid}>
          {DEPOSIT_FIELDS.map((f) => (
            <TextFieldFormat key={f.key} label={f.label} type={f.type} min={f.type === 'number' ? 0 : undefined} value={form[f.key]} onChange={(e) => setField(f.key, e.target.value)} validator={f.type === 'number' ? AppValidators.validateNumber : AppValidators.validateRequired} helperText={HINTS[f.key]} required />
          ))}
          <TextFieldFormat label="Dirección MAC del kit" value={form.ip} onChange={(e) => setField('ip', e.target.value)} validator={AppValidators.validateMac} placeholder="Ej: D4:8A:FC:A5:B0:D4" helperText="Código único impreso en el dispositivo." required />
        </div>
      </ContainerFormat>

      <ContainerFormat variant="primary">
        <div className="col-gap">
          <div><h3>Sensores instalados</h3><p>Selecciona los sensores que tiene tu kit. Solo recibirás las mediciones y notificaciones de los sensores activos.</p></div>
          <div className={styles.sensorToggles}>
            {SENSOR_CODES.map((c) => {
              const active = form.sensors[c].state;
              return <button key={c} type="button" onClick={() => setSensor(c, { state: !active })} className={`${styles.sensorBtn} ${active ? SENSOR_META[c].active : ''}`}>{SENSOR_META[c].icon(active)}<span>{SENSOR_META[c].label}</span></button>;
            })}
          </div>
        </div>
      </ContainerFormat>

      <ContainerFormat variant="primary">
        <div className="col-gap">
          <div><h3>Alertas</h3><p>Edita las alertas predeterminadas o agrega hasta 4 valores exactos por sensor.</p></div>
          {SENSOR_CODES.filter((c) => form.sensors[c].state).map((c) => {
            const r = SENSOR_RANGES[c], s = form.sensors[c];
            const clamp = (v: number) => roundTo1Decimal(Math.max(r.min, Math.min(r.max, Number.isNaN(v) ? r.min : v)));
            return (
              <div key={c} className={styles.sensorRow}>
                <span className="font-semibold">{r.name} ({r.unit})</span>
                <div className={styles.alertPills}>
                  {s.rules.map((rule, idx) => (
                    <div key={`${c}-rule-${idx}`} className={styles.alertPill}>
                      <input
                        type="number"
                        className={styles.alertInput}
                        min={r.min}
                        max={r.max}
                        step={r.step}
                        value={rule.value}
                        onChange={(e) => setSensor(c, { rules: s.rules.map((x, i) => (i === idx ? { condition: 'eq', value: clamp(Number(e.target.value)) } : x)) })}
                        onBlur={() => setSensor(c, { rules: sortRules(s.rules) })}
                        aria-label={`Valor alerta ${r.name} ${idx + 1}`}
                      />
                      <span className={styles.alertUnit}>{r.unit}</span>
                      <button
                        type="button"
                        className={styles.alertRemove}
                        onClick={() => setSensor(c, { rules: s.rules.filter((_, i) => i !== idx) })}
                        aria-label={`Eliminar alerta ${r.name} ${idx + 1}`}
                      >
                        <AppIcon.cancelCircle />
                      </button>
                    </div>
                  ))}
                  {s.rules.length < 4 && (
                    <button
                      type="button"
                      className={styles.alertAddPill}
                      onClick={() => setSensor(c, { rules: sortRules([...s.rules, { condition: 'eq', value: c === 'TS300B' ? r.max : r.defaultMin }]) })}
                    >
                      <AppIcon.add />
                      <span>Agregar alerta</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ContainerFormat>

      <ContainerFormat variant="primary">
        <div className="row-between">
          <div className="col-gap">
            <div>
              <h3>Ubicación del depósito</h3>
              <p>Guarda las coordenadas geográficas del depósito para visualizarlo en el mapa.</p>
            </div>
            <p className="font-semibold">{form.latitude && form.longitude ? `Ubicación establecida: ${form.latitude}, ${form.longitude}` : 'Sin ubicación establecida'}</p>
          </div>
          <ButtonFormat type="button" variant="secondary" onClick={handleLocate}><AppIcon.location /> Obtener mi ubicación</ButtonFormat>
        </div>
      </ContainerFormat>

      <div className="row-end"><ButtonFormat type="submit" variant="primary" isLoading={isLoading}>{submitLabel}</ButtonFormat></div>
    </form>
  );
}

export default DepositForm;
