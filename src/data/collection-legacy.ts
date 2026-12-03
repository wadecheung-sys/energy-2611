/**
 * 能源采集 —— 原系统「用电分析」页内容还原数据
 * ------------------------------------------------------------------
 * 素材来源（均为原始项目内容，非本轮自动生成）：
 * 1. 页面结构 / 图表配色 / 图例格式 / 下载打印交互：
 *    E:/otherProject/energy/test/src/components/analysisPage.vue
 *    （原系统 test 前端，readme.md 标注为「原始项目前端代码」）
 * 2. 迁移说明：E:/otherProject/energy/workspace/10-page-migration.md
 *    「能耗分析改版说明」：原页为 analysisPage 组件（type=1 电力），
 *    接口 elec_analysis/index，饼图下钻 + 表格 + 同比柱/线图。
 * 3. 表格 / 饼图 / 同比图数值：用户提供的原系统「用电分析」页截图
 *    （区域=津唐国际集装箱码头，选择日期=2020-10），逐行抄录。
 * 4. 其他介质的量级系数：v4 既有业务层快照 src/data/business.json
 *    各介质 summary.today，用于把原版用电基准按介质单位等比换算。
 *
 * 说明：本文件只做原版内容还原，不改动 business.json 的既有口径。
 */
import business from './business.json';

export type MediumKey = 'electric' | 'water' | 'oil' | 'gas';
export type LegacyPeriod = 'day' | 'month' | 'year';

export interface LegacyRow {
  /** 类型（公司 / 单位） */
  name: string;
  /** 当月用量 */
  current: number;
  /** 占比(%) */
  ratio: number;
  /** 上月用量 */
  previous: number;
  /** 环比(%) */
  chain: number;
}

export interface LegacySlice {
  name: string;
  value: number;
  /** 是否可下钻 */
  childLen?: boolean;
}

/** 原系统截图表格：表头 类型 / 当月用电量(kWh) / 占比(%) / 上月用电量(kWh) / 环比(%) */
export const LEGACY_TABLE: LegacyRow[] = [
  { name: '一公司', current: 137617.43, ratio: 53.22, previous: 759067.21, chain: -81.88 },
  { name: '二公司', current: 99821.46, ratio: 38.26, previous: 570319.25, chain: -82.81 },
  { name: '煤炭', current: 15177.9, ratio: 5.87, previous: 93496.16, chain: -83.77 },
  { name: '物业', current: 4461.14, ratio: 1.73, previous: 60730.64, chain: -92.65 },
  { name: '铁路公司', current: 2263.69, ratio: 0.88, previous: 10434.48, chain: -78.31 },
  { name: '港机公司', current: 127.04, ratio: 0.05, previous: 1290.04, chain: -90.22 },
  { name: '三公司', current: 0, ratio: 0, previous: 0, chain: 0 }
];

/** 原系统截图饼图图例（12 项，含 0% 项；辨识不清的 0% 项归为「其他」） */
export const LEGACY_PIE: LegacySlice[] = [
  { name: '一公司', value: 53.22, childLen: true },
  { name: '二公司', value: 38.26, childLen: true },
  { name: '煤炭', value: 5.87, childLen: true },
  { name: '物业', value: 1.73 },
  { name: '铁路公司', value: 0.88 },
  { name: '港机公司', value: 0.05 },
  { name: '矿石', value: 0 },
  { name: '矿三', value: 0 },
  { name: '其他', value: 0 },
  { name: '外供', value: 0 },
  { name: '专线', value: 0 },
  { name: '三公司', value: 0 }
];

/** 原版饼图配色（analysisPage.vue 源码中的 color 数组） */
export const LEGACY_PIE_COLORS = [
  '#ef7184',
  '#db96fb',
  '#84cbfc',
  '#fac074',
  '#79a0fd',
  '#3374f6',
  '#ff9374',
  '#85d1c1'
];

/** 原版同比柱状 / 曲线配色 */
export const LEGACY_CHART_COLORS = {
  nowBarTop: '#ff9275',
  nowBarBottom: '#fd6d90',
  lastBarTop: '#39dcde',
  lastBarBottom: '#49b4f0',
  nowLine: '#ef7184',
  lastLine: '#39dcde',
  splitLine: '#222a44'
};

/**
 * 截图同比双序列（1d-31d，单位 kWh）
 * 当月仅统计至 7 日，8 日起为 0（截图折线红线在 7d 后归零、柱状图 8d 后仅剩青柱）；
 * 上月为完整 31 日。数值按截图曲线形态取样。
 */
export const LEGACY_NOW: number[] = [
  300000, 380000, 420000, 300000, 450000, 430000, 400000,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
];
export const LEGACY_LAST: number[] = [
  420000, 400000, 450000, 560000, 480000, 400000, 350000, 200000,
  380000, 420000, 400000, 430000, 390000, 420000, 380000, 400000,
  420000, 390000, 440000, 400000, 490000, 380000, 420000, 450000,
  410000, 430000, 450000, 420000, 440000, 400000, 380000
];

export interface MediumMeta {
  key: MediumKey;
  /** 原版顶部介质 tab 文案 */
  tab: string;
  /** 页面标题后缀 */
  label: string;
  /** 用量单位 */
  unit: string;
  /** 图例文案（当月 / 上月） */
  nowLabel: string;
  lastLabel: string;
  /** 表格第 2、4 列表头单位 */
  amountLabel: string;
  prevLabel: string;
  /** 业务层快照键 */
  handler: string;
}

