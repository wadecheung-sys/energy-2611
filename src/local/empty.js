/**
 * 通用空响应（本地数据层默认返回体）
 * --------------------------------------------------------------
 * 原工程 352 个接口的数据结构各不相同；未被本地数据层显式实现的接口，
 * 统一返回该对象，使页面的 `data.list` / `data[0].xxx` / `Object.keys(data)` 等写法
 * 不抛异常，并以“无数据”形态渲染（空表格 / 空图表）。
 *
 * 规则：
 *  - 本体是长度为 0 的数组代理（instanceof Array / Array.isArray / .map / .forEach 均可用）
 *  - 列表类字段名（list/rows/children…）→ 返回新的空响应
 *  - 数值类字段名（total/count/value…）→ 返回 0
 *  - 文本类字段名（name/title/time…）→ 返回 ''
 *  - 其余未知字段 → 返回新的空响应（可继续链式取值）
 *  - 参与字符串/数值运算时按 '' / 0 处理，JSON 序列化为 []
 */

const LIST_KEYS = new Set([
  'list', 'rows', 'data', 'children', 'menu_tree', 'menus', 'menu', 'items', 'records', 'tableData',
  'table', 'series', 'xAxis', 'yAxis', 'xaxis', 'yaxis', 'xdata', 'ydata', 'xData', 'yData', 'datas',
  'arr', 'array', 'options', 'tree', 'nodes', 'columns', 'tableList', 'pageList', 'result', 'results',
  'details', 'lines', 'points', 'values', 'categories', 'legend', 'pie', 'bar', 'line', 'trend',
  'history', 'logs', 'files', 'imgs', 'images', 'urls', 'ids', 'types', 'typesList', 'units', 'dept',
  'depts', 'companyList', 'companys', 'factoryList', 'buildingList', 'deviceList', 'devices', 'muns',
  'munslist', 'munslist2', 'mapData', 'dataList', 'dayData', 'monthData', 'yearData', 'listData'
])

const NUMBER_KEYS = new Set([
  'value', 'val', 'total', 'count', 'num', 'number', 'size', 'price', 'amount', 'ratio', 'rate',
  'percent', 'bfb', 'epavg', 'zyl', 'quota', 'min', 'max', 'avg', 'sum', 'page', 'pageSize', 'limit',
  'offset', 'code', 'codeNum', 'pageNum', 'pages', 'status', 'level', 'order', 'sort', 'year', 'score'
])

const TEXT_KEYS = new Set([
  'name', 'title', 'label', 'text', 'id', 'pid', 'aid', 'time', 'date', 'month', 'day', 'unit',
  'remark', 'desc', 'description', 'msg', 'message', 'type', 'key', 'address', 'url', 'path', 'phone',
  'tel', 'email', 'company_name', 'uname', 'content', 'tip', 'tips', 'str', 'string', 'note', 'icon',
  'color', 'flag', 'username', 'nickname', 'realname', 'dept_name', 'company', 'version', 'token'
])

// Vue 内部虚拟节点字段也返回 undefined：否则 Vue 会把空响应误认成 VNode，用其 tag 值创建元素而报错
const UNDEFINED_KEYS = new Set(['then', '$', 'nodeType', 'toJSON', 'caller', 'callee', 'arguments',
  'tag', 'ns', 'isComment', 'isAsyncPlaceholder', 'isCloned', 'isOnce', 'fnContext', 'fnOptions', 'fnScopeId', 'componentInstance', 'componentOptions', 'elm', 'child', 'anchor'])
// 键名后缀规则（精确匹配之外）：文本 / 数值
const TEXT_SUFFIX = /(_url|url|_img|img|image|icon|path|_name|name|_no|no|sn|code|_time|time|_date|date|_addr|addr|token|key)$|(^|_)(status|type|kind|remark|desc|description|content|address|phone|tel|mobile|email|unit|label|text|title|level|state|flag)$/
const NUMBER_SUFFIX = /(_id|id|Ids|ids)$|(_count|count|num|total|rows|page|pages|size|percent|rate|ratio|avg|sum|max|min)$|^(is|has|can)_/

/** isArray=true：数组形态（列表类接口，v-for / el-table 直接可用）；false：对象形态（详情类接口） */
function createEmpty (isArray) {
  const target = isArray ? [] : {}
  const proto = Array.prototype
  const handler = {
    get (t, key, receiver) {
      if (key === 'length') return 0
      if (typeof key === 'symbol') {
        if (key === Symbol.toPrimitive) return (hint) => (hint === 'number' ? 0 : '')
        return Reflect.get(t, key, receiver)
      }
      if (key in proto || key in Object.prototype) return Reflect.get(t, key, receiver)
      if (/^\d+$/.test(key)) return createEmpty(true) // data[0].id 等“取首条”写法：返回空响应，避免 undefined 取属性报错
      if (UNDEFINED_KEYS.has(key)) return undefined
      // Vue/第三方库内部探测字段（__ob__、__proto__、_isVue 等）：按真实空数组返回（通常为 undefined），
      // 否则会被当成“有值”并继续访问其属性（如 __ob__.dep.depend）而报错
      if (key.charAt(0) === '_' && key !== '_') return Reflect.get(t, key, receiver)
      if (LIST_KEYS.has(key)) return createEmpty(true)
      if (NUMBER_KEYS.has(key)) return 0
      if (TEXT_KEYS.has(key) || TEXT_SUFFIX.test(key)) return ''
      if (NUMBER_SUFFIX.test(key)) return 0
      // 对象形态下的未知键多为标量字段（表单控件绑定值），给空字符串；数组形态保持递归空响应
      return isArray ? createEmpty(true) : ''
    },
    set () { return true },
    deleteProperty () { return true },
    has (t, key) { return Reflect.has(t, key) || key in proto || (typeof key === 'string' && /^\d+$/.test(key)) }
  }
  return new Proxy(target, handler)
}

const cache = createEmpty(true)
const cacheObj = createEmpty(false)

export function emptyData () {
  return cache
}
/** 对象形态的空响应（详情类接口） */
export function emptyObjectData () {
  return cacheObj
}

export function emptyResponse (msg) {
  return { status: 200, code: 0, msg: msg || 'ok', data: emptyData() }
}
