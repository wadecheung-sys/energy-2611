/**
 * 原系统页面还原映射表（配置驱动）
 * ==================================================================
 * 依据（均为原始素材，非本轮自行构建）：
 * 1) 需求模块清单：《1新需求新系统-唐山港能耗系统模块20261014(1)(1).docx》
 *    （.run/requirement.txt 为逐行提取结果）
 * 2) 页面版式：《唐山港能源平台截图【标记】.docx》38 张截图与标题
 *    （.run/screenshot-ref/ 为逐图提取结果，标题→图片顺序见映射）
 * 3) 原始路由 / 组件：
 *    - E:/otherProject/energy/test/src/router/index.js          原系统前端路由
 *    - E:/otherProject/energy/energy-web/src/router/modules/energyRoutes.ts
 *      迁移版路由（legacyPath：pages/xxx/yyy.vue → @/views/Energy/...）
 *    - E:/otherProject/energy/workspace/09-backend-menu.md      后台菜单目录
 *    - E:/otherProject/energy/workspace/10-page-migration.md    页面迁移说明
 *    （原系统本身就是「共享组件 + 类型参数」：analysisPage.vue 供 4 介质、
 *      MonthlyReport/ReportPage.vue 按 reportType 切 6 报表、
 *      DataRepair/CrudPage.vue 按 repairType 切 4 类补录）
 * 4) 数据口径：src/data/business.json（v4 业务层 day/month/year 快照）
 *
 * 处理规则（用户 2026-12-04 任务计划）：
 *  a) 需求清单模块 ↔ 截图页面 ↔ 原始路由三者对应，名称可不一致
 *     （例：需求「能源采集·水/电/油/气」= 截图「能耗监测·用水/用电/用油/用气分析」）
 *  b) 清单有但截图无的模块 → 独立生成，沿用既有业务层成果（BusinessPage）
 *  c) 已做过但归属不确定的成果 → 统一挂「其他」一级导航，拆成真实子路由
 */

export type LegacyLayout =
  | 'analysis'   // 饼图 + 图例 + 明细表 + 同比柱/线（用电/用水/用气/用油分析）
  | 'table'      // 筛选栏 + 蓝色表头表格 + 行操作 + 分页（补录/报警/考核/权限/日志）
  | 'report'     // 左侧分类树 + 报表类型页签 + 动态表头（单位报表/公司报表/绿电报表）
  | 'cards'      // 二维码卡片网格（碳效码）
  | 'monitor'    // 数字翻牌 + 趋势柱 + 实时功率卡（绿电监测）
  | 'sankey'     // 能流桑基图（能效分析）
  | 'multiline'  // 多曲线趋势（趋势分析）
  | 'schedule'   // 排班表（班组排班）
  | 'screen';    // 独立大屏入口说明（已上线，不重建）

export interface LegacyFilter {
  label: string;
  type: 'select' | 'month' | 'date' | 'text' | 'period' | 'query';
  options?: string[];
}

export interface LegacyPageConfig {
  key: string;
  /** 页面标题（截图原名） */
  title: string;
  /** 原系统一级分组 */
  group: string;
  /** 截图文件（.run/screenshot-ref/） */
  screenshot: string;
  /** 原始路由 / 组件路径 */
  legacyRoute: string;
  layout: LegacyLayout;
  /** 顶部页签 */
  tabs: string[];
  /** 报表类型页签（分时/日/月/年） */
  subTabs: string[];
  filters: LegacyFilter[];
  /** 蓝色表头列（原版文案） */
  columns: string[];
  /** 业务数据取值字段，与 columns 对应；缺失时按对象值顺序兜底 */
  fields: string[];
  /** business.json 键 */
  handler: string;
  /** 操作按钮 */
  tools: string[];
  /** 左侧分类树 */
  treeItems: string[];
  /** 版式附加块 */
  extra: 'legend' | 'tree' | 'qr' | 'kpi' | 'pagination' | 'none';
  /** 页面底部口径说明 */
  note: string;
  /** 分析型介质 */
  medium?: 'electric' | 'water' | 'oil' | 'gas';
}

