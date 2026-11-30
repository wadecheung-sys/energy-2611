/**
 * 本地数据层（原型的接口供给）
 * --------------------------------------------------------------
 * 以 axios adapter 的形式接管全部 HTTP 请求：utils/api.js 中的 get/post 封装、拦截器、
 * 页面调用方式全部保持原样，仅把“发往后端”替换为“本地应答”。
 *  - 已实现接口：登录链路（login/loginpage、login/yzm、login/login、login/logout）、
 *              菜单下发（common/goMainPage、common/main_nav）、
 *              首屏关键接口（大屏 / 态势 / 布置图 / 视频监控，data/overall.js、data/cameras.js，统一能碳口径）
 *  - 其余接口：有结构记录（data/shapes.json，由 .run/shapes.js 遍历全部页面探测得到）的按页面实际读取的
 *              字段结构生成数据（mock.js）；无记录的返回通用空响应（empty.js）
 *  - 通过 window.__localApi 暴露调用统计，用于后续逐接口补齐真实口径数据
 */
import qs from 'qs'
import { emptyResponse, emptyObjectData } from './empty'
import { createRecorder, summarize } from './trace'
import { mockFromShape, shapeOf } from './mock'
import * as captcha from './captcha'
import * as menu from './menu'
import * as overall from './data/overall'
import * as cameras from './data/cameras'
import * as quota from './data/quota'
import * as energyBalance from './data/energyBalance'
import * as park from './data/park'
import * as energyInfo from './data/energyInfo'
import { UPGRADE_HANDLERS } from './data/upgrade'

export const LOCAL_API_ON = process.env.LOCAL_API === 'on'

/** 默认账号（本地登录） */
export const ACCOUNT = {
  uname: 'admin',
  pwd: '123456',
  company_name: '津唐国际集装箱码头有限公司'
}

/** 调用统计：{ '模块/接口': { count, params } }，供后续按接口补数据 */
const calls = {}

/** 结构探测：开启后未实现接口返回“访问记录代理”，记录页面实际读取的字段路径（见 trace.js） */
let recording = false
const shapes = {}

