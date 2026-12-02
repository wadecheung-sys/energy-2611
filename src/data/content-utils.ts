/** 把 v4 业务数据快照自动解析为「KPI + 图表 + 明细表」的页面内容模型 */
export interface KpiItem {
  label: string;
  value: string;
}

export interface ChartSpec {
  type: 'line' | 'bar' | 'pie';
  title: string;
  categories: string[];
  series: { name: string; data: number[] }[];
  pie?: { name: string; value: number }[];
}

export interface TableSpec {
  columns: { key: string; title: string }[];
  rows: Record<string, any>[];
}

export interface ContentModel {
  kpis: KpiItem[];
  charts: ChartSpec[];
  table: TableSpec | null;
  note: string;
}

/** 字段中文名（表格列头 / KPI 标签） */
const LABELS: Record<string, string> = {
  name: '名称', company: '分公司', companyName: '单位', type: '类型', kind: '类别',
  level: '层级', status: '状态', code: '编号', sub: '变电所', berth: '泊位',
  reading: '读数', ratio: '倍率/占比', sync: '同步时间', time: '时间', unit: '单位',
  elec: '用电量', water: '用水量', gas: '用气量', oil: '用油量', oilTon: '用油(吨)',
  tce: '折标煤', throughput: '吞吐量', perTon: '单吨能耗', gb: '国标值',
  target: '目标值', rate: '完成率(%)', yoy: '同比(%)', mom: '环比(%)',
  value: '数值', limit: '预警阈值', energy: '能源', total: '合计', prev: '同期值',
  cost: '成本(万元)', elecCost: '电费', waterCost: '水费', gasCost: '气费', oilCost: '油费',
  tcePerTon: '单吨折标', gap: '与国标差距(%)', count: '数量', rank: '排名',
  output: '出力', cap: '装机', today: '当日', carbon: '节碳量', key: '分类',
  month: '月份', date: '日期', source: '数据来源', generated: '生成时间',
  title: '标题', summary: '汇总', warningDevices: '预警设备', dept: '部门',
  teams: '班组', cycle: '周期', info: '说明', role: '角色', user: '用户',
  operate: '操作', content: '内容', operator: '操作人', result: '结果',
  cur: '本期', prevValue: '同期', limitValue: '阈值', avgGap: '平均差距',
  ok: '达标数', over: '超标数', greenKwh: '绿电量', greenCarbon: '绿电节碳',
  greenRate: '清洁能源使用率', intensity: '碳排放强度', s1: '范围一', s2: '范围二',
  totalTce: '折标煤合计', entered: '已录入', ratioValue: '占比',
  pv: '光伏', wind: '风电', shore: '岸电', storage: '储能', purchase: '外购绿电'
};

/** 单位后缀（KPI 展示用） */
const UNITS: Record<string, string> = {
  rate: '%', yoy: '%', mom: '%', gap: '%', avgGap: '%', greenRate: '%', ratio: '%',
  perTon: 'kWh/吨', tcePerTon: 'kgce/吨', intensity: 'kgCO₂/万吨',
  elec: '万kWh', water: 't', gas: 'm³', oil: 'L', tce: 'tce', throughput: '吨',
  cost: '万元', totalTce: 'tce', greenKwh: 'kWh', greenCarbon: 'tCO₂', carbon: 'tCO₂'
};

const isNum = (v: any): v is number => typeof v === 'number' && Number.isFinite(v);
const isObjArray = (v: any): v is Record<string, any>[] =>
  Array.isArray(v) && v.length > 0 && typeof v[0] === 'object' && v[0] !== null && !Array.isArray(v[0]);
const isNumArray = (v: any): v is number[] => Array.isArray(v) && v.length > 0 && v.every(isNum);

function fmt(v: any): string {
  if (v === null || v === undefined) return '-';
  if (isNum(v)) {
    const abs = Math.abs(v);
    const digits = abs >= 1000 || Number.isInteger(v) ? 0 : 2;
    return v.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: digits });
  }
  if (typeof v === 'boolean') return v ? '是' : '否';
  if (Array.isArray(v)) return `${v.length} 项`;
  if (typeof v === 'object') return `${Object.keys(v).length} 项`;
  return String(v);
}

