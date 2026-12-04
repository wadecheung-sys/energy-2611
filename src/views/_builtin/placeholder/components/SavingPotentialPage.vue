<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  POTENTIAL_DOMAINS,
  buildPotentials,
  type PotentialDomain,
  type PotentialItem,
  type PotentialPriority
} from '@/data/saving-pages';

defineOptions({ name: 'SavingPotentialPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const refresh = ref(0);
const activeDomain = ref<PotentialDomain>('全部');
const selectedId = ref('');

const periodText = computed(() => `${year.value} 年 ${month.value} 月`);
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

function fmt(n: number): string {
  return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}
function signed(n: number): string {
  return `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;
}

const all = computed(() => buildPotentials(year.value, month.value, refresh.value));
const rows = computed(() => activeDomain.value === '全部'
  ? all.value
  : all.value.filter(r => r.domain === activeDomain.value));

const kpis = computed(() => {
  const list = rows.value;
  const totalTce = list.reduce((s, r) => s + r.savingTce, 0);
  const totalCost = list.reduce((s, r) => s + r.costWan, 0);
  const totalCarbon = list.reduce((s, r) => s + r.carbon, 0);
  const high = list.filter(r => r.priority === '高').length;
  return [
    { label: '识别节能机会', value: `${list.length} 项`, warn: false },
    { label: '高优先级待办', value: `${high} 项`, warn: high > 0 },
    { label: '预计可节约', value: `${fmt(totalTce)} tce`, warn: false },
    { label: '预计节约费用 / 减碳', value: `${fmt(totalCost)} 万元 · ${fmt(totalCarbon)} tCO₂`, warn: false }
  ];
});

/** 可节约量排行：前 8 项，按优先级着色 */
const ranking = computed(() => rows.value.slice(0, 8));
const rankMax = computed(() => Math.max(1, ...ranking.value.map(r => r.savingTce)));

const domainSummary = computed(() => POTENTIAL_DOMAINS.filter(d => d !== '全部').map(d => {
  const list = all.value.filter(r => r.domain === d);
  return {
    name: d,
    count: list.length,
    tce: list.reduce((s, r) => s + r.savingTce, 0),
    high: list.filter(r => r.priority === '高').length
  };
}));
const domainMax = computed(() => Math.max(1, ...domainSummary.value.map(d => d.tce)));

const prioritySummary = computed(() => (['高', '中', '低'] as PotentialPriority[]).map(p => ({
  name: p,
  count: rows.value.filter(r => r.priority === p).length,
  tce: rows.value.filter(r => r.priority === p).reduce((s, r) => s + r.savingTce, 0)
})));

const selected = computed(() => rows.value.find(r => r.id === selectedId.value) || rows.value[0]);

function domainCount(d: PotentialDomain): number {
  return d === '全部' ? all.value.length : all.value.filter(r => r.domain === d).length;
}

function exportCsv() {
  const head = ['序号', '诊断项', '所属组织', '诊断域', '指标', '当前值', '基准值', '偏差', '预计可节约(tce)', '预计节约费用(万元)', '预计减碳(tCO2)', '优先级', '整改状态', '建议措施'];
  const body = rows.value.map((r, i) => [
    i + 1, r.name, r.org, r.domain, `${r.metric}${r.unit ? `(${r.unit})` : ''}`,
    r.current, r.baseline, `${r.deviation}%`, r.savingTce, r.costWan, r.carbon,
    r.priority, r.status, r.measure
  ]);
  const csv = '\ufeff' + [head, ...body].map(line => line.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `节能潜力诊断_${year.value}${String(month.value).padStart(2, '0')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="sp-page">
    <div class="sp-toolbar">
      <span class="sp-label">统计期</span>
      <select class="sp-select" :value="periodText" @change="onSelectMonth">
        <option v-for="m in monthOptions" :key="m" :value="m">{{ m }}</option>
      </select>
      <div class="sp-actions">
        <button type="button" class="sp-btn" @click="refresh += 1">重新诊断</button>
        <button type="button" class="sp-btn is-primary" @click="exportCsv">导出清单</button>
      </div>
      <span class="sp-current">{{ title }} · 当前显示 {{ periodText }}</span>
    </div>

    <div class="sp-tabs">
      <button
        v-for="d in POTENTIAL_DOMAINS"
        :key="d"
        type="button"
        class="sp-tab"
        :class="{ 'is-active': activeDomain === d }"
        @click="activeDomain = d"
      >{{ d }} <i>{{ domainCount(d) }}</i></button>
      <span class="sp-tabs-note">按预计可节约量自动排序</span>
    </div>

    <div class="sp-kpis">
      <div v-for="k in kpis" :key="k.label" class="sp-kpi" :class="{ 'is-warn': k.warn }">
        <span class="sp-kpi-label">{{ k.label }}</span>
        <strong class="sp-kpi-value">{{ k.value }}</strong>
      </div>
    </div>

    <div class="sp-panels">
      <div class="sp-panel sp-rank">
        <div class="sp-panel-head">
          <span class="sp-panel-title">节约潜力排行</span>
          <span class="sp-panel-sub">单位：tce</span>
        </div>
        <svg class="sp-rank-svg" viewBox="0 0 700 318" preserveAspectRatio="xMidYMid meet">
          <g v-for="(r, i) in ranking" :key="r.id">
            <text x="4" :y="22 + i * 38" class="sp-rank-label">{{ r.name }}</text>
            <rect x="196" :y="9 + i * 38" width="420" height="18" rx="3" class="sp-rank-track" />
            <rect
              x="196"
              :y="9 + i * 38"
              :width="Math.max(6, (r.savingTce / rankMax) * 420)"
              height="18"
              rx="3"
              :class="['sp-rank-bar', r.priority === '高' ? 'is-high' : r.priority === '中' ? 'is-mid' : 'is-low']"
            />
            <text x="624" :y="23 + i * 38" class="sp-rank-value">{{ fmt(r.savingTce) }}</text>
          </g>
          <g v-if="!ranking.length">
            <text x="350" y="160" text-anchor="middle" class="sp-empty">当前筛选下暂无诊断项</text>
          </g>
        </svg>
      </div>

      <div class="sp-panel sp-summary">
        <div class="sp-panel-head">
          <span class="sp-panel-title">诊断域汇总</span>
          <span class="sp-panel-sub">可节约量 / 高优先级</span>
        </div>
        <div v-for="d in domainSummary" :key="d.name" class="sp-sum-row">
          <span class="sp-sum-name">{{ d.name }}</span>
          <div class="sp-sum-track">
            <div class="sp-sum-fill" :style="{ width: `${(d.tce / domainMax) * 100}%` }"></div>
          </div>
          <span class="sp-sum-val">{{ fmt(d.tce) }} tce</span>
          <span class="sp-sum-high" :class="{ 'is-zero': !d.high }">{{ d.high }} 项高优</span>
        </div>
        <div class="sp-priority">
          <div v-for="p in prioritySummary" :key="p.name" class="sp-pri-item" :class="p.name === '高' ? 'is-high' : p.name === '中' ? 'is-mid' : 'is-low'">
            <span class="sp-pri-name">{{ p.name }}优先级</span>
            <strong class="sp-pri-count">{{ p.count }}</strong>
            <span class="sp-pri-tce">{{ fmt(p.tce) }} tce</span>
          </div>
        </div>
      </div>
    </div>

    <div class="sp-tablewrap">
      <table class="sp-table">
        <thead>
          <tr>
            <th class="w-idx">序号</th>
            <th>诊断项</th>
            <th>所属组织</th>
            <th>诊断域</th>
            <th>指标</th>
            <th class="is-num">当前值</th>
            <th class="is-num">基准值</th>
            <th class="is-num">偏差</th>
            <th class="is-num">预计可节约 (tce)</th>
            <th class="is-num">节约费用 (万元)</th>
            <th class="is-num">减碳 (tCO₂)</th>
            <th>优先级</th>
            <th>整改状态</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(r, i) in rows"
            :key="r.id"
            :class="{ 'is-selected': selected && r.id === selected.id }"
            @click="selectedId = r.id"
          >
            <td class="w-idx">{{ i + 1 }}</td>
            <td class="is-name">{{ r.name }}</td>
            <td>{{ r.org }}</td>
            <td>{{ r.domain }}</td>
            <td>{{ r.metric }}{{ r.unit ? ` (${r.unit})` : '' }}</td>
            <td class="is-num">{{ r.current }}</td>
            <td class="is-num">{{ r.baseline }}</td>
            <td class="is-num" :class="r.deviation > 0 ? 'is-up' : 'is-down'">{{ signed(r.deviation) }}</td>
            <td class="is-num is-saving">{{ fmt(r.savingTce) }}</td>
            <td class="is-num">{{ fmt(r.costWan) }}</td>
            <td class="is-num">{{ fmt(r.carbon) }}</td>
            <td><span class="sp-badge" :class="r.priority === '高' ? 'is-high' : r.priority === '中' ? 'is-mid' : 'is-low'">{{ r.priority }}</span></td>
            <td><span class="sp-status" :class="{ 'is-done': r.status === '已闭环' }">{{ r.status }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="selected" class="sp-advice">
      <span class="sp-advice-title">整改建议 · {{ selected.name }}</span>
      <span class="sp-advice-text">{{ selected.measure }}</span>
      <span class="sp-advice-org">{{ selected.org }}</span>
    </div>

    <div class="sp-statbar">
      <span class="sp-stat-title">诊断合计</span>
      <span class="sp-stat-item">机会项 <b>{{ rows.length }}</b></span>
      <span class="sp-stat-item">高优先级 <b>{{ prioritySummary[0].count }}</b></span>
      <span class="sp-stat-item">可节约 <b>{{ fmt(rows.reduce((s, r) => s + r.savingTce, 0)) }}</b> tce</span>
      <span class="sp-stat-item">节约费用 <b>{{ fmt(rows.reduce((s, r) => s + r.costWan, 0)) }}</b> 万元</span>
      <span class="sp-stat-item">减碳 <b>{{ fmt(rows.reduce((s, r) => s + r.carbon, 0)) }}</b> tCO₂</span>
      <span class="sp-stat-total">{{ periodText }} · {{ activeDomain }}</span>
    </div>
  </div>
</template>

<style scoped>
.sp-page {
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
.sp-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 12px;
  padding: 10px 16px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.sp-label { color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.sp-select {
  min-width: 148px;
  padding: 6px 10px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: #0f2039;
  color: #dbe7ff;
  font-size: 13px;
}
.sp-actions { display: flex; align-items: center; gap: 8px; }
.sp-btn {
  padding: 7px 16px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.sp-btn:hover { border-color: #3b9dff; color: #fff; }
.sp-btn.is-primary { border-color: #376cf2; background: #376cf2; color: #fff; }
.sp-btn.is-primary:hover { background: #3b9dff; }
.sp-current { margin-left: auto; color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.sp-tabs {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #20365c;
}
.sp-tab {
  padding: 6px 14px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #8ea6cc;
  font-size: 12px;
  cursor: pointer;
}
.sp-tab:hover { border-color: #3b9dff; color: #fff; }
.sp-tab.is-active { border-color: #376cf2; background: #376cf2; color: #fff; }
.sp-tab i { font-style: normal; opacity: 0.75; margin-left: 3px; }
.sp-tabs-note { margin-left: auto; color: #4da3ff; font-size: 12px; }
.sp-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  flex: 0 0 auto;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #20365c;
}
.sp-kpi {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 16px;
  background: #132441;
  border: 1px solid #20365c;
  border-left: 3px solid #376cf2;
  border-radius: 6px;
}
.sp-kpi.is-warn { border-left-color: #ff9c4a; }
.sp-kpi-label { color: #8ea6cc; font-size: 12px; }
.sp-kpi-value { color: #dbe7ff; font-size: 20px; font-weight: 600; line-height: 1.2; }
.sp-kpi.is-warn .sp-kpi-value { color: #ffb877; }
.sp-panels {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 12px;
  flex: 0 0 auto;
  padding: 12px 16px;
  border-bottom: 1px solid #20365c;
}
.sp-panel { background: #101f38; border: 1px solid #20365c; border-radius: 6px; padding: 12px 14px; }
.sp-panel-head { display: flex; align-items: center; margin-bottom: 10px; }
.sp-panel-title { color: #4da3ff; font-size: 13px; font-weight: 600; }
.sp-panel-sub { margin-left: auto; color: #8ea6cc; font-size: 11px; }
.sp-rank-svg { display: block; width: 100%; height: 262px; }
.sp-rank-label { fill: #cfe0ff; font-size: 12px; }
.sp-rank-track { fill: #172b4c; }
.sp-rank-bar.is-high { fill: #ff6b5e; }
.sp-rank-bar.is-mid { fill: #ffb44d; }
.sp-rank-bar.is-low { fill: #3b9dff; }
.sp-rank-value { fill: #dbe7ff; font-size: 12px; font-weight: 600; }
.sp-empty { fill: #8ea6cc; font-size: 14px; }
.sp-sum-row { display: flex; align-items: center; gap: 8px; margin-bottom: 9px; font-size: 12px; }
.sp-sum-name { width: 66px; color: #cfe0ff; white-space: nowrap; }
.sp-sum-track { flex: 1; height: 12px; background: #172b4c; border-radius: 3px; overflow: hidden; }
.sp-sum-fill { height: 100%; background: linear-gradient(90deg, #2f6fe0, #4da3ff); border-radius: 3px; }
.sp-sum-val { width: 78px; text-align: right; color: #dbe7ff; white-space: nowrap; }
.sp-sum-high { width: 66px; text-align: right; color: #ff8b80; white-space: nowrap; }
.sp-sum-high.is-zero { color: #6b81a6; }
.sp-priority {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #20365c;
}
.sp-pri-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 10px;
  background: #132441;
  border: 1px solid #20365c;
  border-radius: 4px;
}
.sp-pri-name { color: #8ea6cc; font-size: 11px; }
.sp-pri-count { font-size: 20px; font-weight: 600; line-height: 1.1; }
.sp-pri-item.is-high .sp-pri-count { color: #ff8b80; }
.sp-pri-item.is-mid .sp-pri-count { color: #ffc266; }
.sp-pri-item.is-low .sp-pri-count { color: #6fb4ff; }
.sp-pri-tce { color: #8ea6cc; font-size: 11px; }
.sp-tablewrap { flex: 1 1 auto; min-height: 130px; overflow: auto; }
.sp-table { width: 100%; min-width: 1180px; border-collapse: collapse; table-layout: auto; }
.sp-table th {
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
.sp-table th.is-num { text-align: right; }
.sp-table td {
  padding: 7px 10px;
  border-bottom: 1px solid #20365c;
  font-size: 12px;
  white-space: nowrap;
}
.sp-table tbody tr { cursor: pointer; }
.sp-table tbody tr:hover { background: #16294a; }
.sp-table tbody tr.is-selected { background: #1b3562; box-shadow: inset 3px 0 0 #4da3ff; }
.sp-table td.is-num { text-align: right; color: #cfe0ff; }
.sp-table td.is-name { color: #eaf2ff; font-weight: 500; }
.sp-table td.is-up { color: #ff8b80; }
.sp-table td.is-down { color: #6fb4ff; }
.sp-table td.is-saving { color: #ffc266; font-weight: 600; }
.w-idx { width: 46px; }
.sp-badge {
  display: inline-block;
  min-width: 26px;
  padding: 2px 8px;
  border-radius: 10px;
  text-align: center;
  font-size: 11px;
}
.sp-badge.is-high { background: rgba(255, 107, 94, 0.18); color: #ff8b80; }
.sp-badge.is-mid { background: rgba(255, 180, 77, 0.18); color: #ffc266; }
.sp-badge.is-low { background: rgba(59, 157, 255, 0.18); color: #6fb4ff; }
.sp-status { color: #ffc266; font-size: 11px; }
.sp-status.is-done { color: #62d3a4; }
.sp-advice {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 12px;
  padding: 9px 16px;
  background: #122644;
  border-top: 1px solid #2d4a7a;
  font-size: 12px;
}
.sp-advice-title { color: #4da3ff; font-weight: 600; white-space: nowrap; }
.sp-advice-text { color: #cfe0ff; }
.sp-advice-org { margin-left: auto; color: #8ea6cc; white-space: nowrap; }
.sp-statbar {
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
.sp-stat-title, .sp-stat-total { color: #4da3ff; font-weight: 500; }
.sp-stat-item { color: #8ea6cc; }
.sp-stat-item b { color: #dbe7ff; font-weight: 600; }
.sp-stat-total { margin-left: auto; }
</style>
