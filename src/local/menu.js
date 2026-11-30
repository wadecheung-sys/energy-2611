/**
 * 本地菜单数据（对应后端接口 common/goMainPage 与 common/main_nav 的返回结构）
 * --------------------------------------------------------------
 * 系统最终由两部分构成：
 *   1) 原内容保留部分：按《唐山港能源平台截图【标记】》的目录保留 ——
 *      公司用能（用电 / 用水 / 用气 / 用油分析、能效分析、趋势分析、单位能耗分析、碳效码）、
 *      用能考核（定额管理、定额设置、考核结果、班组管理 / 排班 / 考核）、
 *      能耗报表（单位报表 5 类、公司报表）、绿电能源（绿电监测）、数据补录（油 / 气 / 电 / 水 / 吞吐量 / 预算指标）、
 *      系统管理（报警管理、操作记录）、能源采集（电力 / 水 / 油 / 气监测）。
 *   2) 新需求升级 / 新增部分：按《与河港集团数据中台对接技术规格书》与《能耗系统功能及报价》——
 *      双碳管理（碳排放核算、碳排放因子管理、碳分解核算）、计量表计（水电表数据、水电表维护）、
 *      数据对接（门机单机计量、河港集团推送、推送日志）、节能分析（综合能耗分析、能耗预警、能效考核、空载损耗、异常诊断、节能评估报告）、
 *      报表优化（重点设备能耗报表、线损率报表、作业量报表、绿电报表）、权限管理升级（组织机构 / 角色 / 用户）。
 * 不再纳入菜单的旧页面（能耗现状、各类态势、三维、冷源 / 热源、基础设施、租费、设备工单、停车场、会议室等）保留源码但不发布。
 * 字段结构与 auth.js / newSlider.vue 消费的字段保持一致：
 *   模块：id, pid, name, path, component, redirect, icon, has_auth, order, meta, children
 *   页面：id, pid, name（取组件路径 slug，保证全局唯一），path, component, order, meta
 */

