var bad = []
var owner = function (v) { var p = v.$parent; while (p && !p.$options.name) p = p.$parent; return p ? (p.$options.name + '@' + (p.$options.__file || '').replace(/^.*src\//, '')) : '?' }
var walk = function (v) {
  var n = v.$options && v.$options.name
  if (n === 'ElDatePicker' && v.value !== null && v.value !== undefined && v.value !== '' && Object.prototype.toString.call(v.value) !== '[object String]') bad.push({ o: owner(v), val: JSON.stringify(v.value).slice(0, 80) })
  if (n === 'ElOption' && v.label !== undefined && v.label !== null && Object.prototype.toString.call(v.label) !== '[object String]' && Object.prototype.toString.call(v.label) !== '[object Number]') bad.push({ c: 'ElOption', o: owner(v), label: JSON.stringify(v.label).slice(0, 80) })
  ;(v.$children || []).forEach(walk)
}
walk(app)
return bad.slice(0, 5)
