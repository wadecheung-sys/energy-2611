/**
 * 节能分析 · 节能潜力诊断 / 节能成效评估
 * ----------------------------------------------------------------
 * 组织维度沿用集团-分公司-单位-班组四级架构；
 * 数值按「条目 + 统计期 + 刷新序号」确定性生成，统计期切换与刷新都会变化。
 */
import { orgPath, hash32, range, pad2 } from './org-energy';

/* ------------------------------------------------------------------ */
/* 一、节能潜力诊断                                                     */
/* ------------------------------------------------------------------ */

export const POTENTIAL_DOMAINS = ['全部', '电节能', '水节能', '重点设备', '单耗异常', '运行优化'] as const;
export type PotentialDomain = (typeof POTENTIAL_DOMAINS)[number];
export type PotentialPriority = '高' | '中' | '低';

interface PotentialTpl {
  id: string;
  name: string;
  domain: Exclude<PotentialDomain, '全部'>;
  orgId: string;
  metric: string;
  unit: string;
  curMin: number;
  curMax: number;
  baseMin: number;
  baseMax: number;
  measure: string;
}

const POTENTIAL_TPLS: PotentialTpl[] = [
  {
    id: 'p01', name: '卸船机空载时长偏高', domain: '重点设备', orgId: 'b1-u1-t1',
    metric: '空载时长', unit: 'h/班', curMin: 2.4, curMax: 4.9, baseMin: 0.8, baseMax: 1.2,
    measure: '接入作业指令联动空载判定，超时自动断电；优化舱口与车队衔接节拍'
  },
  {
    id: 'p02', name: '功率因数低于考核值', domain: '电节能', orgId: 'b2-u1-t2',
    metric: '功率因数', unit: '', curMin: 0.78, curMax: 0.9, baseMin: 0.95, baseMax: 0.98,
    measure: '核算无功缺口并分组投切补偿电容，将功率因数稳定在 0.95 以上'
  },
  {
    id: 'p03', name: '上下级水表差损异常', domain: '水节能', orgId: 'b4-u1-t1',
    metric: '管网差损率', unit: '%', curMin: 6.5, curMax: 13.8, baseMin: 2, baseMax: 3.2,
    measure: '分区夜间最小流量监测，定位漏点并复核二级表计，排查跑冒滴漏'
  },
  {
    id: 'p04', name: '单吨能耗偏离基准', domain: '单耗异常', orgId: 'b2-u2-t1',
    metric: '单吨能耗', unit: 'kWh/TEU', curMin: 3.3, curMax: 4.7, baseMin: 2.5, baseMax: 2.9,
    measure: '按船型与作业量建立分组基准，识别高单耗班次并复核计量边界'
  },
  {
    id: 'p05', name: '皮带机空载运行损耗', domain: '重点设备', orgId: 'b3-u1-t2',
    metric: '空载时长', unit: 'h/班', curMin: 2.1, curMax: 4.4, baseMin: 0.7, baseMax: 1.1,
    measure: '实施顺煤流启动与逆煤流停机，增加无料延时停机控制'
  },
  {
    id: 'p06', name: '重点回路谐波附加损耗', domain: '电节能', orgId: 'b1-u2-t1',
    metric: '谐波畸变率', unit: '%', curMin: 6.2, curMax: 12.4, baseMin: 4, baseMax: 5,
    measure: '在变频集中回路加装有源滤波，按负载率动态调整治理容量'
  },
  {
    id: 'p07', name: '变压器长期轻载运行', domain: '电节能', orgId: 'b1-u1-t2',
    metric: '负载率', unit: '%', curMin: 21, curMax: 38, baseMin: 55, baseMax: 70,
    measure: '按季节负荷切换运行台数，退出轻载变压器以降低空载损耗'
  },
  {
    id: 'p08', name: '门机待机能耗偏高', domain: '重点设备', orgId: 'b2-u1-t1',
    metric: '待机功率', unit: 'kW', curMin: 38, curMax: 82, baseMin: 12, baseMax: 20,
    measure: '加装待机断电与辅助系统休眠控制，设定无动作 10 分钟自动降载'
  },
  {
    id: 'p09', name: '谷电占比低于计划', domain: '运行优化', orgId: 'b3-u2-t1',
    metric: '谷电占比', unit: '%', curMin: 17, curMax: 28, baseMin: 35, baseMax: 45,
    measure: '将可平移作业排至谷段，编制分时用电调度计划并纳入班组考核'
  },
  {
    id: 'p10', name: '非作业时段照明待机', domain: '运行优化', orgId: 'b4-u2-t2',
    metric: '待机功率', unit: 'kW', curMin: 44, curMax: 91, baseMin: 12, baseMax: 22,
    measure: '堆场照明分区分时控制，加装人员车辆感应与照度联动'
  },
  {
    id: 'p11', name: '循环水系统漏损', domain: '水节能', orgId: 'b3-u2-t2',
    metric: '补水率', unit: '%', curMin: 5.8, curMax: 11.6, baseMin: 1.8, baseMax: 3,
    measure: '核对补水量与排污量，检修阀门内漏与换热器渗漏'
  },
  {
    id: 'p12', name: '泊位区域能耗偏离基准', domain: '单耗异常', orgId: 'b1-u2-t2',
    metric: '区域单耗', unit: 'kWh/TEU', curMin: 3.4, curMax: 4.9, baseMin: 2.6, baseMax: 3,
    measure: '按泊位核对设备配比与作业时长，调整岸桥与水平运输协同'
  }
];

