var bad = []
var owner = function (v) { var p = v.$parent; while (p && !p.$options.name) p = p.$parent; return p ? (p.$options.name + '@' + (p.$options.__file || '').replace(/^.*src\//, '')) : '?' }
var check = function (arr, depth) {
  if (!Array.isArray(arr)) return depth > 0 ? { prim: String(arr).slice(0, 40), depth: depth } : null
  for (var i = 0; i < arr.length; i++) {
    var x = arr[i]
    if (x === null || typeof x !== 'object') return { prim: String(x).slice(0, 40), depth: depth }
    var kids = x.nodes || x.children
    if (kids && kids.length) { var r = check(kids, depth + 1); if (r) return r }
    if (depth > 0) return null
  }
  return null
}
var walk = function (v) {
  var n = v.$options && v.$options.name
  if (n === 'ElTree') { var r = check(v.data, 0); if (r) bad.push({ o: owner(v), r: r, len: v.data.length, first: JSON.stringify(v.data[0]).slice(0, 200) }) }
  ;(v.$children || []).forEach(walk)
}
walk(app)
return bad.slice(0, 4)
