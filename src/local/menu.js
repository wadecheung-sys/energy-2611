/**
 * 本地菜单数据（对应后端接口 common/goMainPage 与 common/main_nav 的返回结构）
 * ----------------------------------------------------------------
 * v4 仅重排导航与路由入口，不重做业务页面：
 *   公司用能、单位能耗、用能考核、能耗报表、系统管理、数据补录、绿色能源，
 *   其余升级页面集中到能碳管理，数据对接页面归入其他。
 * 原系统已有但未下发的页面直接复用其组件与既有数据通道。
 * 同一组件需要多个入口时，以不同 path 和路由 name 区分，避免重复命名。
 */

function m (id, name, icon, path, redirect, children) {
  return {
    id: String(id), pid: '0', name, path, redirect,
    component: 'energy/energyIndex',
    icon, has_auth: true, display: '1', order: String(id - 1000),
    meta: { title: name, icon: '' },
    children: children.map((c, i) => ({
      id: String(id * 100 + i + 1), pid: String(id),
      name: c[1].replace(/^\//, ''), path: c[1], component: c[2],
      index: c[1].replace(/^\//, ''), order: String(i + 1),
      meta: Object.assign({ title: c[0], icon: '' }, c[3] || {}), children: []
    }))
  }
}

export const MODULES = [
  m(1001, '公司用能', 'gongsiyongneng', '/m-company', '/electricityAnalysis', [
    ['用电分析', '/electricityAnalysis', 'electric/electricityAnalysis'],
    ['用水分析', '/waterAnalysis', 'water/waterAnalysis'],
    ['用气分析', '/gasAnalysis', 'gas/gasAnalysis'],
    ['用油分析', '/oilAnalysis', 'oil/oilAnalysis'],
    ['能效分析', '/energyEvaluation', 'energy/energyEvaluation'],
    ['趋势分析', '/energyAnalysis', 'energy/energyAnalysis']
  ]),
  m(1002, '单位能耗', 'dianlijiankong', '/m-unit', '/unitReport', [
    ['单位能耗分析', '/unitReport', 'upgrade/report/unit'],
    ['碳效码', '/carbonCodes', 'upgrade/carbon/codes']
  ]),
  m(1003, '用能考核', 'yongnengkaohe', '/m-assess', '/energyQuota', [
    ['定额管理', '/energyQuota', 'energy/energyQuota'],
    ['定额设置', '/quotaConfig', 'energy/quotaConfig'],
    ['班组管理', '/groupData', 'dataRepair/groupData'],
    ['班组排班', '/teamSchedule', 'upgrade/team/schedule'],
    ['班组考核', '/energyBz', 'energy/energyBz']
  ]),
  m(1004, '能耗报表', 'nenghaobaobiao', '/m-report', '/electricityReport', [
    ['用电报表', '/electricityReport', 'electric/electricityReport'],
    ['用水报表', '/waterReport', 'water/waterReport'],
    ['作业量报表', '/handlingReport', 'upgrade/report/handling'],
    ['用油报表', '/oilReport', 'oil/oilReport'],
    ['用气报表', '/gasReport', 'gas/gasReport'],
    ['公司报表', '/companyReport', 'upgrade/report/company']
  ]),
  m(1005, '系统管理', 'xitongguanli', '/m-system', '/reportManagement', [
    ['报表管理', '/reportManagement', 'upgrade/report/company'],
    ['权限管理', '/permission', 'upgrade/system/permission'],
    ['操作记录', '/adminLogs', 'logs/adminLogs']
  ]),
  m(1006, '数据补录', 'shujubulu', '/m-data', '/dataEntry', [
    ['数据补录', '/dataEntry', 'upgrade/data/entry']
  ]),
  m(1007, '绿色能源', 'lvdian', '/m-green', '/greenMonitor', [
    ['绿电监测', '/greenMonitor', 'upgrade/green/monitor'],
    ['光伏报表', '/pvReport', 'upgrade/green/report', { greenType: 'pv' }],
    ['风电报表', '/windReport', 'upgrade/green/report', { greenType: 'wind' }],
    ['岸电报表', '/shorePowerReport', 'upgrade/green/report', { greenType: 'shore' }],
    ['充电桩报表', '/chargingReport', 'upgrade/green/report', { greenType: 'charger' }],
    ['储能报表', '/storageReport', 'upgrade/green/report', { greenType: 'storage' }]
  ]),
  m(1008, '能碳管理', 'shuangtan', '/m-carbon', '/energyAnalysisPro', [
    ['综合能耗分析', '/energyAnalysisPro', 'upgrade/saving/analysis'],
    ['能耗排名', '/energyRank', 'upgrade/saving/rank'],
    ['能耗预警', '/energyWarnings', 'upgrade/saving/warnings'],
    ['能效考核', '/efficiencyAssess', 'upgrade/saving/assessment'],
    ['空载损耗分析', '/idleAnalysis', 'upgrade/saving/idle'],
    ['能耗异常诊断', '/anomalyDiagnosis', 'upgrade/saving/diagnosis'],
    ['节能评估报告', '/savingReport', 'upgrade/saving/report'],
    ['用能考核', '/energyAssess', 'upgrade/assessment/quota'],
    ['重点设备能耗报表', '/deviceReport', 'upgrade/report/device'],
    ['线损率报表', '/lossReport', 'upgrade/report/loss'],
    ['碳排放核算', '/carbonAccount', 'upgrade/carbon/account'],
    ['碳排放因子管理', '/carbonFactors', 'upgrade/carbon/factors'],
    ['碳分解核算', '/carbonDecompose', 'upgrade/carbon/decompose'],
    ['水电表数据', '/meterData', 'upgrade/meters/data'],
    ['水电表维护', '/meterMaintain', 'upgrade/meters/maintain'],
    ['实时采集', '/energyCollect', 'upgrade/collect/index']
  ]),
  m(1009, '其他', 'shujuduijie', '/m-other', '/gateCranes', [
    ['门机单机计量', '/gateCranes', 'upgrade/link/gateCranes'],
    ['河港集团推送', '/pushDevices', 'upgrade/link/push'],
    ['推送日志', '/pushLogs', 'upgrade/link/logs']
  ])
]

const byId = {}
MODULES.forEach((mod) => { byId[mod.id] = mod })

/** 每次返回全新对象，避免动态路由加载函数改写原菜单。 */
function clone (mod) {
  return JSON.parse(JSON.stringify(mod))
}

export function modules () {
  return MODULES.map(clone)
}

export function menuTree (parentId) {
  const list = MODULES.slice()
  const idx = list.findIndex((mod) => mod.id === String(parentId))
  if (idx > 0) list.unshift(list.splice(idx, 1)[0])
  return list.map(clone)
}

export function findModule (id) {
  return byId[String(id)] || null
}
