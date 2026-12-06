<script setup lang="ts">
import { computed, ref } from 'vue';
import { ORG_TREE, ORG_LEVEL_NAMES } from '@/data/org-energy';
import {
  ALARM_TYPES,
  ALARM_MEDIA,
  ALARM_STATUSES,
  alarmStore,
  buildAlarmRecords,
  orgDescendants,
  periodOptions,
  fmtNum,
  type AlarmRecord,
  type AlarmType,
  type AlarmStatus,
  type AlarmMediumKey
} from '@/data/alarm-pages';

defineOptions({ name: 'EnergyAlarmPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const refresh = ref(0);
const typeFilter = ref<'全部' | AlarmType>('全部');
const orgFilter = ref('all');
const statusFilter = ref<'全部状态' | AlarmStatus>('全部状态');
const mediumFilter = ref<'*' | AlarmMediumKey>('*');
const selectedId = ref('');
const statusOverride = ref<Record<string, AlarmStatus>>({});
const toast = ref('');

const orgOptions = computed(() => [
  { id: 'all', label: '全部组织' },
  ...ORG_TREE.map(n => ({ id: n.id, label: `${ORG_LEVEL_NAMES[n.level - 1]} · ${n.name}` }))
]);
const monthList = computed(() => periodOptions(year.value, month.value));

function onSelectMonth(e: Event) {
  const hit = String((e.target as HTMLSelectElement).value || '').match(/(\d+)\s*年\s*(\d+)\s*月/);
  if (hit) { year.value = Number(hit[1]); month.value = Number(hit[2]); }
}
function pickType(t: string) {
  typeFilter.value = t as '全部' | AlarmType;
  selectedId.value = '';
}
function showToast(text: string) {
  toast.value = text;
  window.setTimeout(() => (toast.value = ''), 1800);
}

/** 报警记录：阈值配置（alarmStore.rules）与刷新序号共同驱动 */
const allRecords = computed<AlarmRecord[]>(() =>
  buildAlarmRecords(alarmStore.rules, year.value, month.value, refresh.value + alarmStore.refresh)
    .map(r => ({ ...r, status: statusOverride.value[r.id] || r.status }))
);

const filtered = computed(() => {
  const orgSet = orgFilter.value === 'all' ? null : new Set(orgDescendants(orgFilter.value));
  return allRecords.value.filter(r =>
    (typeFilter.value === '全部' || r.type === typeFilter.value) &&
    (!orgSet || orgSet.has(r.orgId)) &&
    (statusFilter.value === '全部状态' || r.status === statusFilter.value) &&
    (mediumFilter.value === '*' || r.medium === mediumFilter.value)
  );
});

const stats = computed(() => {
  const list = filtered.value;
  const pending = list.filter(r => r.status === '未处理').length;
  const unit = list.filter(r => r.type === '能源单耗').length;
  const total = list.filter(r => r.type === '能耗总耗').length;
  const avgRate = list.length ? Math.round((list.reduce((s, r) => s + r.exceedRate, 0) / list.length) * 10) / 10 : 0;
  const maxVal = list.length ? Math.max(...list.map(r => r.value)) : 0;
  const maxExceed = list.length ? Math.max(...list.map(r => r.exceed)) : 0;
  return { count: list.length, pending, unit, total, avgRate, maxVal, maxExceed };
});

const kpis = computed(() => [
  { label: '当前筛选报警', value: stats.value.count, warn: true },
  { label: '未处理', value: stats.value.pending, warn: true },
  { label: '能源单耗报警', value: stats.value.unit, warn: false },
  { label: '能耗总耗报警', value: stats.value.total, warn: false }
]);

/** 报警分布：5 介质 × 2 报警类型 */
const distribution = computed(() => {
  const max = Math.max(1, ...ALARM_MEDIA.map(m =>
    Math.max(
      filtered.value.filter(r => r.medium === m.key && r.type === '能源单耗').length,
      filtered.value.filter(r => r.medium === m.key && r.type === '能耗总耗').length
    )
  ));
  return ALARM_MEDIA.map(m => ({
    key: m.key,
    label: m.label,
    unitCount: filtered.value.filter(r => r.medium === m.key && r.type === '能源单耗').length,
    totalCount: filtered.value.filter(r => r.medium === m.key && r.type === '能耗总耗').length,
    max
  }));
});

const selected = computed(() => filtered.value.find(r => r.id === selectedId.value) || null);

function pickRow(r: AlarmRecord) {
  selectedId.value = selectedId.value === r.id ? '' : r.id;
}
function handleRow(r: AlarmRecord) {
  const idx = ALARM_STATUSES.indexOf(r.status);
  const next = ALARM_STATUSES[(idx + 1) % ALARM_STATUSES.length];
  statusOverride.value = { ...statusOverride.value, [r.id]: next };
  showToast(`${r.id} 已更新为「${next}」`);
}
function doRefresh() {
  refresh.value += 1;
  selectedId.value = '';
  showToast('已按当前条件重新采集');
}
function exportCsv() {
  const head = ['序号', '报警时间', '适用范围', '报警类型', '介质', '报警值', '阈值', '超出值', '超阈率(%)', '报警级别', '处理状态', '处理人', '单位'];
  const lines = filtered.value.map((r, i) => [i + 1, r.time, r.orgText, r.type, r.mediumLabel, r.value, r.threshold, r.exceed, r.exceedRate, r.level, r.status, r.handler, r.unit].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '能耗报警记录.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('报警记录已导出');
}
function statusClass(s: AlarmStatus): string {
  return s === '未处理' ? 'is-warn' : s === '处理中' ? 'is-mid' : 'is-done';
}
function levelClass(l: string): string {
  return l === '严重' ? 'is-warn' : l === '预警' ? 'is-mid' : 'is-done';
}
</script>

<template>
  <div class="sy-page ea-page" :data-page-title="title">
    <div class="sy-toolbar">
      <span class="sy-label">统计期</span>
      <select class="sy-select" :value="`${year} 年 ${month} 月`" @change="onSelectMonth">
        <option v-for="o in monthList" :key="o" :value="o">{{ o }}</option>
      </select>
      <span class="sy-label">适用范围</span>
      <select v-model="orgFilter" class="sy-select" style="min-width:190px">
        <option v-for="o in orgOptions" :key="o.id" :value="o.id">{{ o.label }}</option>
      </select>
      <span class="sy-label">介质</span>
      <select v-model="mediumFilter" class="sy-select" style="min-width:100px">
        <option value="*">全部介质</option>
        <option v-for="m in ALARM_MEDIA" :key="m.key" :value="m.key">{{ m.label }}</option>
      </select>
      <span class="sy-label">处理状态</span>
      <select v-model="statusFilter" class="sy-select" style="min-width:110px">
        <option value="全部状态">全部状态</option>
        <option v-for="s in ALARM_STATUSES" :key="s" :value="s">{{ s }}</option>
      </select>
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="doRefresh">刷新采集</button>
        <button type="button" class="sy-btn is-primary" @click="exportCsv">导出记录</button>
      </div>
      <span class="sy-current">{{ title }} · 当前筛选 {{ stats.count }} 条报警</span>
      <span v-if="toast" class="ea-toast">{{ toast }}</span>
    </div>

    <div class="sy-tabs">
      <button
        v-for="t in ['全部', ...ALARM_TYPES]"
        :key="t"
        type="button"
        class="sy-tab"
        :class="{ 'is-active': typeFilter === t }"
        @click="pickType(t)"
      >{{ t }}</button>
      <span class="sy-scope">阈值规则 {{ alarmStore.rules.filter(r => r.enabled).length }} 条生效 · 能源单耗 / 能耗总耗</span>
    </div>

    <div class="sy-kpis">
      <div v-for="(k, i) in kpis" :key="k.label" class="sy-kpi" :class="{ 'is-warn': k.warn && i < 2 }">
        <span class="sy-kpi-label">{{ k.label }}</span>
        <strong class="sy-kpi-value" :class="{ 'is-warn': i === 1 }">{{ k.value }}<i>条</i></strong>
      </div>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-panel ea-dist">
          <div class="sy-panel-title">报警分布 · 介质 / 报警类型</div>
          <div class="ea-dist-grid">
            <div v-for="d in distribution" :key="d.key" class="ea-dist-item">
              <div class="ea-dist-head">{{ d.label }}</div>
              <div class="ea-dist-row">
                <span class="ea-dist-name">能源单耗</span>
                <div class="ea-bar"><i class="is-unit" :style="{ width: (d.unitCount / d.max * 100) + '%' }"></i></div>
                <b>{{ d.unitCount }}</b>
              </div>
              <div class="ea-dist-row">
                <span class="ea-dist-name">能耗总耗</span>
                <div class="ea-bar"><i class="is-total" :style="{ width: (d.totalCount / d.max * 100) + '%' }"></i></div>
                <b>{{ d.totalCount }}</b>
              </div>
            </div>
          </div>
        </div>

        <div v-if="selected" class="sy-panel ea-detail">
          <div class="sy-panel-title">
            报警详情 · {{ selected.id }}
            <button type="button" class="sy-op ea-detail-close" @click="selectedId = ''">收起</button>
          </div>
          <div class="ea-detail-meta">
            <span>适用范围 <b>{{ selected.orgText }}</b></span>
            <span>报警类型 <b>{{ selected.type }}</b></span>
            <span>报警时间 <b>{{ selected.time }}</b></span>
            <span>报警级别 <b>{{ selected.level }}</b></span>
            <span>处理人 <b>{{ selected.handler }}</b></span>
          </div>
          <div class="ea-compare">
            <div class="ea-compare-row">
              <span class="ea-compare-label">报警值</span>
              <div class="ea-compare-bar"><i class="is-value" :style="{ width: '100%' }"></i></div>
              <span class="ea-value">{{ fmtNum(selected.value) }} {{ selected.unit }}</span>
            </div>
            <div class="ea-compare-row">
              <span class="ea-compare-label">阈值</span>
              <div class="ea-compare-bar"><i class="is-threshold" :style="{ width: (selected.threshold / selected.value * 100) + '%' }"></i></div>
              <span class="ea-threshold">{{ fmtNum(selected.threshold) }} {{ selected.unit }}</span>
            </div>
            <div class="ea-compare-foot">超出 <b class="ea-value">{{ fmtNum(selected.exceed) }} {{ selected.unit }}</b> · 超阈率 <b class="ea-value">{{ selected.exceedRate }}%</b></div>
          </div>
        </div>

        <div class="sy-tablewrap">
          <table class="sy-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>报警时间</th>
                <th>适用范围</th>
                <th>报警类型</th>
                <th>介质</th>
                <th class="is-num">报警值</th>
                <th class="is-num">阈值</th>
                <th class="is-num">超出值</th>
                <th class="is-num">超阈率</th>
                <th>报警级别</th>
                <th>处理状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(r, i) in filtered"
                :key="r.id"
                :class="{ 'is-picked': r.id === selectedId }"
                @click="pickRow(r)"
              >
                <td class="is-idx">{{ i + 1 }}</td>
                <td class="sy-mono">{{ r.time }}</td>
                <td class="sy-name">{{ r.orgText }}</td>
                <td><span class="ea-type" :class="r.type === '能源单耗' ? 'is-unit' : 'is-total'">{{ r.type }}</span></td>
                <td>{{ r.mediumLabel }}</td>
                <td class="is-num"><span class="ea-value">{{ fmtNum(r.value) }}</span></td>
                <td class="is-num"><span class="ea-threshold">{{ fmtNum(r.threshold) }}</span></td>
                <td class="is-num">{{ fmtNum(r.exceed) }}</td>
                <td class="is-num">{{ r.exceedRate }}%</td>
                <td><span class="sy-status" :class="levelClass(r.level)">{{ r.level }}</span></td>
                <td><span class="sy-status" :class="statusClass(r.status)">{{ r.status }}</span></td>
                <td><button type="button" class="sy-op" @click.stop="handleRow(r)">{{ r.status === '已处理' ? '重置' : '处理' }}</button></td>
              </tr>
              <tr v-if="!filtered.length"><td colspan="12" class="ea-empty">当前筛选条件下没有报警记录</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sy-statbar">
      <span class="sy-stat-title">当前筛选统计</span>
      <span class="sy-stat-item">报警记录 <b>{{ stats.count }}</b> 条</span>
      <span class="sy-stat-item">未处理 <b class="is-warn">{{ stats.pending }}</b> 条</span>
      <span class="sy-stat-item">能源单耗 <b>{{ stats.unit }}</b> 条 / 能耗总耗 <b>{{ stats.total }}</b> 条</span>
      <span class="sy-stat-item">平均超阈率 <b>{{ stats.avgRate }}%</b></span>
      <span class="sy-stat-item">最大超出 <b class="is-warn">{{ fmtNum(stats.maxExceed) }}</b></span>
      <span class="sy-stat-total">{{ year }} 年 {{ month }} 月 · 阈值规则 {{ alarmStore.rules.filter(r => r.enabled).length }} 条生效</span>
    </div>
  </div>
</template>

<style scoped>
.ea-toast { color: #4ade80; font-size: 12px; }
.ea-dist-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; }
.ea-dist-item { min-width: 0; }
.ea-dist-head { color: #cfe0ff; font-size: 12px; margin-bottom: 8px; }
.ea-dist-row { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
.ea-dist-name { flex: 0 0 56px; color: #8ea6cc; font-size: 11px; }
.ea-dist-row b { flex: 0 0 20px; text-align: right; color: #dbe7ff; font-size: 11px; font-weight: 500; }
.ea-bar { flex: 1 1 auto; height: 8px; border-radius: 4px; background: #20365c; overflow: hidden; }
.ea-bar i { display: block; height: 100%; border-radius: 4px; }
.ea-bar i.is-unit { background: linear-gradient(90deg, #3b9dff, #6fb4ff); }
.ea-bar i.is-total { background: linear-gradient(90deg, #f5a623, #ffc266); }

.ea-detail-close { margin-left: 12px; }
.ea-detail-meta { display: flex; flex-wrap: wrap; gap: 8px 20px; color: #8ea6cc; font-size: 12px; }
.ea-detail-meta b { color: #dbe7ff; font-weight: 500; }
.ea-compare { margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }
.ea-compare-row { display: flex; align-items: center; gap: 10px; }
.ea-compare-label { flex: 0 0 54px; color: #8ea6cc; font-size: 12px; }
.ea-compare-bar { flex: 1 1 auto; height: 12px; border-radius: 3px; background: #162a4a; overflow: hidden; }
.ea-compare-bar i { display: block; height: 100%; border-radius: 3px; }
.ea-compare-bar i.is-value { background: linear-gradient(90deg, #ff4d4f, #ff8a8c); }
.ea-compare-bar i.is-threshold { background: linear-gradient(90deg, #2f6bff, #4da3ff); }
.ea-compare-row > span:last-child { flex: 0 0 150px; text-align: right; font-variant-numeric: tabular-nums; }
.ea-compare-foot { color: #8ea6cc; font-size: 12px; padding-left: 64px; }
.ea-compare-foot b { font-weight: 600; }

.ea-value { color: #ff7b7d; font-weight: 600; font-variant-numeric: tabular-nums; }
.ea-threshold { color: #6fb4ff; font-variant-numeric: tabular-nums; }
.ea-type { display: inline-block; padding: 2px 9px; border-radius: 3px; font-size: 11px; white-space: nowrap; }
.ea-type.is-unit { background: rgba(59, 157, 255, 0.16); color: #7dc0ff; }
.ea-type.is-total { background: rgba(245, 166, 35, 0.16); color: #ffc266; }
.sy-status.is-mid { background: rgba(245, 166, 35, 0.16); color: #ffc266; }
.sy-status.is-done { background: rgba(74, 222, 128, 0.14); color: #4ade80; }
.ea-empty { text-align: center; color: #8ea6cc; padding: 22px 0; }
@media (max-width: 1200px) { .ea-dist-grid { grid-template-columns: repeat(3, 1fr); } }
</style>
