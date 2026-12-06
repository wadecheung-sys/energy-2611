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

/** 字段中文名（表格列头 / KPI 标签）：界面不得出现英文字段名 */
const LABELS: Record<string, string> = {
  // 基础标识
  id: '序号', name: '名称', company: '分公司', companyName: '单位', type: '类型', kind: '类别',
  level: '层级', status: '状态', code: '编号', sub: '变电所', berth: '泊位',
  reading: '读数', ratio: '倍率/占比', sync: '同步时间', syncTime: '同步时间', time: '时间',
  unit: '单位', score: '考核得分', grade: '等级', rank: '排名', order: '排序',
  label: '名称', title: '标题', summary: '汇总', info: '说明', detail: '详情',
  content: '内容', desc: '描述', scope: '适用范围', source: '数据来源',
  // 能源与能耗
  elec: '用电量', water: '用水量', gas: '用气量', oil: '用油量', oilTon: '用油(吨)',
  tce: '折标煤', throughput: '吞吐量', perTon: '单吨能耗', gb: '国标值',
  target: '目标值', quota: '定额', actual: '实际值', previous: '上期值', prev: '同期值',
  rate: '完成率(%)', yoy: '同比(%)', mom: '环比(%)', elecYoy: '用电同比(%)',
  value: '数值', limit: '预警阈值', energy: '能源', total: '合计', totalLabel: '合计项',
  cost: '成本(万元)', avgCost: '平均成本', elecCost: '电费', waterCost: '水费', gasCost: '气费', oilCost: '油费',
  tcePerTon: '单吨折标', gap: '与国标差距(%)', count: '数量',
  output: '出力', cap: '装机', capUnit: '装机单位', outputUnit: '出力单位', today: '当日',
  carbon: '碳排放量', carbonBasis: '核算依据', key: '分类',
  month: '月份', date: '日期', week: '星期', generated: '生成时间',
  warningDevices: '预警设备', dept: '部门', depts: '部门数', teams: '班组', cycle: '周期',
  role: '角色', user: '用户', uname: '账号', operate: '操作', operator: '操作人', result: '结果',
  cur: '本期', prevValue: '同期', limitValue: '阈值', avgGap: '平均差距',
  ok: '达标数', over: '超标数', greenKwh: '绿电量', greenCarbon: '绿电节碳',
  greenRate: '清洁能源使用率', intensity: '碳排放强度', s1: '范围一', s2: '范围二',
  totalTce: '折标煤合计', entered: '已录入', ratioValue: '占比',
  pv: '光伏', wind: '风电', shore: '岸电', storage: '储能', purchase: '外购绿电',
  // 因子库 / 台账
  activity: '核算活动', factor: '排放因子', category: '能源类别', updated: '更新日期',
  builtin: '内置来源', factorLabel: '因子名称', caption: '说明', basis: '核算依据',
  exceed: '超限状态', foreign: '外贸', domestic: '内贸',
  // 配电 / 线损
  inbound: '进线电量', outbound: '出线电量', loss: '线损电量', lossRate: '线损率',
  loopCount: '回路数量', loops: '回路', room: '配电室', prevRate: '上期线损率',
  online: '在线数', offline: '离线数', normal: '正常数', fault: '故障数', integ: '完整率',
  batch: '批次', success: '成功数', fail: '失败数', retry: '重试次数',
  hours: '时长', last: '最后登录', lastPush: '最后推送', leader: '负责人',
  org: '所属组织', parent: '上级', roles: '角色', users: '人员数', phone: '联系电话',
  meter: '表计', alarm: '报警', alarms: '报警数', owner: '责任人', flow: '流程',
  fixTime: '处理时间', intact: '完好率', avgHours: '平均时长',
  oldMeter: '旧表底数', newMeter: '新表底数', asset: '资产编号', install: '安装日期',
  commission: '投运日期', power: '功率', dayKwh: '日用电量', push: '推送状态',
  day: '日期', night: '夜班', changed: '调整状态', letter: '班组代号', offset: '相位偏移',
  // 空载 / 诊断 / 节能
  runH: '运行小时', idleH: '空载小时', idleRatio: '空载率', kwh: '用电量',
  idleKwh: '空载电量', idleEnergyRatio: '空载能耗占比', wasteTce: '浪费折标煤',
  saveKwh: '可节约电量', saveTce: '可节约折标煤', savedKwh: '已节约电量', savedTce: '已节约折标煤',
  kwhPerHour: '小时用电量', base: '基准值', dev: '偏差', threshold: '判定阈值',
  cause: '原因', advice: '建议', advices: '整改建议', device: '设备',
  self: '自发自用', gen: '发电量', discharge: '放电量',
  // 报表 / 统计期
  periodKey: '统计期', period: '统计期', ptype: '报表类型',
  months: '月份数', voyages: '航次', trucks: '车次', yearTotal: '全年合计',
  defaultForeign: '外贸默认值', defaultDomestic: '内贸默认值',
  near: '临界数', top: '排名靠前', history: '历史记录', categories: '分类',
  data: '数据', dim: '维度', series: '趋势', trend: '趋势', page: '页码', size: '每页条数',
  syncCount: '同步总数', syncFail: '同步失败数', perTonChange: '单吨变化',
  color1: '配色一', color2: '配色二', cumulative: '累计值', year: '年份',
  ack: '确认状态', acked: '已确认', idle: '空载', faultCount: '故障数', charger: '充电桩'
};

