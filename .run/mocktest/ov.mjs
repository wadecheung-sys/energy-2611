import { pathToFileURL } from 'url'
import path from 'path'
const o = await import(pathToFileURL(path.resolve('src/local/data/overall.js')).href)
const r = o.overallRate(); const d = o.overallData()
const show = (name, obj) => { console.log('== ' + name); Object.keys(obj).forEach((k) => { const v = obj[k]; console.log('  ' + k + ' : ' + (Array.isArray(v) ? 'array(' + v.length + ')' : typeof v) + (typeof v !== 'object' ? ' = ' + JSON.stringify(v) : '')) }) }
show('overallRate', r); show('overallRate.data', r.data); show('overallData', d)
