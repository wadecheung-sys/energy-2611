/**
 * 页面内容配置表
 * ----------------------------------------------------------------
 * key 为路由 name（`${模块key}_${页面key}`），value 指定该页消费哪份业务数据。
 * 数据来自 v4 业务层快照 `business.json`（由 .run/gen-business-data.mjs 导出），
 * 页面主体由通用内容页按数据形状自动渲染 KPI / 图表 / 明细表。
 *
 * 未配置的页面（首页驾驶舱、其他索引）保持原有呈现，便于后续逐步精修。
 */
export interface PageContentConfig {
  /** business.json 中的业务数据键 */
  handler: string;
  /** 口径说明（展示在页面底部） */
  note?: string;
  /** 指定专用内容组件（默认按数据形状自动渲染） */
  component?: 'legacy-collection';
}

const NOTE_COLLECT = '数据通道：自动对接 / 人工录入；表计实时读数与通讯状态沿用既有业务口径。';
const NOTE_REPORT = '统计口径沿用既有业务层；吨与 TEU 分母、年值是否为累计口径待业务确认。';
const NOTE_CARBON = '碳排放按范围一/范围二核算；外购绿电计入清洁能源使用率，减排单列不重复折算。';
const NOTE_SYSTEM = '角色、用户与日志沿用既有业务层；真实权限访问控制属后续联调边界。';

export const PAGE_CONTENT: Record<string, PageContentConfig> = {
  // 能源采集
  collection_water: { handler: 'collect:water', note: NOTE_COLLECT, component: 'legacy-collection' },
  collection_electric: { handler: 'collect:elec', note: NOTE_COLLECT, component: 'legacy-collection' },
  collection_oil: { handler: 'collect:oil', note: NOTE_COLLECT, component: 'legacy-collection' },
  collection_gas: { handler: 'collect:gas', note: NOTE_COLLECT, component: 'legacy-collection' },
  collection_production: { handler: 'handling_report', note: '吞吐量由各单位按固定格式每月录入，联动作业量、单吨能耗与碳强度。' },
  collection_meters: { handler: 'meters', note: '对接河港集团能源管理平台；228 台大型港机每台实时电耗与电表通讯状态，5 台共用地井箱需单独计量。' },

  // 能耗分析
  analysis_proportion: { handler: 'home_energy', note: '水电油气占比按折标系数折算后统计。' },
  analysis_report: { handler: 'company_report', note: NOTE_REPORT },
  analysis_idle: { handler: 'idle', note: '空载待机时长可对接生产作业系统自动统计。' },
  analysis_comprehensive: { handler: 'energyAnalysis:company', note: '支持综合 / 公司级 / 设备 / 泊位区域 / 班组等维度切换分析。' },
  analysis_warning: { handler: 'energy_warnings', note: '分公司、泊位、部门、班组、设备超预警值自动报警，支持阈值配置与确认。' },
  analysis_efficiency: { handler: 'energy_assess', note: '可对重点设备考核，也可对班组、部门进行考核。' },

  // 双碳管理
  'dual-carbon_emission': { handler: 'carbon_summary', note: NOTE_CARBON },
  'dual-carbon_factors': { handler: 'carbon_factors', note: '内置国标与交通运输部港口行业碳因子库，支持手动修改更新。' },
  'dual-carbon_decompose': { handler: 'carbonDecompose:company', note: '按时间、分公司、重点设备、泊位等维度拆分碳排放。' },
  'dual-carbon_ledger': { handler: 'carbon_codes', note: '自动台账包含能源消耗、排放因子、计算过程与数据来源。' },
  'dual-carbon_traceability': { handler: 'green_monitor', note: '自发绿电与外购绿电分别建档，做到绿电可追溯。' },

  // 能耗报表
  reports_regular: { handler: 'company_report', note: NOTE_REPORT },
  reports_company: { handler: 'company_report', note: NOTE_REPORT },
  reports_device: { handler: 'device_report', note: NOTE_REPORT },
  reports_loss: { handler: 'loss_report', note: '以配电室为单位统计线损率。' },

  // 电水表检测功能
  meter_data: { handler: 'meters', note: '按变电所和各单位展示对应电表数据，变电所展示进出线占比率。' },
  meter_alarm: { handler: 'meter_orders', note: '参照维保流程统计水电表完好率、报警信息与修复完成时间。' },

  // 权限管理
  permission_config: { handler: 'users', note: NOTE_SYSTEM },

  // 节能分析
  saving_electric: { handler: 'saving_report', note: '功率因数评估、变压器负载率分析、谐波损耗分析。' },
  saving_water: { handler: 'saving_report', note: '根据上下级水表用量计算合理损耗，过大发出预警。' },
  saving_device: { handler: 'idle', note: '监测卸船机、门机、皮带机空载损耗时间及能耗量。' },
  saving_diagnosis: { handler: 'diagnoses', note: '能耗偏离基准值报警、单吨能耗预警。' },
  saving_report: { handler: 'saving_report', note: '定期（月、季度、年）自动生成节能评估报告。' },

  // 系统管理
  system_report: { handler: 'custom_report', note: '公司 / 设备 / 线损 / 作业量 / 绿电五类数据源，支持模板保存与导出。' },
  system_permission: { handler: 'roles', note: NOTE_SYSTEM },
  system_logs: { handler: 'push_logs', note: '操作与集团推送日志留痕。' }
};
