/**
 * 数据台账：6 个二级数据域的单一配置源
 * 版式共用 src/views/_builtin/placeholder/components/LedgerPage.vue，
 * 各页只换标题、单位、列基数与数据部门；按 pageKey 分发。
 */
export interface LedgerPageConfig {
  key: string;
  title: string;
  unit: string;
  dept: string;
  columns: string[];
  base: number[];
}

/** 组织列沿用原版页面已有的单位名，量纲统一后合计可直接求和 */
const ORG_COLUMNS = ['一公司', '二公司', '煤炭', '物业', '铁路公司'];

/** 绿电购电按购电来源分列，量纲统一（kWh）后合计可直接求和 */
const GREEN_POWER_COLUMNS = ['分散式风电', '分布式光伏', '外购绿电', '绿证抵扣'];

export const LEDGER_PAGES: Record<string, LedgerPageConfig> = {
  collection_gasoline: {
    key: 'collection_gasoline',
    title: '汽油数据',
    unit: 'L',
    dept: '第一分公司',
    columns: ORG_COLUMNS,
    base: [1250, 950, 300, 135, 55]
  },
  collection_diesel: {
    key: 'collection_diesel',
    title: '柴油数据',
    unit: 'L',
    dept: '第一分公司',
    columns: ORG_COLUMNS,
    base: [2380, 1760, 520, 240, 110]
  },
  collection_electricity: {
    key: 'collection_electricity',
    title: '电耗数据',
    unit: 'kWh',
    dept: '第一分公司',
    columns: ORG_COLUMNS,
    base: [13700, 9900, 1500, 440, 226]
  },
  collection_wateruse: {
    key: 'collection_wateruse',
    title: '水耗数据',
    unit: 't',
    dept: '第一分公司',
    columns: ORG_COLUMNS,
    base: [820, 610, 180, 95, 42]
  },
  collection_workload: {
    key: 'collection_workload',
    title: '作业量数据',
    unit: 'TEU',
    dept: '第一分公司',
    columns: ORG_COLUMNS,
    base: [1420, 1080, 330, 160, 78]
  },
  collection_greenpower: {
    key: 'collection_greenpower',
    title: '绿电购电',
    unit: 'kWh',
    dept: '第一分公司',
    columns: GREEN_POWER_COLUMNS,
    base: [18600, 12400, 26300, 4700]
  }
};

export function getLedgerPage(pageKey: string): LedgerPageConfig | undefined {
  return LEDGER_PAGES[pageKey];
}

export const LEDGER_PAGE_KEYS = Object.keys(LEDGER_PAGES);
