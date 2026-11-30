// 用法: node .run/mocktest/gen.mjs <iface> [iface...]  —— 打印接口生成结果（数组截断到 2 项）
import { pathToFileURL } from 'url'
import path from 'path'
const m = await import(pathToFileURL(path.resolve('.run/mocktest/mock.mjs')).href)
const SHAPES = (await import(pathToFileURL(path.resolve('.run/mocktest/shapes.mjs')).href)).default
const plain = (x, d = 0) => {
  if (d > 4) return '…'
  if (Array.isArray(x)) return x.slice(0, 2).map((i) => plain(i, d + 1)).concat(x.length > 2 ? ['…x' + x.length] : [])
  if (x && typeof x === 'object') { const ks = Object.keys(x); const o = {}; ks.slice(0, 8).forEach((kk) => { o[kk] = plain(x[kk], d + 1) }); if (ks.length > 8) o.__more = ks.length - 8; return o }
  return x
}
for (const k of process.argv.slice(2)) {
  const key = Object.keys(SHAPES).find((s) => s.toLowerCase() === k.toLowerCase())
  if (!key) { console.log('== ' + k + ' : 无形态记录'); continue }
  const v = m.mockFromShape(k, m.shapeOf(k))
  console.log('== ' + key + '  root=' + (Array.isArray(v) ? 'array(' + v.length + ')' : typeof v))
  console.log(JSON.stringify(plain(v)).slice(0, 1500))
}
