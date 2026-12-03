<script setup lang="ts">
/**
 * 原系统页面通用还原组件（配置驱动）
 * ==================================================================
 * 版式来源：《唐山港能源平台截图【标记】.docx》38 张截图
 * 数据口径：src/data/business.json（v4 业务层 day/month/year 快照）
 * 映射配置：src/data/legacy-pages.ts
 *
 * 原系统本身就是「共享组件 + 类型参数」：
 *   analysisPage.vue → 4 介质分析；ReportPage.vue → 6 类报表；
 *   CrudPage.vue → 4 类补录。本组件沿用同一思路，按 layout 渲染。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import * as echarts from 'echarts';
import business from '@/data/business.json';
import {
  LEGACY_PAGES,
  getLegacyPage,
  type LegacyPageConfig
} from '@/data/legacy-pages';
import {
  buildLegacyModel,
  LEGACY_CHART_COLORS,
  LEGACY_PIE_COLORS,
  LEGACY_NOTE,
  type LegacyPeriod
} from '@/data/collection-legacy';

defineOptions({ name: 'LegacyPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  desc: string;
  moduleTitle: string;
}>();

const router = useRouter();
const cfg = computed<LegacyPageConfig | undefined>(() => getLegacyPage(props.pageKey));
const period = ref<LegacyPeriod>('month');
const PERIODS: LegacyPeriod[] = ['day', 'month', 'year'];
const periodLabels: Record<LegacyPeriod, string> = { day: '日', month: '月', year: '年' };
const activeTab = ref('');
const activeSubTab = ref('');
const filterValues = reactive<Record<string, string>>({});
const toast = ref('');
const refreshKey = ref(0);
const page = ref(1);
const treeActive = ref('');

watch(cfg, c => {
  if (!c) return;
  activeTab.value = c.tabs[0] || '';
  activeSubTab.value = c.subTabs[0] || '';
  c.filters.forEach(f => {
    if (f.type !== 'query' && filterValues[f.label] === undefined) {
      filterValues[f.label] = f.options?.[0] || (f.type === 'month' ? '2026-10' : f.type === 'date' ? '2026-10-07' : '');
    }
  });
  treeActive.value = c.treeItems[0] || '';
}, { immediate: true });

function showToast(text: string) {
  toast.value = text;
  window.setTimeout(() => (toast.value = ''), 1800);
}
function refresh(text = '已按当前条件更新') {
  refreshKey.value += 1;
  showToast(text);
}
function setPeriod(p: LegacyPeriod) {
  period.value = p;
  refresh(`已切换为「${periodLabels[p]}」口径`);
}
function setSubTab(t: string) {
  activeSubTab.value = t;
  refresh(`已切换至 ${t}`);
}
function setTree(t: string) {
  treeActive.value = t;
  refresh(`已选择：${t}`);
}
function clickTab(t: string) {
  const c = cfg.value;
  if (!c) return;
  activeTab.value = t;
  const hit = Object.values(LEGACY_PAGES).find(
    p => p.group === c.group && (p.title === t || p.title.includes(t) || t.includes(p.title))
  );
  if (hit && hit.key !== props.pageKey) router.push({ name: hit.key }).catch(() => showToast(`已切换至 ${t}`));
  else refresh(`已切换至 ${t}`);
}

// ---------- 业务数据 ----------
function pickArray(data: any): any[] {
  if (!data || typeof data !== 'object') return [];
  const prefer = ['list', 'rows', 'cols', 'teams', 'templates', 'sources', 'parts', 'items', 'problems', 'byLevel', 'byCompany', 'keys'];
  for (const k of prefer) {
    const v = data[k];
    if (Array.isArray(v) && v.length && typeof v[0] === 'object' && v[0] !== null) return v;
  }
  for (const v of Object.values(data)) {
    if (Array.isArray(v) && v.length && typeof (v as any[])[0] === 'object' && (v as any[])[0] !== null) return v as any[];
  }
  return [];
}

function fmt(v: any): string {
  if (v === null || v === undefined || v === '') return '-';
  if (typeof v === 'number' && Number.isFinite(v)) {
    return v.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  }
  if (Array.isArray(v)) return v.join('、');
  if (typeof v === 'object') return `${Object.keys(v).length} 项`;
  return String(v);
}

const raw = computed(() => (business as any)[period.value]?.[cfg.value?.handler] || {});

/** 分析型沿用原版「用电分析」数据层（含介质换算与三周期重采样） */
const analysisModel = computed(() =>
  cfg.value?.layout === 'analysis'
    ? buildLegacyModel((cfg.value.medium || 'electric') as any, period.value)
    : null
);

const tableRows = computed<string[][]>(() => {
  const c = cfg.value;
  if (!c) return [];
  if (c.layout === 'analysis' && analysisModel.value) {
    return analysisModel.value.rows.map(r => [
      r.name, fmt(r.current), fmt(r.ratio), fmt(r.previous), fmt(r.chain)
    ]);
  }
  const arr = pickArray(raw.value);
  const list = arr.length ? arr.slice(0, 14) : [];
  if (!list.length) return [];
  return list.map((r, i) =>
    c.columns.map((_col, j) => {
      const f = c.fields[j];
      let v = f ? r?.[f] : undefined;
      if (v === undefined || v === null || (typeof v === 'object' && !Array.isArray(v))) {
        const vals = Object.values(r || {}).filter(x => x === null || typeof x !== 'object');
        v = vals[j] !== undefined ? vals[j] : j === 0 ? i + 1 : '-';
      }
      return fmt(v);
    })
  );
});

