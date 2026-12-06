/**
 * 导航结构单一数据源
 * ----------------------------------------------------------------
 * 一级导航：以用户确认的 10 项为准，《系统模块》仅作借鉴；
 *           顺序定稿，路由 key 暂保持不变，后续推进过程中逐步向当前语义靠拢。
 *           2026-12-04 新增「数据监测」置于「数据台账」之前，承载水电油气能源采集（设备表计数据）。
 * 「数据监测」：按表计类型拆分为水 / 电 / 油 / 气 4 个二级页，卡片式呈现设备；
 *           组织架构筛选、底部动态统计、点击弹窗查看数据曲线与当日/当月/当年统计。
 * 「数据台账」：一级名 2026-12-04 定稿；本阶段做 6 个二级数据域
 *           （汽油 / 柴油 / 电耗 / 水耗 / 作业量 / 绿电购电），内容后续逐页确认。
 *           语义：按分公司、单位、班组的数据权限录入与查看基础数据，支持逐项编辑与表格导入。
 * 2026-12-05：「其他」收纳桶按用户指令整体清空 —— 55 个原版还原页与 6 个迁入旧采集页全部删除，
 *           连同该一级一并移除（一级 10 → 9）。原版页配置数据仍保留于 legacy-pages.ts 供回退。
 * 2026-12-07：能耗监测下「报警管理」更名为「能耗报警」（key 不变），系统管理新增第 5 页「报警管理」配置阈值。
 * 内容分发：占位页统一入口 src/views/_builtin/placeholder/index.vue 按 meta.pageKey 分发。
 */

