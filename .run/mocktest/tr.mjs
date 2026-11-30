import { pathToFileURL } from 'url'
import path from 'path'
const t = await import(pathToFileURL(path.resolve('.run/mocktest/trace.mjs')).href)
const shapes = {}
const r = t.createRecorder('a/b', shapes)
const ops = {
  'String(r)': () => String(r),
  'JSON.stringify(r)': () => JSON.stringify(r),
  'r.join(",")': () => r.join(','),
  'spread': () => [...r],
  'map': () => r.map((x) => x.a),
  'reduce': () => r.reduce((a, b) => a + b, 0),
  'r[0].x.match(/a/)': () => r[0].x.match(/a/),
  '"str".match(r[0].x)': () => 'abc'.match(r[0].x),
  'replace(/a/, r[0].x)': () => 'abc'.replace(/a/, r[0].x),
  'r[0].x[0][0][0]': () => r[0].x[0][0][0],
  'concat': () => r.concat([1]),
  'r[0].x.toFixed': () => r[0].x.toFixed(2),
  'Array.from(r)': () => Array.from(r),
  'sort': () => r.sort(),
  'r.filter': () => r.filter((x) => x.ok),
  'Object.assign({}, r[0])': () => Object.assign({}, r[0]),
  'r.flat()': () => r.flat(),
  'r.includes(1)': () => r.includes(1),
  'r.find': () => r.find((x) => x.a),
  'Math.max(...r)': () => Math.max(...r),
  'r.forEach': () => r.forEach((x) => x.y)
}
for (const [name, fn] of Object.entries(ops)) { try { const v = fn(); console.log('ok  ', name, String(v).slice(0, 40)) } catch (e) { console.log('FAIL', name, e.message.slice(0, 80)) } }
console.log('paths', Object.keys(shapes['a/b']).length)
// 终止性检查：模拟 zrender 的递归 clone 与逐层取下标
const clone = (v) => { if (typeof v !== 'object' || v === null) return v; if (Array.isArray(v)) { const n = v.length; const out = new Array(n); for (let i = 0; i < n; i++) out[i] = clone(v[i]); return out } const o = {}; for (const k in v) o[k] = clone(v[k]); return o }
try { const c = clone(r); console.log('clone ok depth-limited:', JSON.stringify(c).slice(0, 80)) } catch (e) { console.log('clone FAIL', e.message) }
try { let x = r.unit; let steps = 0; while (x && steps < 10000) { x = x[0]; steps++ } console.log('descend stopped after', steps, 'steps') } catch (e) { console.log('descend FAIL', e.message) }
