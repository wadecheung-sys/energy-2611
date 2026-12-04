<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { METER_MEDIA, buildMeterRows, type MeterRow } from '@/data/monitor-pages';

defineOptions({ name: 'MonitorPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function fmt(n: number | null | undefined) {
  return Number(n || 0).toLocaleString('zh-CN');
}

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const activeKey = ref(METER_MEDIA[0].key);
const refresh = ref(0);

const medium = computed(() => METER_MEDIA.find(m => m.key === activeKey.value) || METER_MEDIA[0]);
const rows = ref<MeterRow[]>(buildMeterRows(medium.value, year.value, month.value, refresh.value));

watch([medium, year, month, refresh], ([m, y, mo, r]) => {
  rows.value = buildMeterRows(m, y, mo, r);
});

const monthLabel = computed(() => `${year.value} 年 ${month.value} 月`);

const monthOptions = computed(() => {
  const list: string[] = [];
  for (let i = -2; i <= 2; i += 1) {
    let y = year.value;
    let m = month.value + i;
    while (m < 1) {
      m += 12;
      y -= 1;
    }
    while (m > 12) {
      m -= 12;
      y += 1;
    }
    list.push(`${y} 年 ${m} 月`);
  }
  return list;
});

function onSelectMonth(e: Event) {
  const hit = String((e.target as HTMLSelectElement).value || '').match(/(\d+)\s*年\s*(\d+)\s*月/);
  if (hit) {
    year.value = Number(hit[1]);
    month.value = Number(hit[2]);
  }
}

function switchMedium(key: string) {
  activeKey.value = key;
}

function refreshData() {
  refresh.value += 1;
}

const onlineCount = computed(() => rows.value.filter(r => r.status === '在线').length);
const abnormalCount = computed(() => rows.value.filter(r => r.status !== '在线').length);
const totalUsage = computed(() => rows.value.reduce((sum, r) => sum + r.usage, 0));
const onlineRate = computed(() =>
  rows.value.length ? Math.round((onlineCount.value / rows.value.length) * 100) : 0
);
const lastCollect = computed(() => rows.value.length ? rows.value[rows.value.length - 1].collectTime : '');

function statusClass(status: MeterRow['status']) {
  return status === '在线' ? 'st-online' : status === '离线' ? 'st-offline' : 'st-warn';
}

function exportCsv() {
  const m = medium.value;
  const head = ['表计编号', '所属单位', '安装位置', '表计类型', '上期表底数', '本期表底数', '倍率', `结算用量(${m.unit})`, '采集时间', '通讯状态'];
  const lines = rows.value.map(r => [
    r.code, r.org, r.location, r.type, r.prevReading, r.reading, r.ratio, r.usage, r.collectTime, r.status
  ].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${m.fullName}_${year.value}${pad(month.value)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="monitor-page">
    <div class="mp-toolbar">
      <span class="mp-label">统计期</span>
      <select class="mp-select" :value="monthLabel" @change="onSelectMonth">
        <option v-for="o in monthOptions" :key="o" :value="o">{{ o }}</option>
      </select>
      <div class="mp-actions">
        <button type="button" class="mp-btn" @click="refreshData">刷新采集</button>
        <button type="button" class="mp-btn is-primary" @click="exportCsv">导出数据</button>
      </div>
      <span class="mp-current">{{ title }} · 当前显示 {{ monthLabel }} 设备表计读数</span>
    </div>

    <div class="mp-tabs">
      <button
        v-for="m in METER_MEDIA"
        :key="m.key"
        type="button"
        class="mp-tab"
        :class="{ 'is-active': activeKey === m.key }"
        @click="switchMedium(m.key)"
      >
        {{ m.title }}
      </button>
      <span class="mp-medium-name">{{ medium.fullName }} · {{ medium.unit }}</span>
    </div>

    <div class="mp-kpis">
      <div class="mp-kpi">
        <span class="mp-kpi-label">接入表计</span>
        <strong class="mp-kpi-value">{{ rows.length }}<i>台</i></strong>
      </div>
      <div class="mp-kpi">
        <span class="mp-kpi-label">在线表计</span>
        <strong class="mp-kpi-value is-online">{{ onlineCount }}<i>台</i></strong>
      </div>
      <div class="mp-kpi">
        <span class="mp-kpi-label">本期结算用量</span>
        <strong class="mp-kpi-value">{{ fmt(totalUsage) }}<i>{{ medium.unit }}</i></strong>
      </div>
      <div class="mp-kpi">
        <span class="mp-kpi-label">通讯异常</span>
        <strong class="mp-kpi-value is-warn">{{ abnormalCount }}<i>台</i></strong>
      </div>
    </div>

    <div class="mp-tablewrap">
      <table class="mp-table">
        <thead>
          <tr>
            <th>表计编号</th>
            <th>所属单位</th>
            <th>安装位置</th>
            <th>表计类型</th>
            <th class="is-num">上期表底数</th>
            <th class="is-num">本期表底数</th>
            <th class="is-num">倍率</th>
            <th class="is-num">结算用量 ({{ medium.unit }})</th>
            <th>采集时间</th>
            <th>通讯状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.code">
            <td class="mp-code">{{ r.code }}</td>
            <td>{{ r.org }}</td>
            <td>{{ r.location }}</td>
            <td>{{ r.type }}</td>
            <td class="is-num">{{ fmt(r.prevReading) }}</td>
            <td class="is-num">{{ fmt(r.reading) }}</td>
            <td class="is-num">{{ r.ratio }}</td>
            <td class="is-num is-usage">{{ fmt(r.usage) }}</td>
            <td class="mp-time">{{ r.collectTime }}</td>
            <td>
              <span class="mp-status" :class="statusClass(r.status)">{{ r.status }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mp-foot">
      <span>表计接入数：{{ rows.length }} 台</span>
      <span>在线率：{{ onlineRate }}%</span>
      <span>最近采集时间：{{ lastCollect }}</span>
    </div>

    <div class="mp-statbar">
      <span class="mp-stat-title">本期合计</span>
      <span class="mp-stat-item">接入表计 <b>{{ rows.length }}</b> 台</span>
      <span class="mp-stat-item">在线 <b>{{ onlineCount }}</b> 台</span>
      <span class="mp-stat-item">通讯异常 <b>{{ abnormalCount }}</b> 台</span>
      <span class="mp-stat-total">结算用量合计 {{ fmt(totalUsage) }} {{ medium.unit }}</span>
    </div>
  </div>
</template>

<style scoped>
.monitor-page {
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
.mp-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 12px;
  padding: 10px 16px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.mp-label {
  color: #8ea6cc;
  font-size: 12px;
  white-space: nowrap;
}
.mp-select {
  min-width: 148px;
  padding: 6px 10px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: #0f2039;
  color: #dbe7ff;
  font-size: 13px;
}
.mp-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.mp-btn {
  padding: 7px 16px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.mp-btn:hover {
  border-color: #3b9dff;
  color: #ffffff;
}
.mp-btn.is-primary {
  border-color: #376cf2;
  background: #376cf2;
  color: #ffffff;
}
.mp-btn.is-primary:hover {
  background: #3b9dff;
}
.mp-current {
  margin-left: auto;
  color: #8ea6cc;
  font-size: 12px;
  white-space: nowrap;
}
.mp-tabs {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #20365c;
}
.mp-tab {
  min-width: 62px;
  padding: 6px 18px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #8ea6cc;
  font-size: 13px;
  cursor: pointer;
}
.mp-tab:hover {
  border-color: #3b9dff;
  color: #ffffff;
}
.mp-tab.is-active {
  border-color: #376cf2;
  background: #376cf2;
  color: #ffffff;
}
.mp-medium-name {
  margin-left: auto;
  color: #4da3ff;
  font-size: 13px;
}
.mp-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  flex: 0 0 auto;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #20365c;
}
.mp-kpi {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 16px;
  background: #132441;
  border: 1px solid #20365c;
  border-left: 3px solid #376cf2;
  border-radius: 6px;
}
.mp-kpi-label {
  color: #8ea6cc;
  font-size: 12px;
}
.mp-kpi-value {
  color: #dbe7ff;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.2;
}
.mp-kpi-value i {
  margin-left: 6px;
  color: #8ea6cc;
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
}
.mp-kpi-value.is-online { color: #4ade80; }
.mp-kpi-value.is-warn { color: #ffb454; }
.mp-tablewrap {
  flex: 1 1 auto;
  min-height: 120px;
  overflow-y: auto;
}
.mp-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.mp-table th {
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
.mp-table th.is-num { text-align: right; }
.mp-table td {
  padding: 7px 10px;
  border-bottom: 1px solid #20365c;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mp-table td.is-num {
  text-align: right;
  color: #cfe0ff;
}
.mp-table td.is-usage {
  background: #16294a;
  color: #4da3ff;
  font-weight: 600;
}
.mp-code { color: #4da3ff; }
.mp-time { color: #8ea6cc; }
.mp-status {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 11px;
}
.mp-status.st-online { background: rgba(74, 222, 128, 0.14); color: #4ade80; }
.mp-status.st-offline { background: rgba(142, 166, 204, 0.14); color: #8ea6cc; }
.mp-status.st-warn { background: rgba(255, 180, 84, 0.14); color: #ffb454; }
.mp-foot {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  flex: 0 0 auto;
  gap: 12px;
  padding: 9px 16px;
  background: #132441;
  border-top: 1px solid #20365c;
  color: #8ea6cc;
  font-size: 12px;
}
.mp-statbar {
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
.mp-stat-title,
.mp-stat-total { color: #4da3ff; font-weight: 500; }
.mp-stat-item { color: #8ea6cc; }
.mp-stat-item b { color: #dbe7ff; font-weight: 500; }
.mp-stat-total { margin-left: auto; }
</style>
