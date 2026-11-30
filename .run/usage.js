// 提取各接口在页面中的取数代码（接口调用后 N 行），用于推导返回结构
// 用法: node .run/usage.js <接口名>...   （接口名按包含匹配，忽略大小写；行数可用 LINES=50 调整）
const fs = require('fs'), path = require('path');
const keys = process.argv.slice(2);
const N = parseInt(process.env.LINES || '34', 10);
const MAXHITS = parseInt(process.env.HITS || '2', 10);
function walk (d, out) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const s = fs.statSync(p); if (s.isDirectory()) walk(p, out); else if (/\.(vue|js)$/.test(f) && !/assets[\\/]js/.test(p)) out.push(p) } return out }
const files = walk('src', []);
for (const key of keys) {
  console.log('\n################ ' + key)
  let hits = 0
  for (const f of files) {
    const lines = fs.readFileSync(f, 'utf8').replace(/\r/g, '').split('\n')
    lines.forEach((l, i) => {
      if (!l.toLowerCase().includes(key.toLowerCase())) return
      if (hits >= MAXHITS) return
      hits++
      console.log('--- ' + f.replace(/\\/g, '/') + ':' + (i + 1))
      let shown = 0
      for (let j = i; j < lines.length && shown < N; j++) {
        const t = lines[j]
        if (/^\s*\/\//.test(t) || /console\.log/.test(t)) continue
        shown++
        console.log(String(j + 1).padStart(4) + ' ' + t.slice(0, 175))
      }
    })
  }
  if (!hits) console.log('(no usage found)')
}
