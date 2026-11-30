// 合并逐模块探测的接口结构 → data/shapes.json
//   shapes_m1..8.json    第三轮（记录代理长度 1，可记录行内字段 x[].field）
//   shapes_m11..18.json  第一轮（记录代理长度 0，x[0] 读取只能来自页面代码）
// 输出每路径：get/len/idx/num/str/keys/calls + idxV1（第一轮的下标读取次数）
// 用法: node .run/merge-shapes.js  → 输出到 .run/stage/shapes.json
const fs = require('fs')
const path = require('path')
const HERE = __dirname
const merged = {}
const stat = { files: 0, v1: 0, v3: 0 }
for (const f of fs.readdirSync(HERE)) {
  const m = /^shapes_m(\d+)\.json$/.exec(f)
  if (!m) continue
  const mod = parseInt(m[1], 10)
  const isV1 = mod >= 11
  let obj
  try { obj = JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8')) } catch (e) { console.log('skip', f, 'parse error'); continue }
  stat.files++; if (isV1) stat.v1++; else stat.v3++
  Object.keys(obj).forEach((iface) => {
    const k = iface.toLowerCase()
    merged[k] = merged[k] || { __name: iface, paths: {} }
    Object.keys(obj[iface]).forEach((p) => {
      const src = obj[iface][p]
      const dst = merged[k].paths[p] = merged[k].paths[p] || { get: 0, len: 0, idx: 0, idxV1: 0, num: 0, str: 0, json: 0, keys: 0, calls: {} }
      ;['get', 'len', 'idx', 'num', 'str', 'json', 'keys'].forEach((f2) => { dst[f2] += src[f2] || 0 })
      if (isV1) dst.idxV1 += src.idx || 0
      Object.keys(src.calls || {}).forEach((c) => { dst.calls[c] = (dst.calls[c] || 0) + src.calls[c] })
    })
  })
}
const out = {}
const cnt = { strong: 0, weak: 0 }
Object.keys(merged).sort().forEach((k) => {
  const paths = merged[k].paths
  const keys = Object.keys(paths)
  keys.forEach((p) => {
    // 噪声路径：Vue 响应式对记录代理的读取（x[] / x[][] 无行字段）不删除，但也不作为数组依据（见 mock.js）
    const hasFields = keys.some((q) => q.indexOf(p + '[].') === 0)
    const strong = paths[p].idxV1 > 0 || hasFields || ['forEach', 'map', 'filter', 'some', 'every', 'reduce'].some((mm) => paths[p].calls[mm])
    if (strong) cnt.strong++; else if (paths[p].len) cnt.weak++
  })
  out[k] = paths
})
fs.writeFileSync(path.join(HERE, 'stage', 'shapes.json'), JSON.stringify(out))
console.log('files', stat, '| interfaces:', Object.keys(out).length, '| strong-array paths:', cnt.strong, '| len-only (weak) paths:', cnt.weak)
