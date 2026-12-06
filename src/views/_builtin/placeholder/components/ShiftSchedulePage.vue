<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { orgStore, orgById, orgPathOf, logStore } from '@/data/system-pages';
import {
  SHIFT_TEAMS,
  SHIFT_TYPES,
  SHIFT_CYCLE,
  SHIFT_DAY_OPTIONS,
  scheduleStore,
  generateSchedule,
  resetSchedule,
  setShiftTeam,
  changedCellCount,
  shiftStats,
  todayCell,
  teamOf,
  teamName,
  scheduleCsv,
  shiftToday,
  type TeamCode,
  type ShiftKey,
  type ScheduleCell
} from '@/data/shift-schedule';

defineOptions({ name: 'ShiftSchedulePage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const unitOptions = computed(() => orgStore.list.filter(o => o.level === 3));
const orgId = ref(scheduleStore.orgId || unitOptions.value[0]?.id || '');
const start = ref(scheduleStore.start);
const days = ref<number>(scheduleStore.days);

const orgName = computed(() => orgById(orgId.value)?.name || '—');
const orgPath = computed(() => orgPathOf(orgId.value) || '—');
const cells = computed<ScheduleCell[]>(() => scheduleStore.cells);
const stats = computed(() => shiftStats());
const today = computed(() => todayCell());
const changes = computed(() => changedCellCount());
const totalShifts = computed(() => cells.value.length * 2);
const avgShifts = computed(() => (totalShifts.value / SHIFT_TEAMS.length).toFixed(1));
const endDate = computed(() => (cells.value.length ? cells.value[cells.value.length - 1].date : start.value));
const tableMinWidth = computed(() => 132 + cells.value.length * 96);

const toast = ref('');
function flash(msg: string) {
  toast.value = msg;
  window.setTimeout(() => { toast.value = ''; }, 4200);
}

function cellTeam(cell: ScheduleCell, shift: ShiftKey): TeamCode {
  return cell[shift];
}
function cellChanged(cell: ScheduleCell, shift: ShiftKey): boolean {
  return shift === 'day' ? cell.dayChanged : cell.nightChanged;
}
function cellStyle(code: TeamCode): Record<string, string> {
  const t = teamOf(code);
  return { borderColor: t.color, background: t.soft, color: t.color };
}
function shiftName(shift: ShiftKey): string {
  return SHIFT_TYPES.find(s => s.key === shift)?.name || '班次';
}

function doGenerate() {
  if (!start.value) {
    flash('请先选择起始日期');
    return;
  }
  scheduleStore.orgId = orgId.value;
  generateSchedule(start.value, Number(days.value) || 8);
  flash(`已按四天循环生成 ${scheduleStore.days} 天排班`);
}
function doReset() {
  scheduleStore.orgId = orgId.value;
  resetSchedule();
  flash('已恢复四天循环排班');
}
function doExport() {
  const blob = new Blob(['\uFEFF' + scheduleCsv()], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `班组排班_${scheduleStore.start}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  flash('排班表已导出');
}

/* 换班弹窗 */
const dialog = reactive({
  open: false,
  index: -1,
  shift: 'day' as ShiftKey,
  team: 'A' as TeamCode,
  reason: ''
});
const dialogCell = computed(() => cells.value[dialog.index] || null);
function openChange(cell: ScheduleCell, shift: ShiftKey) {
  dialog.open = true;
  dialog.index = cell.index;
  dialog.shift = shift;
  dialog.team = cell[shift];
  dialog.reason = '';
}
function closeDialog() {
  dialog.open = false;
}
function saveChange() {
  const cell = dialogCell.value;
  if (!cell) return;
  const ok = setShiftTeam(dialog.index, dialog.shift, dialog.team);
  if (!ok) {
    flash('班组未发生变化');
    closeDialog();
    return;
  }
  logStore.list.unshift({
    id: 'L' + Date.now(),
    time: `${shiftToday()} ${new Date().toTimeString().slice(0, 8)}`,
    operator: '系统管理员',
    org: orgPath.value.split(' / ').slice(0, 3).join(' / '),
    module: '班组排班',
    action: '编辑',
    detail: `将 ${cell.date} ${shiftName(dialog.shift)} 调整为 ${teamName(dialog.team)}${dialog.reason ? ' · ' + dialog.reason : ''}`,
    ip: '10.18.2.36',
    result: '成功',
    cost: 72,
    agent: '浏览器 / 客户端'
  });
  flash(`${cell.date} ${shiftName(dialog.shift)} 已调整为 ${teamName(dialog.team)}`);
  closeDialog();
}
</script>

<template>
  <div class="sy-page ss-page">
    <div class="sy-toolbar is-config">
      <span class="sy-label">排班单位</span>
      <select v-model="orgId" class="sy-select" data-field="orgId">
        <option v-for="u in unitOptions" :key="u.id" :value="u.id">{{ u.name }}</option>
      </select>
      <span class="sy-label">起始日期</span>
      <input v-model="start" type="date" class="sy-input" data-field="start" />
      <span class="sy-label">排班天数</span>
      <select v-model.number="days" class="sy-select" data-field="days">
        <option v-for="d in SHIFT_DAY_OPTIONS" :key="d" :value="d">{{ d }} 天</option>
      </select>
      <div class="sy-actions">
        <button class="sy-btn is-primary" @click="doGenerate">生成排班</button>
        <button class="sy-btn" @click="doReset">重置周期</button>
        <button class="sy-btn" @click="doExport">导出排班</button>
      </div>
      <span class="sy-current">四班两倒 · 白班 08:00—20:00 · 夜班 20:00—08:00</span>
    </div>

    <div class="sy-info ss-info">
      <div class="sy-info-item"><span class="sy-info-label">排班单位</span><span class="sy-info-value is-blue">{{ orgName }}</span></div>
      <div class="sy-info-item"><span class="sy-info-label">所属组织</span><span class="sy-info-value">{{ orgPath }}</span></div>
      <div class="sy-info-item"><span class="sy-info-label">循环周期</span><span class="sy-info-value">{{ SHIFT_CYCLE.length }} 天</span></div>
      <div class="sy-info-item"><span class="sy-info-label">排班区间</span><span class="sy-info-value">{{ scheduleStore.start }} — {{ endDate }}</span></div>
      <div class="sy-info-item"><span class="sy-info-label">手工调整</span><span class="sy-info-value">{{ changes }} 处</span></div>
      <div class="sy-info-item">
        <span class="sy-info-label">今日值班</span>
        <span class="sy-info-value is-blue">{{ today ? `白班 ${today.day} 班 / 夜班 ${today.night} 班` : '不在当前区间' }}</span>
      </div>
    </div>

    <div class="ss-cycle">
      <span class="ss-cycle-title">四天循环</span>
      <span v-for="(t, i) in SHIFT_CYCLE" :key="i" class="ss-cycle-item">
        第 {{ i + 1 }} 天 <b>白 {{ t.day }}</b> / <b>夜 {{ t.night }}</b>
      </span>
      <span class="ss-cycle-tip">第 5 天起重复第 1 天</span>
    </div>

    <div class="ss-section">
      <div class="sy-subbar">
        <span class="sy-subbar-title">周期排班表</span>
        <span class="sy-subbar-path">点击任意单元格可调整该班次班组</span>
        <div class="sy-actions"><span class="sy-scope">今日列以亮蓝边框标记</span></div>
      </div>
      <div class="ss-tablewrap">
        <table class="sy-table ss-table" :style="{ minWidth: tableMinWidth + 'px' }">
          <thead>
            <tr>
              <th class="ss-th-shift">班次 / 日期</th>
              <th v-for="c in cells" :key="c.index" :class="{ 'is-today': c.isToday }">
                <div class="ss-th-label">{{ c.label }}</div>
                <div class="ss-th-sub">{{ c.date.slice(5) }} {{ c.week }}</div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in SHIFT_TYPES" :key="s.key">
              <th class="ss-shift-name">
                <span>{{ s.name }}</span>
                <small>{{ s.time }}</small>
              </th>
              <td
                v-for="c in cells"
                :key="c.index"
                :class="{ 'is-today': c.isToday }"
                :data-cell="`${c.index}-${s.key}`"
              >
                <button
                  class="ss-cell"
                  :class="{ 'is-changed': cellChanged(c, s.key) }"
                  :style="cellStyle(cellTeam(c, s.key))"
                  @click="openChange(c, s.key)"
                >
                  <span class="ss-cell-code">{{ cellTeam(c, s.key) }}</span>
                  <span class="ss-cell-name">{{ teamName(cellTeam(c, s.key)) }}</span>
                  <em v-if="cellChanged(c, s.key)" class="ss-cell-flag">已调整</em>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="ss-lower">
      <div class="ss-block">
        <div class="sy-subbar">
          <span class="sy-subbar-title">班组台账</span>
          <span class="sy-subbar-path">{{ orgName }} · 共 4 个班组</span>
        </div>
        <div class="ss-team-grid">
          <div v-for="t in SHIFT_TEAMS" :key="t.code" class="ss-team-card" :style="{ borderTopColor: t.color }">
            <span class="ss-team-dot" :style="{ background: t.soft, color: t.color, borderColor: t.color }">{{ t.code }}</span>
            <div class="ss-team-text">
              <div class="ss-team-name">{{ t.fullName }}</div>
              <div class="ss-team-sub">班长 {{ t.leader }} · 在册 {{ t.members }} 人</div>
            </div>
          </div>
        </div>
      </div>

      <div class="ss-block">
        <div class="sy-subbar">
          <span class="sy-subbar-title">班次统计</span>
          <span class="sy-subbar-path">按当前排班区间实时汇总</span>
        </div>
        <div class="sy-tablewrap ss-statwrap">
          <table class="sy-table">
            <thead>
              <tr>
                <th>班组</th>
                <th class="is-num">白班次数</th>
                <th class="is-num">夜班次数</th>
                <th class="is-num">合计班次</th>
                <th class="is-num">休息天数</th>
                <th class="is-num">出勤率</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in stats" :key="t.code">
                <td><span class="ss-stat-dot" :style="{ background: t.color }"></span>{{ t.name }}</td>
                <td class="is-num">{{ t.dayCount }}</td>
                <td class="is-num">{{ t.nightCount }}</td>
                <td class="is-num"><b>{{ t.totalCount }}</b></td>
                <td class="is-num">{{ t.restDays }}</td>
                <td class="is-num">{{ t.attendance }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sy-mini ss-mini">
      <span>周期天数 <b>{{ scheduleStore.days }}</b></span>
      <span>每日班次 <b>2</b></span>
      <span>总班次 <b>{{ totalShifts }}</b></span>
      <span>各班平均 <b>{{ avgShifts }}</b></span>
      <span>手工调整 <b>{{ changes }}</b> 处</span>
      <span v-if="today" class="is-right">今日：白班 {{ today.day }} 班 · 夜班 {{ today.night }} 班</span>
    </div>

    <div v-if="dialog.open" class="sy-modal" @click.self="closeDialog">
      <div class="sy-dialog">
        <div class="sy-dialog-head">
          <span>调整班次班组</span>
          <button class="sy-dialog-close" @click="closeDialog">×</button>
        </div>
        <div class="sy-dialog-body">
          <div class="sy-form">
            <div class="sy-form-item">
              <span class="sy-form-label">日期</span>
              <div class="sy-form-readonly">{{ dialogCell ? `${dialogCell.date} ${dialogCell.week}（${dialogCell.label}）` : '—' }}</div>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">班次</span>
              <div class="sy-form-readonly">{{ shiftName(dialog.shift) }}</div>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">原班组</span>
              <div class="sy-form-readonly">{{ dialogCell ? teamName(cellTeam(dialogCell, dialog.shift)) : '—' }}</div>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">新班组<i>*</i></span>
              <select v-model="dialog.team" class="sy-form-select" data-field="team">
                <option v-for="t in SHIFT_TEAMS" :key="t.code" :value="t.code">{{ t.name }}（{{ t.fullName }}）</option>
              </select>
            </div>
            <div class="sy-form-item is-full">
              <span class="sy-form-label">调整原因</span>
              <input v-model="dialog.reason" class="sy-form-input" placeholder="如：人员调休、临时替班" data-field="reason" />
            </div>
            <div class="sy-form-note">调整仅影响当前日期的当前班次，其余日期仍按四天循环排班；调整结果会写入操作日志。</div>
          </div>
        </div>
        <div class="sy-dialog-foot">
          <span v-if="toast" class="sy-toast">{{ toast }}</span>
          <button class="sy-btn" @click="closeDialog">取消</button>
          <button class="sy-btn is-primary" @click="saveChange">保存</button>
        </div>
      </div>
    </div>

    <div v-if="toast && !dialog.open" class="ss-toast">{{ toast }}</div>
  </div>
</template>