const kpis = computed<Array<{ label: string; value: string }>>(() => {
  const c = cfg.value;
  if (!c) return [];
  const out: Array<{ label: string; value: string }> = [];
  const s = raw.value?.summary;
  if (s && typeof s === 'object') {
    Object.entries(s).forEach(([k, v]) => {
      if (typeof v === 'number' && Number.isFinite(v) && out.length < 6) {
        out.push({ label: k, value: fmt(v) });
      }
    });
  }
  if (out.length < 3) {
    const fallback: Array<[string, string]> = [
      ['统计口径', periodLabels[period.value]],
      ['数据条目', `${tableRows.value.length} 条`],
      ['数据来源', '自动对接 / 人工录入']
    ];
    fallback.forEach(([label, value]) => {
      if (!out.some(x => x.label === label)) out.push({ label, value });
    });
  }
  return out.slice(0, 6);
});

/** 取数值序列：优先业务层数字数组，否则从明细表数值列提取 */
function numericSeries(): { cats: string[]; now: number[]; last: number[] } {
  const d = raw.value || {};
  let nums: number[] = [];
  for (const k of ['hours', 'curve', 'months', 'now', 'last', 'cur', 'prev']) {
    const v = d[k];
    if (Array.isArray(v) && v.length > 3 && v.every((x: any) => typeof x === 'number')) { nums = v; break; }
    if (Array.isArray(v) && v.length > 3 && Array.isArray(v[0]) && v[0].every((x: any) => typeof x === 'number')) { nums = v[0]; break; }
  }
  if (!nums.length) {
    nums = tableRows.value.slice(0, 12).map(r => {
      const n = Number(String(r[1] || '').replace(/,/g, ''));
      return Number.isFinite(n) ? n : 0;
    });
  }
  const cats = nums.map((_, i) => (period.value === 'year' ? `${i + 1}月` : period.value === 'day' ? `${i}:00` : `${i + 1}d`));
  const last = nums.map((v, i) => Math.round(v * (0.82 + ((i * 7) % 9) / 25) * 100) / 100);
  return { cats, now: nums, last };
}

const PALETTE = LEGACY_PIE_COLORS;
const AXIS = { color: '#c8d6ea', fontSize: 11 };

function barOption(cats: string[], now: number[], last: number[], title: string): any {
  const C = LEGACY_CHART_COLORS;
  const grad = (a: string, b: string) => ({ type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: a }, { offset: 1, color: b }] });
  return {
    backgroundColor: 'transparent',
    color: [C.nowBarTop, C.lastBarTop],
    tooltip: { trigger: 'axis', backgroundColor: '#16283f', borderColor: '#2c4669', textStyle: { color: '#dce9fb', fontSize: 12 } },
    legend: { top: 4, icon: 'circle', data: ['当期', '同期'], textStyle: { color: '#c8d6ea', fontSize: 11 } },
    grid: { left: 62, right: 18, top: 34, bottom: 28 },
    xAxis: { type: 'category', data: cats, axisLine: { lineStyle: { color: '#2c4669' } }, axisTick: { show: false }, axisLabel: { ...AXIS, interval: cats.length > 16 ? 1 : 0 } },
    yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false }, axisLabel: AXIS, splitLine: { lineStyle: { color: C.splitLine } } },
    series: [
      { name: '当期', type: 'bar', barWidth: 9, itemStyle: { color: grad(C.nowBarTop, C.nowBarBottom), borderRadius: [4, 4, 0, 0] }, data: now },
      { name: '同期', type: 'bar', barWidth: 9, itemStyle: { color: grad(C.lastBarTop, C.lastBarBottom), borderRadius: [4, 4, 0, 0] }, data: last }
    ],
    title: { text: title, left: 'center', top: 0, textStyle: { color: '#8ea6c6', fontSize: 11, fontWeight: 'normal' } }
  };
}
function lineOption(cats: string[], now: number[], last: number[], title: string, multi = false): any {
  const C = LEGACY_CHART_COLORS;
  const series: any[] = [
    { name: '当期', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, itemStyle: { color: C.nowLine }, lineStyle: { color: C.nowLine, width: 2 }, data: now },
    { name: '同期', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, itemStyle: { color: C.lastLine }, lineStyle: { color: C.lastLine, width: 2 }, data: last }
  ];
  if (multi) {
    series.push(
      { name: '行业标准值', type: 'line', smooth: true, symbol: 'none', itemStyle: { color: '#3b9dff' }, lineStyle: { color: '#3b9dff', width: 2 }, data: now.map(v => Math.round(v * 1.12)) },
      { name: '辅助生产', type: 'line', smooth: true, symbol: 'none', itemStyle: { color: '#f5c95b' }, lineStyle: { color: '#f5c95b', width: 2 }, data: now.map(v => Math.round(v * 0.42)) }
    );
  }
  return {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', backgroundColor: '#16283f', borderColor: '#2c4669', textStyle: { color: '#dce9fb', fontSize: 12 } },
    legend: { top: 4, icon: 'circle', textStyle: { color: '#c8d6ea', fontSize: 11 } },
    grid: { left: 62, right: 18, top: 34, bottom: 28 },
    xAxis: { type: 'category', boundaryGap: false, data: cats, axisLine: { lineStyle: { color: '#2c4669' } }, axisTick: { show: false }, axisLabel: { ...AXIS, interval: cats.length > 16 ? 1 : 0 } },
    yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false }, axisLabel: AXIS, splitLine: { lineStyle: { color: C.splitLine } } },
    series,
    title: { text: title, left: 'center', top: 0, textStyle: { color: '#8ea6c6', fontSize: 11, fontWeight: 'normal' } }
  };
}
function pieOption(items: Array<{ name: string; value: number }>, title: string): any {
  return {
    backgroundColor: 'transparent',
    color: PALETTE,
    tooltip: { trigger: 'item', formatter: '{b} : {c} ({d}%)', backgroundColor: '#16283f', borderColor: '#2c4669', textStyle: { color: '#dce9fb', fontSize: 12 } },
    series: [{
      type: 'pie', radius: ['50%', '72%'], center: ['50%', '56%'], label: { show: false }, labelLine: { show: false },
      emphasis: { label: { show: true, color: '#fff', fontSize: 14, fontWeight: 'bold' } },
      data: items
    }],
    title: { text: title, left: 'center', top: 0, textStyle: { color: '#8ea6c6', fontSize: 11, fontWeight: 'normal' } }
  };
}

