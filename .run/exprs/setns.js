window.__ns = []
var orig = document.createElementNS.bind(document)
document.createElementNS = function (ns, tag) { if (String(tag).match(/^[0-9.]+$/)) { window.__ns.push(ns + ' :: ' + tag + ' :: ' + String(new Error().stack).split(String.fromCharCode(10)).slice(1, 12).join(' | ')) } return orig(ns, tag) }
return 'ok'