function labelOf(key: string): string {
  return LABELS[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
}

const SKIP_KPI_KEYS = new Set([
  'ptype', 'period', 'page', 'size', 'dim', 'kind', 'type', 'source', 'greenType',
  'label', 'title', 'date', 'month', 'unit', 'generated', 'archive', 'meta', '__error'
]);

/** KPI：优先 summary 里的数值，再补顶层数值字段，最后用明细表数值列合计补齐 */
function buildKpis(data: any, table: TableSpec | null): KpiItem[] {
  const out: KpiItem[] = [];
  const push = (key: string, v: any) => {
    if (!isNum(v) || out.length >= 6) return;
    if (out.some(x => x.label === labelOf(key))) return;
    out.push({ label: labelOf(key), value: `${fmt(v)}${UNITS[key] ? ' ' + UNITS[key] : ''}` });
  };

  const summary = data?.summary;
  if (summary && typeof summary === 'object' && !Array.isArray(summary)) {
    Object.entries(summary).forEach(([k, v]) => push(k, v));
  }
  if (data && typeof data === 'object') {
    Object.entries(data).forEach(([k, v]) => {
      if (SKIP_KPI_KEYS.has(k) || k === 'summary') return;
      push(k, v);
    });
  }
  if (out.length < 3 && table && table.rows.length > 1) {
    for (const col of table.columns) {
      if (out.length >= 5) break;
      const vals = table.rows.map(r => r[col.key]).filter(isNum);
      if (vals.length < 2) continue;
      const label = `${labelOf(col.key)}·合计`;
      if (out.some(x => x.label === label)) continue;
      out.push({ label, value: fmt(vals.reduce((a, b) => a + b, 0)) });
    }
  }
  return out;
}

/** 明细表：优先 list / rows，其次任意对象数组 */
function buildTable(data: any): TableSpec | null {
  if (!data || typeof data !== 'object') return null;
  const prefer = ['list', 'rows', 'byCompany', 'parts', 'templates', 'sources', 'cols'];
  let rows: Record<string, any>[] | null = null;
  for (const k of prefer) if (isObjArray(data[k])) { rows = data[k]; break; }
  if (!rows) {
    for (const v of Object.values(data)) if (isObjArray(v)) { rows = v; break; }
  }
  if (!rows) return null;

  const keys = Object.keys(rows[0]).filter(k => !k.startsWith('_')).slice(0, 10);
  const columns = keys.map(k => ({ key: k, title: labelOf(k) }));
  return { columns, rows: rows.slice(0, 40) };
}

/** 把 {name,value} 数组转成饼图数据 */
function toPie(arr: Record<string, any>[]): { name: string; value: number }[] | null {
  const valueKey = ['value', 'total', 'tce', 'elec', 'carbon', 'output', 'count'].find(k => arr.some(r => isNum(r[k])));
  if (!valueKey) return null;
  const nameKey = ['name', 'company', 'type', 'key', 'level', 'label'].find(k => arr.some(r => typeof r[k] === 'string'));
  if (!nameKey) return null;
  return arr
    .filter(r => isNum(r[valueKey]))
    .slice(0, 10)
    .map(r => ({ name: String(r[nameKey] ?? LABELS[r.key] ?? '其他'), value: r[valueKey] }));
}

function buildCharts(data: any, table: TableSpec | null, pageTitle: string): ChartSpec[] {
  const charts: ChartSpec[] = [];
  if (!data || typeof data !== 'object') return charts;

  // 1) 标准趋势对象 { x|labels|axis, cur, prev, ... }
  const s = data.series || data.trend;
  if (s && typeof s === 'object' && !Array.isArray(s)) {
    const catsRaw = s.x || s.labels || s.axis;
    if (Array.isArray(catsRaw)) {
      const cats = catsRaw.map(String);
      const series: { name: string; data: number[] }[] = [];
      Object.entries(s).forEach(([k, v]) => {
        if (['x', 'labels', 'axis'].includes(k) || !Array.isArray(v) || !v.every(isNum)) return;
        series.push({ name: labelOf(k), data: v as number[] });
      });
      if (series.length) charts.push({ type: 'line', title: `${pageTitle} · 趋势`, categories: cats, series: series.slice(0, 4) });
    }
  }

  // 2) 数值数组（hours / curve / axis）
  for (const k of ['hours', 'curve', 'axis', 'cols']) {
    const arr = data[k];
    if (!isNumArray(arr) && !(Array.isArray(arr) && arr.length && arr.every(x => isNum(x)))) continue;
    const nums = arr as number[];
    const cats = nums.map((_, i) => (k === 'hours' ? `${String(i).padStart(2, '0')}:00` : `${i + 1}`));
    if (!charts.length) charts.push({ type: 'line', title: `${pageTitle} · 分时曲线`, categories: cats, series: [{ name: labelOf(k), data: nums }] });
    break;
  }

  // 3) 构成类（parts / scope / energyMix / byType / byLevel / items）
  for (const k of ['parts', 'items', 'energyMix', 'byType', 'byLevel', 'scope', 'byCompany', 'kinds']) {
    const v = data[k];
    let pie: { name: string; value: number }[] | null = null;
    if (isObjArray(v)) pie = toPie(v);
    else if (v && typeof v === 'object' && !Array.isArray(v)) {
      pie = Object.entries(v).filter(([, x]) => isNum(x)).map(([key, x]) => ({ name: LABELS[key] || key, value: x as number }));
    }
    if (pie && pie.length >= 2) {
      charts.push({ type: 'pie', title: `${pageTitle} · 构成`, categories: [], series: [], pie });
      break;
    }
  }

  // 4) 兜底：用明细表做柱状图（分类字段 + 首个数值字段）
  if (!charts.length && table && table.rows.length > 1) {
    const rows = table.rows.slice(0, 12);
    const catKey = table.columns.find(c => rows.some(r => typeof r[c.key] === 'string' && String(r[c.key]).length > 0))?.key;
    const numericKeys = table.columns.filter(c => rows.some(r => isNum(r[c.key]))).map(c => c.key);
    const valKey = numericKeys.find(k => !['status', 'sync', 'time', 'date', 'code', 'unit', 'level', 'rank', 'id', 'page', 'size'].includes(k)) || numericKeys[0];
    if (valKey) {
      charts.push({
        type: 'bar',
        title: `${pageTitle} · 分项对比`,
        categories: catKey ? rows.map(r => String(r[catKey] ?? '-')) : rows.map((_, i) => `第${i + 1}项`),
        series: [{ name: labelOf(valKey), data: rows.map(r => (isNum(r[valKey]) ? r[valKey] : 0)) }]
      });
    }
  }
  return charts.slice(0, 2);
}

export function buildContent(data: any, pageTitle: string, note?: string): ContentModel {
  const table = buildTable(data);
  return {
    kpis: buildKpis(data, table),
    charts: buildCharts(data, table, pageTitle),
    table,
    note: note || ''
  };
}
