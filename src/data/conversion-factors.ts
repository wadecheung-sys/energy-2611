/**
 * 系统管理 · 折算系数
 * ----------------------------------------------------------------
 * 统一以电能 kWh 为折算基准：X [能源]（单位 U） → Y 电力（kWh）。
 * X、Y 由用户在页面录入，单位折算电量 = Y / X（kWh / U）。
 * 以电量为中介即可完成任意两类能源之间的互算。
 */
import { reactive } from 'vue';

export const CONVERT_CATEGORIES = ['全部', '电力', '油品', '燃气', '燃煤', '热力', '水', '耗能工质', '绿电'] as const;
export type ConvertCategory = (typeof CONVERT_CATEGORIES)[number];
export type FactorCategory = Exclude<ConvertCategory, '全部'>;

export interface ConversionFactor {
  id: string;
  /** 能源品种名称 */
  energy: string;
  /** 介质分类 */
  category: FactorCategory;
  /** 该能源的计量单位 */
  unit: string;
  /** X：用户填写的基准用量 */
  x: number;
  /** Y：用户填写的折合电量，单位 kWh */
  y: number;
  status: '启用' | '停用';
  updated: string;
  order: number;
}

/** 初始折算关系：X 用量 → Y 电力(kWh)，X / Y 均可在页面修改 */
const INITIAL: ConversionFactor[] = [
  { id: 'f01', energy: '电力', category: '电力', unit: 'kWh', x: 1, y: 1, status: '启用', updated: '2026-12-01 09:12', order: 1 },
  { id: 'f02', energy: '汽油', category: '油品', unit: 'L', x: 10, y: 95, status: '启用', updated: '2026-12-01 09:15', order: 2 },
  { id: 'f03', energy: '柴油', category: '油品', unit: 'L', x: 10, y: 99, status: '启用', updated: '2026-12-01 09:18', order: 3 },
  { id: 'f04', energy: '燃料油', category: '油品', unit: 'kg', x: 10, y: 116, status: '启用', updated: '2026-12-01 09:21', order: 4 },
  { id: 'f05', energy: '煤油', category: '油品', unit: 'L', x: 10, y: 96, status: '停用', updated: '2026-12-01 09:24', order: 5 },
  { id: 'f06', energy: '天然气', category: '燃气', unit: 'm³', x: 10, y: 108, status: '启用', updated: '2026-12-02 10:06', order: 6 },
  { id: 'f07', energy: '液化石油气', category: '燃气', unit: 'kg', x: 10, y: 139, status: '启用', updated: '2026-12-02 10:09', order: 7 },
  { id: 'f08', energy: '焦炉煤气', category: '燃气', unit: 'm³', x: 10, y: 49, status: '停用', updated: '2026-12-02 10:12', order: 8 },
  { id: 'f09', energy: '原煤', category: '燃煤', unit: 'kg', x: 100, y: 581, status: '启用', updated: '2026-12-02 14:31', order: 9 },
  { id: 'f10', energy: '焦炭', category: '燃煤', unit: 'kg', x: 100, y: 814, status: '启用', updated: '2026-12-02 14:35', order: 10 },
  { id: 'f11', energy: '外购蒸汽', category: '热力', unit: 't', x: 1, y: 767, status: '启用', updated: '2026-12-03 08:44', order: 11 },
  { id: 'f12', energy: '新水', category: '水', unit: 't', x: 10, y: 7, status: '启用', updated: '2026-12-03 08:48', order: 12 },
  { id: 'f13', energy: '压缩空气', category: '耗能工质', unit: 'm³', x: 100, y: 11, status: '启用', updated: '2026-12-03 08:51', order: 13 },
  { id: 'f14', energy: '外购绿电', category: '绿电', unit: 'kWh', x: 1, y: 1, status: '启用', updated: '2026-12-03 09:02', order: 14 }
];

export const factorStore = reactive<{ list: ConversionFactor[]; seq: number }>({
  list: INITIAL.map(f => ({ ...f })),
  seq: 100
});

function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 单位折算电量 = Y / X（kWh / 计量单位） */
export function unitKwh(f: ConversionFactor): number {
  return f.x > 0 ? f.y / f.x : 0;
}

/** 能源用量 → 等效电量 kWh */
export function toKwh(f: ConversionFactor, amount: number): number {
  return amount * unitKwh(f);
}

/** 等效电量 kWh → 能源用量 */
export function fromKwh(f: ConversionFactor, kwh: number): number {
  const u = unitKwh(f);
  return u > 0 ? kwh / u : 0;
}

export function fmtNum(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '0';
  return Number(n.toFixed(digits)).toLocaleString('zh-CN', { maximumFractionDigits: digits });
}

export function addFactor(input: Omit<ConversionFactor, 'id' | 'updated' | 'order'>): ConversionFactor {
  factorStore.seq += 1;
  const item: ConversionFactor = {
    ...input,
    id: 'f' + factorStore.seq,
    updated: nowStamp(),
    order: factorStore.list.length + 1
  };
  factorStore.list.push(item);
  return item;
}

export function updateFactor(id: string, patch: Partial<ConversionFactor>): void {
  const row = factorStore.list.find(f => f.id === id);
  if (row) Object.assign(row, patch, { updated: nowStamp() });
}

export function removeFactor(id: string): void {
  const i = factorStore.list.findIndex(f => f.id === id);
  if (i >= 0) factorStore.list.splice(i, 1);
}

export function toggleFactor(id: string): void {
  const row = factorStore.list.find(f => f.id === id);
  if (row) {
    row.status = row.status === '启用' ? '停用' : '启用';
    row.updated = nowStamp();
  }
}
