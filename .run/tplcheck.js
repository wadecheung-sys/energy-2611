// 模板编译自检：对 upgrade 页面与框架文件运行 vue-template-compiler，打印模板错误
const fs = require('fs')
const path = require('path')
const c = require('vue-template-compiler')
function walk (d, out) {
  fs.readdirSync(d).forEach(function (f) {
    const p = path.join(d, f)
    if (fs.statSync(p).isDirectory()) walk(p, out)
    else if (p.endsWith('.vue')) out.push(p)
  })
  return out
}
const files = walk('src/pages/upgrade', []).concat([
  'src/pages/homePage/newhome.vue', 'src/components/newHeader.vue', 'src/components/newSlider.vue', 'src/pages/login.vue'
])
let bad = 0
files.forEach(function (f) {
  const sfc = c.parseComponent(fs.readFileSync(f, 'utf8'))
  const r = c.compile(sfc.template.content)
  if (r.errors.length) {
    bad++
    console.log(f)
    r.errors.slice(0, 3).forEach(function (e) { console.log('   ' + String(e).slice(0, 300)) })
  }
})
console.log('files', files.length, 'bad', bad)
// 脚本语法检查（babel 解析）
const babel = require('@babel/core')
let sbad = 0
files.concat(['src/local/data/upgrade.js', 'src/local/menu.js', 'src/local/index.js', 'src/pages/upgrade/mixin.js']).forEach(function (f) {
  try {
    const sfc = f.endsWith('.vue') ? c.parseComponent(fs.readFileSync(f, 'utf8')) : null
    babel.parseSync(sfc ? sfc.script.content : fs.readFileSync(f, 'utf8'), { filename: f, configFile: false, babelrc: false, presets: [] })
  } catch (e) { sbad++; console.log('SCRIPT', f, String(e.message).split('\n')[0]) }
})
console.log('script bad', sbad)
