// 单文件样式编译自检：用 sass + postcss（含 scoped 处理同款插件不可用，仅验证语法）编译指定 .vue 的 <style> 块
const fs = require('fs')
const c = require('vue-template-compiler')
const sass = require('sass')
const path = require('path')
const files = process.argv.slice(2)
files.forEach(function (f) {
  const sfc = c.parseComponent(fs.readFileSync(f, 'utf8'))
  ;(sfc.styles || []).forEach(function (st) {
    try {
      const r = sass.renderSync({ data: st.content, includePaths: [path.dirname(f), 'src/assets/scss', 'src'], importer: function (u) { return u.startsWith('@/') ? { file: path.join('src', u.slice(2)) } : null } })
      console.log('OK  ', f, r.css.length)
    } catch (e) { console.log('FAIL', f, String(e.message).split('\n').slice(0, 6).join(' | ')) }
  })
})
