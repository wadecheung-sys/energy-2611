/**
 * 数据监测 · 表计卡片页单一数据源
 * ----------------------------------------------------------------
 * 水 / 电 / 油 / 气按表计类型拆分为 4 个二级页，设备挂到四级组织架构的班组节点；
 * 组织架构筛选命中「所选节点 + 其全部下级」，筛选结果变化即时重算底部统计。
 * 表底数、近 24 小时用量、曲线与周期统计按「设备 + 统计期 + 刷新序号」确定性生成。
 */
import { ORG_TREE, ORG_BY_ID, hash32, orgPath, pad2, range, type OrgNode } from './org-energy';

export type MeterMediumKey = 'water' | 'electric' | 'oil' | 'gas';

export interface MeterMedium {
  key: MeterMediumKey;
  /** 二级页路由 key */
  pageKey: string;
  /** 菜单显示名 */
  title: string;
  /** 页面主标题 */
  fullName: string;
  unit: string;
  prefix: string;
  baseReading: number;
  step: number;
  color: string;
  ratios: number[];
  types: string[];
  locations: string[];
}

export const METER_MEDIUMS: MeterMedium[] = [
  {
    key: 'water',
    pageKey: 'monitor_water',
    title: '用水表计监测',
    fullName: '用水表计',
    unit: 't',
    prefix: 'W',
    baseReading: 86000,
    step: 260,
    color: '#38bdf8',
    ratios: [1, 1, 2, 5],
    types: ['远传水表', '电磁流量计', '超声波水表', '机械式水表'],
    locations: [
      '中水回用站总表', '1# 循环水补水表', '矿石码头冲洗水表', '煤堆场喷淋表',
      '生活区供水总管', '物业绿化总表', '铁路装车除尘表', '消防管网总表',
      '2# 循环水补水表', '含矿污水处理站', '锅炉补水表', '食堂用水总表',
      '集装箱冲洗水表', '散货除尘水表', '翻车机补水表', '机车整备用水表'
    ]
  },
  {
    key: 'electric',
    pageKey: 'monitor_electric',
    title: '电能表计监测',
    fullName: '电能表计',
    unit: 'kWh',
    prefix: 'E',
    baseReading: 1280000,
    step: 3180,
    color: '#3b9dff',
    ratios: [1, 20, 40, 60, 100],
    types: ['三相智能电表', '高压计量表', '多功能电力仪表', '低压配电表'],
    locations: [
      '1# 变电所进线柜', '2# 变电所出线柜', '矿石码头 D1 配电室', '煤码头 B2 配电室',
      '岸电 3# 接电箱', '门机 M07 电表箱', '皮带机 P1 驱动站', '维修车间总表',
      '办公楼照明总表', '冷链堆场配电柜', '铁路装车楼', '消防泵房双电源柜',
      '集装箱岸桥 Q3 电表', '散货装船机 S2 电表', '翻车机房主驱电表', '信号楼照明总表'
    ]
  },
  {
    key: 'oil',
    pageKey: 'monitor_oil',
    title: '用油表计监测',
    fullName: '用油表计',
    unit: 'L',
    prefix: 'O',
    baseReading: 245000,
    step: 940,
    color: '#f5a623',
    ratios: [1, 1, 1, 2],
    types: ['容积式流量计', '加油机计量表', '质量流量计', '涡轮流量计'],
    locations: [
      '1# 加油站汽油枪', '2# 加油站柴油枪', '流动加油车 3#', '油库发油台 A',
      '油库发油台 B', '港作拖轮补给点', '叉车加油点', '机械维修车间',
      '门机润滑站', '皮带机润滑站', '船舶供油 1#', '船舶供油 2#',
      '集装箱正面吊加油点', '散货装载机加油点', '翻车机液压站', '机车燃油补给点'
    ]
  },
  {
    key: 'gas',
    pageKey: 'monitor_gas',
    title: '用气表计监测',
    fullName: '用气表计',
    unit: 'm³',
    prefix: 'G',
    baseReading: 58000,
    step: 175,
    color: '#a78bfa',
    ratios: [1, 1, 10, 20],
    types: ['膜式燃气表', '涡轮燃气表', '超声波燃气表', '罗茨流量计'],
    locations: [
      '锅炉房燃气总表', '食堂燃气表', '供热站 1# 表', '供热站 2# 表',
      '液化天然气气化站总表', '职工浴室燃气表', '维修车间燃气表', '涂装车间燃气表',
      '门卫供暖表', '检修库燃气表', '危险品库通风表', '洗车台热水表',
      '集装箱维修间燃气表', '散货廊道伴热表', '翻车机除尘气表', '机车整备燃气表'
    ]
  }
];

export const MONITOR_CARD_PAGE_KEYS: string[] = METER_MEDIUMS.map(m => m.pageKey);

export function mediumOf(pageKey: string): MeterMedium | undefined {
  return METER_MEDIUMS.find(m => m.pageKey === pageKey);
}

export function isMonitorCardPage(pageKey: string): boolean {
  return Boolean(mediumOf(pageKey));
}

/** 组织架构筛选项：按层级缩进展示完整树 */
export interface OrgOption {
  id: string;
  label: string;
  level: number;
}

export const ORG_OPTIONS: OrgOption[] = ORG_TREE.map(n => ({
  id: n.id,
  level: n.level,
  label: `${'　'.repeat(n.level - 1)}${n.level > 1 ? '└ ' : ''}${n.name}`
}));

/** 设备挂到 16 个班组节点，保证任一层级筛选都有对应的设备集合 */
export const TEAM_NODES: OrgNode[] = ORG_TREE.filter(n => n.level === 4);

