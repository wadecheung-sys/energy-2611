/**
 * 双碳管理 · 碳排放因子管理
 * ----------------------------------------------------------------
 * 内置国家标准与交通运输部港口行业碳因子库。
 * 因子含义：单位活动数据产生的碳排放量（tCO₂ / 计量单位），
 * 用于把电 / 油 / 气 / 水等能源消耗量核算为碳排放 —— 用量 × 因子 = 碳排放量。
 * 《系统模块》：内置国标、交通运输部的港口行业碳因子库，支持手动修改更新。
 *
 * carbonFactorStore 为 reactive 单例：编辑因子、启停、增删后，
 * 本期碳排放、KPI、底部统计与换算试算结果即时重算（会话内有效，恢复内置库可还原）。
 */
import { reactive } from 'vue';
import { hash32, range, pad2 } from '@/data/org-energy';

export const CF_CATEGORIES = ['全部', '电力', '油品', '气体', '水', '绿电', '港口行业'] as const;
export type CfCategory = (typeof CF_CATEGORIES)[number];
export type CfMedium = Exclude<CfCategory, '全部'>;

export const CF_SOURCE_TYPES = ['全部来源', '国家标准', '交通运输部港口行业'] as const;
export type CfSourceType = (typeof CF_SOURCE_TYPES)[number];
export type CfSourceKind = Exclude<CfSourceType, '全部来源'>;

export interface CarbonFactor {
  id: string;
  /** 排放源 / 能源品种 */
  name: string;
  category: CfMedium;
  /** 活动数据名称（如外购电量、柴油消耗量） */
  activity: string;
  /** 计量单位 */
  unit: string;
  /** 排放因子，tCO₂ / 计量单位 */
  factor: number;
  sourceKind: CfSourceKind;
  /** 标准出处 */
  source: string;
  /** 更新 / 生效日期 */
  effective: string;
  status: '启用' | '停用';
  /** 内置库条目不可删除，可修改；自定义条目可删除 */
  builtin: boolean;
  /** 本期活动数据基准量（用于确定性生成） */
  base: number;
}

const GB = '国家标准';
const MOT = '交通运输部港口行业';

/** 内置因子库：国家标准（生态环境部 / 国家温室气体清单 / 地方指南）+ 交通运输部港口行业指南 */
export const BUILTIN_CARBON_FACTORS: CarbonFactor[] = [
  { id: 'cf01', name: '电网电力（全国平均）', category: '电力', activity: '外购电量', unit: 'MWh', factor: 0.5568, sourceKind: GB, source: '国家生态环境部 · 2021 年度全国电力平均排放因子', effective: '2026-01-10', status: '启用', builtin: true, base: 12800 },
  { id: 'cf02', name: '华北区域电网', category: '电力', activity: '外购电量', unit: 'MWh', factor: 0.7374, sourceKind: GB, source: '国家生态环境部 · 区域电网排放因子', effective: '2026-01-10', status: '启用', builtin: true, base: 3600 },
  { id: 'cf03', name: '外购绿电（绿证抵扣）', category: '电力', activity: '绿电购入量', unit: 'MWh', factor: 0.0, sourceKind: GB, source: '绿证抵扣 · 外购绿电不计排放', effective: '2026-01-10', status: '启用', builtin: true, base: 4200 },
  { id: 'cf04', name: '柴油', category: '油品', activity: '柴油消耗量', unit: 't', factor: 3.0959, sourceKind: GB, source: '国家温室气体清单指南（缺省值）', effective: '2026-01-10', status: '启用', builtin: true, base: 860 },
  { id: 'cf05', name: '汽油', category: '油品', activity: '汽油消耗量', unit: 't', factor: 2.9254, sourceKind: GB, source: '国家温室气体清单指南（缺省值）', effective: '2026-01-10', status: '启用', builtin: true, base: 135 },
  { id: 'cf06', name: '燃料油', category: '油品', activity: '燃料油消耗量', unit: 't', factor: 3.1705, sourceKind: GB, source: '国家温室气体清单指南（缺省值）', effective: '2026-01-10', status: '启用', builtin: true, base: 96 },
  { id: 'cf07', name: '天然气', category: '气体', activity: '天然气消耗量', unit: '万m³', factor: 21.622, sourceKind: GB, source: '国家温室气体清单指南（缺省值）', effective: '2026-01-10', status: '启用', builtin: true, base: 38 },
  { id: 'cf08', name: '液化石油气', category: '气体', activity: '液化石油气消耗量', unit: 't', factor: 3.1013, sourceKind: GB, source: '国家温室气体清单指南（缺省值）', effective: '2026-01-10', status: '启用', builtin: true, base: 42 },
  { id: 'cf09', name: '自来水', category: '水', activity: '自来水消耗量', unit: '万t', factor: 9.1, sourceKind: GB, source: '地方温室气体核算指南（缺省值）', effective: '2026-01-10', status: '启用', builtin: true, base: 27 },
  { id: 'cf10', name: '自发绿电（光伏 / 风电）', category: '绿电', activity: '绿电发电量', unit: 'MWh', factor: -0.5568, sourceKind: GB, source: '按电网电力排放因子等量扣减', effective: '2026-01-10', status: '启用', builtin: true, base: 3900 },
  { id: 'cf11', name: '港口机械用柴油', category: '港口行业', activity: '港机柴油消耗量', unit: 't', factor: 3.0959, sourceKind: MOT, source: '交通运输部港口行业温室气体排放核算指南', effective: '2026-01-10', status: '启用', builtin: true, base: 720 },
  { id: 'cf12', name: '岸电替代船用燃油', category: '港口行业', activity: '替代油量', unit: 't', factor: 3.114, sourceKind: MOT, source: '交通运输部港口行业温室气体排放核算指南', effective: '2026-01-10', status: '启用', builtin: true, base: 210 },
  { id: 'cf13', name: '装卸生产单位吞吐量基准', category: '港口行业', activity: '吞吐量', unit: '万TEU', factor: 2.6, sourceKind: MOT, source: '交通运输部港口行业温室气体排放核算指南', effective: '2026-01-10', status: '启用', builtin: true, base: 46 },
  { id: 'cf14', name: '港作集卡 / 叉车用柴油', category: '港口行业', activity: '流动机械柴油消耗量', unit: 't', factor: 3.0959, sourceKind: MOT, source: '交通运输部港口行业温室气体排放核算指南', effective: '2026-01-10', status: '启用', builtin: true, base: 340 }
];