const COMPANY_OPTIONS = [
  '唐山港集团', '第一港埠公司', '第二港埠公司', '第三港埠公司', '煤炭公司', '物业公司', '铁路公司', '港机公司'
];
const AREA_TREE = [
  '一公司', '二公司', '三公司', '煤炭', '专煤', '矿石', '铁路公司', '港机公司', '矿三', '液化', '物业', '外供'
];
const TEAM_TYPES = ['全部', 'A1班', 'A2班', 'A班', 'B1班', 'B2班', 'B班', '班组', 'A'];
const REPORT_TABS = ['分时报表', '日报表(kwh)', '月报表(kwh)', '年报表(kwh)'];
const NOTE_BASE = '数据口径沿用既有业务层；图表与明细表按原系统版式还原，统计口径与真实接口属联调边界。';

/** 组默认配置 + 页面清单，避免逐页重复声明 */
interface GroupDef {
  key: string;
  group: string;
  layout: LegacyLayout;
  handler: string;
  tabs?: string[];
  subTabs?: string[];
  filters: LegacyFilter[];
  columns: string[];
  fields: string[];
  tools: string[];
  treeItems?: string[];
  extra?: LegacyPageConfig['extra'];
  note?: string;
  /** [key, title, screenshot, legacyRoute, 覆盖项] */
  pages: Array<[string, string, string, string, Partial<LegacyPageConfig>?]>;
}

const ANALYSIS_FILTERS: LegacyFilter[] = [
  { label: '区域', type: 'select', options: ['津唐国际集装箱码头', ...AREA_TREE] },
  { label: '选择时间', type: 'period', options: ['日', '月', '年'] },
  { label: '选择日期', type: 'month' },
  { label: '查询', type: 'query' }
];
const TABLE_FILTERS: LegacyFilter[] = [
  { label: '公司名称', type: 'select', options: COMPANY_OPTIONS },
  { label: '统计时间', type: 'select', options: ['2026', '2025', '2024'] },
  { label: '月份', type: 'select', options: ['10月', '9月', '8月', '全年'] },
  { label: '查询', type: 'query' }
];
const REPORT_FILTERS: LegacyFilter[] = [
  { label: '报表类型', type: 'select', options: ['分项报表', '汇总报表'] },
  { label: '公司名称', type: 'select', options: COMPANY_OPTIONS },
  { label: '选择日期', type: 'date' },
  { label: '查询', type: 'query' }
];

