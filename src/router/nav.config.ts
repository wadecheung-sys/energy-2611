/**
 * 导航结构单一数据源
 * ----------------------------------------------------------------
 * 必要内容：来自《1新需求新系统-唐山港能耗系统模块20261014》表格中的「模块 / 功能列表」。
 * 其他内容：v4 中已实现但文档未列出的页面，统一挂在「其他」一级导航下，
 *           以页面清单作为索引，后续决定是否还原时据此推进。
 * 当前阶段只还原导航，页面统一指向占位组件；内容后续再说。
 */

export interface NavPage {
  /** 页面路由 key（英文短名） */
  key: string;
  /** 菜单显示名 */
  title: string;
  /** 功能简述（来自需求文档或 v4 页面清单） */
  desc: string;
  /** 「其他」模块的后续还原索引：页面名清单 */
  index?: string[];
}

export interface NavModule {
  /** 一级导航路由 key */
  key: string;
  /** 一级导航显示名 */
  title: string;
  /** 本地 SVG 图标名（src/assets/svg-icon/nav-*.svg） */
  localIcon: string;
  /** 模块说明 */
  desc?: string;
  children: NavPage[];
}

/** 首页（系统落地页，隐藏在业务模块之外的常规入口） */
export const HOME_META = {
  key: 'home',
  title: '首页',
  localIcon: 'nav-home',
  desc: '智慧能源综合管控平台 · 首页'
};

