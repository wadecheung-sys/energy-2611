import { pathToFileURL } from 'url'
import path from 'path'
const m = await import(pathToFileURL(path.resolve('.run/mocktest/mock.mjs')).href)
const r1 = m.mockFromShape('x/y', { data: { get: 1, len: 3, idx: 0, num: 0, str: 0, json: 0, keys: 0, calls: {} } })
console.log('minimal data isArray:', Array.isArray(r1.data), JSON.stringify(r1.data))
const sh = (await import(pathToFileURL(path.resolve('.run/mocktest/shapes.mjs')).href)).default['alerm/getpopupdata']
console.log('paths:', Object.keys(sh))
const r2 = m.mockFromShape('alerm/getpopupdata', sh)
console.log('real data isArray:', Array.isArray(r2.data), r2.data && r2.data.length, typeof r2.data)
