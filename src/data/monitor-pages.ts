/**
 * 数据监测 / 水电油气能源采集：设备表计读数单一配置源
 * ----------------------------------------------------------------
 * 一个二级页内按介质 Tab 切换水 / 电 / 油 / 气，呈现设备表计读数：
 * 表计编号、所属单位、安装位置、表计类型、上期表底数、本期表底数、
 * 倍率、结算用量（(本期 - 上期) × 倍率）、采集时间、通讯状态。
 * 数值按「介质 + 年月 + 刷新序号」确定性生成，界面不含任何解释或溯源文字。
 */
export interface MeterMedium {
  key: string;
  /** Tab 显示名 */
  title: string;
  /** 完整介质名 */
  fullName: string;
  /** 表计编号前缀 */
  prefix: string;
  /** 量纲 */
  unit: string;
  /** 表底数起算基数 */
  baseReading: number;
  /** 单期表底增量基数 */
  step: number;
  /** 所属单位 */
  orgs: string[];
  /** 安装位置 */
  locations: string[];
  /** 表计类型 */
  types: string[];
  /** 倍率候选 */
  ratios: number[];
}

export const METER_MEDIA: MeterMedium[] = [
  {
    key: 'water',
    title: '水',
    fullName: '用水表计',
    prefix: 'W',
    unit: 't',
    baseReading: 86000,
    step: 260,
    orgs: ['一公司', '二公司', '煤炭公司', '物业公司', '铁路公司'],
    locations: [
      '中水回用站总表', '1# 循环水补水表', '矿石码头冲洗水表', '煤堆场喷淋表',
      '生活区供水总管', '物业绿化总表', '铁路装车除尘表', '消防管网总表',
      '2# 循环水补水表', '含矿污水处理站', '锅炉补水表', '食堂用水总表'
    ],
    types: ['远传水表', '电磁流量计', '超声波水表', '机械式水表'],
    ratios: [1, 1, 2, 5]
  },
  {
    key: 'electric',
    title: '电',
    fullName: '电能表计',
    prefix: 'E',
    unit: 'kWh',
    baseReading: 1280000,
    step: 3180,
    orgs: ['一公司', '二公司', '煤炭公司', '物业公司', '铁路公司'],
    locations: [
      '1# 变电所进线柜', '2# 变电所出线柜', '矿石码头 D1 配电室', '煤码头 B2 配电室',
      '岸电 3# 接电箱', '门机 M07 电表箱', '皮带机 P1 驱动站', '维修车间总表',
      '办公楼照明总表', '冷链堆场配电柜', '铁路装车楼', '消防泵房双电源柜'
    ],
    types: ['三相智能电表', '高压计量表', '多功能电力仪表', '低压配电表'],
    ratios: [1, 20, 40, 60, 100]
  },
  {
    key: 'oil',
    title: '油',
    fullName: '用油表计',
    prefix: 'O',
    unit: 'L',
    baseReading: 245000,
    step: 940,
    orgs: ['一公司', '二公司', '煤炭公司', '物业公司', '铁路公司'],
    locations: [
      '1# 加油站汽油枪', '2# 加油站柴油枪', '流动加油车 3#', '油库发油台 A',
      '油库发油台 B', '港作拖轮补给点', '叉车加油点', '机械维修车间',
      '门机润滑站', '皮带机润滑站', '船舶供油 1#', '船舶供油 2#'
    ],
    types: ['容积式流量计', '加油机计量表', '质量流量计', '涡轮流量计'],
    ratios: [1, 1, 1, 2]
  },
  {
    key: 'gas',
    title: '气',
    fullName: '用气表计',
    prefix: 'G',
    unit: 'm³',
    baseReading: 58000,
    step: 175,
    orgs: ['一公司', '二公司', '煤炭公司', '物业公司', '铁路公司'],
    locations: [
      '锅炉房燃气总表', '食堂燃气表', '供热站 1# 表', '供热站 2# 表',
      '液化天然气气化站总表', '职工浴室燃气表', '维修车间燃气表', '涂装车间燃气表',
      '门卫供暖表', '检修库燃气表', '危险品库通风表', '洗车台热水表'
    ],
    types: ['膜式燃气表', '涡轮燃气表', '超声波燃气表', '罗茨流量计'],
    ratios: [1, 1, 10, 20]
  }
];

export interface MeterRow {
  code: string;
  org: string;
  location: string;
  type: string;
  prevReading: number;
  reading: number;
  ratio: number;
  usage: number;
  collectTime: string;
  status: '在线' | '离线' | '异常';
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

/** 按介质 + 年月 + 刷新序号生成确定性表计读数 */
export function buildMeterRows(medium: MeterMedium, year: number, month: number, refresh: number): MeterRow[] {
  const seed = year * 100 + month;
  const days = new Date(year, month, 0).getDate();
  const collectDay = Math.min(days, 24);
  const count = medium.locations.length;

  return Array.from({ length: count }, (_, i) => {
    const jitter = (seed * 7 + i * 13 + refresh * 29) % 97;
    const prevReading = medium.baseReading + i * medium.step * 3 + jitter * 11;
    const delta = medium.step + ((seed + i * 17 + refresh * 31) % 181);
    const ratio = medium.ratios[i % medium.ratios.length];
    const status: MeterRow['status'] = i % 11 === 5 ? '离线' : i % 13 === 7 ? '异常' : '在线';
    return {
      code: `${medium.prefix}-${pad((i % medium.orgs.length) + 1)}-${pad(i + 1)}`,
      org: medium.orgs[i % medium.orgs.length],
      location: medium.locations[i],
      type: medium.types[i % medium.types.length],
      prevReading,
      reading: prevReading + delta,
      ratio,
      usage: delta * ratio,
      collectTime: `${year}-${pad(month)}-${pad(collectDay)} ${pad(8 + (i % 10))}:${pad((i * 7 + refresh * 3) % 60)}`,
      status
    };
  });
}

/** 数据监测二级页路由 key 清单（占位页分发用） */
export const MONITOR_PAGE_KEYS = ['monitor_meters'];

export function isMonitorPage(pageKey: string): boolean {
  return MONITOR_PAGE_KEYS.includes(pageKey);
}
