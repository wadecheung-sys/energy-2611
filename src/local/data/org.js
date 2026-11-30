/**
 * 组织结构与轮班规则（集团 — 分公司 — 部门 — 班组）
 * 零框架依赖，供本地数据层与排班页面共同使用。
 * 轮班：四组两班倒，4 天一循环；白班 08:00–20:00，夜班 20:00–08:00。
 *   第 1 天 白 A / 夜 B，第 2 天 白 C / 夜 A，第 3 天 白 D / 夜 C，第 4 天 白 B / 夜 D，第 5 天回到白 A / 夜 B。
 *   即白班按 A→C→D→B 轮转，夜班为前一日白班班组。
 */

export const GROUP = { id: 1, parent: null, code: 'TSG', name: '唐山港集团股份有限公司', leader: '总经理', users: 86 }

const COMPANY_DEFS = [
  { name: '第一港埠公司', code: 'TSG-01', leader: '王建国', depts: ['装卸一部', '装卸二部', '流机部', '工程技术部'] },
  { name: '第二港埠公司', code: 'TSG-02', leader: '刘志强', depts: ['装卸一部', '装卸二部', '皮带机部', '工程技术部'] },
  { name: '集装箱码头公司', code: 'TSG-03', leader: '陈海燕', depts: ['桥吊队', '场桥队', '操作部', '工程技术部'] },
  { name: '矿石码头公司', code: 'TSG-04', leader: '赵永刚', depts: ['卸船部', '装船部', '皮带机部', '工程技术部'] },
  { name: '液体化工码头公司', code: 'TSG-05', leader: '孙立新', depts: ['操作部', '储运部', '工程技术部'] },
  { name: '丰南港区', code: 'TSG-06', leader: '李文博', depts: ['装卸部', '流机部', '工程技术部'] }
]

export const TEAM_LETTERS = ['A', 'B', 'C', 'D']
const LEADERS = ['马小东', '韩雪', '赵磊', '孙鹏', '李海涛', '周明', '吴刚', '郑浩', '冯超', '陈晨', '徐洋', '高翔', '林峰', '何伟', '张勇', '刘洋', '王涛', '许宁', '董超', '袁鑫', '邓凯', '曹阳', '彭飞', '蒋宁']

export const COMPANIES = COMPANY_DEFS.map((c, ci) => Object.assign({ id: 10 + ci * 100, parent: GROUP.id, users: 0 }, c))

export const DEPARTMENTS = []
export const TEAMS = []
COMPANY_DEFS.forEach((c, ci) => {
  c.depts.forEach((dn, di) => {
    const dept = { id: 10 + ci * 100 + di + 1, parent: 10 + ci * 100, code: c.code + '-D' + (di + 1), name: dn, company: c.name, leader: LEADERS[(ci * 4 + di) % LEADERS.length], users: 0 }
    DEPARTMENTS.push(dept)
    TEAM_LETTERS.forEach((L, ti) => {
      const members = 5 + ((ci * 7 + di * 3 + ti * 5) % 6)
      const team = { id: dept.id * 10 + ti + 1, parent: dept.id, code: dept.code + '-' + L, letter: L, name: dn + L + '班', dept: dn, company: c.name, leader: LEADERS[(ci * 4 + di * 4 + ti + 3) % LEADERS.length], users: members }
      TEAMS.push(team)
      dept.users += members
    })
    COMPANIES[ci].users += dept.users
  })
})

export const COMPANY_NAMES = COMPANIES.map((c) => c.name)
// 集团直属部门（不设班组）
;[{
  id: 900, parent: GROUP.id, code: 'TSG-IT', name: '技术信息部', company: GROUP.name, leader: '周明', users: 6
}, {
  id: 901, parent: GROUP.id, code: 'TSG-EM', name: '能源管理部', company: GROUP.name, leader: '吴凯', users: 5
}].forEach((d) => DEPARTMENTS.push(d))
/** 分析 / 预警 / 考核用的部门与班组样本（全部 22 个部门、88 个班组过多，取首页默认公司与另一公司各一组） */
export const DEPARTMENT_NAMES = DEPARTMENTS.slice(0, 5).map((d) => d.name).concat([DEPARTMENTS[6].name])
export const TEAM_NAMES = TEAMS.slice(0, 8).map((t) => t.name)

export function departmentsOf (company) { return DEPARTMENTS.filter((d) => d.company === company) }
export function teamsOf (deptId) { return TEAMS.filter((t) => t.parent === deptId) }

// ---------------------------------------------------------------- 轮班
export const SHIFT_CYCLE = ['A', 'C', 'D', 'B'] // 白班轮转顺序
export const SHIFT_BASE = '2026-11-01' // 循环第 1 天：白班 A、夜班 B
export const SHIFT_INFO = {
  day: { name: '白班', time: '08:00 - 20:00' },
  night: { name: '夜班', time: '20:00 - 08:00' }
}

/** 日期字符串 yyyy-MM-dd → 当日 00:00 的本地时间 */
function parseDate (s) { const p = String(s).split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])) }
export function fmtDate (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
/** 距循环基准日的天数序号（从 1 开始），加上部门的错峰偏移 */
export function dayIndex (dateStr, offset) {
  const diff = Math.round((parseDate(dateStr) - parseDate(SHIFT_BASE)) / 86400000)
  return ((diff - (offset || 0)) % 4 + 4004) % 4 + 1
}
/** 某部门某天的默认排班：{ day: 'A', night: 'B' } */
export function defaultShift (offset, dateStr) {
  const n = dayIndex(dateStr, offset)
  return { day: SHIFT_CYCLE[(n - 1) % 4], night: SHIFT_CYCLE[(n + 2) % 4] }
}
/** 生成排班表：列为日期，行为白班 / 夜班 */
export function scheduleGrid (offset, start, days, overrides, deptId) {
  const cols = []
  const base = parseDate(start)
  for (let i = 0; i < days; i++) {
    const d = new Date(base.getTime() + i * 86400000)
    const date = fmtDate(d)
    const def = defaultShift(offset, date)
    const key = deptId + '|' + date + '|'
    cols.push({
      date, label: (i + 1) + '天', week: WEEK[d.getDay()],
      day: (overrides && overrides[key + 'day']) || def.day,
      night: (overrides && overrides[key + 'night']) || def.night,
      changed: !!(overrides && (overrides[key + 'day'] || overrides[key + 'night'])),
      today: date === fmtDate(new Date())
    })
  }
  return cols
}
