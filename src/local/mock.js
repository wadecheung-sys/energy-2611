/**
 * 结构驱动的数据生成器
 * --------------------------------------------------------------
 * 原工程 352 个接口没有返回结构文档。.run/shapes.js 遍历全部页面后记录了每个接口被页面实际读取的字段路径
 * （见 trace.js），合并为 data/shapes.json。本模块据此重建每个接口的数据：
 *   - 数组形态的路径 → 固定长度数组：有行内字段记录的 → 行对象（已知字段 + 启发式回填）；
 *     无行内字段记录的 → 标量序列（图例/坐标轴类给名称，其余给数值）
 *   - 数值 / 字符串形态的路径 → 按字段名给出确定性的合理值
 *   - 行内字段（循环内才读取，探不到）→ 稳定启发式代理：任意字段按字段名返回一致值
 * 所有取值由 hash(接口+路径+序号+字段名) 决定，刷新页面数据不变，保证同一页面各处口径自洽。
 * 仅有形态记录的接口才会生成，其余仍走 empty.js 的通用空响应。
 */
import SHAPES from './data/shapes'
/** 探测时未走到取数步骤的接口，按同族接口的形态补齐字段 */
const BORROW = { 'elec_report/index': 'tsg_elec_report_kb/index1' }

// ---------- 确定性哈希 ----------
function hash (str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const rnd = (seed) => (hash(seed) % 100000) / 100000

// ---------- 词表（港口能源场景） ----------
const PORT_AREAS = ['京唐港区', '曹妃甸港区', '丰南港区']
const FACTORIES = ['集装箱码头', '矿石码头', '煤炭码头', '通用泊位', '散货堆场', '件杂货仓库', '液体散货区', '滚装码头', '粮食码头', '杂货码头']
const PLACES = ['变电所', '配电室', '闸口', '办公楼', '维修车间', '冷库', '照明回路', '水泵房', '空压站', '充电桩', '岸电桩', '加油点']
const DEVICES = ['岸桥', '场桥', '门机', '堆取料机', '皮带机', '卸船机', '装船机', '正面吊', '堆高机', '叉车', '牵引车', '洒水车']
const COMPANIES = ['津唐国际集装箱码头有限公司', '曹妃甸实业港务有限公司', '丰南港区运营公司', '唐山港集团股份有限公司']
const TYPES = ['电', '水', '天然气', '柴油', '汽油', '压缩空气', '蒸汽', '冷量']
const LEVELS = ['正常', '关注', '预警', '告警']
const UNITS = ['kWh', 'm³', 'm³', 'L', 'L', 'Nm³', 't', 'tce']

const pad2 = (n) => (n < 10 ? '0' + n : '' + n)
const MONTHS = Array.from({ length: 12 }, (_, i) => (i + 1) + '月')
const HOURS = Array.from({ length: 24 }, (_, i) => pad2(i) + ':00')
const DAYS = Array.from({ length: 30 }, (_, i) => '11月' + (i + 1) + '日')

const leafOf = (path) => {
  const parts = path.replace(/\[\]/g, '.').split('.').filter(Boolean)
  return parts.length ? parts[parts.length - 1] : ''
}
const oneOf = (list, seed) => list[Math.floor(rnd(seed) * list.length)]

/** 字符串字段取值 */
function pickStr (key, seed) {
  const k = key.toLowerCase()
  // 种子里的 #n 是数组元素序号：名称类按序号组合取词，同一列表内不重名
  const im = /#(\d+)(?=\.|\[|$)/.exec(seed)
  const idx = im ? parseInt(im[1], 10) : -1
  // 列表元素按序号取词，保证同一列表内取值互不相同
  const pick = (list) => (idx > -1 ? list[idx % list.length] : oneOf(list, seed))
  const uniqueName = (second) => (idx > -1 ? oneOf(PORT_AREAS, '#area' + (idx % PORT_AREAS.length)) + second[idx % second.length] + (idx >= PORT_AREAS.length * second.length ? String(idx) : '') : oneOf(PORT_AREAS, seed) + oneOf(second, seed + '#b'))
  if (/(^|_)(text|label|title|prop|key|field|column)$/.test(k)) return uniqueName(FACTORIES)
  if (k === 'name' || k === 'factory_name' || k === 'area_name' || /category_name$|category_title$/.test(k)) return uniqueName(PLACES)
  if (k === 'company' || k === 'company_name') return oneOf(COMPANIES, seed)
  if (k === 'area' || k === 'region' || k === 'port') return oneOf(PORT_AREAS, seed)
  if (k === 'factory' || k === 'factory_title' || k === 'room_name') return oneOf(FACTORIES, seed)
  if (k === 'device' || k === 'device_name' || k === 'equipment') return pick(DEVICES)
  if (k === 'type' || k === 'category' || k === 'energy_type' || k === 'energy_name') return pick(TYPES)
  if (/^(email|mail)$/.test(k)) return 'user' + (1 + Math.floor(rnd(seed) * 99)) + '@tsg.com'
  if (/(phone|mobile|tel)$/.test(k)) return '13' + String(100000000 + Math.floor(rnd(seed) * 899999999))
  if (/(address|addr)$/.test(k)) return '河北省唐山市' + oneOf(PORT_AREAS, seed)
  if (/(remark|desc|description|content|comment|msg|message|reason)$/.test(k)) return '唐山港集团综合能源管控系统'
  if (/(^|_)(create_time|update_time|createtime|time)$/.test(k)) return '2026-11-30 ' + pick(HOURS)
  if (/(date_(from|to|start|end|begin)|_begin$|_end$|start_time$|end_time$)/.test(k)) return '2026-11-30 ' + (/(to|end|end_time)$/.test(k) ? '18:00' : '08:00')
  if (/^(rank|sort|order)$/.test(k)) return String(1 + Math.floor(rnd(seed) * 12))
  if (/^(username|user_name|realname|nickname|nick_name|person|operator)$/.test(k)) return 'admin'
  if (/(level|status_name|status|state)$/.test(k)) return pick(LEVELS)
  if (k === 'unit' || /_unit$/.test(k)) return pick(UNITS)
  if (/(^|_)(date|day)$/.test(k)) return pick(DAYS)
  if (/month/.test(k)) return pick(MONTHS)
  if (/(^|_)(time|hour)$/.test(k)) return pick(HOURS)
  return pick(TYPES) + '能耗'
}

/** 数值字段取值：按字段名给出常见量级 */
function pickNum (key, seed) {
  const k = key.toLowerCase()
  const r = rnd(seed)
  const r2 = rnd(seed + '#2')
  if (/^(page|current_page|pagenum|pagnum)$/.test(k)) return 1 + Math.floor(r * 2)
  if (/^pages$/.test(k)) return 1 + Math.floor(r * 7)
  if (/^(total_rows|totalcount|total_count|totalpage|total)$/.test(k)) return 6 + Math.floor(r * 394)
  if (/(rate|ratio|percent|_bl$|比例|完成率)/.test(k)) return Math.round((50 + r * 49) * 100) / 100
  if (/(avg|average)$/.test(k)) return Math.round((1 + r * 89) * 10) / 10
  if (/(price|cost|fee|money|amount$|金额|费用)/.test(k)) return Math.round((1000 + r * 99000) * 100) / 100
  if (/(^|_)(id|year|pid|uid)$/.test(k)) return 1000 + Math.floor(r * 8999)
  if (/(count|total_rows|total_count|num$|number)/.test(k)) return Math.floor(6 + r * 400)
  if (/(rank|sort|index|order|status|level|flag|type)/.test(k)) return Math.floor(r * 4)
  if (/(temperature|temp|humid)/.test(k)) return Math.round((4 + r * 36) * 10) / 10
  if (/(co2|carbon|碳)/.test(k)) return Math.round((50 + r2 * 400) * 100) / 100
  return Math.round((120 + r * 9880 + r2 * 90000) * 100) / 100
}

const STRING_KEY = /(name|title|text|label|type|unit|time|date|month|day|area|company|factory|device|level|status|state|source|target|content|remark|code|prop|key|field|column|address|phone|mobile|email|desc|description|no|sn|serial|version|model|model_number|url|img|image|icon|pic|avatar|photo|logo|path|msg|message|reason|system|content)$/i
/** 集合类字段：未知的回填一律给空数组（树形递归组件读 node.children 若永有下一层会无限渲染） */
const COLLECTION_KEY = /(children|childs|child|nodes|sub_list|sub|items|rows|list|arr|array|data_list|tree|records|options|menus|categorys|categories)$/i
/** 分页类字段恒为数值（页面多以 parseInt / 数值方式使用） */
const NUMERIC_KEY = /^(page|pages|page_size|pagsize|pagnum|pagenum|current_page|total_rows|totalcount|total_count|totalpage|total|count|num|number|rows)$/i
const BOOL_KEY = /^(disabled|enabled|enable|checked|selected|visible|hidden|deleted|is_[a-z_]+|has_[a-z_]+|can_[a-z_]+)$|_(disabled|enabled)$/i
const isStrKey = (key) => /date|time/.test(key.toLowerCase()) || STRING_KEY.test(key.toLowerCase())
/** 标量取值总入口：集合键 → 空数组；布尔键 → false；有字符串证据 → 字符串；其余按键名 */
function scalarOf (key, seed, rec) {
  if (NUMERIC_KEY.test(key)) return pickNum(key, seed)
  if (COLLECTION_KEY.test(key)) return []
  if (BOOL_KEY.test(key)) return false
  // 面积 / 人数 / 天数等量值类键名按数值（area 会被字符串规则当作区域名）
  if (/(^|_)(area|areas|build_area|acreage|square|population|person_count|people|days?|count)$/.test(key)) return pickNum(key, seed)
  const c = (rec && rec.calls) || {}
  const strEv = !!(rec && rec.str)
  const numEv = !!((rec && rec.num) || hasOwn(c, 'toFixed'))
  if (isStrKey(key)) return pickStr(key, seed)
  // 字符串证据不可靠：模板 {{ x.avg }} 渲染数值同样按字符串读取；仅有字符串调用的字段名多为数值（avg / value / sum …）
  if (strEv && !numEv && hasAny(c, ['split', 'replace', 'startsWith', 'endsWith', 'charAt', 'trim', 'toLowerCase', 'toUpperCase', 'substring', 'substr', 'indexOf', 'includes'])) return pickStr(key, seed)
  return pickNum(key, seed)
}
const scalarByKey = (key, seed) => scalarOf(key, seed, null)

/** 序列元素（无行内字段记录时） */
function seriesItems (iface, path, n) {
  const k = leafOf(path).toLowerCase()
  if (/(xaxis|x_axis|axis)/.test(k)) return MONTHS.slice()
  if (/month/.test(k)) return MONTHS.slice()
  if (/(^|_)(date|day)$/.test(k)) return DAYS.slice(0, n)
  if (/(^|_)(time|hour)$/.test(k)) return HOURS.slice(0, n)
  if (/(legend|title|series|label|text|source|target|category|type)/.test(k)) return TYPES.slice(0, Math.min(n, TYPES.length)).map((t) => t + '能耗')
  const out = []
  const isId = /(_id|ids?|category_ids?|check_list|checked)$/.test(k)
  for (let i = 0; i < n; i++) out.push(isId ? 1000 + Math.floor(rnd(iface + '|' + path + '|' + i) * 8999) : pickNum(k + '_value', iface + '|' + path + '|' + i))
  return out
}

// ---------- 稳定启发式代理：行对象 ----------
// 不按字段名回填的键：Promise / 参数对象成员，以及 Vue 内部虚拟节点字段（否则 Vue 会把行对象误认成 VNode，用其 tag 值创建元素而报错）
const SKIP = new Set(['then', 'catch', 'finally', 'toJSON', 'nodeType', 'caller', 'callee', 'arguments', '$el', '$children',
  'tag', 'ns', 'isComment', 'isAsyncPlaceholder', 'isCloned', 'isOnce', 'fnContext', 'fnOptions', 'fnScopeId', 'componentInstance', 'componentOptions', 'elm', 'child', 'anchor'])
/** 以 base 为对象、未知字段按字段名回填；同一 seed 的字段值恒定 */
export function stub (base, seedBase, hintKey) {
  const own = (key) => Object.prototype.hasOwnProperty.call(base, key)
  const hint = hintKey || ''
  return new Proxy(base, {
    get (t, key, receiver) {
      if (typeof key === 'symbol') {
        if (key === Symbol.toPrimitive) return () => scalarByKey(hint, seedBase + '/#prim')
        return Reflect.get(t, key, receiver)
      }
      if (own(key)) return t[key]
      // Object.prototype 上的方法（hasOwnProperty / valueOf …）照常可用：绑定到目标对象，不按字段名回填
      if (key in Object.prototype) { const v = Object.prototype[key]; return typeof v === 'function' ? v.bind(t) : v }
      if ((key.charAt(0) === '_' && key !== '_') || SKIP.has(key)) return undefined
      return scalarByKey(key, seedBase + '/' + key)
    },
    has (t, key) { return own(key) || (typeof key === 'string' && !SKIP.has(key)) },
    set (t, key, v) { t[key] = v; return true },
    deleteProperty (t, key) { return delete t[key] }
  })
}

// ---------- 形态树 → 数据 ----------
const ARRAY_METHODS = ['forEach', 'map', 'filter', 'find', 'findIndex', 'slice', 'join', 'some', 'every', 'reduce', 'sort', 'concat', 'reverse', 'flat', 'includes']
const STRING_CALLS = ['split', 'trim', 'toLowerCase', 'toUpperCase', 'substring', 'substr', 'charAt', 'padStart', 'padEnd', 'startsWith', 'endsWith', 'toLocaleString', 'toString']
// 只认自有键：calls 是普通对象，calls['toString'] 会命中 Object.prototype
const hasOwn = (obj, m) => Object.prototype.hasOwnProperty.call(obj, m) && !!obj[m]
const hasAny = (calls, list) => !!calls && list.some((m) => hasOwn(calls, m))

/**
 * 数组的“强证据”：只有来自页面代码的读取才算
 *  - idxV1：第一轮探测（记录代理长度 0）中的 x[0] 读取，只可能来自页面代码
 *  - 行字段 x[].field：循环 / 渲染体里读到的元素字段（Vue 响应式不会读元素的字段）
 *  - 页面调用的数组方法 forEach / map / filter / …
 * 仅 length / x[] / x[][] 的记录来自 Vue 响应式对记录代理的读取（observeArray），属于噪声，不作依据
 */
// some / every 不计入：Element 的日期范围选择器会用 Array.isArray(value) && value.every(...) 校验绑定值，不说明字段是数组
const STRONG_METHODS = ['forEach', 'map', 'filter', 'reduce', 'find', 'findIndex', 'join']
function isStrongArray (rec, itemFields) {
  return (rec.idxV1 || 0) > 0 || itemFields.length > 0 || hasAny(rec.calls || {}, STRONG_METHODS)
}

/** 明确为集合的键名：即使以 title/legend 等结尾也按数组处理（如 table_title 为列标题数组） */
const DEFAULT_TABLE_COLS = ['name', 'amount', 'per_population', 'per_square']
/** 动态表格列标题 */
const COL_TITLE = { name: '区域名称', amount: '能耗总量', per_population: '人均能耗', per_square: '单位面积能耗', mubiao: '目标值', date: '日期', sum: '合计', power: '电量', kb: '可比能耗', num: '数量', value: '数值', total: '总计', avg: '均值', rate: '比率', count: '次数', rank: '排名', price: '单价', cost: '费用' }
const titleOf = (k, seed) => COL_TITLE[k] || pickStr(k, seed)
/** 分类字典键（按分类渲染多张表的报表） */
const GROUP_KEYS = [{ key: 'elec', title: '电力' }, { key: 'water', title: '水' }, { key: 'gas', title: '天然气' }, { key: 'coal', title: '煤' }]
const ARRAY_KEY = /(list|arr|array|rows|items|data|series|nodes|links|values|titles?|columns|fields|legend|labels?|xaxis|x_axis|axis|table_title|table_header|children|options|check_list|status_arr|category_ids?|ids)$/i

/** 数组长度：按字段名取常见规模 */
function arrayLen (path) {
  const k = leafOf(path).toLowerCase()
  if (/(table|list|content|rows|detail|record|log|data$|info)/.test(k)) return 8
  if (/(legend|title|series)/.test(k)) return 3
  if (/(month)/.test(k)) return 12
  if (/(xaxis|x_axis|axis)/.test(k)) return 12
  if (/(^|_)(time|hour)$/.test(k)) return 24
  if (/(status|type|level|check_list)$/.test(k)) return 4
  return 12
}

/**
 * 由形态记录重建数据
 * @param iface 接口名（如 'Tsg_overall_trend/index'）
 * @param shape 该接口的记录 { 路径: { len, idx, num, str, keys, calls } }
 */
export function mockFromShape (iface, shape) {
  const paths = Object.keys(shape).filter((p) => p.indexOf('-1') === -1)
  // path 的子路径分类：named = 直接子字段；item = 数组元素子字段
  const childrenOf = (path) => {
    const named = []
    const item = []
    const prefix = path + '.'
    const itemPrefix = path + '[].'
    paths.forEach((p) => {
      if (p === path || p.indexOf(path) !== 0) return
      const rest = p.slice(path.length)
      if (rest.indexOf('[]') === 0) {
        const sub = rest.slice(2).replace(/^\./, '')
        if (sub && sub.indexOf('.') === -1 && sub.indexOf('[]') === -1) item.push(p)
      } else {
        const sub = rest.replace(/^\./, '')
        if (sub && sub.indexOf('.') === -1 && sub.indexOf('[]') === -1) named.push(p)
      }
    })
    return { named, item }
  }
  /** 动态表格：列头 table_title 为 {字段: 标题} 字典，数据 table_content 为带同名字段的行对象 */
  const seedAt = (path, i) => iface + '|' + path + (i === undefined ? '' : '#' + i)
  const build = (path, seed) => {
    if (seed === undefined) seed = seedAt(path)
    const rec = shape[path] || {}
    const key = leafOf(path)
    const c = rec.calls || {}
    const { named, item } = childrenOf(path)
    const strong = isStrongArray(rec, item)
    const down = (p, i) => build(p, seed + p.slice(path.length) + (i === undefined ? '' : '#' + i))
    // 动态表格：列头 table_title 与数据 table_content 成对出现，两种列头形态
    //   对象数组 [{ prop, label }]（字段名即 prop，报表类页面）/ 字典 { 字段: 标题 }（排名类页面）；数据行带同名字段
    // 另有 title + table_list 的变体（定额设置）
    const tp = path.match(/(^|\.)(table_title|table_content|title|table_list|content)$/)
    if (tp) {
      const dot = path.lastIndexOf('.')
      const parent = dot > -1 ? path.slice(0, dot) : ''
      const sib = (name) => (parent ? parent + '.' : '') + name
      const titleKey = tp[2] === 'table_content' ? 'table_title' : tp[2] === 'table_list' || tp[2] === 'content' ? 'title' : tp[2]
      const isTitle = tp[2] === 'table_title' || tp[2] === 'title'
      const listKey = isTitle ? ['table_content', 'table_list', 'content'].find((k) => paths.indexOf(sib(k)) > -1) : tp[2]
      const listPath = sib(listKey)
      const titlePath = sib(titleKey)
      if (paths.indexOf(isTitle ? listPath : titlePath) > -1) {
        const titleFields = paths.indexOf(titlePath) > -1 ? childrenOf(titlePath).item.map(leafOf) : []
        const contentFields = childrenOf(listPath).item.map(leafOf)
        // 第三种形态（国标类报表）：列头 { 分类: 标题 }，数据 { 分类: [行…] }，页面按分类遍历渲染多张表
        if (paths.some((p) => p.indexOf(listPath + '[][].') === 0)) {
          const rowFields = childrenOf(listPath + '[]').item.map(leafOf)
          const out = {}
          GROUP_KEYS.forEach((g, gi) => {
            if (isTitle) { out[g.key] = g.title; return }
            const arr = []
            for (let i = 0; i < 6; i++) {
              const base = {}
              DEFAULT_TABLE_COLS.slice(0, 1).concat(rowFields).forEach((k) => { base[k] = scalarOf(k, seed + '.' + g.key + '#' + i + '.' + k, shape[listPath + '[][].' + k]) })
              arr.push(stub(base, seed + '.' + g.key + '#' + i, key))
            }
            out[g.key] = arr
          })
          return out
        }
        const keys = DEFAULT_TABLE_COLS.concat(contentFields).filter((v, ix, arr) => arr.indexOf(v) === ix)
        const rows = () => {
          const arr = []
          for (let i = 0; i < 8; i++) {
            const base = {}
            keys.forEach((k) => { base[k] = scalarOf(k, seed + '[]#' + i + '.' + k, shape[path + '[].' + k]) })
            arr.push(stub(base, seed + '[]#' + i, key))
          }
          return arr
        }
        if (!isTitle) return rows()
        if (titleFields.length) return keys.map((k, i) => stub({ prop: k, label: titleOf(k, seed + '.' + k) }, seed + '[]#' + i, key))
        const out = {}
        keys.forEach((k) => { out[k] = titleOf(k, seed + '.' + k) })
        return out
      }
    }
    // 标识类字段恒为标量整数（页面常对其读 .length / 下标，会被误记为数组；若按数组返回，watch 链会因引用每次不同而无限请求）；ids 例外，仍为数组
    if (!strong && !/ids$/i.test(key) && /(^|_)(id|no)$|_id$/i.test(key)) return pickNum(key, seed)
    // 枚举类字段恒为标量（页面直接作为下拉 / 状态值使用；记到的子字段多为防御性链式读取的噪声）
    if (!strong && /(^|_)(status|type|state|level)$/.test(key)) return scalarOf(key, seed, rec)
    // 强证据数组
    if (strong) {
      const n = item.some((p) => /(^|_)(status|type|level)(_id|_name)?$/.test(leafOf(p))) ? 4 : arrayLen(path)
      // 树的子节点没有行字段记录：到此为止，不再下探（给数值序列会被树组件当作节点渲染而报错）
      if (!item.length) return /(nodes|children|childs|child)$/.test(key) ? [] : seriesItems(iface, path, n)
      const arr = []
      for (let i = 0; i < n; i++) {
        const base = {}
        item.forEach((p) => { base[leafOf(p)] = down(p, i) })
        arr.push(stub(base, seed + '[]#' + i, key))
      }
      return arr
    }
    // 有具名子字段 → 对象（即使同时记有 length，那也是 Vue 噪声）
    if (named.length) {
      const base = {}
      named.forEach((p) => { base[leafOf(p)] = down(p) })
      return stub(base, seed, key)
    }
    // 行内字段（x[].field）且只有弱证据：按标量回填。页面把记录代理交给模板渲染时 JSON.stringify 会记到 len/keys 噪声，不能据此判为数组 / 对象
    if (path.indexOf('[]') > -1) return scalarOf(key, seed, rec)
    // 探测到 Object.keys → 对象字典（键未知，按字段名回填）；键名本身是字符串类（label / name …）的仍按标量
    if (rec.keys && !isStrKey(key)) return stub({}, seed, key)
    // 仅 length 记录（弱证据）且无字符串证据，或集合类键名：按序列处理（图例 / 坐标轴给名称，其余给数值）
    const scalarEvidence = rec.str || hasAny(c, STRING_CALLS) || rec.num || hasOwn(c, 'toFixed') || (STRING_KEY.test(key) && !ARRAY_KEY.test(key))
    // 时间 / 小时字段只有弱证据且从未按下标读取：按单个时间字符串处理（表单日期控件的绑定值）
    if (!scalarEvidence && !NUMERIC_KEY.test(key) && (ARRAY_KEY.test(key) || rec.len)) {
      if (/(^|_)(time|hour)$/.test(key) && !rec.idx && paths.indexOf(path + '[]') === -1) return pickStr(key, seed)
      return seriesItems(iface, path, arrayLen(path))
    }
    return scalarOf(key, seed, rec)
  }
  return build('')
}

/** 按接口名取形态（接口名大小写不敏感） */
export function shapeOf (iface) {
  const k = String(iface || '').toLowerCase()
  const own = SHAPES[k]
  if (!own || !BORROW[k] || !SHAPES[BORROW[k]]) return own || null
  const merged = {}
  const from = SHAPES[BORROW[k]]
  Object.keys(from).forEach((p) => { merged[p] = from[p] })
  Object.keys(own).forEach((p) => { merged[p] = own[p] })
  return merged
}