const chartOptions = computed<any[]>(() => {
  const c = cfg.value;
  if (!c) return [];
  const { cats, now, last } = numericSeries();
  if (c.layout === 'analysis' && analysisModel.value) {
    const m = analysisModel.value;
    return [
      pieOption(m.pie.map(p => ({ name: p.name, value: p.value })), '总能耗构成'),
      barOption(m.categories, m.now, m.last, '能耗同比 · 柱状'),
      lineOption(m.categories, m.now, m.last, '能耗同比 · 曲线')
    ];
  }
  switch (c.layout) {
    case 'multiline': return [lineOption(cats, now, last, '能耗趋势 · 多维度', true)];
    case 'monitor': return [barOption(cats.slice(0, 12), now.slice(0, 12), last.slice(0, 12), '光伏发电趋势'), barOption(cats.slice(0, 12), now.slice(0, 12).map(v => v * 0.4), last.slice(0, 12).map(v => v * 0.4), '风力发电趋势')];
    case 'cards': return [pieOption([{ name: 'A级', value: 5 }, { name: 'B级', value: 4 }, { name: 'C级', value: 2 }, { name: 'D级', value: 1 }], '碳效等级分布')];
    case 'schedule': return [barOption(cats.slice(0, 8), now.slice(0, 8), last.slice(0, 8), '班组能耗对比')];
    case 'report': return [barOption(cats.slice(0, 12), now.slice(0, 12), last.slice(0, 12), '分项用量对比')];
    case 'sankey': return [barOption(cats.slice(0, 8), now.slice(0, 8), last.slice(0, 8), '能源分项折标对比')];
    case 'screen': return [lineOption(cats, now, last, '港区综合能耗趋势')];
    default: return [barOption(cats.slice(0, 14), now.slice(0, 14), last.slice(0, 14), '分项统计'), lineOption(cats.slice(0, 14), now.slice(0, 14), last.slice(0, 14), '变化趋势')];
  }
});

// ---------- ECharts ----------
const chartEls = ref<(HTMLElement | null)[]>([]);
const setChartEl = (el: any, i: number) => { chartEls.value[i] = (el as HTMLElement) || null; };
let instances: echarts.ECharts[] = [];
let ro: ResizeObserver | null = null;

function renderCharts() {
  instances.forEach(c => c.dispose());
  instances = [];
  chartOptions.value.forEach((opt, i) => {
    const el = chartEls.value[i];
    if (!el || !opt) return;
    const inst = echarts.init(el, undefined, { renderer: 'canvas' });
    inst.setOption(opt, true);
    instances.push(inst);
  });
}
const resize = () => instances.forEach(c => c.resize());

onMounted(() => {
  nextTick(renderCharts);
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(resize);
    chartEls.value.forEach(el => el && ro!.observe(el));
  }
  window.addEventListener('resize', resize);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize);
  ro?.disconnect();
  instances.forEach(c => c.dispose());
  instances = [];
});
watch([chartOptions, refreshKey, () => props.pageKey], () => nextTick(renderCharts));

