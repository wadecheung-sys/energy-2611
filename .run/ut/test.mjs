const mem = {}; globalThis.window = { localStorage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v) }, removeItem: (k) => { delete mem[k] } } }
const { UPGRADE_HANDLERS: H, ORG } = await import('./upgrade.mjs')
const keys = ['upgrade/unit_report', 'upgrade/rank', 'upgrade/energy_assess', 'upgrade/collect', 'upgrade/green_monitor', 'upgrade/handling_report', 'upgrade/entry_handling', 'upgrade/entry_target', 'upgrade/team/schedule']
for (const k of keys) for (const p of [{}, { ptype: 'day', type: 'water', kind: 'dept', month: '2026-10', deptId: 1103, start: '2026-12-01', days: 8 }]) {
  try { const r = H[k](p); console.log('OK ', k, JSON.stringify(p), JSON.stringify(r).slice(0, 260)) } catch (e) { console.log('ERR', k, JSON.stringify(p), e.message, (e.stack || '').split('\n')[1]) }
}
H['upgrade/entry_handling_save']({ month: '2026-11', rows: [{ company: '第一港埠公司', foreign: 5000, domestic: 6000 }] })
console.log('entry', JSON.stringify(H['upgrade/handling_report']({ month: '2026-11' }).list[0]).slice(0, 200))
H['upgrade/entry_target_save']({ month: '2026-11', rows: [{ company: '第一港埠公司', elec: 1000, water: 2, oil: 3 }] })
console.log('target', JSON.stringify(H['upgrade/energy_assess']({ month: '2026-11' }).rows[0]))
H['upgrade/team/schedule_set']({ deptId: 1101, date: '2026-11-30', field: 'day', letter: 'B', days: 4 })
console.log('sched', JSON.stringify(H['upgrade/team/schedule']({ deptId: 1101, start: '2026-11-01', days: 8 }).cols.map((c) => c.date + ':' + c.day + '/' + c.night)))
H['upgrade/team/schedule_reset']({ deptId: 1101 })
console.log('sched2', JSON.stringify(H['upgrade/team/schedule']({ deptId: 1101, start: '2026-11-01', days: 8 }).cols.map((c) => c.day + '/' + c.night)))
console.log('org', ORG.length, 'teams', ORG.filter((o) => o.letter).length)