export const LEGACY_GROUPS: GroupDef[] = [
  {
    key: 'company',
    group: '公司用能',
    layout: 'analysis',
    handler: 'collect:elec',
    tabs: ['用电分析', '用水分析', '用气分析', '用油分析'],
    filters: ANALYSIS_FILTERS,
    columns: ['类型', '当月用量', '占比(%)', '上月用量', '环比(%)'],
    fields: ['name', 'current', 'ratio', 'previous', 'chain'],
    tools: ['下载', '打印'],
    extra: 'legend',
    pages: [
      ['ce-elec', '用电分析', 'image4.png', '/electricityAnalysis · electric/electricityAnalysis.vue', { medium: 'electric', handler: 'collect:elec' }],
      ['ce-water', '用水分析', 'image5.png', '/electricityAnalysis · components/analysisPage.vue(type=水)', { medium: 'water', handler: 'collect:water' }],
      ['ce-gas', '用气分析', 'image6.png', '/electricityAnalysis · components/analysisPage.vue(type=气)', { medium: 'gas', handler: 'collect:gas' }],
      ['ce-oil', '用油分析', 'image7.png', '/electricityAnalysis · components/analysisPage.vue(type=油)', { medium: 'oil', handler: 'collect:oil' }],
      ['ce-efficiency', '能效分析', 'image8.png', '/energyData · energy/energyData.vue（能流图）', { layout: 'sankey', handler: 'home_energy', extra: 'none', tabs: ['能效分析'], columns: ['能源类型', '折标系数', '用量', '折标煤(tce)', '占比(%)'], fields: ['name', 'ratio', 'value', 'tce', 'ratio'] }],
      ['ce-trend', '趋势分析', 'image9.png', '/energyData · energy/energyData.vue（趋势）', { layout: 'multiline', handler: 'collect', extra: 'tree', treeItems: AREA_TREE, tabs: ['趋势分析'], columns: ['序号', '公司/部门', '能源分项', '单位', '当期', '同期'], fields: ['id', 'company', 'type', 'unit', 'cur', 'prev'] }]
    ]
  },
  {
    key: 'unit',
    group: '单位能耗',
    layout: 'table',
    handler: 'unit_report',
    filters: [
      { label: '公司名称', type: 'select', options: COMPANY_OPTIONS },
      { label: '选择时间', type: 'period', options: ['月', '年'] },
      { label: '时间范围', type: 'month' },
      { label: '查询', type: 'query' }
    ],
    columns: ['序号', '公司/部门', '设备类型', '作业量(吨)', '总耗电(kWh)', '单耗(kWh/吨)', '国标值', '与国标差距(%)'],
    fields: ['id', 'company', 'type', 'throughput', 'elec', 'perTon', 'gb', 'gap'],
    tools: ['下载', '打印'],
    treeItems: AREA_TREE,
    extra: 'tree',
    pages: [
      ['ue-analysis', '单位能耗分析', 'image10.png', '/energyData · energy/energyData.vue（单位能耗排名）', { handler: 'unit_report', columns: ['序号', '公司/部门', '设备类型', '作业量', '总能耗(kWh)', '平均能耗(kWh)', '标准煤(tce)', '目标耗能(tce)', '达标率'], fields: ['id', 'company', 'type', 'cur', 'prev', 'yoy', 'ratio', 'tce', 'rate'] }],
      ['ue-carbon-code', '碳效码', 'image11.png', '/energyData · 碳效码卡片（设备台账）', { layout: 'cards', handler: 'carbon_codes', extra: 'qr', filters: [{ label: '公司', type: 'select', options: COMPANY_OPTIONS }, { label: '设备', type: 'text' }, { label: '查询', type: 'query' }], tools: [] }]
    ]
  },
  {
    key: 'assess',
    group: '用能考核',
    layout: 'table',
    handler: 'assessments',
    filters: TABLE_FILTERS,
    columns: ['序号', '公司名称', '考核对象', '定额值', '实际值', '完成率(%)', '得分', '等级'],
    fields: ['id', 'name', 'kind', 'quota', 'actual', 'rate', 'score', 'grade'],
    tools: ['下载', '打印', '新增'],
    treeItems: AREA_TREE,
    extra: 'tree',
    pages: [
      ['as-quota', '定额管理', 'image12.png', '/energyQuota · energy/energyQuota.vue', { layout: 'table', handler: 'assessments', columns: ['公司/部门', '设备类型', '设备名称', '预设定额', '实际定额'], fields: ['company', 'type', 'name', 'quota', 'actual'] }],
      ['as-quota-setting', '定额设置', 'image13.png', '/energyQuota · energy/energyQuota.vue（新增弹窗）', { handler: 'entry_target', columns: ['序号', '公司名称', '电目标(kWh)', '水目标(t)', '油目标(L)', '数据来源', '操作'], fields: ['id', 'company', 'elec', 'water', 'oil', 'source', 'operate'], tools: ['下载', '打印', '新增'] }],
      ['as-result', '考核结果', 'image14.png', '/powerCheck · energy/powerCheck.vue', { handler: 'assessments' }],
      ['as-team', '班组管理', 'image15.png', '/powerCheck · team/org', { handler: 'team/org', columns: ['班组编号', '班组名称', '所属部门', '公司', '班长', '人数'], fields: ['code', 'name', 'dept', 'company', 'leader', 'users'] }],
      ['as-schedule', '班组排班', 'image16.png', '/powerCheck · team/schedule', { layout: 'schedule', handler: 'team/schedule', columns: ['序号', '日期', '排班类型', '班组名称', '操作'], fields: ['id', 'date', 'cycle', 'team', 'operate'], tools: ['下载', '打印', '新增排班'] }],
      ['as-team-assess', '班组考核', 'image17.png', '/powerCheck · 各班组考核情况', { handler: 'assessments', columns: ['班组名称', '班组', '班组类型', '能耗', '考核值'], fields: ['name', 'kind', 'rate', 'score', 'grade'] }]
    ]
  },
  {
    key: 'report',
    group: '能耗报表',
    layout: 'report',
    handler: 'unit_report',
    subTabs: REPORT_TABS,
    filters: REPORT_FILTERS,
    columns: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    fields: ['cur', 'prev', 'yoy', 'ratio', 'tce', 'cur', 'prev', 'yoy', 'ratio', 'tce', 'cur', 'prev'],
    tools: ['下载', '打印'],
    treeItems: AREA_TREE,
    extra: 'tree',
    pages: [
      ['rp-elec', '用电报表', 'image18.png', '/monthlyReport · MonthlyReport/ReportPage.vue(reportType=kb_index1)', { handler: 'unit_report' }],
      ['rp-water', '用水报表', 'image19.png', '/monthlyReport · ReportPage.vue(reportType=kb_index)', { handler: 'unit_report' }],
      ['rp-handling', '作业量报表', 'image20.png', '/monthlyReport · ReportPage.vue(reportType=kblj_index)', { handler: 'handling_report' }],
      ['rp-oil', '用油报表', 'image21.png', '/monthlyReport · ReportPage.vue(reportType=gs_index)', { handler: 'unit_report' }],
      ['rp-gas', '用气报表', 'image22.png', '/monthlyReport · ReportPage.vue(reportType=group_cumulative)', { handler: 'unit_report' }],
      ['rp-company', '公司报表', 'image23.png', '/monthlyReport/monthepgsbb · ReportPage.vue', { handler: 'company_report', columns: ['名称', '1月 万度', '1月 吨', '1月 CO₂(吨)', '2月 万度', '2月 吨', '2月 CO₂(吨)', '3月 万度', '3月 吨'], fields: ['company', 'elec', 'water', 'tce', 'elec', 'water', 'tce', 'elec', 'water'], subTabs: ['公司报表', '国标对比表'] }]
    ]
  },
  {
    key: 'system',
    group: '系统管理',
    layout: 'table',
    handler: 'energy_warnings',
    filters: [
      { label: '报警类型', type: 'select', options: ['请选择', '超限', '通讯异常', '设备告警'] },
      { label: '厂区', type: 'select', options: COMPANY_OPTIONS },
      { label: '报警时间', type: 'date' },
      { label: '查询', type: 'query' }
    ],
    columns: ['设备名称', '报警位置', '报警时间', '状态', '处理人', '处理时间', '操作'],
    fields: ['name', 'level', 'time', 'status', 'operator', 'result', 'operate'],
    tools: ['下载', '打印'],
    extra: 'pagination',
    pages: [
      ['sys-alarm', '报警管理', 'image24.png', '/alermManage · alarm/alermManage.vue', { handler: 'energy_warnings', columns: ['设备名称', '报警位置', '报警时间', '状态', '处理人', '处理时间', '操作'], fields: ['name', 'level', 'time', 'status', 'operator', 'result', 'operate'] }],
      ['sys-permission', '权限管理', 'image25.png', '/system/customerData · dataRepair/customerData.vue', { handler: 'users', columns: ['序号', '账号', '姓名', '所属组织', '角色', '状态', '最后登录'], fields: ['id', 'uname', 'name', 'org', 'roles', 'status', 'last'], tools: ['下载', '新增'] }],
      ['sys-logs', '操作记录', 'image26.png', '/system/adminLogs · logs/adminLogs.vue', { handler: 'push_logs', columns: ['序号', '操作人', '操作内容', '操作时间', '结果'], fields: ['id', 'operator', 'content', 'time', 'result'], tools: ['下载', '打印'] }]
    ]
  },
  {
    key: 'entry',
    group: '数据补录',
    layout: 'table',
    handler: 'entry_handling',
    filters: TABLE_FILTERS,
    columns: ['序号', '公司名称', '数据时间', '电量(kWh)', '操作人', '操作时间', '操作'],
    fields: ['id', 'company', 'time', 'value', 'operator', 'date', 'operate'],
    tools: ['导入数据', '导入', '新增'],
    extra: 'pagination',
    pages: [
      ['de-oil', '油数据', 'image27.png', '/dataRepair/oliData · DataRepair/OilPage.vue', { handler: 'entry_handling', columns: ['序号', '公司名称', '内部汽油量(L)', '内部柴油量(L)', '协力单位汽油量(L)', '协力单位柴油量(L)', '操作人', '数据时间', '操作时间', '操作'], fields: ['id', 'company', 'total', 'foreign', 'domestic', 'source', 'operator', 'month', 'date', 'operate'] }],
      ['de-gas', '气数据', 'image28.png', '/dataRepair/fuelGasData · DataRepair/CrudPage.vue(repairType=fuelGas)', { handler: 'entry_handling' }],
      ['de-elec', '电数据', 'image29.png', '/dataRepair/elecData · CrudPage.vue(repairType=elec)', { handler: 'entry_handling' }],
      ['de-water', '水数据', 'image30.png', '/dataRepair/waterData · CrudPage.vue(repairType=water)', { handler: 'entry_handling' }],
      ['de-throughput', '吞吐量', 'image31.png', '/dataRepair/handlingCapacityData · CrudPage.vue(repairType=handlingCapacity)', { handler: 'entry_handling', columns: ['序号', '公司名称', '吞吐量(万吨)', '操作人', '数据时间', '操作时间', '操作'], fields: ['id', 'company', 'total', 'source', 'month', 'date', 'operate'] }],
      ['de-budget', '预算指标', 'image32.png', '/dataRepair/budgetData · DataRepair/BudgetPage.vue', { handler: 'entry_target', columns: ['序号', '公司名称', '综合能耗指标值', '单位', '千吨吞吐量可比指标', '单位', '公司用电目标值', '单位', '操作人', '操作时间', '操作'], fields: ['id', 'company', 'elec', 'source', 'water', 'source', 'total', 'source', 'operator', 'date', 'operate'], tools: ['查询', '修改'] }]
    ]
  },
  {
    key: 'green',
    group: '绿电能源',
    layout: 'report',
    handler: 'green_report',
    tabs: ['光伏', '风电', '岸电', '充电桩', '储能'],
    subTabs: ['日报表(kwh)', '月报表(kwh)', '年报表(kwh)'],
    filters: REPORT_FILTERS,
    columns: ['场站/单位', '设备', '发电量(kWh)', '装机容量', '等效小时', '节碳量(tCO₂)', '数据来源'],
    fields: ['name', 'key', 'gen', 'cap', 'hours', 'carbon', 'carbonBasis'],
    tools: ['下载', '打印'],
    treeItems: ['矿石码头', '专业码头', '光伏并网柜·矿石1#变电所', '光伏并网柜·矿石3#变电所', '光伏并网柜·专业1#变电所', '光伏并网柜·专业7#变电所', '光伏并网柜·专业8#变电所'],
    extra: 'tree',
    pages: [
      ['ge-monitor', '绿电监测', 'image33.png', '/greenMonitor · 绿电监测驾驶舱', { layout: 'monitor', handler: 'green_monitor', extra: 'kpi', tabs: ['绿电监测'], filters: [{ label: '选择时间', type: 'period', options: ['日', '年'] }, { label: '选择日期', type: 'month' }, { label: '查询', type: 'query' }], tools: [] }],
      ['ge-pv', '光伏报表', 'image34.png', '/greenReport · green/report.vue(greenType=pv)', { handler: 'greenReport:pv' }],
      ['ge-wind', '风电报表', 'image35.png', '/greenReport · green/report.vue(greenType=wind)', { handler: 'greenReport:wind' }],
      ['ge-shore', '岸电报表', 'image36.png', '/greenReport · green/report.vue(greenType=shore)', { handler: 'greenReport:shore' }],
      ['ge-charge', '充电桩报表', 'image37.png', '/greenReport · green/report.vue(greenType=charge)', { handler: 'greenReport:purchase' }],
      ['ge-storage', '储能报表', 'image38.png', '/greenReport · green/report.vue(greenType=storage)', { handler: 'greenReport:storage' }]
    ]
  },
  {
    key: 'carbon',
    group: '能碳管理',
    layout: 'table',
    handler: 'energy_analysis',
    filters: TABLE_FILTERS,
    columns: ['序号', '名称', '分类', '当期值', '同期值', '同比(%)', '状态'],
    fields: ['id', 'name', 'kind', 'cur', 'prev', 'yoy', 'status'],
    tools: ['下载', '打印'],
    extra: 'pagination',
    note: '清单有、截图无的模块按既有业务层独立生成；版式沿用原系统蓝色表头表格规范。',
    pages: [
      ['ca-comprehensive', '综合能耗分析', '—', 'v4 · energyAnalysis:company', { handler: 'energyAnalysis:company' }],
      ['ca-rank', '能耗排名', '—', 'v4 · rank', { handler: 'rank' }],
      ['ca-warning', '能耗预警', '—', 'v4 · energy_warnings', { handler: 'energy_warnings' }],
      ['ca-assess', '能效考核', '—', 'v4 · energy_assess', { handler: 'energy_assess' }],
      ['ca-idle', '空载损耗分析', '—', 'v4 · idle', { handler: 'idle' }],
      ['ca-diagnosis', '能耗异常诊断', '—', 'v4 · diagnoses', { handler: 'diagnoses' }],
      ['ca-saving-report', '节能评估报告', '—', 'v4 · saving_report', { handler: 'saving_report' }],
      ['ca-energy-assess', '用能考核', '—', 'v4 · assessments', { handler: 'assessments' }],
      ['ca-device-report', '重点设备能耗报表', '—', 'v4 · device_report', { handler: 'device_report' }],
      ['ca-loss-report', '线损率报表', '—', 'v4 · loss_report', { handler: 'loss_report' }],
      ['ca-emission', '碳排放核算', '—', 'v4 · carbon_summary', { handler: 'carbon_summary' }],
      ['ca-factors', '碳排放因子管理', '—', 'v4 · carbon_factors', { handler: 'carbon_factors' }],
      ['ca-decompose', '碳分解核算', '—', 'v4 · carbonDecompose:company', { handler: 'carbonDecompose:company' }],
      ['ca-meter-data', '水电表数据', '—', 'v4 · meters', { handler: 'meters' }],
      ['ca-meter-maintain', '水电表维护', '—', 'v4 · meter_orders', { handler: 'meter_orders' }],
      ['ca-realtime', '实时采集', '—', 'v4 · collect', { handler: 'collect' }]
    ]
  },
  {
    key: 'misc',
    group: '其他（v4）',
    layout: 'table',
    handler: 'gate_cranes',
    filters: TABLE_FILTERS,
    columns: ['序号', '设备/事项', '状态', '数值', '时间', '说明'],
    fields: ['id', 'name', 'status', 'value', 'time', 'info'],
    tools: ['下载', '打印'],
    extra: 'pagination',
    pages: [
      ['ms-crane', '门机单机计量', '—', 'v4 · gate_cranes', { handler: 'gate_cranes' }],
      ['ms-group-push', '河港集团推送', '—', 'v4 · push_devices', { handler: 'push_devices' }],
      ['ms-push-logs', '推送日志', '—', 'v4 · push_logs', { handler: 'push_logs' }],
      ['ms-screen', '独立能源大屏', '—', 'v4 · 已上线（登录首页）', { layout: 'screen', handler: 'energy_screen', extra: 'none', tools: [], filters: [] }]
    ]
  }
];

