// Redondea a 1 decimal evitando imprecisiones de punto flotante.
export const roundTo1Decimal = (val: number): number => {
  if (typeof val !== 'number' || Number.isNaN(val)) return 0;
  return Math.round((val + Number.EPSILON) * 10) / 10;
};

// Formatea a máximo 1 decimal omitiendo .0 en números enteros.
export const formatCleanNumber = (val: number): string => {
  const rounded = roundTo1Decimal(val);
  return rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1);
};
