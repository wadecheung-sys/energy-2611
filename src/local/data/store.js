/**
 * 本地持久化存储（localStorage）：排班调整、吞吐量与能耗目标的人工录入
 * 纯前端运行时用于保存用户在页面上的录入，刷新后仍可读取。
 */
const PREFIX = 'tsg_energy_'

function read (key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (!raw) return fallback
    const v = JSON.parse(raw)
    return (v === undefined || v === null) ? fallback : v
  } catch (e) { return fallback }
}
function write (key, value) {
  try { window.localStorage.setItem(PREFIX + key, JSON.stringify(value)) } catch (e) { /* ignore */ }
  return value
}

export const store = {
  get: read,
  set: write,
  /** 更新对象中的部分键 */
  patch (key, patch) {
    const cur = read(key, {})
    Object.keys(patch).forEach((k) => { patch[k] === null ? delete cur[k] : (cur[k] = patch[k]) })
    return write(key, cur)
  }
}
export default store