function normalizeUrl (url) {
  let u = String(url || '')
  u = u.replace(/^https?:\/\/[^/]+/i, '')
  ;[process.env.P_API, process.env.J_API].forEach((root) => {
    if (root && u.indexOf(root) === 0) u = u.slice(root.length)
  })
  u = u.replace(/^\/(s1|s2)\//, '').replace(/^\/+/, '')
  return u.split('?')[0]
}

function parseParams (config) {
  const out = {}
  if (config.params) Object.assign(out, config.params)
  const d = config.data
  if (!d) return out
  if (typeof d === 'string') {
    try { Object.assign(out, qs.parse(d)) } catch (e) { /* ignore */ }
  } else if (typeof FormData !== 'undefined' && d instanceof FormData) {
    d.forEach((v, k) => { out[k] = v })
  } else if (typeof d === 'object') {
    Object.assign(out, d)
  }
  return out
}

const ok = (data) => ({ status: 200, code: 0, msg: 'ok', data })
const fail = (status, msg) => ({ status, code: status, msg, data: null })

const PUBLIC_APIS = ['login/loginpage', 'login/yzm', 'login/login']
const NO_AUTH = { status: 450, code: 450, msg: '登录已过期，请重新登录', data: null }

function hasSession () {
  return !!sessionStorage.getItem('ove_session')
}

const rawHandlers = {
  /** 登录页信息：pic 为空时页面使用本地内置背景 loginBg */
  'login/loginpage': () => ok({ pic: '' }),

  /** 验证码图片：本地 canvas 生成 */
  'login/yzm': (params, config) => {
    const c = captcha.create()
    if (config.responseType === 'blob' || config.responseType === 'arraybuffer') {
      return { __raw: new Blob([c.bytes], { type: 'image/png' }) }
    }
    return ok({ pic: c.dataUrl })
  },

  /** 登录：校验验证码与默认账号（密码按页面逻辑为 md5 值） */
  'login/login': (params) => {
    if (!captcha.check(params.captcha)) {
      captcha.clear()
      return fail(205, '验证码错误')
    }
    const pwdOk = captcha.md5hex(ACCOUNT.pwd) === String(params.pwd || '')
    if (String(params.uname || '') !== ACCOUNT.uname || !pwdOk) {
      return fail(400, '用户名或密码错误')
    }
    captcha.clear()
    return ok({
      pid: '1',
      uname: ACCOUNT.uname,
      ove_session: 'local_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      is_persist_pwd: '0',
      company_name: ACCOUNT.company_name
    })
  },

  'login/logout': () => ok({}),

  /** 首页模块列表 */
  'common/goMainPage': () => ok(menu.modules()),

  /** 模块菜单树（请求的模块置首） */
  'common/main_nav': (params) => ok({ menu_tree: menu.menuTree(params.parent_menu_id) }),

  /** 大屏 / 总体态势：统一能碳口径（见 data/overall.js） */
  'Tsg_overall_trend/overall_data': () => ok(overall.overallData()),
  'Tsg_overall_trend/overall_rate': () => ok(overall.overallRate()),
  'Tsg_overall_trend/getInfoBox': (params) => ok(overall.infoBox(params)),
  /** 港区综合能耗布置图（扁平信封，见 data/overall.js） */
  'Tsg_map/getmapdata': () => overall.mapData(),
  /** 定额管理：合并表头结构 */
  'Quota_manage/index': () => ok({ table: quota.quotaData() }),
  /** 能源平衡：雷达指标 / 评分 / 月序列 */
  'Efficiency_balance/index': () => ok({ data_list: energyBalance.balanceData() }),
  /** 总体态势 · 考核详情：达标实际值 / 计划值 / 各公司排名 */
  'Tsg_overall_trend/index': () => ok(overall.trendIndex()),
  /** 管理态势：年累计电 / 水 / 油气与占比 */
  'Tsg_company_trend/index': () => ok(overall.companyTrend()),
  /** 园区综合能耗：总体指标 / 建筑能耗排名 / 同比 */
  'park_energy_loss/index': () => ok(park.parkIndex()),
  'park_energy_loss/get_top_table': (params) => ok(park.topTable(params)),
  'park_energy_loss/get_compare_power': (params) => ok(park.comparePower(params)),
  /** 综合能耗 · 能源信息：企业概况使用本地图标（见 data/energyInfo.js） */
  'synthesize_energy_3d/get_energy_info': () => ok(energyInfo.energyInfo('synthesize_energy_3d/get_energy_info')),

  /** 视频监控：摄像头台账与直播地址（本地模式下页面显示离线画面） */
  'video/getDeviceListv3': () => ok(cameras.deviceList()),
  'video/getLiveDeviceListv3': (params) => ok(cameras.liveList(params)),

  /** 报警弹窗：默认不弹出（无可展示的实时报警） */
  'alerm/getPopupData': () => ok({ data: [], totalCount: '0' })
}

/** 升级 / 新增模块（双碳、计量表计、数据对接、节能分析、报表优化、权限、碳效码、绿电报表），见 data/upgrade.js */
Object.keys(UPGRADE_HANDLERS).forEach((k) => {
  rawHandlers[k] = (params) => ok(UPGRADE_HANDLERS[k](params || {}))
})

/** 处理器名统一转小写索引：接口名在页面里大小写并不统一（Tsg_… / tsg_…） */
const handlers = {}
Object.keys(rawHandlers).forEach((k) => { handlers[k.toLowerCase()] = rawHandlers[k] })


export function handle (key, params, config) {
  if (PUBLIC_APIS.indexOf(key) === -1 && !hasSession()) return NO_AUTH
  const h = handlers[key] || handlers[String(key).toLowerCase()]

  if (h) return h(params, config)
  if (recording) return { status: 200, code: 0, msg: 'ok', data: createRecorder(key, shapes) }
  // 有结构记录的接口：按页面实际读取的字段结构生成数据；其余返回通用空响应
  const shape = shapeOf(key)
  if (shape) {
    // 同接口同参数复用同一应答实例：页面 watch 链比较引用时不会因每次新对象而反复触发请求
    const ck = key.toLowerCase() + '|' + JSON.stringify(params || {})
    if (!shapeCache.has(ck)) {
      if (shapeCache.size > 500) shapeCache.clear()
      shapeCache.set(ck, ok(mockFromShape(key, shape)))
    }
    return shapeCache.get(ck)
  }
  // 详情类接口按名称区分：返回对象形态的空响应（页面常把 data 直接作为表单模型）
  if (/detail|byid|by_id|getinfo|get_info|getone|\/info$/.test(key.toLowerCase())) return ok(emptyObjectData())
  return emptyResponse()
}

/** 生成数据的应答缓存（接口 + 参数 → 同一应答实例） */
const shapeCache = new Map()

export function adapter (config) {
  const key = normalizeUrl(config.url)
  const params = parseParams(config)
  calls[key] = calls[key] || { count: 0, params }
  calls[key].count += 1
  if (process.env.NODE_ENV === 'development') console.log('[本地接口]', key)
  const result = handle(key, params, config)
  let data = result
  if (result && result.__raw) data = result.__raw
  return Promise.resolve({
    data,
    status: 200,
    statusText: 'OK',
    headers: { 'content-type': 'application/json' },
    config,
    request: {},
    __local: true
  })
}

export function installLocalApi (axios) {
  if (!LOCAL_API_ON) return false
  axios.defaults.adapter = adapter
  // 调试钩子：调用统计 / 当前验证码 / 默认账号（验证码本就由客户端生成，仅用于自动化验证与排障）
  window.__localApi = {
    calls, captcha: captcha.current, account: ACCOUNT,
    // 直接调用某个本地接口（排障用）
    call: (key, params) => handle(key, params || {}),
    // 结构探测：record(true) 开启；shapes 为原始访问记录；summarize() 输出各接口被读取字段的类型摘要
    record: (on) => { recording = !!on; return shapes },
    shapes,
    resetShapes: () => { Object.keys(shapes).forEach((k) => { delete shapes[k] }) },
    summarize: () => summarize(shapes)
  }
  return true
}

export function normalize (url) {
  return normalizeUrl(url)
}
