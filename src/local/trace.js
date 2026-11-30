/**
 * 访问记录代理（结构探测）
 * --------------------------------------------------------------
 * 目的：原工程 352 个接口的返回结构没有文档，逐个读页面代码推导成本很高。
 *      开启记录后，未实现接口返回的“空响应”改为记录代理：页面每读取一个字段
 *      （如 data.elec_chart.title[0].toFixed(2)）都会被记录成
 *          { 路径: { get, len, forEach, map, idx, num, str, calls:{toFixed:1,...} } }
 *      跑一遍全部页面，即可得到每个接口被实际读取的字段结构，再据此补齐数据。
 *
 * 用法：window.__localApi.record(true) 开启，访问页面后读取 window.__localApi.shapes。
 *      仅用于探测，正常运行时仍使用 empty.js 的通用空响应。
 */

// 数组方法：按空数组执行并记录
const ARRAY_METHODS = ['forEach', 'map', 'filter', 'find', 'findIndex', 'slice', 'join', 'some', 'every', 'reduce', 'sort', 'concat', 'reverse', 'flat', 'includes']
// 字符串 / 数值方法：按空串（或 0）应答并记录（调用名即类型线索）
const STRING_METHODS = ['split', 'trim', 'replace', 'toLowerCase', 'toUpperCase', 'substring', 'substr', 'charAt', 'padStart', 'padEnd', 'startsWith', 'endsWith', 'toLocaleString', 'toFixed', 'toString']
// 返回特定值的方法
const CONST_METHODS = { indexOf: -1, lastIndexOf: -1, includes: false, startsWith: false, endsWith: false, charAt: '' }
const SKIP_KEYS = new Set(['then', 'catch', 'finally', 'toJSON', 'nodeType', '$', 'caller', 'callee', 'arguments'])

function blank (path) {
  return { path: path, get: 0, len: 0, idx: 0, num: 0, str: 0, json: 0, keys: 0, calls: {} }
}

/** 记录用数组长度：取 1 使循环 / 渲染体执行一次，从而把行内字段（data[].prop 等）也记录下来 */
export const PROBE_ARRAY_LEN = 1

/** 路径中的下标嵌套层数（统计 '[]' 出现次数，不用正则） */
function depthOf (path) {
  let n = 0
  let i = 0
  while ((i = path.indexOf('[]', i)) > -1) { n++; i += 2 }
  return n
}

export function createRecorder (iface, shapes) {
  const bag = (shapes[iface] = shapes[iface] || {})
  const rec = (path) => (bag[path] = bag[path] || blank(path))
  const cache = new Map()
  function node (path) {
    if (cache.has(path)) return cache.get(path)
    // 下标嵌套达 2 层（如 data[0].list[0]）的节点视为叶子：长度 0、下标访问返回 undefined，
    // 使 ECharts(zrender.clone) 等深拷贝 / 逐层取下标的逻辑能够终止，避免栈溢出与路径无限拉长
    const isLeaf = depthOf(path) >= 2
    const target = []
    const proxy = new Proxy(target, {
      get (t, key, receiver) {
        if (key === 'length') { rec(path).len++; return isLeaf ? 0 : PROBE_ARRAY_LEN }
        if (typeof key === 'symbol') {
          if (key === Symbol.toPrimitive) {
            return (hint) => { const r = rec(path); if (hint === 'number') r.num++; else if (hint === 'string') r.str++; return hint === 'number' ? 0 : '' }
          }
          if (key === Symbol.iterator) return Array.prototype[Symbol.iterator]
          return Reflect.get(t, key, receiver)
        }
        if (key.charAt(0) === '_' && key !== '_') return Reflect.get(t, key, receiver) // Vue / 库内部探测字段
        if (SKIP_KEYS.has(key)) return undefined
        if (ARRAY_METHODS.indexOf(key) > -1) {
          const fn = Array.prototype[key]
          // 以“含 1 个记录元素的数组”执行，回调体读取的元素字段会被记录为 path[].xxx
          return function () { const r = rec(path); r.calls[key] = (r.calls[key] || 0) + 1; return fn.apply(isLeaf ? [] : [node(path + '[]')], arguments) }
        }
        if (STRING_METHODS.indexOf(key) > -1) {
          const numeric = key === 'toFixed'
          return function () { const r = rec(path); r.calls[key] = (r.calls[key] || 0) + 1; if (numeric) r.num++; else r.str++; return numeric ? '0.00' : '' }
        }
        if (key in CONST_METHODS) {
          return function () { const r = rec(path); r.calls[key] = (r.calls[key] || 0) + 1; return CONST_METHODS[key] }
        }
        if (key in Array.prototype || key in Object.prototype) return Reflect.get(t, key, receiver)
        if (/^\d+$/.test(key)) {
          rec(path).idx++
          return isLeaf ? undefined : node(path + '[]')
        }
        const child = path ? path + '.' + String(key) : String(key)
        // 路径长度上限：页面以任意长字符串作键时不再记录、不向下展开
        if (child.length > 80) return node(path)
        rec(child).get++
        return node(child)
      },
      apply () { return undefined },
      has (t, key) { return Reflect.has(t, key) || (typeof key === 'string' && /^\d+$/.test(key)) },
      ownKeys (t) { rec(path).keys++; return Reflect.ownKeys(t) },
      set () { return true },
      deleteProperty () { return true }
    })
    cache.set(path, proxy)
    return proxy
  }
  return node('')
}

/** 把访问记录整理成结构摘要：每个路径给出推断类型 */
export function summarize (shapes) {
  const out = {}
  Object.keys(shapes).forEach((iface) => {
    const rows = Object.keys(shapes[iface]).map((p) => {
      const r = shapes[iface][p]
      const c = r.calls || {}
      let type = 'leaf'
      if (r.len || c.forEach || c.map || r.idx) type = 'array'
      else if (r.num || c.toFixed) type = 'number'
      else if (r.str || c.split || c.trim || c.toLowerCase || c.replace) type = 'string'
      else if (r.keys) type = 'object'
      const ops = []
      if (r.get) ops.push('get' + r.get)
      if (r.len) ops.push('len' + r.len)
      if (r.idx) ops.push('idx' + r.idx)
      if (r.num) ops.push('num' + r.num)
      if (r.str) ops.push('str' + r.str)
      if (r.keys) ops.push('keys' + r.keys)
      Object.keys(c).forEach((k) => { ops.push(k + (c[k] > 1 ? c[k] : '')) })
      return type.padEnd(7) + p + (ops.length ? '   [' + ops.join(',') + ']' : '')
    })
    out[iface] = rows
  })
  return out
}
