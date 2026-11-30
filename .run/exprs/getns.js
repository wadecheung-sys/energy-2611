var out = []
;(window.__ns || []).slice(0, 1).forEach(function (s) { out.push(s.split('webpack-internal:///').join('>').slice(0, 1900)) })
return out