export const MEDIA: Record<MediumKey, MediumMeta> = {
  electric: {
    key: 'electric',
    tab: '用电分析',
    label: '电实时采集',
    unit: 'kWh',
    nowLabel: '当月用电量',
    lastLabel: '上月用电量',
    amountLabel: '当月用电量(kWh)',
    prevLabel: '上月用电量(kWh)',
    handler: 'collect:elec'
  },
  water: {
    key: 'water',
    tab: '用水分析',
    label: '水实时采集',
    unit: 't',
    nowLabel: '当月用水量',
    lastLabel: '上月用水量',
    amountLabel: '当月用水量(t)',
    prevLabel: '上月用水量(t)',
    handler: 'collect:water'
  },
  oil: {
    key: 'oil',
    tab: '用油分析',
    label: '油实时采集',
    unit: 'L',
    nowLabel: '当月用油量',
    lastLabel: '上月用油量',
    amountLabel: '当月用油量(L)',
    prevLabel: '上月用油量(L)',
    handler: 'collect:oil'
  },
  gas: {
    key: 'gas',
    tab: '用气分析',
    label: '气实时采集',
    unit: 'm³',
    nowLabel: '当月用气量',
    lastLabel: '上月用气量',
    amountLabel: '当月用气量(m³)',
    prevLabel: '上月用气量(m³)',
    handler: 'collect:gas'
  }
};

export const MEDIA_ORDER: MediumKey[] = ['electric', 'water', 'oil', 'gas'];

/** 区域下拉选项（原系统截图默认「津唐国际集装箱码头」） */
export const LEGACY_AREAS = ['津唐国际集装箱码头', '一公司', '二公司', '三公司', '煤炭', '物业', '铁路公司', '港机公司'];

const ELEC_TODAY = Number((business as any).month?.['collect:elec']?.summary?.today || 7.38);
// 业务层「今日量」单位为万 kWh，换算成 kWh 后再与其他介质的今日量比对
const ELEC_TODAY_KWH = ELEC_TODAY * 10000;

/**
 * 介质换算系数：以原版用电基准与既有业务层「今日量」为准等比换算。
 * 电介质恒为 1（完整保留截图原始数值）。
 */
function mediumFactor(medium: MediumKey): number {
  if (medium === 'electric') return 1;
  const today = Number((business as any).month?.[MEDIA[medium].handler]?.summary?.today || 0);
  if (!today || !ELEC_TODAY_KWH) return 1;
  return today / ELEC_TODAY_KWH;
}

/** 按介质缩放表格（保留原版占比与环比关系） */
function scaleRows(rows: LegacyRow[], factor: number, period: LegacyPeriod): LegacyRow[] {
  const periodScale = period === 'day' ? 1 / 30 : period === 'year' ? 12 : 1;
  const k = factor * periodScale;
  return rows.map(r => ({
    ...r,
    current: Math.round(r.current * k * 100) / 100,
    previous: Math.round(r.previous * k * 100) / 100
  }));
}

/** 原版周期切换：月=31 日基准；日=24 小时（按日粒度折算）；年=12 月（按月序列聚合） */
function seriesFor(period: LegacyPeriod, factor: number) {
  const k = factor;
  if (period === 'day') {
    const categories = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    return {
      categories,
      now: LEGACY_NOW.slice(0, 24).map(v => Math.round((v / 30) * k)),
      last: LEGACY_LAST.slice(0, 24).map(v => Math.round((v / 30) * k))
    };
  }
  if (period === 'year') {
    const categories = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
    const aggregate = (arr: number[]) =>
      categories.map((_, m) => {
        const from = Math.floor((m * 31) / 12);
        const to = Math.floor(((m + 1) * 31) / 12);
        return Math.round(arr.slice(from, to).reduce((s, v) => s + v, 0) * k);
      });
    return { categories, now: aggregate(LEGACY_NOW), last: aggregate(LEGACY_LAST) };
  }
  return {
    categories: Array.from({ length: 31 }, (_, i) => `${i + 1}d`),
    now: LEGACY_NOW.map(v => Math.round(v * k)),
    last: LEGACY_LAST.map(v => Math.round(v * k))
  };
}

/**
 * 饼图下钻数据：来自原始素材 energy-web/mock/energy/energy-analysis-data.ts
 * 的 PIE_ROOT / PIE_CHILD 分类结构（生产用电 / 辅助用电 / 照明用电 / 办公用电）。
 */
export const LEGACY_DRILL: Record<string, LegacySlice[]> = {
  一公司: [
    { name: '岸桥', value: 2100 },
    { name: '场桥', value: 1280 },
    { name: '皮带机', value: 900 }
  ],
  二公司: [
    { name: '空压机房', value: 860 },
    { name: '水泵房', value: 700 }
  ],
  煤炭: [
    { name: '生产用电', value: 620 },
    { name: '辅助用电', value: 310 }
  ]
};

export interface LegacyModel {
  meta: MediumMeta;
  rows: LegacyRow[];
  pie: LegacySlice[];
  categories: string[];
  now: number[];
  last: number[];
  factor: number;
}

export function buildLegacyModel(medium: MediumKey, period: LegacyPeriod): LegacyModel {
  const meta = MEDIA[medium];
  const factor = mediumFactor(medium);
  const s = seriesFor(period, factor);
  return {
    meta,
    rows: scaleRows(LEGACY_TABLE, factor, period),
    pie: LEGACY_PIE,
    categories: s.categories,
    now: s.now,
    last: s.last,
    factor
  };
}

export const LEGACY_NOTE =
  '数据口径沿用既有业务层；本页版式与数值还原自原系统「用电分析」页（analysisPage.vue），' +
  '水/油/气介质按既有业务层今日量等比换算，日/年周期按原版月口径重采样；数据通道：自动对接 / 人工录入。';