export interface NavPage {
  /** 页面路由 key（英文短名） */
  key: string;
  /** 菜单显示名 */
  title: string;
  /** 功能简述 */
  desc: string;
  /** 「其他」模块的后续还原索引：页面名清单 */
  index?: string[];
  /** 覆盖自动生成的路由 key：让归属未定的路由挂到「其他」菜单下，仍保留原地址与内容分发 */
  routeKey?: string;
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
    desc: '单一级导航：点击进入能源数据大屏（登录后的系统首页，点大屏「进入后台」回业务页面）',
    children: []
  },
  {
    key: 'monitor',
    title: '数据监测',
    localIcon: 'nav-monitor',
    desc: '水 / 电 / 油 / 气表计卡片式监测：组织架构筛选、设备状态与数据曲线',
    children: [
      { key: 'water', title: '用水表计监测', desc: '用水表计卡片：设备名称、在线状态、表底数、近 24 小时用量与数据曲线' },
      { key: 'electric', title: '电能表计监测', desc: '电能表计卡片：设备名称、在线状态、表底数、近 24 小时用量与数据曲线' },
      { key: 'oil', title: '用油表计监测', desc: '用油表计卡片：设备名称、在线状态、表底数、近 24 小时用量与数据曲线' },
      { key: 'gas', title: '用气表计监测', desc: '用气表计卡片：设备名称、在线状态、表底数、近 24 小时用量与数据曲线' }
    ]
  },
  {
    key: 'collection',
    title: '数据台账',
    localIcon: 'nav-collection',
    desc: '按分公司、单位、班组的数据权限录入与查看基础数据；支持逐项编辑与表格导入，展示最新录入期、修改人与修改时间',
    children: [
      { key: 'gasoline', title: '汽油数据', desc: '汽油消耗量台账：按统计期逐项录入、编辑与导入' },
      { key: 'diesel', title: '柴油数据', desc: '柴油消耗量台账：按统计期逐项录入、编辑与导入' },
      { key: 'electricity', title: '电耗数据', desc: '电力消耗量台账：按统计期逐项录入、编辑与导入' },
      { key: 'wateruse', title: '水耗数据', desc: '水量消耗台账：按统计期逐项录入、编辑与导入' },
      { key: 'workload', title: '作业量数据', desc: '生产作业量台账：按统计期逐项录入、编辑与导入' },
      { key: 'greenpower', title: '绿电购电', desc: '绿电购电量台账：按统计期逐项录入、编辑与导入' }
    ]
  },
  {
    key: 'analysis',
    title: '能耗分析',
    localIcon: 'nav-analysis',
    desc: '占比、多维分析、空载与综合',
    children: [
      { key: 'proportion', title: '能源占比', desc: '水电油气占比分析（曲线、饼图、列表多元态）' },
      { key: 'report', title: '能流分析', desc: '集团-分公司-单位-班组四级能流桑基图、能耗报警分支与单吨能耗' },
      { key: 'idle', title: '空载待机能耗统计' },
      { key: 'comprehensive', title: '综合能耗分析' }
    ]
  },
  {
    key: 'meter',
    title: '能耗监测',
    localIcon: 'nav-meter',
    desc: '集团-分公司-单位-班组四级组织架构的能流、能耗报警与能效考核',
    children: [
      { key: 'data', title: '能耗数据', desc: '四级组织架构能流图，红色路径表示用能超标' },
      { key: 'alarm_manage', title: '能耗报警', desc: '报警值、阈值、报警类型（能源单耗 / 能耗总耗）与处理状态' },
      { key: 'assessment', title: '能效考核', desc: '四级组织能耗目标完成值与超标统计' }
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
    desc: '表计 / 组织架构 / 设备 / 进线出线四种分析维度的日月年报表',
    children: [
      { key: 'regular', title: '常规报表', desc: '水电油气日月年报表（表计维度）' },
      { key: 'company', title: '公司报表', desc: '按集团 / 分公司 / 单位 / 班组逐级展开，末级精确到班组' },
      { key: 'device', title: '重点能耗设备报表', desc: '按设备大类 / 设备类型逐级展开，末级精确到单台设备' },
      { key: 'loss', title: '线损率报表', desc: '进线与出线电量差：逐级流转的线路无效损耗与线损率' }
    ]
  },
  {
    key: 'saving',
    title: '节能分析',
    localIcon: 'nav-saving',
    desc: '节能潜力诊断与节能成效评估',
    children: [
      { key: 'potential', title: '节能潜力诊断', desc: '电能质量、水损、设备空载与单耗偏差的量化诊断、优先级排序与整改建议' },
      { key: 'effect', title: '节能成效评估', desc: '节能量目标达成、节能措施台账、投资回收期与周期评估结论' }
    ]
  },
  {
    key: 'system',
    title: '系统管理',
    localIcon: 'nav-system',
    desc: '四级组织架构维护、用户与角色、班组排班、能源折算系数、操作留痕与报警阈值',
    children: [
      { key: 'org', title: '组织架构', desc: '维护集团 / 分公司 / 单位 / 班组四级组织，支持新增、编辑、启停用' },
      { key: 'user', title: '用户管理', desc: '账号、角色、所属组织与状态维护，支持重置密码' },
      { key: 'schedule', title: '班组排班', desc: '四班两倒排班管理与展示：四个班组、白夜两班、四天一循环，支持生成、换班与出勤统计' },
      { key: 'coefficient', title: '折算系数', desc: '以电能 kWh 为统一基准，维护 X 能源用量 → Y 电量的折算关系与互算' },
      { key: 'logs', title: '操作日志', desc: '按日期、模块、操作类型与结果查询操作留痕，支持详情与导出' },
      { key: 'alarm', title: '报警管理', desc: '按组织、报警类型与介质配置能源单耗 / 能耗总耗报警阈值' }
    ]
  }
];

/** 供运行时查找页面元信息（占位页展示用） */
export const PAGE_META: Record<string, { moduleTitle: string; title: string; desc: string; index?: string[] }> = {}

NAV_MODULES.forEach(mod => {
  mod.children.forEach(page => {
    PAGE_META[page.routeKey || `${mod.key}_${page.key}`] = {
      moduleTitle: mod.title,
      title: page.title,
      desc: page.desc,
      index: page.index
    };
  });
});