/** 兜底序号：任何未登记字段都不得把英文键名暴露到界面 */
const FALLBACK_LABELS = new Map<string, string>();
function labelOf(key: string): string {
  if (LABELS[key]) return LABELS[key];
  if (!FALLBACK_LABELS.has(key)) FALLBACK_LABELS.set(key, `统计项 ${FALLBACK_LABELS.size + 1}`);
  return FALLBACK_LABELS.get(key)!;
}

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

const SKIP_KPI_KEYS = new Set([
  'ptype', 'period', 'page', 'size', 'dim', 'kind', 'type', 'source', 'greenType',
  'label', 'title', 'date', 'month', 'unit', 'generated', 'archive', 'meta', '__error'
]);

/** 标识 / 比率 / 评分类字段不做「合计」，避免出现无意义的英文合计卡（如 Id·合计、Score·合计） */
const NO_SUM_KEYS = new Set([
  'id', 'code', 'rank', 'order', 'score', 'grade', 'yoy', 'mom', 'elecYoy', 'rate', 'ratio',
  'perTon', 'perTonChange', 'intensity', 'lossRate', 'prevRate', 'idleRatio', 'idleEnergyRatio',
  'greenRate', 'integ', 'intact', 'sync', 'syncTime', 'time', 'date', 'month', 'status',
  'page', 'size', 'level', 'unit', 'limit', 'limitValue', 'avgGap', 'gap', 'attendance'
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
      if (NO_SUM_KEYS.has(col.key)) continue;
      const vals = table.rows.map(r => r[col.key]).filter(isNum);
      if (vals.length < 2) continue;
      const label = `${labelOf(col.key)}·合计`;
      if (out.some(x => x.label === label)) continue;
      out.push({ label, value: fmt(vals.reduce((a, b) => a + b, 0)) });
    }
  }
  return out;
}

/** 单位列中文名（表格展示用） */
const UNIT_CN: Record<string, string> = {
  MWp: '兆瓦峰值', MW: '兆瓦', MWh: '兆瓦时', MVA: '兆伏安',
  kW: '千瓦', kWh: '千瓦时', kvar: '千乏', kV: '千伏',
  t: '吨', kg: '千克', L: '升', 'm³': '立方米', m3: '立方米'
};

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
  // 单元格值中文化：分类键、单位列、台账编号前缀，避免界面出现英文字段值
  const cnRows = rows.slice(0, 40).map(r => {
    const o: Record<string, any> = { ...r };
    if (typeof o.key === 'string' && LABELS[o.key]) o.key = LABELS[o.key];
    for (const k of ['capUnit', 'outputUnit']) {
      if (typeof o[k] === 'string' && UNIT_CN[o[k]]) o[k] = UNIT_CN[o[k]];
    }
    if (typeof o.code === 'string') o.code = o.code.replace(/^CM-/, '碳账-').replace(/^TG-/, '唐港-');
    return o;
  });
  return { columns, rows: cnRows };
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
    .map(r => ({ name: String(r[nameKey] ?? (r.key ? labelOf(String(r.key)) : '其他')), value: r[valueKey] }));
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
      pie = Object.entries(v).filter(([, x]) => isNum(x)).map(([key, x]) => ({ name: labelOf(key), value: x as number }));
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
