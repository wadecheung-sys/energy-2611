var v = window.__localApi
var out = {}
try {
  var data = v.handle ? null : null
  out.percentage = vm.percentageNumber
  out.categoryInfo = JSON.stringify(vm.categoryInfo)
  out.rank0 = JSON.stringify(vm.rankList && vm.rankList[0])
  out.rankLen = vm.rankList && vm.rankList.length
  out.detail = JSON.stringify(vm.detail).slice(0, 200)
  out.calls = Object.keys(v.calls).filter(function (k) { return /balance/i.test(k) })
} catch (e) { out.err = String(e) }
return out