/** pageKey（other_<key>） → 页面配置 */
export const LEGACY_PAGES: Record<string, LegacyPageConfig> = {};

/** 供 nav.config.ts 生成「其他」一级导航下的真实子路由 */
export const OTHER_NAV_PAGES: Array<{ key: string; title: string; desc: string }> = [];

LEGACY_GROUPS.forEach(g => {
  g.pages.forEach(([key, title, screenshot, legacyRoute, override]) => {
    const cfg: LegacyPageConfig = {
      key: `other_${key}`,
      title,
      group: g.group,
      screenshot,
      legacyRoute,
      layout: g.layout,
      tabs: g.tabs || [],
      subTabs: g.subTabs || [],
      filters: g.filters,
      columns: g.columns,
      fields: g.fields,
      handler: g.handler,
      tools: g.tools,
      treeItems: g.treeItems || [],
      extra: g.extra || 'none',
      note: g.note || NOTE_BASE,
      ...(override || {})
    };
    LEGACY_PAGES[cfg.key] = cfg;
    OTHER_NAV_PAGES.push({
      key,
      title: `${g.group} · ${title}`,
      desc: `原系统页面：${g.group} / ${title}；原始路由 ${legacyRoute}；截图 ${screenshot}。${cfg.note}`
    });
  });
});

