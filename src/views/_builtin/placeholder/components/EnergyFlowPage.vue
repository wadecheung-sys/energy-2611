<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ORG_BY_ID,
  childrenOf,
  orgPath,
  ENERGY_MEDIA,
  assessOf,
  hash32,
  periodLabel,
  pad2,
  type EnergyMediumKey
} from '@/data/org-energy';

defineOptions({ name: 'EnergyFlowPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

/** 少量超标支路：从分公司级向下延伸的红色路径 */
const OVER_LEAF_IDS = ['b1-u1-t2', 'b2-u2-t1', 'b3-u1-t2'];

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const activeMedium = ref<EnergyMediumKey>('all');
const refresh = ref(0);

const medium = computed(() => ENERGY_MEDIA.find(m => m.key === activeMedium.value) || ENERGY_MEDIA[0]);
const periodText = computed(() => periodLabel(year.value, month.value));

const monthOptions = computed(() => {
  const list: string[] = [];
  for (let i = -2; i <= 2; i += 1) {
    let y = year.value;
    let m = month.value + i;
    while (m < 1) { m += 12; y -= 1; }
    while (m > 12) { m -= 12; y += 1; }
    list.push(`${y} 年 ${m} 月`);
  }
  return list;
});

function onSelectMonth(e: Event) {
  const hit = String((e.target as HTMLSelectElement).value || '').match(/(\d+)\s*年\s*(\d+)\s*月/);
  if (hit) { year.value = Number(hit[1]); month.value = Number(hit[2]); }
}

interface FlowNode {
  id: string;
  name: string;
  level: number;
  x: number;
  y: number;
  h: number;
  value: number;
  target: number;
  actual: number;
  rate: number;
  over: boolean;
}
interface FlowLink {
  id: string;
  d: string;
  over: boolean;
  name: string;
}
interface OverRow {
  path: string[];
  target: number;
  actual: number;
  rate: number;
}

const COL_X = [56, 336, 636, 936];
const NODE_W = 18;
const TOP = 48;
const GAP = 8;
const STAGE_H = 548;

function fmt(n: number): string {
  return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}

/** 叶节点用量：与能效考核共用 assessOf 的目标/完成口径，超标支路固定为 3 条 */
function leafValue(id: string) {
  const a = assessOf(id, year.value, month.value, refresh.value, medium.value.factor);
  const over = OVER_LEAF_IDS.includes(id);
  const seed = hash32(`${id}|${year.value}|${pad2(month.value)}|${refresh.value}|leaf`);
  const ratio = over ? 1.06 + (seed % 180) / 1000 : 0.82 + (seed % 140) / 1000;
  const actual = Math.round(a.target * ratio);
  return {
    target: a.target,
    actual,
    rate: Math.round((actual / a.target) * 1000) / 10,
    over
  };
}

const model = computed(() => {
  const leafValues: Record<string, ReturnType<typeof leafValue>> = {};
  const levels: string[][] = [['g0']];
  levels[1] = childrenOf('g0').map(n => n.id);
  levels[2] = levels[1].flatMap(id => childrenOf(id).map(n => n.id));
  levels[3] = levels[2].flatMap(id => childrenOf(id).map(n => n.id));
  levels[3].forEach(id => { leafValues[id] = leafValue(id); });

  const stats: Record<string, { target: number; actual: number; rate: number; over: boolean }> = {};
  const calc = (id: string): typeof stats[string] => {
    if (leafValues[id]) return leafValues[id];
    const kids = childrenOf(id);
    const vals = kids.map(k => calc(k.id));
    const target = vals.reduce((s, v) => s + v.target, 0);
    const actual = vals.reduce((s, v) => s + v.actual, 0);
    return { target, actual, rate: Math.round((actual / target) * 1000) / 10, over: false };
  };
  levels.flat().forEach(id => { stats[id] = calc(id); });

  const nodes: FlowNode[] = [];
  const nodeById: Record<string, FlowNode> = {};
  levels.forEach((ids, li) => {
    const total = ids.reduce((s, id) => s + stats[id].actual, 0) || 1;
    const usable = STAGE_H - GAP * (ids.length - 1);
    let cursor = TOP;
    ids.forEach(id => {
      const st = stats[id];
      const h = Math.max(8, (usable * st.actual) / total);
      const node: FlowNode = {
        id,
        name: ORG_BY_ID[id].name,
        level: li + 1,
        x: COL_X[li],
        y: cursor,
        h,
        value: st.actual,
        target: st.target,
        actual: st.actual,
        rate: st.rate,
        over: OVER_LEAF_IDS.includes(id)
      };
      nodes.push(node);
      nodeById[id] = node;
      cursor += h + GAP;
    });
  });

  const overUnitIds = new Set(OVER_LEAF_IDS.map(id => ORG_BY_ID[id].parent));
  const links: FlowLink[] = [];
  for (let li = 0; li < levels.length - 1; li += 1) {
    levels[li].forEach(pid => {
      const parent = nodeById[pid];
      const kids = childrenOf(pid).map(n => nodeById[n.id]);
      const sum = kids.reduce((s, k) => s + k.value, 0) || 1;
      let acc = 0;
      kids.forEach(child => {
        const slotH = (parent.h * child.value) / sum;
        const w = Math.max(2, Math.min(slotH, child.h) * 0.86);
        const y1 = parent.y + acc + (slotH - w) / 2;
        const y2 = child.y + (child.h - w) / 2;
        const x1 = parent.x + NODE_W;
        const x2 = child.x;
        const cx = (x1 + x2) / 2;
        const d = `M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2},${y2} L${x2},${y2 + w} C${cx},${y2 + w} ${cx},${y1 + w} ${x1},${y1 + w} Z`;
        const over = li === 1 ? overUnitIds.has(child.id) : li === 2 ? OVER_LEAF_IDS.includes(child.id) : false;
        links.push({ id: `${pid}-${child.id}`, d, over, name: `${parent.name} → ${child.name}` });
        acc += slotH;
      });
    });
  }

  const overRows: OverRow[] = OVER_LEAF_IDS.map(id => {
    const st = leafValues[id];
    return { path: orgPath(id), target: st.target, actual: st.actual, rate: st.rate };
  });

  const totalActual = stats.g0.actual;
  const totalTarget = stats.g0.target;
  return { nodes, links, overRows, totalActual, totalTarget, leafCount: levels[3].length };
});

const kpis = computed(() => [
  { label: `本期总能耗 (${medium.value.unit})`, value: fmt(model.value.totalActual), warn: false },
  { label: '组织节点', value: String(model.value.nodes.length), warn: false },
  { label: '超标路径', value: String(model.value.overRows.length), warn: true },
  { label: '超标占比', value: `${Math.round((model.value.overRows.length / model.value.leafCount) * 1000) / 10}%`, warn: true }
]);

function exportCsv() {
  const head = ['集团', '分公司', '单位', '班组', `目标值(${medium.value.unit})`, `完成值(${medium.value.unit})`, '完成率(%)', '状态'];
  const lines = model.value.overRows.map(r => [...r.path, r.target, r.actual, r.rate, '超标'].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `能耗数据_超标明细_${year.value}${pad2(month.value)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="ef-page">
    <div class="ef-toolbar">
      <span class="ef-label">统计期</span>
      <select class="ef-select" :value="periodText" @change="onSelectMonth">
        <option v-for="o in monthOptions" :key="o" :value="o">{{ o }}</option>
      </select>
      <div class="ef-actions">
        <button type="button" class="ef-btn" @click="refresh += 1">刷新数据</button>
        <button type="button" class="ef-btn is-primary" @click="exportCsv">导出明细</button>
      </div>
      <span class="ef-current">{{ title }} · 当前显示 {{ periodText }} 四级组织能流</span>
    </div>

    <div class="ef-tabs">
      <button
        v-for="m in ENERGY_MEDIA"
        :key="m.key"
        type="button"
        class="ef-tab"
        :class="{ 'is-active': activeMedium === m.key }"
        @click="activeMedium = m.key"
      >{{ m.label }}</button>
      <span class="ef-medium-name">{{ medium.label }} · {{ medium.unit }}</span>
    </div>

    <div class="ef-kpis">
      <div v-for="k in kpis" :key="k.label" class="ef-kpi" :class="{ 'is-warn': k.warn }">
        <span class="ef-kpi-label">{{ k.label }}</span>
        <strong class="ef-kpi-value">{{ k.value }}</strong>
      </div>
    </div>

    <div class="ef-stage">
      <div class="ef-legend">
        <span><i class="ef-dot is-normal"></i>正常流向</span>
        <span><i class="ef-dot is-over"></i>超标路径</span>
        <span class="ef-legend-title">集团 → 分公司 → 单位 → 班组</span>
      </div>
      <svg class="ef-flow" viewBox="0 0 1160 620" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="efNormal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#3b9dff" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#3b9dff" stop-opacity="0.16" />
          </linearGradient>
          <linearGradient id="efOver" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ff4d4f" stop-opacity="0.85" />
            <stop offset="100%" stop-color="#ff4d4f" stop-opacity="0.42" />
          </linearGradient>
        </defs>
        <text
          v-for="(label, i) in ['集团', '分公司', '单位', '班组']"
          :key="'col' + i"
          :x="COL_X[i] + NODE_W / 2"
          y="26"
          text-anchor="middle"
          class="ef-col-title"
        >{{ label }}</text>
        <path
          v-for="l in model.links"
          :key="l.id"
          :d="l.d"
          :class="['ef-link', { 'is-over': l.over }]"
          :fill="l.over ? 'url(#efOver)' : 'url(#efNormal)'"
        />
        <g v-for="n in model.nodes" :key="n.id" class="ef-node">
          <rect
            :x="n.x"
            :y="n.y"
            :width="NODE_W"
            :height="n.h"
            rx="2"
            :class="['ef-node-rect', { 'is-over': n.over }]"
          />
          <text :x="n.x + NODE_W + 7" :y="n.y + n.h / 2 + 4" class="ef-node-label">{{ n.name }}</text>
        </g>
      </svg>
    </div>

    <div class="ef-tablewrap">
      <table class="ef-table">
        <thead>
          <tr>
            <th>集团</th>
            <th>分公司</th>
            <th>单位</th>
            <th>班组</th>
            <th class="is-num">目标值 ({{ medium.unit }})</th>
            <th class="is-num">完成值 ({{ medium.unit }})</th>
            <th class="is-num">完成率</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in model.overRows" :key="i">
            <td v-for="(p, j) in r.path" :key="j">{{ p }}</td>
            <td class="is-num">{{ fmt(r.target) }}</td>
            <td class="is-num is-actual">{{ fmt(r.actual) }}</td>
            <td class="is-num is-rate">{{ r.rate }}%</td>
            <td><span class="ef-status">超标</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="ef-statbar">
      <span class="ef-stat-title">超标明细</span>
      <span class="ef-stat-item">组织节点 <b>{{ model.nodes.length }}</b> 个</span>
      <span class="ef-stat-item">超标路径 <b>{{ model.overRows.length }}</b> 条</span>
      <span class="ef-stat-item">目标合计 <b>{{ fmt(model.totalTarget) }}</b> {{ medium.unit }}</span>
      <span class="ef-stat-total">完成合计 {{ fmt(model.totalActual) }} {{ medium.unit }}</span>
    </div>
  </div>
</template>

<style scoped>
.ef-page {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: calc(100vh - 180px);
  background: #0d1b2e;
  color: #dbe7ff;
  border: 1px solid #20365c;
  border-radius: 8px;
  overflow: hidden;
  font-size: 13px;
}
.ef-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 12px;
  padding: 10px 16px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.ef-label { color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.ef-select {
  min-width: 148px;
  padding: 6px 10px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: #0f2039;
  color: #dbe7ff;
  font-size: 13px;
}
.ef-actions { display: flex; align-items: center; gap: 8px; }
.ef-btn {
  padding: 7px 16px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.ef-btn:hover { border-color: #3b9dff; color: #fff; }
.ef-btn.is-primary { border-color: #376cf2; background: #376cf2; color: #fff; }
.ef-btn.is-primary:hover { background: #3b9dff; }
.ef-current { margin-left: auto; color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.ef-tabs {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #20365c;
}
.ef-tab {
  min-width: 62px;
  padding: 6px 14px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #8ea6cc;
  font-size: 12px;
  cursor: pointer;
}
.ef-tab:hover { border-color: #3b9dff; color: #fff; }
.ef-tab.is-active { border-color: #376cf2; background: #376cf2; color: #fff; }
.ef-medium-name { margin-left: auto; color: #4da3ff; font-size: 13px; }
.ef-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  flex: 0 0 auto;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #20365c;
}
.ef-kpi {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 16px;
  background: #132441;
  border: 1px solid #20365c;
  border-left: 3px solid #376cf2;
  border-radius: 6px;
}
.ef-kpi.is-warn { border-left-color: #ff4d4f; }
.ef-kpi-label { color: #8ea6cc; font-size: 12px; }
.ef-kpi-value { color: #dbe7ff; font-size: 22px; font-weight: 600; line-height: 1.2; }
.ef-kpi.is-warn .ef-kpi-value { color: #ff7b7d; }
.ef-stage { flex: 0 0 auto; padding: 10px 16px 4px; border-bottom: 1px solid #20365c; }
.ef-legend { display: flex; align-items: center; gap: 18px; font-size: 12px; color: #8ea6cc; }
.ef-legend span { display: inline-flex; align-items: center; gap: 6px; }
.ef-dot { width: 18px; height: 8px; border-radius: 2px; display: inline-block; }
.ef-dot.is-normal { background: rgba(59, 157, 255, 0.55); }
.ef-dot.is-over { background: rgba(255, 77, 79, 0.85); }
.ef-legend-title { margin-left: auto; color: #4da3ff; }
.ef-flow { display: block; width: 100%; height: 400px; }
.ef-col-title { fill: #4da3ff; font-size: 13px; font-weight: 600; }
.ef-link { stroke: none; }
.ef-link.is-over { filter: drop-shadow(0 0 3px rgba(255, 77, 79, 0.55)); }
.ef-node-rect { fill: #4da3ff; }
.ef-node-rect.is-over { fill: #ff4d4f; }
.ef-node-label {
  fill: #dbe7ff;
  font-size: 10px;
  paint-order: stroke;
  stroke: #0d1b2e;
  stroke-width: 3px;
  stroke-linejoin: round;
}
.ef-tablewrap { flex: 1 1 auto; min-height: 110px; overflow-y: auto; }
.ef-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.ef-table th {
  position: sticky;
  top: 0;
  padding: 9px 10px;
  background: #376cf2;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
}
.ef-table th.is-num { text-align: right; }
.ef-table td {
  padding: 7px 10px;
  border-bottom: 1px solid #20365c;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ef-table td.is-num { text-align: right; color: #cfe0ff; }
.ef-table td.is-actual { color: #ff9b9d; font-weight: 600; }
.ef-table td.is-rate { color: #ff7b7d; font-weight: 600; }
.ef-status {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  background: rgba(255, 77, 79, 0.16);
  color: #ff7b7d;
  font-size: 11px;
}
.ef-statbar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  flex-wrap: wrap;
  gap: 18px;
  padding: 11px 16px;
  background: #101f38;
  border-top: 2px solid #376cf2;
  box-shadow: 0 -8px 20px rgba(4, 12, 28, 0.45);
  font-size: 12px;
}
.ef-stat-title, .ef-stat-total { color: #4da3ff; font-weight: 500; }
.ef-stat-item { color: #8ea6cc; }
.ef-stat-item b { color: #dbe7ff; font-weight: 500; }
.ef-stat-total { margin-left: auto; }
</style>
