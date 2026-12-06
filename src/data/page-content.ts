/**
 * 页面内容配置表
 * ----------------------------------------------------------------
 * key 为路由 name（`${模块key}_${页面key}`），value 指定该页消费哪份业务数据。
 * 数据来自 v4 业务层快照 `business.json`（由 .run/gen-business-data.mjs 导出），
 * 页面主体由通用内容页按数据形状自动渲染 KPI / 图表 / 明细表。
 *
 * 未配置的页面（首页驾驶舱）保持原有呈现，便于后续逐步精修。
 */
export interface PageContentConfig {
  /** business.json 中的业务数据键 */
  handler: string;
  /** 配置保留字段；页面不再展示任何口径/溯源说明 */
  note?: string;
  /** 指定专用内容组件（默认按数据形状自动渲染） */
  component?:
    | 'energy-proportion'
    | 'unit-report'
    | 'report-template'
    | 'alarm-manage'
    | 'energy-alarm'
    | 'alarm-config'
    | 'energy-flow'
    | 'assessment'
    | 'saving-potential'
    | 'saving-effect'
    | 'org-structure'
    | 'user-manage'
    | 'coefficient'
    | 'operation-log'
    | 'shift-schedule'
    | 'energy-control'
    | 'flow-analysis'
    | 'carbon-factor'
    | 'company-report'
    | 'device-report'
    | 'line-loss';
}

const NOTE_REPORT = '';
const NOTE_CARBON = '';

export const PAGE_CONTENT: Record<string, PageContentConfig> = {
  // 能耗分析
  analysis_proportion: { handler: 'home_energy', component: 'energy-proportion' },
  analysis_report: { handler: 'company_report', component: 'flow-analysis', note: NOTE_REPORT },
  analysis_idle: { handler: 'idle' },
  analysis_comprehensive: { handler: 'energyAnalysis:company', component: 'energy-control' },

  // 双碳管理
  'dual-carbon_emission': { handler: 'carbon_summary', note: NOTE_CARBON },
  'dual-carbon_factors': { handler: 'carbon_factors', component: 'carbon-factor', note: '内置国标与交通运输部港口行业碳因子库，支持手动修改更新。' },
  'dual-carbon_decompose': { handler: 'carbonDecompose:company', note: '按时间、分公司、重点设备、泊位等维度拆分碳排放。' },
  'dual-carbon_ledger': { handler: 'carbon_codes', note: '自动台账包含能源消耗、排放因子、计算过程与数据来源。' },
  'dual-carbon_traceability': { handler: 'green_monitor', note: '自发绿电与外购绿电分别建档，做到绿电可追溯。' },

  // 能耗报表：四页各自分析维度不同
  //   常规报表 = 表计维度（5 介质 + 分摊/日月年/表底数据 + 分类能耗树 + 逐日大表）
  //   公司报表 = 组织架构维度（集团/分公司/单位/班组，末级到班组）
  //   设备报表 = 设备维度（设备大类/设备类型/单台设备，末级到设备）
  //   线损率报表 = 进线/出线维度（逐级流转损耗、无效损耗与线损率）
  reports_regular: { handler: 'company_report', component: 'report-template', note: NOTE_REPORT },
  reports_company: { handler: 'company_report', component: 'company-report', note: NOTE_REPORT },
  reports_device: { handler: 'device_report', component: 'device-report', note: NOTE_REPORT },
  reports_loss: { handler: 'loss_report', component: 'line-loss', note: '以配电室为单位统计线损率。' },

  // 能耗监测：四级组织能流 / 能耗报警（报警值·阈值·报警类型）/ 能效考核
  meter_data: { handler: 'meters', component: 'energy-flow' },
  meter_alarm_manage: { handler: 'energy_warnings', component: 'energy-alarm' },
  meter_assessment: { handler: 'energy_assess', component: 'assessment' },

  // 权限管理
  permission_config: { handler: 'users' },

  // 节能分析：潜力诊断 + 成效评估
  saving_potential: { handler: 'saving_report', component: 'saving-potential' },
  saving_effect: { handler: 'saving_report', component: 'saving-effect' },

  // 系统管理：四级组织维护 / 用户与角色 / 班组排班 / 折算系数（电能 kWh 统一基准）/ 操作日志 / 报警阈值配置
  system_org: { handler: 'org_tree', component: 'org-structure' },
  system_user: { handler: 'users', component: 'user-manage' },
  system_schedule: { handler: 'team_schedule', component: 'shift-schedule' },
  system_coefficient: { handler: 'energy_convert', component: 'coefficient' },
  system_logs: { handler: 'push_logs', component: 'operation-log' },
  system_alarm: { handler: 'energy_warnings', component: 'alarm-config' }
};
