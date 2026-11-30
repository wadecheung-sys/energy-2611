import { pathToFileURL } from 'url'
import path from 'path'
const m = await import(pathToFileURL(path.resolve('.run/mocktest/mock.mjs')).href)
const SHAPES = (await import(pathToFileURL(path.resolve('.run/mocktest/shapes.mjs')).href)).default
let n = 0, bad = 0, arrRoot = 0, objRoot = 0, scalarRoot = 0, emptyObj = 0
for (const k of Object.keys(SHAPES)) {
  try {
    const v = m.mockFromShape(k, SHAPES[k]); n++
    if (Array.isArray(v)) arrRoot++
    else if (typeof v === 'object' && v !== null) { objRoot++; if (!Object.keys(v).length) emptyObj++ }
    else scalarRoot++
    // 深度遍历检查：统计数组/字符串/数值/空对象数量
  } catch (e) { bad++; console.log('ERR', k, e.message) }
}
console.log('generated', n, 'errors', bad, '| root array/obj/scalar:', arrRoot, objRoot, scalarRoot, '| empty root objects:', emptyObj)
const s = (x, d) => {
  if (d > 2) return '…'
  if (Array.isArray(x)) return '[' + x.slice(0, 3).map((i) => s(i, d + 1)).join(', ') + (x.length > 3 ? ', …(' + x.length + ')' : '') + ']'
  if (x && typeof x === 'object') { const o = {}; Object.keys(x).slice(0, 5).forEach((kk) => { o[kk] = s(x[kk], d + 1) }); return o }
  return x
}
for (const k of ['tsg_overall_trend/index', 'efficiency_ranking/index', 'energy_assessment/overview', 'common/get_factory_category_list', 'alerm/getpopupdata', 'elec_analysis/index']) {
  const v = m.mockFromShape(k, SHAPES[k])
  console.log('\n## ' + k + '\n' + JSON.stringify(s(v, 0)).slice(0, 520))
}
