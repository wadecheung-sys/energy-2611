/**
 * 本地菜单数据（对应后端接口 common/goMainPage 与 common/main_nav 的返回结构）
 * --------------------------------------------------------------
 * 菜单严格对齐《唐山港能耗系统功能及报价》的必要内容，只保留可落地、可检验的功能（11 模块 / 28 页签）：
 *   用能考核（目标值 vs 实际、班组排班）、能耗分析（综合能耗分析、能耗排名、能耗预警、能效考核）、
 *   节能分析（空载损耗、异常诊断、节能评估报告）、能耗报表（单位 / 公司 / 重点设备 / 线损率 / 作业量）、
 *   双碳管理（核算、因子、分解、碳效码）、计量表计（水电表数据、维护）、数据对接（门机单机计量、集团推送、推送日志）、
 *   绿电能源（监测、报表）、能源采集（电 / 水 / 油 / 气实时采集）、数据补录（吞吐量、能耗目标值）、系统管理（权限管理）。
 * 原系统中重复或无法检验的页面（四类能源分析页、态势、三维、补录细项、报警记录等）保留源码但不再下发。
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
  m(1001, '用能考核', 'yongnengkaohe', '/m-assess', '/energyAssess', [
    ['用能考核', '/energyAssess', 'upgrade/assessment/quota'],
    ['班组排班', '/teamSchedule', 'upgrade/team/schedule']
  ]),
  m(1002, '能耗分析', 'gongsiyongneng', '/m-analysis', '/energyAnalysisPro', [
    ['综合能耗分析', '/energyAnalysisPro', 'upgrade/saving/analysis'],
    ['能耗排名', '/energyRank', 'upgrade/saving/rank'],
    ['能耗预警', '/energyWarnings', 'upgrade/saving/warnings'],
    ['能效考核', '/efficiencyAssess', 'upgrade/saving/assessment']
  ]),
  m(1003, '节能分析', 'jienengfenxi', '/m-saving', '/idleAnalysis', [
    ['空载损耗分析', '/idleAnalysis', 'upgrade/saving/idle'],
    ['能耗异常诊断', '/anomalyDiagnosis', 'upgrade/saving/diagnosis'],
    ['节能评估报告', '/savingReport', 'upgrade/saving/report']
  ]),
  m(1004, '能耗报表', 'nenghaobaobiao', '/m-report', '/unitReport', [
    ['单位报表', '/unitReport', 'upgrade/report/unit'],
    ['公司报表', '/companyReport', 'upgrade/report/company'],
    ['重点设备能耗报表', '/deviceReport', 'upgrade/report/device'],
    ['线损率报表', '/lossReport', 'upgrade/report/loss'],
    ['作业量报表', '/handlingReport', 'upgrade/report/handling']
  ]),
  m(1005, '双碳管理', 'shuangtan', '/m-carbon', '/carbonAccount', [
    ['碳排放核算', '/carbonAccount', 'upgrade/carbon/account'],
    ['碳排放因子管理', '/carbonFactors', 'upgrade/carbon/factors'],
    ['碳分解核算', '/carbonDecompose', 'upgrade/carbon/decompose'],
    ['碳效码', '/carbonCodes', 'upgrade/carbon/codes']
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
  m(1008, '绿电能源', 'lvdian', '/m-green', '/greenMonitor', [
    ['绿电监测', '/greenMonitor', 'upgrade/green/monitor'],
    ['绿电报表', '/greenReport', 'upgrade/green/report']
  ]),
  m(1009, '能源采集', 'nengyuancaiji', '/m-collect', '/energyCollect', [
    ['实时采集', '/energyCollect', 'upgrade/collect/index']
  ]),
  m(1010, '数据补录', 'shujubulu', '/m-data', '/dataEntry', [
    ['数据补录', '/dataEntry', 'upgrade/data/entry']
  ]),
  m(1011, '系统管理', 'xitongguanli', '/m-system', '/permission', [
    ['权限管理', '/permission', 'upgrade/system/permission']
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