/**
 * 需求文档模块 ↔ 截图页面 的对应（名称不必完全一致）
 * key = 需求模块路由 pageKey，value = 原版页面配置 key
 */
export const MODULE_LEGACY_MAP: Record<string, string> = {
  // 需求「能源采集·水/电/油/气」= 截图「能耗监测·用水/用电/用油/用气分析」
  // 这 4 页已由 CollectionLegacyPage 完成原版还原，此处登记映射便于核对
  collection_electric: 'other_ce-elec',
  collection_water: 'other_ce-water',
  collection_oil: 'other_ce-oil',
  collection_gas: 'other_ce-gas',
  // 需求「生产数据采集·吞吐量」= 截图「数据补录·吞吐量」
  collection_production: 'other_de-throughput',
  // 需求「能耗分析」各页
  analysis_proportion: 'other_ce-efficiency',
  analysis_report: 'other_rp-elec',
  analysis_comprehensive: 'other_ue-analysis',
  analysis_warning: 'other_sys-alarm',
  analysis_efficiency: 'other_as-result',
  // 需求「能耗报表」
  reports_regular: 'other_rp-elec',
  reports_company: 'other_rp-company',
  reports_device: 'other_rp-handling',
  reports_loss: 'other_ca-loss-report',
  // 需求「电水表检测功能」
  meter_data: 'other_de-elec',
  meter_alarm: 'other_sys-alarm',
  // 需求「权限管理」
  permission_config: 'other_sys-permission'
};

/** 清单有、截图无 → 独立生成（沿用 BusinessPage 既有成果）的页面说明 */
export const INDEPENDENT_PAGES = [
  'analysis_idle（空载待机能耗统计）',
  'dual-carbon_emission / factors / decompose / ledger / traceability（双碳管理 5 页）',
  'saving_electric / water / device / diagnosis / report（节能分析 5 页）',
  'collection_meters（重点能耗设备实时电表数）',
  'system_report / permission / logs（系统管理）',
  '首页驾驶舱与数据大屏（已完成，不改动）'
];

/** 取页面配置（pageKey 或 legacyKey 均可） */
export function getLegacyPage(pageKey: string): LegacyPageConfig | undefined {
  if (LEGACY_PAGES[pageKey]) return LEGACY_PAGES[pageKey];
  const mapped = MODULE_LEGACY_MAP[pageKey];
  return mapped ? LEGACY_PAGES[mapped] : undefined;
}
