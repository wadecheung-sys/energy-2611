var bad = []
var owner = function (v) { var p = v.$parent; while (p && !p.$options.name) p = p.$parent; return p ? (p.$options.name + '@' + (p.$options.__file || '').replace(/^.*src\//, '')) : '?' }
var walk = function (v) {
  var n = v.$options && v.$options.name
  if (n === 'ElTable' && v.data && !Array.isArray(v.data)) bad.push({ c: 'ElTable', o: owner(v), d: JSON.stringify(v.data).slice(0, 160) })
  if (n === 'ElTree' && Array.isArray(v.data)) {
    var pr = v.data.filter(function (x) { return x === null || typeof x !== 'object' }).length
    if (pr) bad.push({ c: 'ElTree', o: owner(v), prim: pr, len: v.data.length, first: String(v.data[0]).slice(0, 60) })
  }
  ;(v.$children || []).forEach(walk)
}
walk(app)
return bad.slice(0, 6)