/** 设备节点是否位于所选组织节点之下（含自身） */
export function isUnder(orgId: string, ancestorId: string): boolean {
  let cur: OrgNode | undefined = ORG_BY_ID[orgId];
  while (cur) {
    if (cur.id === ancestorId) return true;
    cur = cur.parent ? ORG_BY_ID[cur.parent] : undefined;
  }
  return false;
}

export type MeterStatus = '在线' | '离线' | '异常';

export interface MeterDevice {
  id: string;
  code: string;
  name: string;
  orgId: string;
  orgName: string;
  orgShort: string;
  orgFull: string;
  type: string;
  location: string;
  status: MeterStatus;
  reading: number;
  delta24h: number;
  ratio: number;
  collectTime: string;
  unit: string;
  mediumKey: MeterMediumKey;
}

/** 按介质 + 统计期 + 刷新序号生成设备与读数 */
export function buildDevices(medium: MeterMedium, year: number, month: number, refresh: number): MeterDevice[] {
  const days = new Date(year, month, 0).getDate();
  const today = new Date();
  const day = Math.min(days, year === today.getFullYear() && month === today.getMonth() + 1 ? today.getDate() : 24);

  return TEAM_NODES.map((node, i) => {
    const seed = hash32(`${medium.key}|${node.id}|${year}|${pad2(month)}|${refresh}`);
    const status: MeterStatus = i % 13 === 5 ? '离线' : i % 11 === 7 ? '异常' : '在线';
    const ratio = medium.ratios[i % medium.ratios.length];
    const reading = Math.round(medium.baseReading + i * medium.step * 3 + range(seed, 0, medium.step * 2));
    const delta24h = Math.round(range(seed >>> 5, medium.step * 0.35, medium.step * 1.55) * ratio);
    const path = orgPath(node.id);

    return {
      id: `${medium.key}-${node.id}`,
      code: `${medium.prefix}-${pad2(i + 1)}`,
      name: medium.locations[i % medium.locations.length],
      orgId: node.id,
      orgName: node.name,
      orgShort: path.slice(1).join(' / '),
      orgFull: path.join(' / '),
      type: medium.types[i % medium.types.length],
      location: medium.locations[i % medium.locations.length],
      status,
      reading,
      delta24h,
      ratio,
      collectTime: `${year}-${pad2(month)}-${pad2(day)} ${pad2(7 + (i % 12))}:${pad2((i * 13 + refresh * 7) % 60)}`,
      unit: medium.unit,
      mediumKey: medium.key
    };
  });
}

export type CurveRange = '24h' | '7d' | '30d';
export type CurveMetric = 'usage' | 'reading';

export const CURVE_RANGES: Array<{ key: CurveRange; label: string; count: number }> = [
  { key: '24h', label: '近 24 小时', count: 24 },
  { key: '7d', label: '近 7 天', count: 7 },
  { key: '30d', label: '近 30 天', count: 30 }
];

export const CURVE_METRICS: Array<{ key: CurveMetric; label: string }> = [
  { key: 'usage', label: '用量' },
  { key: 'reading', label: '表底数' }
];

function buildLabels(rangeKey: CurveRange, count: number): string[] {
  if (rangeKey === '24h') return Array.from({ length: count }, (_, i) => `${pad2(i)}:00`);
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (count - 1 - i));
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  });
}

/** 设备曲线：用量 / 表底数，按时间范围切换 */
export function buildCurve(
  device: MeterDevice,
  rangeKey: CurveRange,
  metric: CurveMetric,
  refresh: number
): { labels: string[]; values: number[]; unit: string } {
  const count = CURVE_RANGES.find(r => r.key === rangeKey)?.count || 24;
  const labels = buildLabels(rangeKey, count);
  const perPoint = rangeKey === '24h' ? Math.max(1, device.delta24h / 24) : Math.max(1, device.delta24h);
  const raw: number[] = [];

  for (let i = 0; i < count; i += 1) {
    const seed = hash32(`${device.id}|${rangeKey}|${refresh}|${i}`);
    const wave = rangeKey === '24h' ? 0.5 + 0.8 * Math.abs(Math.sin(((i - 6) / 24) * Math.PI * 2)) : 1;
    raw.push(Math.max(0, perPoint * wave * range(seed, 0.72, 1.3)));
  }

  if (metric === 'usage') {
    return { labels, values: raw.map(v => Math.round(v * 10) / 10), unit: device.unit };
  }

  let acc = device.reading - raw.reduce((sum, v) => sum + v, 0);
  const values = raw.map(v => {
    acc += v;
    return Math.round(acc);
  });
  return { labels, values, unit: device.unit };
}

export interface PeriodStat {
  label: string;
  value: number;
  unit: string;
  compare: string;
}

/** 弹窗底部：当日 / 当月 / 当年统计 */
export function buildPeriodStats(device: MeterDevice, refresh: number): PeriodStat[] {
  const seed = hash32(`${device.id}|period|${refresh}`);
  const now = new Date();
  const day = Math.max(1, device.delta24h);
  const month = Math.round(day * Math.max(1, now.getDate()) * range(seed, 0.82, 1.18));
  const year = Math.round(month * (now.getMonth() + 1) * range(seed >>> 7, 0.86, 1.14));

  const mk = (label: string, value: number, salt: number): PeriodStat => {
    const s = hash32(`${device.id}|${label}|${refresh}|${salt}`);
    const diff = range(s, -12, 18);
    return {
      label,
      value,
      unit: device.unit,
      compare: `${diff >= 0 ? '较上期 +' : '较上期 '}${diff.toFixed(1)}%`
    };
  };

  return [mk('当日', day, 1), mk('当月', month, 2), mk('当年', year, 3)];
}