export interface PotentialItem {
  id: string;
  name: string;
  domain: Exclude<PotentialDomain, '全部'>;
  org: string;
  metric: string;
  unit: string;
  current: number;
  baseline: number;
  deviation: number;
  savingTce: number;
  costWan: number;
  carbon: number;
  priority: PotentialPriority;
  status: '待整改' | '整改中' | '已闭环';
  measure: string;
}

/** 折标与碳排换算系数 */
export const TCE_PRICE_WAN = 0.28;
export const TCE_CARBON = 2.45;

export function buildPotentials(year: number, month: number, refresh: number): PotentialItem[] {
  const list: PotentialItem[] = POTENTIAL_TPLS.map(t => {
    const seed = hash32(`${t.id}|${year}|${pad2(month)}|${refresh}`);
    const current = range(seed, t.curMin, t.curMax);
    const baseline = range(hash32(`${t.id}|base|${year}|${pad2(month)}|${refresh}`), t.baseMin, t.baseMax);
    const deviation = ((current - baseline) / baseline) * 100;
    const savingTce = Math.round(range(hash32(`${t.id}|save|${year}|${pad2(month)}|${refresh}`), 60, 420));
    const costWan = Math.round(savingTce * TCE_PRICE_WAN * 10) / 10;
    const carbon = Math.round(savingTce * TCE_CARBON * 10) / 10;
    const bucket = (seed >>> 5) % 10;
    const status = bucket < 3 ? '已闭环' : bucket < 7 ? '整改中' : '待整改';
    return {
      id: t.id,
      name: t.name,
      domain: t.domain,
      org: orgPath(t.orgId).slice(1).join(' · '),
      metric: t.metric,
      unit: t.unit,
      current: Math.round(current * 100) / 100,
      baseline: Math.round(baseline * 100) / 100,
      deviation: Math.round(deviation * 10) / 10,
      savingTce,
      costWan,
      carbon,
      priority: '低',
      status,
      measure: t.measure
    };
  });
  list.sort((a, b) => b.savingTce - a.savingTce);
  const hi = Math.ceil(list.length * 0.25);
  const mid = Math.ceil(list.length * 0.65);
  list.forEach((r, i) => { r.priority = i < hi ? '高' : i < mid ? '中' : '低'; });
  return list;
}

/* ------------------------------------------------------------------ */
/* 二、节能成效评估                                                     */
/* ------------------------------------------------------------------ */

export const EFFECT_PERIODS = ['月', '季', '年'] as const;
export type EffectPeriod = (typeof EFFECT_PERIODS)[number];

export const YEAR_TARGET_TCE = 12000;

