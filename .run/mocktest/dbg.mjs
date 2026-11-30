import { pathToFileURL } from 'url'
import path from 'path'
const m = await import(pathToFileURL(path.resolve('.run/mocktest/mock.mjs')).href)
const SHAPES = (await import(pathToFileURL(path.resolve('.run/mocktest/shapes.mjs')).href)).default
const v = m.mockFromShape('alerm/getpopupdata', SHAPES['alerm/getpopupdata'])
console.log('data isArray:', Array.isArray(v.data), typeof v.data, String(v.data).slice(0, 80))
console.log('totalCount:', typeof v.totalCount, String(v.totalCount))
const isArrayNodeSrc = (await import('fs')).readFileSync('.run/mocktest/mock.mjs', 'utf8').match(/function isArrayNode[\s\S]*?\n}\n/)
console.log(isArrayNodeSrc && isArrayNodeSrc[0])