function cloneBuiltins(): CarbonFactor[] {
  return BUILTIN_CARBON_FACTORS.map(f => ({ ...f }));
}

/** 共享单例：因子库配置（会话内有效） */
export const carbonFactorStore = reactive({
  list: cloneBuiltins() as CarbonFactor[],
  refresh: 0
});

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function setFactor(id: string, value: number) {
  const hit = carbonFactorStore.list.find(f => f.id === id);
  if (!hit || !Number.isFinite(value)) return;
  hit.factor = Math.round(value * 10000) / 10000;
  hit.effective = today();
}

export function toggleFactor(id: string) {
  const hit = carbonFactorStore.list.find(f => f.id === id);
  if (hit) hit.status = hit.status === '启用' ? '停用' : '启用';
}

export interface NewFactorInput {
  name: string;
  category: CfMedium;
  activity: string;
  unit: string;
  factor: number;
  sourceKind: CfSourceKind;
  source: string;
  base: number;
}

export function addFactor(input: NewFactorInput): boolean {
  const name = String(input.name || '').trim();
  if (!name) return false;
  const factor = Number(input.factor);
  if (!Number.isFinite(factor)) return false;
  const seq = carbonFactorStore.list.length + 1;
  carbonFactorStore.list.push({
    id: `cf-custom-${Date.now()}-${seq}`,
    name,
    category: input.category,
    activity: String(input.activity || '').trim() || '消耗量',
    unit: String(input.unit || '').trim() || 't',
    factor: Math.round(factor * 10000) / 10000,
    sourceKind: input.sourceKind,
    source: String(input.source || '').trim() || (input.sourceKind === MOT ? '交通运输部港口行业温室气体排放核算指南' : '国家温室气体清单指南'),
    effective: today(),
    status: '启用',
    builtin: false,
    base: Number.isFinite(Number(input.base)) && Number(input.base) > 0 ? Number(input.base) : 100
  });
  return true;
}

export function removeFactor(id: string) {
  const i = carbonFactorStore.list.findIndex(f => f.id === id);
  if (i >= 0 && !carbonFactorStore.list[i].builtin) carbonFactorStore.list.splice(i, 1);
}

export function resetFactors() {
  carbonFactorStore.list.splice(0, carbonFactorStore.list.length, ...cloneBuiltins());
  carbonFactorStore.refresh += 1;
}

export function recalcFactors() {
  carbonFactorStore.refresh += 1;
}

/** 本期活动数据（确定性：条目 + 统计期 + 刷新序号） */
export function activityOf(id: string, base: number, year: number, month: number, refresh: number): number {
  const seed = hash32(`carbon|${id}|${year}|${pad2(month)}|${refresh}`);
  const ratio = 0.85 + range(seed, 0, 0.32);
  return Math.round(base * ratio * 10) / 10;
}

/** 用量 × 因子 = 碳排放量（tCO₂）；停用或负值为减排/不参与 */
export function toCarbon(amount: number, factor: number): number {
  return Math.round(amount * factor * 1000) / 1000;
}

export function fmtNum(n: number, digits = 3): string {
  return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: digits });
}
