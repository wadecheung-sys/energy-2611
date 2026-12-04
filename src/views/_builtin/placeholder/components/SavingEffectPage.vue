<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  EFFECT_PERIODS,
  TCE_CARBON,
  TCE_PRICE_WAN,
  YEAR_TARGET_TCE,
  buildMeasures,
  buildMonthly,
  type EffectPeriod
} from '@/data/saving-pages';

defineOptions({ name: 'SavingEffectPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const refresh = ref(0);
const activePeriod = ref<EffectPeriod>('月');

const yearOptions = computed(() => [year.value - 2, year.value - 1, year.value, year.value + 1]);

function onSelectYear(e: Event) {
  const v = Number((e.target as HTMLSelectElement).value);
  if (v) year.value = v;
}

function fmt(n: number): string {
  return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}

const measures = computed(() => buildMeasures(year.value, refresh.value));
const monthly = computed(() => buildMonthly(year.value, refresh.value));
const cumActual = computed(() => monthly.value[11].cumActual);
const cumTarget = computed(() => monthly.value[11].cumTarget);
const rate = computed(() => Math.round((cumActual.value / YEAR_TARGET_TCE) * 1000) / 10);
const totalInvest = computed(() => measures.value.reduce((s, m) => s + m.investWan, 0));
const totalTce = computed(() => measures.value.reduce((s, m) => s + m.annualTce, 0));
const totalCost = computed(() => Math.round(totalTce.value * TCE_PRICE_WAN * 10) / 10);
const avgPayback = computed(() => Math.round(measures.value.reduce((s, m) => s + m.payback, 0) / measures.value.length));

const statusSummary = computed(() => (['已闭环', '实施中', '待立项'] as const).map(s => ({
  name: s,
  count: measures.value.filter(m => m.status === s).length
})));
const typeSummary = computed(() => (['设备改造', '工艺优化', '管理措施', '绿电替代'] as const).map(t => ({
  name: t,
  count: measures.value.filter(m => m.type === t).length,
  tce: measures.value.filter(m => m.type === t).reduce((s, m) => s + m.annualTce, 0)
})));
const typeMax = computed(() => Math.max(1, ...typeSummary.value.map(t => t.tce)));

const kpis = computed(() => [
  { label: `${year.value} 年节能目标`, value: `${fmt(YEAR_TARGET_TCE)} tce`, warn: false },
  { label: '累计完成节能量', value: `${fmt(cumActual.value)} tce`, warn: false },
  { label: '目标完成率', value: `${rate.value}%`, warn: rate.value < 80 },
  { label: '措施年节约费用 / 减碳', value: `${fmt(totalCost.value)} 万元 · ${fmt(Math.round(totalTce.value * TCE_CARBON))} tCO₂`, warn: false }
]);

interface ChartPoint {
  label: string;
  target: number;
  actual: number;
  rate: number;
}

/** 周期切换：月 12 组 / 季 4 组 / 年 近 3 年对比 */
const points = computed<ChartPoint[]>(() => {
  if (activePeriod.value === '季') {
    return Array.from({ length: 4 }, (_, q) => {
      const slice = monthly.value.slice(q * 3, q * 3 + 3);
      const target = slice.reduce((s, p) => s + p.target, 0);
      const actual = slice.reduce((s, p) => s + p.actual, 0);
      return { label: `第 ${q + 1} 季度`, target, actual, rate: Math.round((actual / target) * 1000) / 10 };
    });
  }
  if (activePeriod.value === '年') {
    return [year.value - 2, year.value - 1, year.value].map(y => {
      const total = buildMonthly(y, refresh.value)[11].cumActual;
      return { label: `${y} 年`, target: YEAR_TARGET_TCE, actual: total, rate: Math.round((total / YEAR_TARGET_TCE) * 1000) / 10 };
    });
  }
  return monthly.value.map(p => ({
    label: p.label,
    target: p.target,
    actual: p.actual,
    rate: Math.round((p.actual / p.target) * 1000) / 10
  }));
});

const chartMax = computed(() => Math.max(1, ...points.value.flatMap(p => [p.target, p.actual])));
const CHART_W = 1120;
const CHART_H = 250;
const chart = computed(() => {
  const pts = points.value;
  const n = pts.length;
  const slot = CHART_W / n;
  const barW = Math.min(26, slot * 0.26);
  const bars = pts.flatMap((p, i) => {
    const cx = slot * i + slot / 2;
    const ht = (p.target / chartMax.value) * (CHART_H - 34);
    const ha = (p.actual / chartMax.value) * (CHART_H - 34);
    return [
      { x: cx - barW - 2, y: CHART_H - 24 - ht, w: barW, h: ht, kind: 'target' as const },
      { x: cx + 2, y: CHART_H - 24 - ha, w: barW, h: ha, kind: 'actual' as const }
    ];
  });
  const linePts = pts.map((p, i) => {
    const cx = slot * i + slot / 2;
    const cy = CHART_H - 24 - Math.min(1, p.rate / 160) * (CHART_H - 44);
    return { x: cx, y: cy, rate: p.rate };
  });
  const linePath = linePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  return { slot, bars, linePts, linePath };
});

const conclusion = computed(() => {
  const done = statusSummary.value[0].count;
  const running = statusSummary.value[1].count;
  const best = [...typeSummary.value].sort((a, b) => b.tce - a.tce)[0];
  const gap = YEAR_TARGET_TCE - cumActual.value;
  const lead = gap > 0
    ? `距年度目标尚差 ${fmt(gap)} tce，建议优先推进${best.name}类措施并加快在施项目验收。`
    : `已超出年度目标 ${fmt(-gap)} tce，建议将剩余资源转向下一年度储备项目。`;
  return `${year.value} 年累计完成节能量 ${fmt(cumActual.value)} tce，目标完成率 ${rate.value}%；在册节能措施 ${measures.value.length} 项，已闭环 ${done} 项、实施中 ${running} 项，平均静态投资回收期 ${avgPayback.value} 个月。${best.name}类措施年节能量 ${fmt(best.tce)} tce，贡献最高。${lead}`;
});

function exportCsv() {
  const head = ['序号', '节能措施', '措施类型', '责任单位', '启动时间', '投入(万元)', '年节能量(tce)', '年节约费用(万元)', '静态回收期(月)', '状态'];
  const body = measures.value.map((m, i) => [
    i + 1, m.name, m.type, m.org, m.start, m.investWan, m.annualTce, m.annualCostWan, m.payback, m.status
  ]);
  const csv = '\ufeff' + [head, ...body].map(line => line.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `节能成效评估_${year.value}_${activePeriod.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="se-page">
    <div class="se-toolbar">
      <span class="se-label">评估年度</span>
      <select class="se-select" :value="year" @change="onSelectYear">
        <option v-for="y in yearOptions" :key="y" :value="y">{{ y }} 年</option>
      </select>
      <div class="se-actions">
        <button type="button" class="se-btn" @click="refresh += 1">重新核算</button>
        <button type="button" class="se-btn is-primary" @click="exportCsv">导出评估表</button>
      </div>
      <span class="se-current">{{ title }} · {{ year }} 年{{ activePeriod }}度评估</span>
    </div>

    <div class="se-tabs">
      <span class="se-tabs-label">评估周期</span>
      <button
        v-for="p in EFFECT_PERIODS"
        :key="p"
        type="button"
        class="se-tab"
        :class="{ 'is-active': activePeriod === p }"
        @click="activePeriod = p"
      >{{ p }}</button>
      <span class="se-tabs-note">目标 {{ fmt(YEAR_TARGET_TCE) }} tce / 年</span>
    </div>

    <div class="se-kpis">
      <div v-for="k in kpis" :key="k.label" class="se-kpi" :class="{ 'is-warn': k.warn }">
        <span class="se-kpi-label">{{ k.label }}</span>
        <strong class="se-kpi-value">{{ k.value }}</strong>
      </div>
    </div>

    <div class="se-chartbox">
      <div class="se-chart-head">
        <span class="se-chart-title">节能量目标达成 · {{ activePeriod }}度对比</span>
        <span class="se-legend">
          <i class="se-dot is-target"></i>目标值
          <i class="se-dot is-actual"></i>实际完成
          <i class="se-dot is-rate"></i>完成率 (%)
        </span>
      </div>
      <svg class="se-chart" :viewBox="`0 0 ${CHART_W} ${CHART_H}`" preserveAspectRatio="xMidYMid meet">
        <line v-for="g in 4" :key="'g' + g" x1="0" :x2="CHART_W"
          :y1="CHART_H - 24 - ((CHART_H - 34) / 4) * g" :y2="CHART_H - 24 - ((CHART_H - 34) / 4) * g"
          class="se-grid" />
        <g v-for="(b, i) in chart.bars" :key="'b' + i">
          <rect :x="b.x" :y="b.y" :width="b.w" :height="b.h" rx="2" :class="['se-bar', `is-${b.kind}`]" />
        </g>
        <path :d="chart.linePath" class="se-line" />
        <g v-for="(p, i) in chart.linePts" :key="'p' + i">
          <circle :cx="p.x" :cy="p.y" r="3.5" class="se-dot-circle" />
          <text :x="p.x" :y="p.y - 9" text-anchor="middle" class="se-rate-label">{{ p.rate }}%</text>
        </g>
        <text v-for="(p, i) in points" :key="'l' + i" :x="chart.slot * i + chart.slot / 2" :y="CHART_H - 6"
          text-anchor="middle" class="se-axis-label">{{ p.label }}</text>
      </svg>
    </div>

    <div class="se-conclusion">
      <span class="se-conclusion-tag">{{ activePeriod }}度评估结论</span>
      <p class="se-conclusion-text">{{ conclusion }}</p>
    </div>

    <div class="se-panels">
      <div class="se-panel">
        <div class="se-panel-head"><span class="se-panel-title">措施类型贡献</span><span class="se-panel-sub">年节能量 tce</span></div>
        <div v-for="t in typeSummary" :key="t.name" class="se-sum-row">
          <span class="se-sum-name">{{ t.name }}</span>
          <div class="se-sum-track"><div class="se-sum-fill" :style="{ width: `${(t.tce / typeMax) * 100}%` }"></div></div>
          <span class="se-sum-val">{{ fmt(t.tce) }} tce</span>
          <span class="se-sum-cnt">{{ t.count }} 项</span>
        </div>
      </div>
      <div class="se-panel">
        <div class="se-panel-head"><span class="se-panel-title">措施状态与投入产出</span></div>
        <div class="se-status-grid">
          <div v-for="s in statusSummary" :key="s.name" class="se-status-item">
            <span class="se-status-name">{{ s.name }}</span>
            <strong class="se-status-count">{{ s.count }}</strong>
            <span class="se-status-unit">项</span>
          </div>
        </div>
        <div class="se-metrics">
          <span>措施合计投入 <b>{{ fmt(totalInvest) }}</b> 万元</span>
          <span>年节能量 <b>{{ fmt(totalTce) }}</b> tce</span>
          <span>平均回收期 <b>{{ avgPayback }}</b> 个月</span>
        </div>
      </div>
    </div>

    <div class="se-tablewrap">
      <table class="se-table">
        <thead>
          <tr>
            <th class="w-idx">序号</th>
            <th>节能措施</th>
            <th>类型</th>
            <th>责任单位</th>
            <th>启动时间</th>
            <th class="is-num">投入 (万元)</th>
            <th class="is-num">年节能量 (tce)</th>
            <th class="is-num">年节约费用 (万元)</th>
            <th class="is-num">静态回收期 (月)</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(m, i) in measures" :key="m.id">
            <td class="w-idx">{{ i + 1 }}</td>
            <td class="is-name">{{ m.name }}</td>
            <td>{{ m.type }}</td>
            <td>{{ m.org }}</td>
            <td>{{ m.start }}</td>
            <td class="is-num">{{ fmt(m.investWan) }}</td>
            <td class="is-num is-saving">{{ fmt(m.annualTce) }}</td>
            <td class="is-num">{{ fmt(m.annualCostWan) }}</td>
            <td class="is-num">{{ m.payback }}</td>
            <td><span class="se-badge" :class="{ 'is-done': m.status === '已闭环', 'is-wait': m.status === '待立项' }">{{ m.status }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="se-statbar">
      <span class="se-stat-title">年度汇总</span>
      <span class="se-stat-item">在册措施 <b>{{ measures.length }}</b> 项</span>
      <span class="se-stat-item">已闭环 <b>{{ statusSummary[0].count }}</b> 项</span>
      <span class="se-stat-item">累计完成 <b>{{ fmt(cumActual) }}</b> tce</span>
      <span class="se-stat-item">目标完成率 <b>{{ rate }}%</b></span>
      <span class="se-stat-item">平均回收期 <b>{{ avgPayback }}</b> 个月</span>
      <span class="se-stat-total">{{ year }} 年 · {{ activePeriod }}度</span>
    </div>
  </div>
</template>

<style scoped>
.se-page {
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
.se-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 12px;
  padding: 10px 16px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.se-label { color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.se-select {
  min-width: 128px;
  padding: 6px 10px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: #0f2039;
  color: #dbe7ff;
  font-size: 13px;
}
.se-actions { display: flex; align-items: center; gap: 8px; }
.se-btn {
  padding: 7px 16px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.se-btn:hover { border-color: #3b9dff; color: #fff; }
.se-btn.is-primary { border-color: #376cf2; background: #376cf2; color: #fff; }
.se-btn.is-primary:hover { background: #3b9dff; }
.se-current { margin-left: auto; color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.se-tabs {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #20365c;
}
.se-tabs-label { color: #8ea6cc; font-size: 12px; margin-right: 4px; }
.se-tab {
  min-width: 52px;
  padding: 6px 14px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #8ea6cc;
  font-size: 12px;
  cursor: pointer;
}
.se-tab:hover { border-color: #3b9dff; color: #fff; }
.se-tab.is-active { border-color: #376cf2; background: #376cf2; color: #fff; }
.se-tabs-note { margin-left: auto; color: #4da3ff; font-size: 12px; }
.se-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  flex: 0 0 auto;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #20365c;
}
.se-kpi {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 16px;
  background: #132441;
  border: 1px solid #20365c;
  border-left: 3px solid #376cf2;
  border-radius: 6px;
}
.se-kpi.is-warn { border-left-color: #ff9c4a; }
.se-kpi-label { color: #8ea6cc; font-size: 12px; }
.se-kpi-value { color: #dbe7ff; font-size: 20px; font-weight: 600; line-height: 1.2; }
.se-kpi.is-warn .se-kpi-value { color: #ffb877; }
.se-chartbox { flex: 0 0 auto; padding: 12px 16px 4px; border-bottom: 1px solid #20365c; }
.se-chart-head { display: flex; align-items: center; margin-bottom: 6px; }
.se-chart-title { color: #4da3ff; font-size: 13px; font-weight: 600; }
.se-legend { margin-left: auto; display: flex; align-items: center; gap: 8px; color: #8ea6cc; font-size: 11px; }
.se-dot { width: 14px; height: 9px; border-radius: 2px; display: inline-block; margin-left: 8px; }
.se-dot.is-target { background: #2f4d80; }
.se-dot.is-actual { background: #4da3ff; }
.se-dot.is-rate { background: #ffc266; height: 3px; }
.se-chart { display: block; width: 100%; height: 210px; }
.se-grid { stroke: #20365c; stroke-width: 1; stroke-dasharray: 4 5; }
.se-bar.is-target { fill: #2f4d80; }
.se-bar.is-actual { fill: #4da3ff; }
.se-line { fill: none; stroke: #ffc266; stroke-width: 2; }
.se-dot-circle { fill: #ffc266; stroke: #0d1b2e; stroke-width: 1.5; }
.se-rate-label { fill: #ffc266; font-size: 10px; }
.se-axis-label { fill: #8ea6cc; font-size: 11px; }
.se-conclusion {
  display: flex;
  align-items: flex-start;
  flex: 0 0 auto;
  gap: 12px;
  padding: 11px 16px;
  background: #101f38;
  border-bottom: 1px solid #20365c;
}
.se-conclusion-tag {
  flex: 0 0 auto;
  padding: 3px 10px;
  border: 1px solid #2d6fd0;
  border-radius: 4px;
  background: rgba(59, 157, 255, 0.12);
  color: #6fb4ff;
  font-size: 12px;
}
.se-conclusion-text { margin: 0; color: #cfe0ff; font-size: 12px; line-height: 1.7; }
.se-panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  flex: 0 0 auto;
  padding: 12px 16px;
  border-bottom: 1px solid #20365c;
}
.se-panel { background: #101f38; border: 1px solid #20365c; border-radius: 6px; padding: 12px 14px; }
.se-panel-head { display: flex; align-items: center; margin-bottom: 10px; }
.se-panel-title { color: #4da3ff; font-size: 13px; font-weight: 600; }
.se-panel-sub { margin-left: auto; color: #8ea6cc; font-size: 11px; }
.se-sum-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-size: 12px; }
.se-sum-name { width: 66px; color: #cfe0ff; white-space: nowrap; }
.se-sum-track { flex: 1; height: 11px; background: #172b4c; border-radius: 3px; overflow: hidden; }
.se-sum-fill { height: 100%; background: linear-gradient(90deg, #2f6fe0, #4da3ff); border-radius: 3px; }
.se-sum-val { width: 82px; text-align: right; color: #dbe7ff; white-space: nowrap; }
.se-sum-cnt { width: 40px; text-align: right; color: #8ea6cc; white-space: nowrap; }
.se-status-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.se-status-item {
  display: flex;
  align-items: baseline;
  gap: 4px;
  padding: 9px 10px;
  background: #132441;
  border: 1px solid #20365c;
  border-radius: 4px;
}
.se-status-name { color: #8ea6cc; font-size: 11px; margin-right: auto; }
.se-status-count { font-size: 20px; font-weight: 600; color: #6fb4ff; }
.se-status-unit { color: #8ea6cc; font-size: 11px; }
.se-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid #20365c;
  color: #8ea6cc;
  font-size: 11px;
}
.se-metrics b { color: #dbe7ff; font-weight: 600; }
.se-tablewrap { flex: 1 1 auto; min-height: 120px; overflow: auto; }
.se-table { width: 100%; min-width: 1050px; border-collapse: collapse; }
.se-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 9px 10px;
  background: #376cf2;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
}
.se-table th.is-num { text-align: right; }
.se-table td {
  padding: 7px 10px;
  border-bottom: 1px solid #20365c;
  font-size: 12px;
  white-space: nowrap;
}
.se-table tbody tr:hover { background: #16294a; }
.se-table td.is-num { text-align: right; color: #cfe0ff; }
.se-table td.is-name { color: #eaf2ff; font-weight: 500; }
.se-table td.is-saving { color: #ffc266; font-weight: 600; }
.w-idx { width: 46px; }
.se-badge {
  display: inline-block;
  min-width: 50px;
  padding: 2px 8px;
  border-radius: 10px;
  text-align: center;
  font-size: 11px;
  background: rgba(59, 157, 255, 0.16);
  color: #6fb4ff;
}
.se-badge.is-done { background: rgba(98, 211, 164, 0.16); color: #62d3a4; }
.se-badge.is-wait { background: rgba(255, 180, 77, 0.16); color: #ffc266; }
.se-statbar {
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
.se-stat-title, .se-stat-total { color: #4da3ff; font-weight: 500; }
.se-stat-item { color: #8ea6cc; }
.se-stat-item b { color: #dbe7ff; font-weight: 600; }
.se-stat-total { margin-left: auto; }
</style>