export const NAV_MODULES: NavModule[] = [
  {
    key: 'dashboard',
    title: '首页驾驶舱',
    localIcon: 'nav-dashboard',
    desc: '水、电、油、气与绿电、碳、考核、预测、排名的总览驾驶舱',
    children: [
      { key: 'energy', title: '水、电、油、气模块', desc: '4 种能源的日月年实时用量及占比' },
      { key: 'green', title: '绿电模块', desc: '光伏、风电、储能、岸电等绿色能源使用量' },
      { key: 'carbon', title: '碳模块', desc: '日月年碳排放；绿电使用节碳' },
      { key: 'assessment', title: '能源考核', desc: '目标值与实时消耗能源的实时展示' },
      { key: 'forecast', title: '能源预测', desc: '预测未来能源使用趋势' },
      { key: 'ranking', title: '能耗排名', desc: '展示重点设备单吨能耗及国标值' }
    ]
  },
  {
    key: 'collection',
    title: '能源采集',
    localIcon: 'nav-collection',
    desc: '水、电、油、气及生产数据的实时采集；含对接河港集团能源管理平台的重点设备实时电表数据',
    children: [
      { key: 'water', title: '水实时采集', desc: '中水、循环水、混用水、含矿污水数据的实时采集展示' },
      { key: 'electric', title: '电实时采集', desc: '电数据的实时采集展示' },
      { key: 'oil', title: '油实时采集', desc: '油数据的实时采集展示' },
      { key: 'gas', title: '气实时采集', desc: '气数据的实时采集展示' },
      { key: 'production', title: '生产数据采集（吞吐量）', desc: '各单位根据固定格式每月录入吞吐量' },
      { key: 'meters', title: '重点能耗设备实时电表数', desc: '对接河港集团能源管理平台（章节描述，非页面）：228 台大型港机每台实时电耗与电表通讯状态，具备报警提醒；5 台设备共用地井箱需单独计量' }
    ]
  },
  {
    key: 'analysis',
    title: '能耗分析',
    localIcon: 'nav-analysis',
    desc: '占比、多维分析、空载、预警与考核',
    children: [
      { key: 'proportion', title: '能源占比', desc: '水电油气占比分析（曲线、饼图、列表多元态）' },
      { key: 'report', title: '能耗报表', desc: '日月年能耗报表、定制化报表' },
      { key: 'idle', title: '空载待机能耗统计', desc: '对接生产作业系统，自动统计重点设备空载及待机时长并计算能耗' },
      { key: 'comprehensive', title: '综合能耗分析', desc: '按综合、公司级、设备、泊位区域、班组等维度的日月年总能耗、单吨能耗及横向纵向比对' },
      { key: 'warning', title: '能耗预警', desc: '分公司、泊位、部门、班组、设备能耗超过预警值自动报警' },
      { key: 'efficiency', title: '能效考核', desc: '可对重点设备考核，也可对班组、部门进行考核' }
    ]
  },
  {
    key: 'dual-carbon',
    title: '双碳管理',
    localIcon: 'nav-carbon',
    desc: '碳排放核算、因子、分解、台账与绿电可追溯',
    children: [
      { key: 'emission', title: '碳排放', desc: '自动核算港口碳排放总量（日月年）' },
      { key: 'factors', title: '碳排放因子管理', desc: '内置国标、交通运输部港口行业碳因子库，支持手动修改更新' },
      { key: 'decompose', title: '碳分解核算', desc: '按时间、分公司、重点设备、泊位等维度拆分碳排放' },
      { key: 'ledger', title: '碳排放台账', desc: '自动生台账：能源消耗、排放因子、计算过程、数据来源等' },
      { key: 'traceability', title: '绿电可追溯', desc: '自发绿电和外购绿电分别建档，做到绿电可追溯' }
    ]
  },
  {
    key: 'reports',
    title: '能耗报表',
    localIcon: 'nav-report',
    desc: '常规、公司、重点设备与线损率报表',
    children: [
      { key: 'regular', title: '常规报表', desc: '水电油气日月年报表' },
      { key: 'company', title: '公司报表', desc: '分公司月报表' },
      { key: 'device', title: '重点能耗设备报表', desc: '重点能耗设备日月年报表' },
      { key: 'loss', title: '线损率报表', desc: '以配电室为单位展示日月年报表' }
    ]
  },
  {
    key: 'meter',
    title: '电水表检测功能',
    localIcon: 'nav-meter',
    desc: '水电表数据与异常报警统计',
    children: [
      { key: 'data', title: '水电表数据', desc: '按变电所和各单位展示对应电表数据，变电所展示进出线占比率' },
      { key: 'alarm', title: '电水表异常报警和统计', desc: '水电表维护界面，参照维保流程统计完好率、报警信息与修复完成时间' }
    ]
  },
  {
    key: 'permission',
    title: '权限管理',
    localIcon: 'nav-permission',
    desc: '集团、分公司级权限',
    children: [
      { key: 'config', title: '权限配置', desc: '集团、分公司级权限管理' }
    ]
  },
  {
    key: 'saving',
    title: '节能分析',
    localIcon: 'nav-saving',
    desc: '文档标注「后续可以增加」的节能分析模块',
    children: [
      { key: 'electric', title: '电节能', desc: '功率因数评估、变压器负载率分析、谐波损耗分析' },
      { key: 'water', title: '水节能', desc: '根据上下级水表用量计算合理损耗，过大发出预警，排查跑冒滴漏' },
      { key: 'device', title: '重点设备能耗分析', desc: '监测卸船机、门机、皮带机空载损耗时间及能耗量，量化空载损耗占比' },
      { key: 'diagnosis', title: '能耗异常诊断', desc: '能耗偏离基准值报警、单吨能耗预警' },
      { key: 'report', title: '节能评估报告', desc: '定期（月、季度、年）自动生成节能评估报告' }
    ]
  },
  {
    key: 'system',
    title: '系统管理',
    localIcon: 'nav-system',
    desc: '报表管理、权限配置与操作记录（沿用 v4 系统管理模块）',
    children: [
      { key: 'report', title: '报表管理', desc: '公司 / 设备 / 线损 / 作业量 / 绿电五类数据源，支持定制报表模板与导出' },
      { key: 'permission', title: '权限管理', desc: '集团、分公司级角色与用户权限配置' },
      { key: 'logs', title: '操作记录', desc: '系统操作与集团推送日志留痕' }
    ]
  },
  {
    key: 'other',
    title: '其他',
    localIcon: 'nav-other',
    desc: '文档之外的 v4 已实现页面及后续新增内容，先挂此处作为还原索引',
    children: [
      {
        key: 'company-energy', title: '公司用能（6 页）',
        desc: 'v4 已实现，文档未单列；后续可据此索引还原',
        index: ['用电分析', '用水分析', '用气分析', '用油分析', '能效分析', '趋势分析']
      },
      {
        key: 'unit-energy', title: '单位能耗（2 页）',
        desc: 'v4 已实现，文档未单列；后续可据此索引还原',
        index: ['单位能耗分析', '碳效码']
      },
      {
        key: 'assess-manage', title: '用能考核（5 页）',
        desc: 'v4 已实现，文档未单列；后续可据此索引还原',
        index: ['定额管理', '定额设置', '班组管理', '班组排班', '班组考核']
      },
      {
        key: 'report-manage', title: '能耗报表（v4，6 页）',
        desc: 'v4 已实现，文档未单列；后续可据此索引还原',
        index: ['用电报表', '用水报表', '作业量报表', '用油报表', '用气报表', '公司报表']
      },
      {
        key: 'data-entry', title: '数据补录（1 页）',
        desc: 'v4 已实现，文档未单列；后续可据此索引还原',
        index: ['数据补录']
      },
      {
        key: 'green-energy', title: '绿色能源（6 页）',
        desc: 'v4 已实现，文档未单列；后续可据此索引还原',
        index: ['绿电监测', '光伏报表', '风电报表', '岸电报表', '充电桩报表', '储能报表']
      },
      {
        key: 'carbon-manage', title: '能碳管理（16 页）',
        desc: 'v4 已实现，文档未单列；后续可据此索引还原',
        index: [
          '综合能耗分析', '能耗排名', '能耗预警', '能效考核', '空载损耗分析', '能耗异常诊断',
          '节能评估报告', '用能考核', '重点设备能耗报表', '线损率报表', '碳排放核算',
          '碳排放因子管理', '碳分解核算', '水电表数据', '水电表维护', '实时采集'
        ]
      },
      {
        key: 'legacy-other', title: '其他（v4，3 页）',
        desc: 'v4 已实现，文档未单列；后续可据此索引还原',
        index: ['门机单机计量', '河港集团推送', '推送日志']
      },
      {
        key: 'energy-screen', title: '能源大屏（1 页）',
        desc: 'v4 独立能源大屏，文档未单列；后续可据此索引还原',
        index: ['独立能源大屏']
      }
    ]
  }
];

/** 供运行时查找页面元信息（占位页展示用） */
export const PAGE_META: Record<string, { moduleTitle: string; title: string; desc: string; index?: string[] }> = {};

NAV_MODULES.forEach(mod => {
  mod.children.forEach(page => {
    PAGE_META[`${mod.key}_${page.key}`] = {
      moduleTitle: mod.title,
      title: page.title,
      desc: page.desc,
      index: page.index
    };
  });
});