interface MeasureTpl {
  id: string;
  name: string;
  type: '设备改造' | '工艺优化' | '管理措施' | '绿电替代';
  orgId: string;
  startMonth: number;
  investWan: number;
  annualTceBase: number;
}

const MEASURE_TPLS: MeasureTpl[] = [
  { id: 'm01', name: '1# 变电所无功补偿改造', type: '设备改造', orgId: 'b2-u1', startMonth: 1, investWan: 86, annualTceBase: 520 },
  { id: 'm02', name: '卸船机空载自动断电', type: '工艺优化', orgId: 'b1-u1', startMonth: 2, investWan: 42, annualTceBase: 610 },
  { id: 'm03', name: '堆场照明分区分时控制', type: '设备改造', orgId: 'b4-u2', startMonth: 2, investWan: 58, annualTceBase: 340 },
  { id: 'm04', name: '皮带机顺煤流启停联动', type: '工艺优化', orgId: 'b3-u1', startMonth: 3, investWan: 36, annualTceBase: 480 },
  { id: 'm05', name: '港区管网漏点治理', type: '设备改造', orgId: 'b4-u1', startMonth: 3, investWan: 74, annualTceBase: 290 },
  { id: 'm06', name: '谷段作业调度计划', type: '管理措施', orgId: 'b3-u2', startMonth: 4, investWan: 8, annualTceBase: 430 },
  { id: 'm07', name: '变压器经济运行方式调整', type: '管理措施', orgId: 'b1-u1', startMonth: 5, investWan: 12, annualTceBase: 380 },
  { id: 'm08', name: '门机辅助系统休眠控制', type: '设备改造', orgId: 'b2-u1', startMonth: 6, investWan: 64, annualTceBase: 400 },
  { id: 'm09', name: '分布式光伏自发自用扩容', type: '绿电替代', orgId: 'b2-u2', startMonth: 7, investWan: 320, annualTceBase: 880 },
  { id: 'm10', name: '单耗基准对标与班组考核', type: '管理措施', orgId: 'b1-u2', startMonth: 8, investWan: 6, annualTceBase: 260 }
];

export interface MeasureItem {
  id: string;
  name: string;
  type: MeasureTpl['type'];
  org: string;
  start: string;
  investWan: number;
  annualTce: number;
  annualCostWan: number;
  payback: number;
  status: '已闭环' | '实施中' | '待立项';
}

export function buildMeasures(year: number, refresh: number): MeasureItem[] {
  return MEASURE_TPLS.map(t => {
    const seed = hash32(`${t.id}|${year}|${refresh}`);
    const annualTce = Math.round(range(seed, t.annualTceBase * 0.8, t.annualTceBase * 1.25));
    const annualCostWan = Math.round(annualTce * TCE_PRICE_WAN * 10) / 10;
    const payback = Math.max(3, Math.round(t.investWan / (annualCostWan / 12)));
    const bucket = (seed >>> 4) % 10;
    const status = bucket < 5 ? '已闭环' : bucket < 8 ? '实施中' : '待立项';
    return {
      id: t.id,
      name: t.name,
      type: t.type,
      org: orgPath(t.orgId).slice(1).join(' · '),
      start: `${year} 年 ${t.startMonth} 月`,
      investWan: t.investWan,
      annualTce,
      annualCostWan,
      payback,
      status
    };
  });
}

export interface MonthlyPoint {
  month: number;
  label: string;
  target: number;
  actual: number;
  cumTarget: number;
  cumActual: number;
}

export function buildMonthly(year: number, refresh: number): MonthlyPoint[] {
  const per = YEAR_TARGET_TCE / 12;
  let cumTarget = 0;
  let cumActual = 0;
  return Array.from({ length: 12 }, (_, i) => {
    const m = i + 1;
    const seed = hash32(`${year}|${pad2(m)}|${refresh}|month`);
    const actual = Math.round(per * (0.72 + ((seed % 1000) / 1000) * 0.56));
    cumTarget += per;
    cumActual += actual;
    return {
      month: m,
      label: `${m} 月`,
      target: Math.round(per),
      actual,
      cumTarget: Math.round(cumTarget),
      cumActual
    };
  });
}
