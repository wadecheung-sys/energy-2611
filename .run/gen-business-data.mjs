// 从 v4 业务数据层（UPGRADE_HANDLERS）导出日/月/年三周期快照，供 v5 页面内容使用。
// 用法：node .run/gen-business-data.mjs
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const SRC = 'E:/otherProject/energy_2612_v4/.run/ut/upgrade.mjs';
const OUT = 'E:/otherProject/energy_2612_v5/src/data/business.json';
const { UPGRADE_HANDLERS: H } = await import(pathToFileURL(SRC).href);

const PERIODS = ['day', 'month', 'year'];
// 写操作类处理器不导出（保存/新增/删除/确认/手动推送等）
const SKIP = /save|add|delete|reset|_set|ack|manual|update/;

const base = p => ({
  ptype: p,
  period: p,
  date: '2026-11',
  month: '2026-11',
  company: '',
  device: '',
  type: '',
  dim: 'company',
  kind: '',
  greenType: 'pv',
  source: 'company',
  page: 1,
  size: 20
});

const out = { meta: { source: 'v4 UPGRADE_HANDLERS', periods: PERIODS }, day: {}, month: {}, year: {} };

for (const p of PERIODS) {
  const bag = out[p];

  for (const [key, fn] of Object.entries(H)) {
    if (SKIP.test(key)) continue;
    const short = key.replace('upgrade/', '');
    try {
      bag[short] = fn(base(p));
    } catch (e) {
      bag[short] = { __error: String(e.message) };
    }
  }

  // 变体：能源采集四种介质
  for (const [t, label] of [['elec', '电'], ['water', '水'], ['oil', '油'], ['gas', '气']]) {
    try {
      bag[`collect:${t}`] = H['upgrade/collect']({ ...base(p), type: t, energyType: t, energy: t, name: label });
    } catch (e) { /* ignore */ }
  }
  // 变体：绿电报表五类口径
  for (const g of ['pv', 'wind', 'shore', 'storage', 'purchase']) {
    try {
      bag[`greenReport:${g}`] = H['upgrade/green_report']({ ...base(p), greenType: g, type: g });
    } catch (e) { /* ignore */ }
  }
  // 变体：综合能耗分析多维度
  for (const d of ['company', 'device', 'berth', 'team']) {
    try {
      bag[`energyAnalysis:${d}`] = H['upgrade/energy_analysis']({ ...base(p), dim: d });
    } catch (e) { /* ignore */ }
  }
  // 变体：碳分解核算多维度
  for (const d of ['company', 'device', 'berth', 'time']) {
    try {
      bag[`carbonDecompose:${d}`] = H['upgrade/carbon_decompose']({ ...base(p), dim: d });
    } catch (e) { /* ignore */ }
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out));

console.log('written', OUT, fs.statSync(OUT).size, 'bytes');
for (const p of PERIODS) console.log(' ', p, 'keys=', Object.keys(out[p]).length);
console.log('collect water/elec =', out.year['collect:water']?.name, '/', out.year['collect:elec']?.name);
console.log('energyAnalysis device dim =', out.year['energyAnalysis:device']?.dim);
console.log('greenReport purchase rows =', out.year['greenReport:purchase']?.rows?.length);
console.log('errors =', PERIODS.flatMap(p => Object.entries(out[p]).filter(([, v]) => v && v.__error).map(([k]) => p + ':' + k)).slice(0, 8));