function m (id, name, icon, path, redirect, children) {
  return {
    id: String(id), pid: '0', name, path, redirect,
    component: 'energy/energyIndex',
    icon, has_auth: true, display: '1', order: String(id - 1000),
    meta: { title: name, icon: '' },
    children: children.map((c, i) => ({
      id: String(id * 100 + i + 1), pid: String(id),
      name: c[2].replace(/\//g, '-'), path: c[1], component: c[2],
      index: c[2].split('/').pop(), order: String(i + 1),
      meta: { title: c[0], icon: '' }, children: []
    }))
  }
}

export const MODULES = [
  m(1001, '公司用能', 'gongsiyongneng', '/m-company', '/energyAnalysis', [
    ['用电分析', '/energyAnalysis', 'energy/energyAnalysis'],
    ['用水分析', '/waterAnalysis', 'water/waterAnalysis'],
    ['用气分析', '/gasAnalysis', 'gas/gasAnalysis'],
    ['用油分析', '/oilAnalysis', 'oil/oilAnalysis'],
    ['能效分析', '/energyEvaluation', 'energy/energyEvaluation'],
    ['趋势分析', '/tsg_overall_trend', 'energy/tsg_overall_trend'],
    ['单位能耗分析', '/energyRank', 'energy/energyRank'],
    ['碳效码', '/carbonCodes', 'upgrade/carbon/codes']
  ]),
  m(1002, '用能考核', 'yongnengkaohe', '/m-assess', '/energyQuota', [
    ['定额管理', '/energyQuota', 'energy/energyQuota'],
    ['定额设置', '/quotaConfig', 'energy/quotaConfig'],
    ['考核结果', '/powerCheck', 'energy/powerCheck'],
    ['班组管理', '/groupData', 'dataRepair/groupData'],
    ['班组排班', '/energyPb', 'energy/energyPb'],
    ['班组考核', '/energyBz', 'energy/energyBz']
  ]),
  m(1003, '能耗报表', 'nenghaobaobiao', '/m-report', '/electricityReport', [
    ['单位报表-用电', '/electricityReport', 'electric/electricityReport'],
    ['单位报表-用水', '/waterReport', 'water/waterReport'],
    ['单位报表-用油', '/oilReport', 'oil/oilReport'],
    ['单位报表-用气', '/gasReport', 'gas/gasReport'],
    ['单位报表-作业量', '/handlingReport', 'upgrade/report/handling'],
    ['公司报表', '/monthepgsbb', 'monthlyReport/monthepgsbb'],
    ['重点设备能耗报表', '/deviceReport', 'upgrade/report/device'],
    ['线损率报表', '/lossReport', 'upgrade/report/loss']
  ]),
  m(1004, '节能分析', 'jienengfenxi', '/m-saving', '/energyAnalysisPro', [
    ['综合能耗分析', '/energyAnalysisPro', 'upgrade/saving/analysis'],
    ['能耗预警', '/energyWarnings', 'upgrade/saving/warnings'],
    ['能效考核', '/efficiencyAssess', 'upgrade/saving/assessment'],
    ['空载损耗分析', '/idleAnalysis', 'upgrade/saving/idle'],
    ['能耗异常诊断', '/anomalyDiagnosis', 'upgrade/saving/diagnosis'],
    ['节能评估报告', '/savingReport', 'upgrade/saving/report']
  ]),
  m(1005, '双碳管理', 'shuangtan', '/m-carbon', '/carbonAccount', [
    ['碳排放核算', '/carbonAccount', 'upgrade/carbon/account'],
    ['碳排放因子管理', '/carbonFactors', 'upgrade/carbon/factors'],
    ['碳分解核算', '/carbonDecompose', 'upgrade/carbon/decompose']
  ]),
  m(1006, '计量表计', 'jiliangbiaoji', '/m-meter', '/meterData', [
    ['水电表数据', '/meterData', 'upgrade/meters/data'],
    ['水电表维护', '/meterMaintain', 'upgrade/meters/maintain']
  ]),
  m(1007, '数据对接', 'shujuduijie', '/m-link', '/gateCranes', [
    ['门机单机计量', '/gateCranes', 'upgrade/link/gateCranes'],
    ['河港集团推送', '/pushDevices', 'upgrade/link/push'],
    ['推送日志', '/pushLogs', 'upgrade/link/logs']
  ]),
  m(1008, '绿电能源', 'lvdian', '/m-green', '/photovoltaicMonitoring', [
    ['绿电监测', '/photovoltaicMonitoring', 'photovoltaic/photovoltaicMonitoring'],
    ['绿电报表', '/greenReport', 'upgrade/green/report']
  ]),
  m(1009, '能源采集', 'nengyuancaiji', '/m-collect', '/electricityMonitor', [
    ['电力监控', '/electricityMonitor', 'electric/electricityMonitor'],
    ['水监测', '/waterMonitoring', 'water/waterMonitoring'],
    ['油监测', '/oilIndex', 'oil/oilIndex'],
    ['气监测', '/gasMonitoring', 'gas/gasMonitoring']
  ]),
  m(1010, '数据补录', 'shujubulu', '/m-data', '/oliData', [
    ['油数据', '/oliData', 'dataRepair/oliData'],
    ['气数据', '/fuelGasData', 'dataRepair/fuelGasData'],
    ['电数据', '/elecData', 'dataRepair/elecData'],
    ['水数据', '/waterData', 'dataRepair/waterData'],
    ['吞吐量', '/handlingCapacityData', 'dataRepair/handlingCapacityData'],
    ['预算指标', '/budgetData', 'dataRepair/budgetData']
  ]),
  m(1011, '系统管理', 'xitongguanli', '/m-system', '/alermManage', [
    ['报警管理', '/alermManage', 'alarm/alermManage'],
    ['权限管理', '/permission', 'upgrade/system/permission'],
    ['操作记录', '/adminLogs', 'logs/adminLogs']
  ])
]

const byId = {}
MODULES.forEach((mod) => { byId[mod.id] = mod })

/** 深拷贝：permission.js 的 filterAsyncRouter 会就地改写 component（字符串→加载函数），必须每次返回全新对象 */
function clone (mod) {
  return JSON.parse(JSON.stringify(mod))
}

/** 首页模块列表：common/goMainPage */
export function modules () {
  return MODULES.map(clone)
}

/** 模块菜单树：common/main_nav —— 请求的模块置首（newSlider.vue 取 res[0] 作为落地模块） */
export function menuTree (parentId) {
  const list = MODULES.slice()
  const idx = list.findIndex((mod) => mod.id === String(parentId))
  if (idx > 0) list.unshift(list.splice(idx, 1)[0])
  return list.map(clone)
}

export function findModule (id) {
  return byId[String(id)] || null
}
