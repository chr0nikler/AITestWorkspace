import { Unit } from '@prisma/client';

export const UNIT_LABEL: Record<Unit, string> = {
  COUNT: 'count',
  G: 'g',
  KG: 'kg',
  OZ: 'oz',
  LB: 'lb',
  ML: 'ml',
  L: 'l',
};

export const UNIT_OPTIONS: Array<{ value: Unit; label: string }> = (Object.keys(UNIT_LABEL) as Unit[]).map(
  (u) => ({ value: u, label: UNIT_LABEL[u] }),
);
