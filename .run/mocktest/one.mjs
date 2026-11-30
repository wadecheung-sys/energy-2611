import { pathToFileURL } from 'url'
import path from 'path'
const m = await import(pathToFileURL(path.resolve('.run/mocktest/mock.mjs')).href)
const SHAPES = (await import(pathToFileURL(path.resolve('.run/mocktest/shapes.mjs')).href)).default
const k = 'synthesize_energy_3d/get_energy_info'
const v = m.mockFromShape(k, SHAPES[k])
const plain = (x, d = 0) => { if (d > 3) return '…'; if (Array.isArray(x)) return x.slice(0, 2).map((i) => plain(i, d + 1)).concat(x.length > 2 ? ['…x' + x.length] : []); if (x && typeof x === 'object') { const o = {}; for (const kk of Object.keys(x)) o[kk] = plain(x[kk], d + 1); return o } return x }
console.log(JSON.stringify(plain(v), (kk, val) => val, 0).slice(0, 1800))
console.log('\nproject_factorys keys:', Object.keys(v.project_factorys), 'for-in:', (() => { const a = []; for (const i in v.project_factorys) a.push(i); return a })())
console.log('category_tree[0]:', JSON.stringify(plain(v.elec_category_tree_datas.category_tree[0])))
console.log('paths:', Object.keys(SHAPES[k]).join(' | '))
