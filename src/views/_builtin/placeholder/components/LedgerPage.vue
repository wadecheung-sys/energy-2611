<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { getLedgerPage } from '@/data/ledger-pages';

defineOptions({ name: 'LedgerPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

interface Row {
  day: number;
  values: Array<number | null>;
}

const cfg = computed(() => getLedgerPage(props.pageKey));

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function formatNow() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function fmt(n: number | null | undefined) {
  return Number(n || 0).toLocaleString('zh-CN');
}

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const editing = ref(false);
const modifiedAt = ref(formatNow());
const fileRef = ref<HTMLInputElement | null>(null);

function buildRows(y: number, m: number): Row[] {
  const c = cfg.value;
  if (!c) return [];
  const days = new Date(y, m, 0).getDate();
  const seed = y * 100 + m;
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    const filled = i < 5;
    return {
      day,
      values: c.columns.map((_, j) =>
        filled ? Math.round(c.base[j] + ((seed + day * 7 + j * 13) % 97)) : null
      )
    };
  });
}

const rows = ref<Row[]>(buildRows(year.value, month.value));

watch([year, month], ([y, m]) => {
  rows.value = buildRows(y, m);
  editing.value = false;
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

function shiftMonth(delta: number) {
  let y = year.value;
  let m = month.value + delta;
  if (m < 1) {
    m = 12;
    y -= 1;
  } else if (m > 12) {
    m = 1;
    y += 1;
  }
  year.value = y;
  month.value = m;
}

function rowSum(r: Row) {
  return r.values.reduce<number>((sum, v) => sum + (v || 0), 0);
}

const colSums = computed(() => {
  const c = cfg.value;
  if (!c) return [];
  return c.columns.map((_, j) => rows.value.reduce((sum, r) => sum + (r.values[j] || 0), 0));
});

const total = computed(() => colSums.value.reduce((sum, v) => sum + v, 0));

function setCell(r: Row, j: number, raw: string) {
  const text = String(raw || '').trim();
  if (text === '') {
    r.values[j] = null;
  } else {
    const n = Number(text);
    if (Number.isFinite(n)) r.values[j] = Math.round(n);
  }
  modifiedAt.value = formatNow();
}

function onCellInput(e: Event, r: Row, j: number) {
  setCell(r, j, (e.target as HTMLInputElement).value);
}

function pickFile() {
  fileRef.value?.click();
}

function onFile(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const lines = String(reader.result || '')
      .split(/\r?\n/)
      .filter(line => line.trim() !== '');
    lines.forEach((line, i) => {
      const r = rows.value[i];
      if (!r) return;
      const cells = line
        .split(/[,，\t]/)
        .map(s => Number(s.trim()))
        .filter(n => Number.isFinite(n));
      cells.slice(0, r.values.length).forEach((n, j) => {
        r.values[j] = Math.round(n);
      });
    });
    editing.value = true;
    modifiedAt.value = formatNow();
    input.value = '';
  };
  reader.readAsText(file);
}
</script>

<template>
  <div v-if="cfg" class="ledger-page">
    <div class="lp-toolbar">
      <span class="lp-label">时间选择</span>
      <select class="lp-select" :value="monthLabel" @change="onSelectMonth">
        <option v-for="o in monthOptions" :key="o" :value="o">{{ o }}</option>
      </select>
      <div class="lp-actions">
        <button type="button" class="lp-btn" :class="{ 'is-active': editing }" @click="editing = !editing">
          {{ editing ? '完成编辑' : '编辑数据' }}
        </button>
        <button type="button" class="lp-btn is-primary" @click="pickFile">导入数据</button>
        <input ref="fileRef" type="file" accept=".csv,.txt" class="lp-file" @change="onFile" />
      </div>
    </div>

    <div class="lp-monthnav">
      <button type="button" class="lp-month-btn" @click="shiftMonth(-1)">‹ 上月</button>
      <strong class="lp-month-title">{{ monthLabel }}</strong>
      <button type="button" class="lp-month-btn" @click="shiftMonth(1)">下月 ›</button>
      <span class="lp-current">{{ title }} · 当前显示 {{ monthLabel }} 数据</span>
    </div>

    <div class="lp-tablewrap">
      <table class="lp-table">
        <thead>
          <tr>
            <th>日期</th>
            <th v-for="c in cfg.columns" :key="c">{{ c }}</th>
            <th class="is-sum">当日合计 ({{ cfg.unit }})</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.day">
            <td class="lp-day">{{ month }} 月 {{ r.day }} 日</td>
            <td v-for="(c, j) in cfg.columns" :key="c">
              <input
                v-if="editing"
                class="lp-cell-input"
                type="number"
                :value="r.values[j] ?? ''"
                @input="onCellInput($event, r, j)"
              />
              <span v-else class="lp-cell-text">{{ r.values[j] === null ? '' : fmt(r.values[j]) }}</span>
            </td>
            <td class="is-sum">{{ fmt(rowSum(r)) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="lp-foot">
      <span>最终修改人：admin</span>
      <span>修改时间：{{ modifiedAt }}</span>
    </div>

    <div class="lp-statbar">
      <span class="lp-stat-title">本月合计</span>
      <span v-for="(c, j) in cfg.columns" :key="c" class="lp-stat-item">
        {{ c }} <b>{{ fmt(colSums[j]) }}</b>
      </span>
      <span class="lp-stat-total">总计 {{ fmt(total) }} {{ cfg.unit }}</span>
    </div>
  </div>
</template>

<style scoped>
.ledger-page {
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
.lp-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 12px;
  padding: 10px 16px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.lp-label {
  color: #8ea6cc;
  font-size: 12px;
  white-space: nowrap;
}
.lp-select {
  min-width: 148px;
  padding: 6px 10px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: #0f2039;
  color: #dbe7ff;
  font-size: 13px;
}
.lp-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}
.lp-btn {
  padding: 7px 16px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.lp-btn:hover,
.lp-btn.is-active {
  border-color: #3b9dff;
  color: #ffffff;
}
.lp-btn.is-primary {
  border-color: #376cf2;
  background: #376cf2;
  color: #ffffff;
}
.lp-btn.is-primary:hover {
  background: #3b9dff;
}
.lp-file {
  display: none;
}
.lp-monthnav {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 18px;
  padding: 10px 16px;
  border-bottom: 1px solid #20365c;
}
.lp-month-btn {
  padding: 0;
  border: 0;
  background: transparent;
  color: #8ea6cc;
  font-size: 12px;
  cursor: pointer;
}
.lp-month-btn:hover {
  color: #4da3ff;
}
.lp-month-title {
  color: #4da3ff;
  font-size: 15px;
  font-weight: 500;
}
.lp-current {
  margin-left: auto;
  color: #8ea6cc;
  font-size: 12px;
}
.lp-tablewrap {
  flex: 1 1 auto;
  min-height: 120px;
  overflow-y: auto;
}
.lp-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.lp-table th {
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
.lp-table th.is-sum {
  text-align: right;
}
.lp-table td {
  padding: 6px 10px;
  border-bottom: 1px solid #20365c;
  font-size: 12px;
}
.lp-day {
  color: #8ea6cc;
  white-space: nowrap;
}
.lp-cell-text {
  display: block;
  min-height: 20px;
  padding: 2px 6px;
  color: #dbe7ff;
}
.lp-cell-input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 3px 6px;
  border: 1px dashed #3b9dff;
  border-radius: 4px;
  background: #16294a;
  color: #dbe7ff;
  font-size: 12px;
  outline: none;
}
.lp-cell-input:focus {
  border-style: solid;
  background: #1b3358;
}
.lp-table td.is-sum {
  background: #16294a;
  color: #9fb6dd;
  text-align: right;
  font-weight: 500;
}
.lp-statbar {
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
.lp-stat-title,
.lp-stat-total {
  color: #4da3ff;
  font-weight: 500;
}
.lp-stat-item {
  color: #8ea6cc;
}
.lp-stat-item b {
  color: #dbe7ff;
  font-weight: 500;
}
.lp-stat-total {
  margin-left: auto;
}
.lp-foot {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 9px 16px;
  background: #132441;
  border-top: 1px solid #20365c;
  color: #8ea6cc;
  font-size: 12px;
}
</style>
