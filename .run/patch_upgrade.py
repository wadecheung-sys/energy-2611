# -*- coding: utf-8 -*-
# upgrade.js 补丁：引入统一组织结构、持久化录入、新增接口（用能考核 / 单位报表 / 能耗排名 / 能源采集 / 绿电监测 / 排班 / 录入）
import io, re
p = 'src/local/data/upgrade.js'
s = io.open(p, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, (old[:60], s.count(old))
    s = s.replace(old, new)

# 1. 引入
rep("const COMPANIES = ['第一港埠公司', '第二港埠公司', '集装箱码头公司', '矿石码头公司', '液体化工码头公司', '丰南港区']\n",
    "import { GROUP, COMPANIES as ORG_COMPANIES, DEPARTMENTS as ORG_DEPTS, TEAMS as ORG_TEAMS, COMPANY_NAMES, DEPARTMENT_NAMES, TEAM_NAMES, SHIFT_CYCLE, SHIFT_INFO, scheduleGrid, departmentsOf, teamsOf } from './org'\nimport { store } from './store'\n\nconst COMPANIES = COMPANY_NAMES\n")
rep("const DEPARTMENTS = ['装卸一部', '装卸二部', '集装箱操作部', '矿石操作部', '流机部', '工程技术部']\nconst TEAMS = ['门机一班', '门机二班', '卸船机班', '皮带机班', '岸桥一班', '岸桥二班', '场桥班', '流机班']\n",
    "const DEPARTMENTS = DEPARTMENT_NAMES\nconst TEAMS = TEAM_NAMES\n")

# 2. ORG 换为完整四级组织
m = re.search(r"const ORG = \[\n.*?\n\]\n", s, re.S)
assert m
s = s[:m.start()] + "const ORG = [GROUP].concat(ORG_COMPANIES, ORG_DEPTS, ORG_TEAMS)\n" + s[m.end():]

# 3. 作业量报表：默认按月生成，人工录入优先
rep("  'upgrade/handling_report': () => ({ list: handlingReport() }),\n", "")
m = re.search(r"function handlingReport \(\) \{\n.*?\n\}\n", s, re.S)
assert m
s = s[:m.start()] + r"""function defaultHandling (m) {
  const r = rng(1212 + m)
  return COMPANIES.map((c, ci) => {
    const w = (COMPANY_W[ci] + 0.02) / 1.12
    const total = THROUGHPUT * MONTH_W[m] * w
    const foreign = total * (0.4 + r() * 0.3)
    return { company: c, total: r2(total), foreign: r2(foreign), domestic: r2(total - foreign), source: '自动对接' }
  })
}
const HANDLING_STORE = 'handling'
const TARGET_STORE = 'targets'
const monthKey = (p) => (p && /^\d{4}-\d{2}$/.test(String(p.month))) ? String(p.month) : '2026-11'
const monthIdx = (mk) => Math.max(0, Math.min(11, Number(String(mk).split('-')[1]) - 1))
function handlingOfMonth (mk) {
  const m = monthIdx(mk)
  const def = defaultHandling(m)
  const saved = store.get(HANDLING_STORE, {})[mk]
  if (!saved || !Object.keys(saved).length) return def
  return def.map((d, ci) => {
    const e = saved[d.company]
    if (!e || e.foreign === '' || e.foreign === undefined) return d
    const foreign = Number(e.foreign) || 0; const domestic = Number(e.domestic) || 0
    return { company: d.company, total: r2(foreign + domestic), foreign: r2(foreign), domestic: r2(domestic), source: '人工录入' }
  })
}
function handlingReport (p) {
  const mk = monthKey(p)
  const year = mk.slice(0, 4)
  const rows = handlingOfMonth(mk)
  const yearRows = rows.map((r) => {
    const months = MONTH_W.map((_, m) => handlingOfMonth(year + '-' + String(m + 1).padStart(2, '0')).find((x) => x.company === r.company).total)
    const voyages = Math.round(r.total / 1850); const trucks = Math.round(r.total * 0.78)
    return Object.assign({}, r, { months, voyages, trucks, yearTotal: r2(sum(months)), yoy: r2(-5 + rng(r.company.length * 31)() * 12) })
  })
  return { month: mk, list: yearRows, entered: !!Object.keys(store.get(HANDLING_STORE, {})[mk] || {}).length }
}
function defaultTargets (m) {
  return COMPANIES.map((c, ci) => {
    const w = (COMPANY_W[ci] + 0.02) / 1.12
    return {
      company: c,
      elec: r2(ANNUAL.elec * MONTH_W[m] * w * 0.97 / 10000), water: r2(ANNUAL.water * MONTH_W[m] * w * 0.98),
      oil: r2((ANNUAL.diesel + ANNUAL.gasoline) * MONTH_W[m] * w * 0.98 / 1240), source: '自动对接'
    }
  })
}
function targetsOfMonth (mk) {
  const def = defaultTargets(monthIdx(mk))
  const saved = store.get(TARGET_STORE, {})[mk]
  if (!saved || !Object.keys(saved).length) return def
  return def.map((d) => { const e = saved[d.company]; return (e && e.elec !== '' && e.elec !== undefined) ? { company: d.company, elec: Number(e.elec) || 0, water: Number(e.water) || 0, oil: Number(e.oil) || 0, source: '人工录入' } : d })
}
""" + s[m.end():]

# 4. 新接口
rep("  'upgrade/company_report': (p) => ({ list: companyReport(p.ptype || 'month'), ptype: p.ptype || 'month' }),\n",
    r"""  'upgrade/company_report': (p) => ({ list: companyReport(p.ptype || 'month'), ptype: p.ptype || 'month' }),
  'upgrade/unit_report': (p) => {
    const ptype = p.ptype || 'month'
    const type = ['elec', 'water', 'gas', 'oil'].indexOf(p.type) > -1 ? p.type : 'elec'
    const base = energyOf(ptype)
    const cur0 = type === 'oil' ? base.diesel + base.gasoline : base[type]
    const r = rng(cur0 % 977 + type.length)
    const wts = COMPANY_W.map((w) => w * (0.96 + r() * 0.08)); const tw = sum(wts)
    const tceK = { elec: TCE.elec, water: TCE.water, gas: TCE.gas, oil: 1.3 * TCE.diesel }
    const rows = COMPANIES.map((c, i) => {
      const cur = cur0 * wts[i] / tw; const prev = cur * (0.9 + r() * 0.2)
      return { company: c, cur: r2(cur), prev: r2(prev), yoy: r2((cur - prev) / prev * 100), ratio: r2(wts[i] / tw * 100), tce: r2(cur * tceK[type]) }
    })
    const prev0 = sum(rows.map((x) => x.prev))
    return { ptype, type, rows, total: { cur: r2(sum(rows.map((x) => x.cur))), prev: r2(prev0), yoy: r2((sum(rows.map((x) => x.cur)) - prev0) / prev0 * 100), tce: r2(sum(rows.map((x) => x.tce))) } }
  },
  'upgrade/rank': (p) => {
    const r = rng(3131)
    const list = DEVICE_TYPES.map((t) => {
      const perTon = r2(t.perTon * (0.95 + r() * 0.1))
      const gap = r2((perTon - t.gb) / t.gb * 100)
      return { type: t.type, count: t.count, perTon, gb: t.gb, gap, level: gap < -10 ? '优于国标' : gap <= 0 ? '达标' : '超标', tce: r2(t.perTon * 420 * t.count * 30 * TCE.elec) }
    }).sort((a, b) => a.perTon - b.perTon).map((x, i) => Object.assign({ rank: i + 1 }, x))
    return { ptype: p.ptype || 'year', list, avgGap: r2(sum(list.map((x) => x.gap)) / list.length), ok: list.filter((x) => x.gap <= 0).length, over: list.filter((x) => x.gap > 0).length }
  },
  'upgrade/energy_assess': (p) => {
    const kind = ['company', 'dept', 'team'].indexOf(p.kind) > -1 ? p.kind : 'company'
    const ptype = p.ptype || 'month'
    const mk = monthKey(p)
    const m = monthIdx(mk)
    const targets = targetsOfMonth(mk)
    const scale = ptype === 'year' ? 1 / 0.084 : ptype === 'day' ? 1 / 30 : 1
    const r = rng(kind.length * 71 + m)
    let rows
    if (kind === 'company') {
      rows = targets.map((t, ci) => ({ name: t.company, target: t.elec, actual: r2(ANNUAL.elec * MONTH_W[m] * (COMPANY_W[ci] + 0.02) / 1.12 * scale / 10000), source: t.source }))
    } else {
      const names = kind === 'dept' ? DEPARTMENTS : TEAMS
      const wts = names.map(() => 0.5 + r()); const tw = sum(wts)
      rows = names.map((nm, i) => ({ name: nm, target: r2(sum(targets.map((t) => t.elec)) * 0.28 * wts[i] / tw * scale), actual: r2(sum(targets.map((t) => t.elec)) * 0.28 * wts[i] / tw * scale * (0.86 + r() * 0.3)), source: '自动对接' }))
    }
    rows.forEach((x) => {
      x.rate = r2(x.actual / Math.max(0.01, x.target) * 100); x.status = x.rate <= 100 ? '达标' : '超标'; x.yoy = r2(-8 + rng(x.name.length * 13 + m)() * 16)
    })
    const t = sum(rows.map((x) => x.target)); const a = sum(rows.map((x) => x.actual))
    return { kind, ptype, month: mk, rows, summary: { target: r2(t), actual: r2(a), rate: r2(a / Math.max(0.01, t) * 100), over: rows.filter((x) => x.status === '超标').length, ok: rows.filter((x) => x.status === '达标').length } }
  },
  'upgrade/collect': (p) => {
    const type = ['elec', 'water', 'oil', 'gas'].indexOf(p.type) > -1 ? p.type : 'elec'
    const meta = {
      elec: { name: '电', loadUnit: 'MW', todayUnit: '万kWh', peak: 6.9, today: 15.2, load: 5.4 },
      water: { name: '水', loadUnit: 'm³/h', todayUnit: 't', peak: 186, today: 2310, load: 128 },
      oil: { name: '油', loadUnit: 'L/min', todayUnit: 'L', peak: 42, today: 926, load: 11 },
      gas: { name: '气', loadUnit: 'm³/h', todayUnit: 'm³', peak: 320, today: 1380, load: 96 }
    }[type]
    const r = rng(meta.today * 97 + type.length)
    const shape = type === 'elec' ? (h) => 0.55 + 0.45 * Math.sin((h - 6) / 24 * Math.PI * 2) + (h > 18 && h < 22 ? 0.15 : 0)
      : type === 'water' ? (h) => 0.5 + 0.5 * Math.sin((h - 7) / 24 * Math.PI) : (h) => 0.45 + 0.55 * Math.sin((h - 5) / 24 * Math.PI)
    const hours = []; for (let h = 0; h < 24; h++) hours.push(r2(meta.load * Math.max(0.12, shape(h)) * (0.95 + r() * 0.1)))
    let list
    if (type === 'elec') list = meters().filter((x) => x.type === '电' && x.kind === '进线').slice(0, 10).map((x, i) => Object.assign({}, x, { reading: r2(1600 + r() * 1400), unit: 'kW', time: '2026-11-30 15:58:12' }))
    else if (type === 'water') list = meters().filter((x) => x.type === '水').slice(0, 10).map((x) => Object.assign({}, x, { reading: r2(12 + r() * 60), unit: 'm³/h', time: '2026-11-30 15:58:12' }))
    else {
      const names = type === 'oil' ? ['门机加油机', '场桥加油机', '流机加油机', '船舶加油码头', '自备油库', '加油车'] : ['食堂燃气表', '锅炉房燃气表', '热水炉燃气表', '综合楼燃气表', '维修车间燃气表']
      list = names.map((nm, i) => ({ id: i + 1, code: (type === 'oil' ? 'OIL' : 'GAS') + (3010 + i), name: nm, company: COMPANIES[i % COMPANIES.length], sub: type === 'oil' ? '自备油库' : '燃气总表', reading: r2((type === 'oil' ? 4 : 30) + r() * (type === 'oil' ? 12 : 90)), unit: meta.loadUnit, status: r() < 0.9 ? '在线' : '离线', time: '2026-11-30 15:58:12' }))
    }
    const online = list.filter((x) => x.status === '在线').length
    return { type, name: meta.name, hours, list, summary: { load: hours[15], loadUnit: meta.loadUnit, today: meta.today, todayUnit: meta.todayUnit, peak: meta.peak, peakTime: type === 'elec' ? '14:30' : '10:00', online, total: list.length, rate: r2(online / list.length * 100), time: '2026-11-30 15:58:12', cycle: '5 分钟' } }
  },
  'upgrade/green_monitor': () => {
    const r = rng(2468)
    const keys = Object.keys(GREEN)
    const g = greenReport('day')
    const rows = keys.map((k, i) => {
      const cap = GREEN[k].cap; const capUnit = GREEN[k].capUnit
      const ratio = k === 'pv' ? 0.62 : k === 'wind' ? 0.48 : k === 'storage' ? 0.35 : k === 'shore' ? 0.4 : 0.2
      return { key: k, name: GREEN[k].name, cap, capUnit, output: r2(cap * ratio * (k === 'pv' || k === 'wind' ? 1000 : 1) * (0.96 + r() * 0.08)), outputUnit: 'kW', today: g.rows[i].gen / 30, total: g.rows[i].gen, carbon: g.rows[i].carbon / 30, status: '运行中' }
    })
    const hours = []; for (let h = 0; h < 24; h++) hours.push(h)
    const curve = keys.map((k) => ({ key: k, name: GREEN[k].name, data: hours.map((h) => r2(k === 'pv' ? Math.max(0, Math.sin((h - 6) / 13 * Math.PI)) * GREEN.pv.cap * 1000 * (0.92 + r() * 0.16) : k === 'wind' ? GREEN.wind.cap * 1000 * (0.3 + 0.25 * Math.sin(h / 24 * Math.PI * 2 + 1)) * (0.9 + r() * 0.2) : k === 'storage' ? (h >= 8 && h <= 20 ? GREEN.storage.cap * 1000 * 0.3 : -GREEN.storage.cap * 1000 * 0.15) * (0.9 + r() * 0.2) : k === 'shore' ? GREEN.shore.cap * 1000 * 0.3 * (0.8 + r() * 0.4) : GREEN.charger.cap * 1000 * (h >= 7 && h <= 19 ? 0.2 : 0.08) * (0.8 + r() * 0.4))) }))
    return { rows, hours, curve, summary: { output: r2(sum(rows.map((x) => x.output))), today: r2(sum(g.rows.map((x) => x.gen)) / 30), carbon: r2(sum(g.rows.map((x) => x.carbon)) / 30), ratio: r2(sum(rows.map((x) => x.output)) / 18000 * 100), time: '2026-11-30 15:58:12' } }
  },
  'upgrade/handling_report': (p) => handlingReport(p),
  'upgrade/entry_handling': (p) => { const mk = monthKey(p); return { month: mk, list: defaultHandling(monthIdx(mk)).map((d, i) => Object.assign({}, handlingOfMonth(mk)[i], { defaultForeign: d.foreign, defaultDomestic: d.domestic })) } },
  'upgrade/entry_handling_save': (p) => {
    const mk = monthKey(p); const map = {}
    ;(Array.isArray(p.rows) ? p.rows : []).forEach((r) => { if (r && r.company) map[r.company] = { foreign: Number(r.foreign) || 0, domestic: Number(r.domestic) || 0, time: '2026-11-30 16:02' } })
    const all = store.get(HANDLING_STORE, {}); all[mk] = map; store.set(HANDLING_STORE, all)
    return { month: mk, list: handlingOfMonth(mk) }
  },
  'upgrade/entry_target': (p) => { const mk = monthKey(p); return { month: mk, list: targetsOfMonth(mk) } },
  'upgrade/entry_target_save': (p) => {
    const mk = monthKey(p); const map = {}
    ;(Array.isArray(p.rows) ? p.rows : []).forEach((r) => { if (r && r.company) map[r.company] = { elec: Number(r.elec) || 0, water: Number(r.water) || 0, oil: Number(r.oil) || 0, time: '2026-11-30 16:02' } })
    const all = store.get(TARGET_STORE, {}); all[mk] = map; store.set(TARGET_STORE, all)
    return { month: mk, list: targetsOfMonth(mk) }
  },
  'upgrade/team/schedule': (p) => {
    const dept = ORG_DEPTS.find((d) => String(d.id) === String(p.deptId)) || ORG_DEPTS[0]
    const start = /^\d{4}-\d{2}-\d{2}$/.test(String(p.start || '')) ? String(p.start) : '2026-11-30'
    const days = Math.max(4, Math.min(31, Number(p.days) || 8))
    const offset = departmentsOf(dept.company).indexOf(dept) % 4
    const overrides = store.get('schedule', {})
    return {
      dept, offset, teams: teamsOf(dept.id), cycle: SHIFT_CYCLE, info: SHIFT_INFO,
      cols: scheduleGrid(offset, start, days, overrides, dept.id),
      changed: Object.keys(overrides).filter((k) => k.indexOf(dept.id + '|') === 0).length
    }
  },
  'upgrade/team/schedule_set': (p) => {
    const dept = ORG_DEPTS.find((d) => String(d.id) === String(p.deptId)) || ORG_DEPTS[0]
    const field = p.field === 'night' ? 'night' : 'day'
    const all = store.get('schedule', {})
    const key = dept.id + '|' + p.date + '|' + field
    if (TEAM_LETERS_OK.indexOf(p.letter) > -1) all[key] = p.letter; else delete all[key]
    store.set('schedule', all)
    return H['upgrade/team/schedule'](p)
  },
  'upgrade/team/schedule_reset': (p) => {
    const all = store.get('schedule', {})
    Object.keys(all).forEach((k) => { if (k.indexOf(String(p.deptId) + '|') === 0) delete all[k] })
    store.set('schedule', all)
    return H['upgrade/team/schedule'](p)
  },
""".replace('TEAM_LETERS_OK', "['A', 'B', 'C', 'D']"))

# 5. 导出
rep("export { H as UPGRADE_HANDLERS, COMPANIES, BERTHS,", "export { H as UPGRADE_HANDLERS, COMPANIES, BERTHS, ORG, TEAMS,")
io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('patched')
