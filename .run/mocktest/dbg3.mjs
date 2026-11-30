const STRING_KEY = /(name|title|text|label|type|unit|time|date|month|day|area|company|factory|device|level|status|state|source|target|unit|content|remark|code)$/
const ARRAY_METHODS = ['forEach', 'map', 'filter', 'find', 'findIndex', 'slice', 'join', 'some', 'every', 'reduce', 'sort', 'concat', 'reverse', 'flat', 'includes']
const STRING_CALLS = ['split', 'trim', 'toLowerCase', 'toUpperCase', 'substring', 'substr', 'charAt', 'padStart', 'padEnd', 'startsWith', 'endsWith', 'toLocaleString', 'toString']
const hasAny = (calls, list) => !!calls && list.some((m) => calls[m])
const rec = { get: 1, len: 3, idx: 0, num: 0, str: 0, json: 0, keys: 0, calls: {} }
const c = rec.calls || {}
console.log('idx', !!rec.idx, 'arrM', hasAny(c, ARRAY_METHODS), 'str', !!rec.str, 'toFixed', !!c.toFixed, 'strM', hasAny(c, STRING_CALLS), 'sk', STRING_KEY.test('data'))
console.log('which arr method:', ARRAY_METHODS.filter((m) => c[m]))
console.log('which str call:', STRING_CALLS.filter((m) => c[m]))
