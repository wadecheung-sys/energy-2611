window.__errs = []
var Vue = document.querySelector('#app').__vue__.$root.$options._base
Vue.config.errorHandler = function (err, vm, info) { window.__errs.push((info || '') + ' :: ' + String(err.stack).split(String.fromCharCode(10)).slice(0, 9).join(' | ')) }
return 'ok'