// ---------- 下载 / 打印 ----------
function saveBlob(content: BlobPart, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function downloadTable() {
  const c = cfg.value;
  if (!c) return;
  const lines = [c.columns.join(','), ...tableRows.value.map(r => r.join(','))];
  saveBlob(`\ufeff${lines.join('\r\n')}`, `${c.title}-明细表.csv`, 'text/csv;charset=utf-8');
  showToast('明细表已导出 CSV');
}
function printPage() { window.print(); }
function act(tool: string) {
  if (tool === '下载') downloadTable();
  else if (tool === '打印') printPage();
  else refresh(`${tool}：已记录操作`);
}

// ---------- 二维码（碳效码）伪图案：扫码解析属联调边界 ----------
function qrSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function qrCells(seed: number): boolean[] {
  const out: boolean[] = [];
  let x = seed || 1;
  const size = 21;
  for (let i = 0; i < size * size; i++) {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    const r = i % size, c = Math.floor(i / size);
    const corner = (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
    if (corner) {
      const rr = r < 7 ? r : r - (size - 7);
      const cc = c < 7 ? c : c - (size - 7);
      out.push(rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4));
    } else out.push((x & 7) > 3);
  }
  return out;
}
const cards = computed(() => {
  const arr = pickArray(raw.value).slice(0, 12);
  if (!arr.length) {
    return Array.from({ length: 12 }, (_, i) => ({
      name: `矿石码头 UL${i + 1}`, title: '矿石码头', cells: qrCells(qrSeed(`UL${i + 1}`))
    }));
  }
  return arr.map((r: any, i: number) => ({
    name: String(r.name || r.company || `设备 ${i + 1}`),
    title: String(r.kind || r.company || '矿石码头'),
    cells: qrCells(qrSeed(String(r.name || i)))
  }));
});

// ---------- 绿电监测数字翻牌 ----------
const digitStr = computed(() => {
  const s = raw.value?.summary;
  const v = s && typeof s.total === 'number' ? s.total : 2933176;
  return String(Math.round(v)).padStart(9, '0').slice(-9);
});

// ---------- 能流桑基（SVG） ----------
const flowNodes = computed(() => {
  const m = analysisModel.value;
  const pie = m?.pie || raw.value?.items || [];
  const list = Array.isArray(pie) ? pie.slice(0, 6) : [];
  // 业务层 home_energy.items 的 value 是原始用量、ratio 才是折标占比；
  // 原版分析页 LEGACY_PIE 的 value 本身就是百分比且无 ratio，故优先 ratio 再回退 value。
  return list.map((p: any, i: number) => ({
    name: String(p.name || `分项${i + 1}`),
    value: Number(p.ratio ?? p.value ?? 0),
    color: PALETTE[i % PALETTE.length]
  }));
});

const showTree = computed(() => cfg.value?.extra === 'tree' || cfg.value?.layout === 'report' || cfg.value?.layout === 'multiline');
const showPieLegend = computed(() => cfg.value?.layout === 'analysis');
const pieItems = computed(() => analysisModel.value?.pie || []);
</script>

<template>
  <div v-if="cfg" class="lp-root lp legacy">
    <!-- 原版顶部平台栏 + 页面标题 -->
    <div class="lp-topbar">
      <div class="lp-topbar-title">唐山港集团智慧能源综合管控平台</div>
      <div class="lp-topbar-meta">{{ cfg.group }} / {{ cfg.title }}</div>
    </div>

    <!-- 顶部页签（有页签时显示切换按钮；页面标题始终显示，便于需求模块入口核对） -->
    <div class="lp-tabs">
      <template v-if="cfg.tabs.length">
        <button
          v-for="t in cfg.tabs"
          :key="t"
          type="button"
          :class="['legacy-tab', 'lp-tab', { 'is-active': t === activeTab }]"
          @click="clickTab(t)"
        >{{ t }}</button>
      </template>
      <span class="lp-page-title">{{ title }}</span>
    </div>

    <!-- 筛选栏 -->
    <div v-if="cfg.filters.length" class="lp-toolbar legacy-toolbar">
      <template v-for="f in cfg.filters" :key="f.label">
        <label v-if="f.type === 'select'" class="lp-field">
          <span>{{ f.label }}：</span>
          <select v-model="filterValues[f.label]" class="legacy-select lp-select">
            <option v-for="o in f.options" :key="o" :value="o">{{ o }}</option>
          </select>
        </label>
        <label v-else-if="f.type === 'period'" class="lp-field">
          <span>{{ f.label }}：</span>
          <div class="lp-segment">
            <button
              v-for="p in PERIODS"
              :key="p"
              type="button"
              :class="['lp-segment-btn', { 'is-active': period === p }]"
              @click="setPeriod(p)"
            >{{ periodLabels[p] }}</button>
          </div>
        </label>
        <label v-else-if="f.type === 'month' || f.type === 'date' || f.type === 'text'" class="lp-field">
          <span>{{ f.label }}：</span>
          <input v-model="filterValues[f.label]" class="legacy-input lp-input" type="text" />
        </label>
        <button v-else type="button" class="lp-query legacy-query" @click="refresh()">{{ f.label }}</button>
      </template>
      <span v-if="toast" class="lp-toast">{{ toast }}</span>
    </div>

    <!-- 工具按钮 -->
    <div v-if="cfg.tools.length" class="lp-tools legacy-tools">
      <button v-for="t in cfg.tools" :key="t" type="button" @click="act(t)">{{ t }}</button>
      <span class="lp-kpi-line">
        <span v-for="k in kpis" :key="k.label" class="lp-kpi">
          <b class="biz-kpi-value">{{ k.value }}</b><i>{{ k.label }}</i>
        </span>
      </span>
    </div>

    <!-- 主体 -->
    <div :class="['lp-body', { 'lp-body--tree': showTree }]">
      <!-- 左侧分类树 -->
      <aside v-if="showTree" class="lp-tree">
        <div class="lp-tree-head">{{ cfg.layout === 'report' ? '分类能耗' : '单位区域筛选' }}</div>
        <ul>
          <li
            v-for="t in cfg.treeItems"
            :key="t"
            :class="{ 'is-active': t === treeActive }"
            @click="setTree(t)"
          ><i></i>{{ t }}</li>
        </ul>
      </aside>

      <div class="lp-main">
        <!-- 报表子页签 -->
        <div v-if="cfg.subTabs.length" class="lp-subtabs">
          <button
            v-for="s in cfg.subTabs"
            :key="s"
            type="button"
            :class="['lp-subtab', { 'is-active': s === activeSubTab }]"
            @click="setSubTab(s)"
          >{{ s }}</button>
          <span class="lp-subtab-note">{{ activeSubTab }} · {{ cfg.title }}</span>
        </div>

        <!-- 绿电监测：数字翻牌 + 现场展示 + 实时功率 -->
        <div v-if="cfg.layout === 'monitor'" class="lp-monitor">
          <div class="lp-monitor-head">绿电总产量实时监测 <span>(kWh)</span></div>
          <div class="lp-digits">
            <span v-for="(d, i) in digitStr" :key="i" class="lp-digit">{{ d }}</span>
          </div>
          <div class="lp-monitor-grid">
            <div class="lp-monitor-left">
              <div v-for="(opt, i) in chartOptions" :key="'m' + i" class="lp-monitor-chart">
                <div :ref="el => setChartEl(el, i)" class="legacy-chart biz-chart"></div>
              </div>
            </div>
            <div class="lp-monitor-center">
              <div class="lp-photo"><span>现场展示</span></div>
              <div class="lp-photo-caption">港区分布式光伏与风电设施实时监测</div>
            </div>
            <div class="lp-monitor-right">
              <div v-for="(k, i) in ['矿石码头光伏', '专业码头光伏', '专业码头风电']" :key="k" class="lp-power-card">
                <div class="lp-power-title">{{ k }}</div>
                <div class="lp-power-row"><span>视在功率(kVA)</span><b>{{ (149.96 - i * 49.9).toFixed(2) }}</b></div>
                <div class="lp-power-row"><span>有功功率(kW)</span><b>{{ (149.88 - i * 49.9).toFixed(2) }}</b></div>
                <div class="lp-power-row"><span>无功功率(kvar)</span><b>{{ (0.68 + i * 0.12).toFixed(2) }}</b></div>
                <div class="lp-power-foot">昨日发电量 1804.00kWh<br />当月发电量 14107.20kWh<br />当年发电量 291321.90kWh</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 碳效码卡片 -->
        <div v-else-if="cfg.layout === 'cards'" class="lp-cards">
          <div v-for="(c, i) in cards" :key="i" class="lp-qr-card">
            <div class="lp-qr-head">{{ c.title }}</div>
            <div class="lp-qr-body">
              <div class="lp-qr-grid">
                <i v-for="(on, j) in c.cells" :key="j" :class="{ on }"></i>
              </div>
            </div>
            <div class="lp-qr-foot">设备名称：卸船机<br />设备型号：{{ c.name }}</div>
          </div>
          <div class="lp-card-chart">
            <div :ref="el => setChartEl(el, 0)" class="legacy-chart biz-chart"></div>
          </div>
        </div>

        <!-- 大屏入口说明 -->
        <div v-else-if="cfg.layout === 'screen'" class="lp-screen">
          <h3>独立能源大屏</h3>
          <p>能源数据大屏已完成并作为登录后的系统首页呈现，本轮不改动大屏内容与视觉。</p>
          <div class="lp-screen-chart"><div :ref="el => setChartEl(el, 0)" class="legacy-chart biz-chart"></div></div>
          <button type="button" class="lp-query" @click="router.push('/dashboard')">返回数据大屏</button>
        </div>

        <!-- 能流桑基 + 图表 -->
        <div v-else-if="cfg.layout === 'sankey'" class="lp-sankey">
          <div class="lp-panel-head"><span class="lp-title">唐港股份能流图</span><span class="lp-unit">单位：tce</span></div>
          <svg class="lp-flow" viewBox="0 0 900 330" preserveAspectRatio="none">
            <defs>
              <linearGradient v-for="(n, i) in flowNodes" :key="'g' + i" :id="'flowg' + i" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" :stop-color="n.color" stop-opacity="0.85" />
                <stop offset="100%" :stop-color="n.color" stop-opacity="0.35" />
              </linearGradient>
            </defs>
            <rect x="30" y="130" width="16" height="70" fill="#ff8a65" rx="3" />
            <text x="12" y="172" fill="#c8d6ea" font-size="12">总能耗</text>
            <rect x="410" y="60" width="16" height="70" fill="#4dd0e1" rx="3" />
            <rect x="410" y="200" width="16" height="70" fill="#8f9bd8" rx="3" />
            <text x="400" y="52" fill="#c8d6ea" font-size="12">生产用电</text>
            <text x="400" y="288" fill="#c8d6ea" font-size="12">辅助用电</text>
            <path
              v-for="(n, i) in flowNodes"
              :key="'p' + i"
              :d="`M46,${145 + i * 8} C220,${145 + i * 8} 240,${90 + i * 38} 410,${90 + i * 38} L410,${110 + i * 38} C240,${110 + i * 38} 220,${165 + i * 8} 46,${165 + i * 8} Z`"
              :fill="`url(#flowg${i})`"
              opacity="0.72"
            />
            <g v-for="(n, i) in flowNodes" :key="'l' + i">
              <rect :x="840" :y="28 + i * 48" width="12" height="18" :fill="n.color" rx="2" />
              <text :x="756" :y="42 + i * 48" fill="#8ea6c6" font-size="11">{{ n.name }}({{ n.value.toFixed(1) }}%)</text>
            </g>
          </svg>
          <div class="lp-sankey-chart"><div :ref="el => setChartEl(el, 0)" class="legacy-chart biz-chart"></div></div>
        </div>

        <!-- 一般页面：饼图 + 表格 + 图表 -->
        <template v-else>
          <div v-if="showPieLegend" class="lp-analysis-top">
            <section class="lp-panel">
              <div class="lp-panel-head">
                <span class="lp-title">总能耗</span>
                <div class="legacy-tools lp-tools">
                  <button type="button" @click="downloadTable">下载</button>
                  <button type="button" @click="printPage">打印</button>
                </div>
              </div>
              <div class="lp-pie-body">
                <div :ref="el => setChartEl(el, 0)" class="legacy-chart biz-chart lp-chart-pie"></div>
                <ul class="legacy-legend lp-legend">
                  <li v-for="(s, i) in pieItems" :key="s.name">
                    <i :style="{ backgroundColor: PALETTE[i % PALETTE.length] }"></i>
                    <span>{{ s.name }}({{ Number(s.value || 0).toFixed(2) }}%)</span>
                  </li>
                </ul>
              </div>
              <div class="lp-note">*点击饼图，可查看对应下级分类详情</div>
            </section>
            <section class="lp-panel">
              <div class="lp-panel-head lp-panel-head--right">
                <div class="legacy-tools lp-tools">
                  <button type="button" @click="downloadTable">下载</button>
                  <button type="button" @click="printPage">打印</button>
                </div>
              </div>
              <table class="legacy-table lp-table">
                <thead><tr><th v-for="col in cfg.columns" :key="col">{{ col }}</th></tr></thead>
                <tbody>
                  <tr v-for="(r, i) in tableRows" :key="i" class="n-data-table-tr">
                    <td v-for="(cell, j) in r" :key="j">{{ cell }}</td>
                  </tr>
                </tbody>
              </table>
            </section>
          </div>

          <section v-else class="lp-panel lp-table-panel">
            <div class="lp-panel-head">
              <span class="lp-title">{{ cfg.group === '数据补录' ? '数据补录' : cfg.title }}</span>
              <div class="legacy-tools lp-tools">
                <button v-for="t in cfg.tools.filter(x => x === '下载' || x === '打印')" :key="t" type="button" @click="act(t)">{{ t }}</button>
              </div>
            </div>
            <table class="legacy-table lp-table">
              <thead><tr><th v-for="col in cfg.columns" :key="col">{{ col }}</th></tr></thead>
              <tbody>
                <tr v-for="(r, i) in tableRows" :key="i" class="n-data-table-tr">
                  <td v-for="(cell, j) in r" :key="j">
                    <span v-if="j === r.length - 1 && /操作/.test(cfg.columns[j] || '')" class="lp-row-btns">
                      <button type="button" @click="refresh('修改：已记录操作')">修改</button>
                      <button type="button" class="is-danger" @click="refresh('删除：已记录操作')">删除</button>
                    </span>
                    <span v-else>{{ cell }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
            <div v-if="cfg.extra === 'pagination' || cfg.layout === 'schedule'" class="lp-pager">
              <span>共 {{ tableRows.length * 7 + 1 }} 条</span>
              <button type="button" @click="page > 1 && page--; refresh(`第 ${page} 页`)">&lt;</button>
              <b>{{ page }}</b>
              <button type="button" @click="page++; refresh(`第 ${page} 页`)">&gt;</button>
              <span>前往 <input v-model="page" class="lp-page-input" type="text" /> 页</span>
            </div>
          </section>

          <!-- 通用图表区（非分析型） -->
          <div v-if="!showPieLegend" class="lp-charts">
            <section v-for="(opt, i) in chartOptions" :key="'c' + i" class="lp-panel">
              <div class="lp-panel-head"><span class="lp-title">{{ opt.title?.text || '趋势' }}</span></div>
              <div :ref="el => setChartEl(el, i)" class="legacy-chart biz-chart"></div>
            </section>
          </div>
          <!-- 分析型下方两个同比图 -->
          <div v-else class="lp-charts">
            <section v-for="i in 2" :key="'a' + i" class="lp-panel">
              <div class="lp-panel-head">
                <span class="lp-title">能耗同比</span>
                <div class="legacy-tools lp-tools">
                  <button type="button" @click="downloadTable">下载</button>
                  <button type="button" @click="printPage">打印</button>
                </div>
              </div>
              <div :ref="el => setChartEl(el, i)" class="legacy-chart biz-chart"></div>
            </section>
          </div>
        </template>
      </div>
    </div>

    <!-- 溯源与口径 -->
    <div class="lp-footnote">
      <p><b>原系统溯源</b>：{{ cfg.group }} / {{ cfg.title }} · 原始路由 {{ cfg.legacyRoute }} · 截图 {{ cfg.screenshot }}</p>
      <p>{{ cfg.note }}</p>
      <p>{{ LEGACY_NOTE }}</p>
    </div>
  </div>
</template>

<style scoped>
.lp-root { display: flex; flex-direction: column; gap: 12px; color: #dce9fb; font-size: 13px; }
.lp-topbar {
  display: flex; align-items: center; justify-content: space-between;
  height: 38px; padding: 0 16px; border: 1px solid #1b3b63; border-radius: 4px;
  background: linear-gradient(90deg, #0b2340 0%, #123c6b 50%, #0b2340 100%);
  box-shadow: inset 0 0 18px rgba(59, 157, 255, .18);
}
.lp-topbar-title { color: #7fd4ff; font-size: 15px; font-weight: 600; letter-spacing: 2px; }
.lp-topbar-meta { color: #8ea6c6; font-size: 12px; }

.lp-tabs { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.lp-tab { min-width: 84px; padding: 6px 14px; }
.lp-page-title { margin-left: auto; color: #8ea6c6; font-size: 13px; }

.lp-toolbar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding: 10px 14px; }
.lp-field { display: flex; align-items: center; gap: 6px; color: #9fb6d4; }
.lp-select, .lp-input { height: 30px; min-width: 130px; }
.lp-segment { display: flex; border: 1px solid #2a4a78; border-radius: 4px; overflow: hidden; }
.lp-segment-btn { padding: 6px 14px; border: 0; background: #0b1a2f; color: #9fb6d4; cursor: pointer; }
.lp-segment-btn + .lp-segment-btn { border-left: 1px solid #2a4a78; }
.lp-segment-btn.is-active, .lp-tab.is-active { background: #2f6bff; color: #fff; }
.lp-query { padding: 7px 20px; border: 0; border-radius: 4px; background: #2f6bff; color: #fff; cursor: pointer; }
.lp-toast { color: #3ce0b0; font-size: 12px; }

.lp-tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.lp-tools button {
  padding: 4px 12px; border: 1px solid #2a4a78; border-radius: 4px;
  background: #142844; color: #cfe0f7; font-size: 12px; cursor: pointer;
}
.lp-tools button:hover { border-color: #3b9dff; color: #fff; }
.lp-kpi-line { display: flex; gap: 16px; margin-left: auto; flex-wrap: wrap; }
.lp-kpi { display: flex; flex-direction: column; align-items: flex-end; }
.lp-kpi b { color: #7fd4ff; font-size: 15px; font-weight: 600; }
.lp-kpi i { color: #8ea6c6; font-size: 11px; font-style: normal; }

.lp-body { display: flex; gap: 12px; min-width: 0; }
.lp-body--tree { align-items: flex-start; }
.lp-tree {
  flex: 0 0 178px; border: 1px solid #1b2c4a; border-radius: 6px;
  background: #0d1b2e; padding: 10px; box-sizing: border-box;
}
.lp-tree-head { color: #9fb6d4; font-size: 12px; padding-bottom: 8px; border-bottom: 1px solid #1b2c4a; }
.lp-tree ul { list-style: none; margin: 8px 0 0; padding: 0; max-height: 360px; overflow-y: auto; }
.lp-tree li { display: flex; align-items: center; gap: 6px; padding: 5px 4px; color: #c8d6ea; font-size: 12px; cursor: pointer; }
.lp-tree li i { width: 9px; height: 9px; border: 1px solid #3b9dff; border-radius: 2px; }
.lp-tree li.is-active { color: #7fd4ff; background: rgba(59, 157, 255, .12); border-radius: 3px; }
.lp-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px; }

.lp-subtabs { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.lp-subtab { padding: 5px 14px; border: 1px solid #24406b; border-radius: 4px; background: #10233d; color: #9fb6d4; cursor: pointer; font-size: 12px; }
.lp-subtab.is-active { background: #2f6bff; border-color: #2f6bff; color: #fff; }
.lp-subtab-note { margin-left: auto; color: #8ea6c6; font-size: 12px; }

.lp-panel { border: 1px solid #1b2c4a; border-radius: 6px; background: #0d1b2e; padding: 10px 12px 12px; min-width: 0; }
.lp-panel-head { display: flex; align-items: center; gap: 8px; min-height: 28px; margin-bottom: 8px; }
.lp-panel-head--right { justify-content: flex-end; }
.lp-title { color: #eaf3ff; font-size: 14px; font-weight: 600; }
.lp-unit { color: #8ea6c6; font-size: 12px; }
.lp-panel-head .lp-tools { margin-left: auto; }

.lp-analysis-top { display: grid; grid-template-columns: 38fr 62fr; gap: 12px; }
.lp-pie-body { display: flex; align-items: stretch; gap: 8px; }
.lp-chart-pie { flex: 1 1 58%; height: 250px; min-width: 0; }
.lp-legend { flex: 1 1 42%; margin: 0; padding: 4px 0; list-style: none; max-height: 250px; overflow-y: auto; }
.lp-legend li { display: flex; align-items: center; gap: 8px; padding: 2px; line-height: 1.35; color: #c8d6ea; font-size: 11px; white-space: nowrap; }
.lp-legend i { flex: none; width: 9px; height: 9px; border-radius: 50%; }
.lp-note { margin-top: 6px; color: #7f96b5; font-size: 11px; }

.legacy-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.legacy-table th { padding: 9px 8px; background: #376cf2; color: #fff; font-weight: 600; text-align: center; white-space: nowrap; }
.legacy-table td { padding: 8px; border-bottom: 1px solid #1b2c4a; color: #c8d6ea; text-align: center; }
.legacy-table tbody tr:nth-child(even) { background: rgba(30, 55, 92, .35); }
.legacy-table tbody tr:hover { background: rgba(59, 157, 255, .12); }
.lp-row-btns { display: inline-flex; gap: 5px; }
.lp-row-btns button { padding: 2px 9px; border: 1px solid #2f6bff; border-radius: 3px; background: #1b3c72; color: #dce9fb; font-size: 11px; cursor: pointer; }
.lp-row-btns button.is-danger { border-color: #a33a4a; background: #3a1c26; color: #ff9aa8; }
.lp-pager { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding-top: 10px; color: #8ea6c6; font-size: 12px; }
.lp-pager button { padding: 2px 9px; border: 1px solid #2a4a78; border-radius: 3px; background: #142844; color: #cfe0f7; cursor: pointer; }
.lp-pager b { color: #7fd4ff; }
.lp-page-input { width: 32px; height: 22px; border: 1px solid #2a4a78; border-radius: 3px; background: #0b1a2f; color: #dce9fb; text-align: center; }

.lp-charts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.legacy-chart { width: 100%; height: 240px; }
.lp-charts .legacy-chart { height: 230px; }

/* 碳效码 */
.lp-cards { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; }
.lp-qr-card { border: 1px solid #1b2c4a; border-radius: 4px; overflow: hidden; background: #10233d; }
.lp-qr-head { padding: 7px; background: #376cf2; color: #fff; text-align: center; font-size: 12px; }
.lp-qr-body { padding: 10px; background: #fff; display: flex; justify-content: center; }
.lp-qr-grid { display: grid; grid-template-columns: repeat(21, 4px); grid-template-rows: repeat(21, 4px); gap: 0; }
.lp-qr-grid i { width: 4px; height: 4px; background: #fff; }
.lp-qr-grid i.on { background: #0b1a2f; }
.lp-qr-foot { padding: 7px; color: #8ea6c6; font-size: 10px; line-height: 1.5; text-align: center; }
.lp-card-chart { grid-column: 1 / -1; border: 1px solid #1b2c4a; border-radius: 6px; background: #0d1b2e; padding: 10px; }
.lp-card-chart .legacy-chart { height: 200px; }

/* 绿电监测 */
.lp-monitor { border: 1px solid #1b2c4a; border-radius: 6px; background: #0d1b2e; padding: 12px; }
.lp-monitor-head { text-align: center; color: #6fe3a8; font-size: 13px; }
.lp-monitor-head span { color: #8ea6c6; font-size: 11px; }
.lp-digits { display: flex; justify-content: center; gap: 6px; margin: 10px 0 14px; }
.lp-digit { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 42px; border: 1px solid #2a4a78; border-radius: 4px; background: #10233d; color: #7fd4ff; font-size: 22px; font-weight: 700; }
.lp-monitor-grid { display: grid; grid-template-columns: 27fr 46fr 27fr; gap: 10px; }
.lp-monitor-left, .lp-monitor-right { display: flex; flex-direction: column; gap: 10px; }
.lp-monitor-chart { border: 1px solid #1b3b63; border-radius: 6px; background: #0b1a2f; padding: 6px; }
.lp-monitor-chart .legacy-chart { height: 150px; }
.lp-monitor-center { display: flex; flex-direction: column; gap: 8px; }
.lp-photo { flex: 1; min-height: 260px; border: 1px solid #1b3b63; border-radius: 6px; background: linear-gradient(180deg, #6d8ba8 0%, #8c6a58 45%, #b0805f 46%, #7a6250 100%); display: flex; align-items: flex-start; justify-content: center; padding-top: 10px; }
.lp-photo span { color: #fff; font-size: 12px; background: rgba(11, 26, 47, .6); padding: 3px 12px; border-radius: 3px; }
.lp-photo-caption { color: #8ea6c6; font-size: 11px; text-align: center; }
.lp-power-card { border: 1px solid #1b3b63; border-radius: 6px; background: #0b1a2f; padding: 8px 10px; }
.lp-power-title { color: #7fd4ff; font-size: 12px; margin-bottom: 4px; }
.lp-power-row { display: flex; justify-content: space-between; color: #9fb6d4; font-size: 11px; line-height: 1.7; }
.lp-power-row b { color: #eaf3ff; }
.lp-power-foot { margin-top: 4px; color: #7f96b5; font-size: 10px; line-height: 1.5; }

/* 大屏说明 */
.lp-screen { border: 1px solid #1b2c4a; border-radius: 6px; background: #0d1b2e; padding: 20px; text-align: center; }
.lp-screen h3 { color: #7fd4ff; font-size: 18px; margin: 0 0 10px; }
.lp-screen p { color: #9fb6d4; font-size: 13px; line-height: 1.8; }
.lp-screen-chart { margin: 12px 0; }

/* 能流桑基 */
.lp-sankey { border: 1px solid #1b2c4a; border-radius: 6px; background: #0d1b2e; padding: 10px 12px; }
.lp-flow { width: 100%; height: 300px; display: block; }
.lp-sankey-chart { margin-top: 10px; }

.lp-footnote { padding: 8px 12px; border-left: 3px solid #2f6bff; background: #10233d; color: #8ea6c6; font-size: 11px; line-height: 1.7; }
.lp-footnote p { margin: 0 0 3px; }
.lp-footnote b { color: #7fd4ff; }

@media (max-width: 1200px) {
  .lp-analysis-top, .lp-charts, .lp-monitor-grid { grid-template-columns: 1fr; }
  .lp-cards { grid-template-columns: repeat(3, 1fr); }
  .lp-body { flex-direction: column; }
  .lp-tree { flex: none; width: 100%; }
  .lp-tree ul { max-height: 150px; }
}
@media print {
  .lp-topbar, .lp-tabs, .lp-toolbar, .lp-tools, .lp-pager, .lp-row-btns { display: none !important; }
  .lp-panel, .lp-root { background: #fff; color: #000; }
  .legacy-table th { background: #376cf2; }
  .legacy-table td, .lp-title, .lp-footnote { color: #000; }
}
</style>
