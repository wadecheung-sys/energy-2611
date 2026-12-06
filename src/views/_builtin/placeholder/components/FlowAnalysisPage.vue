<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  buildFlowModel,
  FLOW_COL_X,
  FLOW_NODE_W,
  FLOW_VIEW_H,
  FLOW_VIEW_W,
  type FlowMetric
} from '@/data/flow-analysis';
import { ENERGY_MEDIA, pad2, periodLabel, type EnergyMediumKey } from '@/data/org-energy';

defineOptions({ name: 'FlowAnalysisPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const activeMedium = ref<EnergyMediumKey>('all');
const refresh = ref(0);
const stageEl = ref<HTMLElement | null>(null);

const medium = computed(() => ENERGY_MEDIA.find(m => m.key === activeMedium.value) || ENERGY_MEDIA[0]);
const periodText = computed(() => periodLabel(year.value, month.value));
const unit = computed(() => medium.value.unit);
const model = computed(() => buildFlowModel(year.value, month.value, refresh.value, medium.value.factor));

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

function fmt(n: number) {
  return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}
function fmtUnit(n: number) {
  return Number(n || 0).toFixed(3);
}

const overTotal = computed(() => model.value.totalCurrent - model.value.totalPlan);
const overLabel = computed(() => (overTotal.value >= 0 ? '超计划量' : '低于计划量'));
const overText = computed(() => fmt(Math.abs(overTotal.value)));
const kpis = computed(() => [
  { label: `本期总能耗 (${unit.value})`, value: fmt(model.value.totalCurrent), warn: false },
  { label: '组织节点', value: String(model.value.nodes.length), warn: false },
  { label: '报警分支', value: String(model.value.alarmCount), warn: true },
  { label: `${overLabel.value} (${unit.value})`, value: overText.value, warn: true }
]);

interface TipState {
  x: number;
  y: number;
  name: string;
  metric: FlowMetric;
}
const tip = ref<TipState | null>(null);

function showTip(evt: MouseEvent, name: string, metric: FlowMetric) {
  const stage = stageEl.value;
  if (!stage) return;
  const rect = stage.getBoundingClientRect();
  const x = Math.min(Math.max(8, evt.clientX - rect.left + 16), Math.max(8, rect.width - 296));
  const y = Math.min(Math.max(8, evt.clientY - rect.top + 16), Math.max(8, rect.height - 172));
  tip.value = { x, y, name, metric };
}
function hideTip() {
  tip.value = null;
}

function exportCsv() {
  const head = ['集团', '分公司', '单位', '班组', `当前能耗(${unit.value})`, `单吨能耗(${unit.value}/吨)`, `计划能耗(${unit.value})`, '超计划(%)', '状态'];
  const lines = model.value.alarmRows.map(r => [
    ...r.path,
    r.metric.current,
    fmtUnit(r.metric.unitCurrent),
    r.metric.plan,
    r.metric.overRate,
    '能耗报警'
  ].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `能流分析_报警分支_${year.value}${pad2(month.value)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="fa-page" :data-page-title="title">
    <div class="fa-toolbar">
      <span class="fa-label">统计期</span>
      <select class="fa-select" :value="periodText" @change="onSelectMonth">
        <option v-for="o in monthOptions" :key="o" :value="o">{{ o }}</option>
      </select>
      <div class="fa-actions">
        <button type="button" class="fa-btn" @click="refresh += 1">刷新数据</button>
        <button type="button" class="fa-btn is-primary" @click="exportCsv">导出明细</button>
      </div>
      <span class="fa-current">{{ title }} · 当前显示 {{ periodText }} 四级组织能流</span>
    </div>

    <div class="fa-tabs">
      <button
        v-for="m in ENERGY_MEDIA"
        :key="m.key"
        type="button"
        class="fa-tab"
        :class="{ 'is-active': activeMedium === m.key }"
        @click="activeMedium = m.key"
      >{{ m.label }}</button>
      <span class="fa-medium-name">{{ medium.label }} · {{ medium.unit }}</span>
    </div>

    <div class="fa-kpis">
      <div v-for="k in kpis" :key="k.label" class="fa-kpi" :class="{ 'is-warn': k.warn }">
        <span class="fa-kpi-label">{{ k.label }}</span>
        <strong class="fa-kpi-value">{{ k.value }}</strong>
      </div>
    </div>

    <div ref="stageEl" class="fa-stage">
      <div class="fa-legend">
        <span><i class="fa-dot is-normal"></i>正常流向</span>
        <span><i class="fa-dot is-alarm"></i>能耗报警分支</span>
        <span class="fa-legend-title">集团 → 分公司 → 单位 → 班组</span>
      </div>
      <svg class="fa-flow" :viewBox="`0 0 ${FLOW_VIEW_W} ${FLOW_VIEW_H}`" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="faNormal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#3b9dff" stop-opacity="0.58" />
            <stop offset="100%" stop-color="#3b9dff" stop-opacity="0.16" />
          </linearGradient>
          <linearGradient id="faAlarm" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ff4d4f" stop-opacity="0.92" />
            <stop offset="100%" stop-color="#ff4d4f" stop-opacity="0.46" />
          </linearGradient>
        </defs>
        <text
          v-for="(label, i) in ['集团', '分公司', '单位', '班组']"
          :key="'col' + i"
          :x="FLOW_COL_X[i] + FLOW_NODE_W / 2"
          y="28"
          text-anchor="middle"
          class="fa-col-title"
        >{{ label }}</text>
        <path
          v-for="l in model.links"
          :key="l.id"
          :d="l.d"
          :class="['fa-link', { 'is-alarm': l.alarm }]"
          :fill="l.alarm ? 'url(#faAlarm)' : 'url(#faNormal)'"
          @mouseenter="showTip($event, l.name, l.metric)"
          @mousemove="showTip($event, l.name, l.metric)"
          @mouseleave="hideTip"
        />
        <g
          v-for="n in model.nodes"
          :key="n.id"
          class="fa-node"
          @mouseenter="showTip($event, n.name, n)"
          @mousemove="showTip($event, n.name, n)"
          @mouseleave="hideTip"
        >
          <rect
            :x="n.x"
            :y="n.y"
            :width="FLOW_NODE_W"
            :height="n.h"
            rx="2"
            :class="['fa-node-rect', { 'is-alarm': n.onAlarmPath }]"
          />
          <text :x="n.x + FLOW_NODE_W + 7" :y="n.y + n.h / 2 + 4" class="fa-node-label">{{ n.name }}</text>
        </g>
      </svg>

      <div v-if="tip" class="fa-tip" :style="{ left: tip.x + 'px', top: tip.y + 'px' }">
        <div class="fa-tip-head">
          <span>{{ tip.name }}</span>
          <span v-if="tip.metric.alarm" class="fa-tip-badge">能耗报警</span>
        </div>
        <div class="fa-tip-row">
          <span>当前能耗</span>
          <b>{{ fmt(tip.metric.current) }} {{ unit }}</b>
        </div>
        <div class="fa-tip-row">
          <span>单吨能耗（能源单耗）</span>
          <b>{{ fmtUnit(tip.metric.unitCurrent) }} {{ unit }}/吨</b>
        </div>
        <div class="fa-tip-row is-stack">
          <span>计划能耗（能源单耗）</span>
          <b>{{ fmt(tip.metric.plan) }} {{ unit }}<i>{{ fmtUnit(tip.metric.unitPlan) }} {{ unit }}/吨</i></b>
        </div>
        <div class="fa-tip-row">
          <span>作业量</span>
          <b>{{ fmt(tip.metric.workload) }} 吨</b>
        </div>
        <div v-if="tip.metric.alarm" class="fa-tip-row is-alarm">
          <span>较计划</span>
          <b>{{ tip.metric.overRate >= 0 ? '+' : '' }}{{ tip.metric.overRate }}%</b>
        </div>
      </div>
    </div>

    <div class="fa-tablewrap">
      <table class="fa-table">
        <thead>
          <tr>
            <th>集团</th>
            <th>分公司</th>
            <th>单位</th>
            <th>班组</th>
            <th class="is-num">当前能耗 ({{ unit }})</th>
            <th class="is-num">单吨能耗 ({{ unit }}/吨)</th>
            <th class="is-num">计划能耗 ({{ unit }})</th>
            <th class="is-num">超计划</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in model.alarmRows" :key="i" class="is-alarm">
            <td v-for="(p, j) in r.path" :key="j">{{ p }}</td>
            <td class="is-num is-current">{{ fmt(r.metric.current) }}</td>
            <td class="is-num">{{ fmtUnit(r.metric.unitCurrent) }}</td>
            <td class="is-num">{{ fmt(r.metric.plan) }}</td>
            <td class="is-num is-rate">+{{ r.metric.overRate }}%</td>
            <td><span class="fa-status">能耗报警</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="fa-statbar">
      <span class="fa-stat-title">能耗报警分支统计</span>
      <span class="fa-stat-item">报警分支 <b>{{ model.alarmCount }}</b> 条</span>
      <span class="fa-stat-item">组织节点 <b>{{ model.nodes.length }}</b> 个</span>
      <span class="fa-stat-item">当前能耗合计 <b>{{ fmt(model.totalCurrent) }}</b> {{ unit }}</span>
      <span class="fa-stat-item">计划能耗合计 <b>{{ fmt(model.totalPlan) }}</b> {{ unit }}</span>
      <span class="fa-stat-total">{{ overLabel }} {{ overText }} {{ unit }}</span>
    </div>
  </div>
</template>

<style scoped>
.fa-page {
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
.fa-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 12px;
  padding: 10px 16px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.fa-label { color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.fa-select {
  min-width: 148px;
  padding: 6px 10px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: #0f2039;
  color: #dbe7ff;
  font-size: 13px;
}
.fa-actions { display: flex; align-items: center; gap: 8px; }
.fa-btn {
  padding: 7px 16px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.fa-btn:hover { border-color: #3b9dff; color: #ffffff; }
.fa-btn.is-primary { border-color: #376cf2; background: #376cf2; color: #ffffff; }
.fa-btn.is-primary:hover { background: #3b9dff; }
.fa-current { margin-left: auto; color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.fa-tabs {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #20365c;
}
.fa-tab {
  min-width: 62px;
  padding: 6px 14px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #8ea6cc;
  font-size: 12px;
  cursor: pointer;
}
.fa-tab:hover { border-color: #3b9dff; color: #ffffff; }
.fa-tab.is-active { border-color: #376cf2; background: #376cf2; color: #ffffff; }
.fa-medium-name { margin-left: auto; color: #4da3ff; font-size: 13px; }
.fa-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  flex: 0 0 auto;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #20365c;
}
.fa-kpi {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 16px;
  background: #132441;
  border: 1px solid #20365c;
  border-left: 3px solid #376cf2;
  border-radius: 6px;
}
.fa-kpi.is-warn { border-left-color: #ff4d4f; }
.fa-kpi-label { color: #8ea6cc; font-size: 12px; }
.fa-kpi-value { color: #dbe7ff; font-size: 22px; font-weight: 600; line-height: 1.2; }
.fa-kpi.is-warn .fa-kpi-value { color: #ff7b7d; }
.fa-stage {
  position: relative;
  flex: 0 0 auto;
  padding: 10px 16px 4px;
  border-bottom: 1px solid #20365c;
}
.fa-legend { display: flex; align-items: center; gap: 18px; font-size: 12px; color: #8ea6cc; }
.fa-legend span { display: inline-flex; align-items: center; gap: 6px; }
.fa-dot { display: inline-block; width: 18px; height: 8px; border-radius: 2px; }
.fa-dot.is-normal { background: rgba(59, 157, 255, 0.55); }
.fa-dot.is-alarm { background: rgba(255, 77, 79, 0.85); }
.fa-legend-title { margin-left: auto; color: #4da3ff; }
.fa-flow { display: block; width: 100%; height: 400px; }
.fa-col-title { fill: #4da3ff; font-size: 14px; font-weight: 600; }
.fa-link { stroke: none; cursor: pointer; transition: opacity 0.16s ease; }
.fa-link:hover { opacity: 0.82; }
.fa-link.is-alarm { filter: drop-shadow(0 0 3px rgba(255, 77, 79, 0.6)); }
.fa-node { cursor: pointer; }
.fa-node-rect { fill: #4da3ff; }
.fa-node-rect.is-alarm { fill: #ff4d4f; }
.fa-node-label {
  fill: #dbe7ff;
  font-size: 11.5px;
  paint-order: stroke;
  stroke: #0d1b2e;
  stroke-width: 3px;
  stroke-linejoin: round;
}
.fa-tip {
  position: absolute;
  z-index: 12;
  width: 280px;
  padding: 10px 12px;
  border: 1px solid #376cf2;
  border-radius: 6px;
  background: #101f38;
  box-shadow: 0 10px 30px rgba(2, 8, 20, 0.75);
  pointer-events: none;
  font-size: 12px;
}
.fa-tip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  padding-bottom: 7px;
  border-bottom: 1px solid #20365c;
  color: #4da3ff;
  font-weight: 600;
}
.fa-tip-badge {
  padding: 1px 8px;
  border-radius: 9px;
  background: rgba(255, 77, 79, 0.18);
  color: #ff7b7d;
  font-size: 11px;
  font-weight: 400;
}
.fa-tip-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 3px 0; }
.fa-tip-row span { color: #8ea6cc; }
.fa-tip-row b { color: #eaf3ff; font-weight: 600; text-align: right; }
.fa-tip-row.is-alarm b { color: #ff7b7d; }
.fa-tip-row.is-stack b i {
  display: block;
  margin-top: 2px;
  color: #8ea6cc;
  font-size: 11px;
  font-style: normal;
  font-weight: 400;
}
.fa-tablewrap { flex: 1 1 auto; min-height: 110px; overflow-y: auto; }
.fa-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.fa-table th {
  position: sticky;
  top: 0;
  padding: 9px 10px;
  background: #376cf2;
  color: #ffffff;
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
}
.fa-table th.is-num { text-align: right; }
.fa-table td {
  padding: 7px 10px;
  border-bottom: 1px solid #20365c;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fa-table td.is-num { text-align: right; color: #cfe0ff; }
.fa-table tr.is-alarm td { background: rgba(255, 77, 79, 0.06); }
.fa-table td.is-current { color: #ff9b9d; font-weight: 600; }
.fa-table td.is-rate { color: #ff7b7d; font-weight: 600; }
.fa-status {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  background: rgba(255, 77, 79, 0.16);
  color: #ff7b7d;
  font-size: 11px;
}
.fa-statbar {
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
.fa-stat-title, .fa-stat-total { color: #4da3ff; font-weight: 500; }
.fa-stat-item { color: #8ea6cc; }
.fa-stat-item b { color: #dbe7ff; font-weight: 500; }
.fa-stat-total { margin-left: auto; }
</style>
