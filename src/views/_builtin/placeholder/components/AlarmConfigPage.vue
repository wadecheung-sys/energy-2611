<script setup lang="ts">
import { computed, ref } from 'vue';
import { ORG_TREE, ORG_LEVEL_NAMES, orgPath } from '@/data/org-energy';
import {
  ALARM_TYPES,
  ALARM_LEVELS,
  ALARM_MEDIA,
  MEDIUM_BY_KEY,
  RULE_ORG_OPTIONS,
  alarmStore,
  addRule,
  removeRule,
  toggleRule,
  setThreshold,
  resetRules,
  orgDescendants,
  fmtNum,
  type AlarmType,
  type AlarmLevel,
  type AlarmMediumKey,
  type AlarmRule
} from '@/data/alarm-pages';

defineOptions({ name: 'AlarmConfigPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const typeFilter = ref<'全部' | AlarmType>('全部');
const orgFilter = ref('all');
const editing = ref(false);
const adding = ref(false);
const toast = ref('');

const newType = ref<AlarmType>('能源单耗');
const newOrg = ref(RULE_ORG_OPTIONS[0]?.id || 'g0');
const newMedium = ref<AlarmMediumKey>('all');
const newLevel = ref<AlarmLevel>('预警');
const newThreshold = ref<number>(1);

const orgOptions = computed(() => [
  { id: 'all', label: '全部组织' },
  ...ORG_TREE.map(n => ({ id: n.id, label: `${ORG_LEVEL_NAMES[n.level - 1]} · ${n.name}` }))
]);

function showToast(text: string) {
  toast.value = text;
  window.setTimeout(() => (toast.value = ''), 1800);
}
function onNewType(e: Event) {
  const v = (e.target as HTMLSelectElement).value as AlarmType;
  newType.value = v;
  newThreshold.value = v === '能源单耗' ? 1 : 2000;
}
function onThresholdInput(id: string, e: Event) {
  const v = Number((e.target as HTMLInputElement).value);
  if (Number.isFinite(v) && v > 0) setThreshold(id, v);
}
function submitRule() {
  const v = Number(newThreshold.value);
  if (!Number.isFinite(v) || v <= 0) { showToast('请输入大于 0 的阈值'); return; }
  const rule = addRule({ orgId: newOrg.value, type: newType.value, medium: newMedium.value, threshold: v, level: newLevel.value });
  showToast(`已新增 ${rule.id} · ${rule.type} 阈值`);
  adding.value = false;
}
function doReset() {
  resetRules();
  editing.value = false;
  showToast('已恢复默认阈值规则');
}
function exportCsv() {
  const head = ['规则编号', '适用范围', '报警类型', '介质', '阈值', '单位', '报警级别', '状态', '更新人', '更新时间'];
  const lines = filtered.value.map(r => [r.id, orgPath(r.orgId).join(' / '), r.type, MEDIUM_BY_KEY[r.medium]?.label || '综合', r.threshold, r.unit, r.level, r.enabled ? '启用' : '停用', r.updatedBy, r.updatedAt].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '报警阈值配置.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('阈值配置已导出');
}

const filtered = computed<AlarmRule[]>(() => {
  const orgSet = orgFilter.value === 'all' ? null : new Set(orgDescendants(orgFilter.value));
  return alarmStore.rules.filter(r =>
    (typeFilter.value === '全部' || r.type === typeFilter.value) && (!orgSet || orgSet.has(r.orgId))
  );
});

const stats = computed(() => {
  const list = filtered.value;
  const enabled = list.filter(r => r.enabled).length;
  const unit = list.filter(r => r.type === '能源单耗');
  const total = list.filter(r => r.type === '能耗总耗');
  const avg = (arr: AlarmRule[]) => arr.length ? Math.round((arr.reduce((s, r) => s + r.threshold, 0) / arr.length) * 1000) / 1000 : 0;
  return {
    count: list.length,
    enabled,
    disabled: list.length - enabled,
    unit: unit.length,
    total: total.length,
    avgUnit: avg(unit),
    avgTotal: avg(total)
  };
});
</script>

<template>
  <div class="sy-page is-console ac-page" :data-page-title="title">
    <div class="sy-toolbar is-config">
      <span class="sy-label">报警类型</span>
      <select v-model="typeFilter" class="sy-select" data-field="type">
        <option value="全部">全部类型</option>
        <option v-for="t in ALARM_TYPES" :key="t" :value="t">{{ t }}</option>
      </select>
      <span class="sy-label">适用范围</span>
      <select v-model="orgFilter" class="sy-select ac-org-filter">
        <option v-for="o in orgOptions" :key="o.id" :value="o.id">{{ o.label }}</option>
      </select>
      <div class="sy-actions">
        <button type="button" class="sy-btn" :class="{ 'is-on': editing }" @click="editing = !editing">{{ editing ? '完成编辑' : '编辑阈值' }}</button>
        <button type="button" class="sy-btn" @click="doReset">恢复默认</button>
        <button type="button" class="sy-btn" @click="exportCsv">导出</button>
        <button type="button" class="sy-btn is-primary" @click="adding = !adding">{{ adding ? '收起新增' : '新增规则' }}</button>
      </div>
    </div>

    <div v-if="adding" class="sy-panel ac-add">
      <div class="sy-panel-title">新增报警阈值</div>
      <div class="sy-panel-row">
        <span class="sy-label">报警类型</span>
        <select class="sy-select" :value="newType" @change="onNewType">
          <option v-for="t in ALARM_TYPES" :key="t" :value="t">{{ t }}</option>
        </select>
        <span class="sy-label">适用范围</span>
        <select v-model="newOrg" class="sy-select ac-org-select">
          <option v-for="o in RULE_ORG_OPTIONS" :key="o.id" :value="o.id">{{ o.label }}</option>
        </select>
        <span class="sy-label">介质</span>
        <select v-model="newMedium" class="sy-select">
          <option v-for="m in ALARM_MEDIA" :key="m.key" :value="m.key">{{ m.label }}</option>
        </select>
        <span class="sy-label">报警级别</span>
        <select v-model="newLevel" class="sy-select">
          <option v-for="l in ALARM_LEVELS" :key="l" :value="l">{{ l }}</option>
        </select>
        <span class="sy-label">阈值</span>
        <input v-model.number="newThreshold" class="sy-input" type="number" min="0" step="0.001" />
        <span class="sy-hint">{{ newType === '能源单耗' ? MEDIUM_BY_KEY[newMedium]?.unit + '/吨' : MEDIUM_BY_KEY[newMedium]?.unit }}</span>
        <button type="button" class="sy-btn is-primary" @click="submitRule">保存规则</button>
      </div>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-subbar">
          <span class="sy-subbar-title">阈值规则</span>
          <span class="sy-subbar-path">当前 {{ stats.count }} 条 · 启用 {{ stats.enabled }} · 停用 {{ stats.disabled }}</span>
          <div class="sy-actions"><span v-if="toast" class="sy-toast">{{ toast }}</span></div>
        </div>
        <div class="sy-tablewrap">
          <table class="sy-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>规则编号</th>
                <th>适用范围</th>
                <th>报警类型</th>
                <th>介质</th>
                <th class="is-num">阈值</th>
                <th>单位</th>
                <th>报警级别</th>
                <th>状态</th>
                <th>更新人</th>
                <th>更新时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in filtered" :key="r.id" :class="{ 'is-off': !r.enabled }">
                <td class="is-idx">{{ i + 1 }}</td>
                <td class="sy-mono">{{ r.id }}</td>
                <td class="sy-name">{{ orgPath(r.orgId).join(' / ') }}</td>
                <td><span class="ac-type" :class="r.type === '能源单耗' ? 'is-unit' : 'is-total'">{{ r.type }}</span></td>
                <td>{{ MEDIUM_BY_KEY[r.medium]?.label || '综合' }}</td>
                <td class="is-num">
                  <input v-if="editing" class="sy-cell-input" type="number" min="0" step="0.001" :value="r.threshold" @input="onThresholdInput(r.id, $event)" />
                  <span v-else class="ac-threshold">{{ fmtNum(r.threshold) }}</span>
                </td>
                <td>{{ r.unit }}</td>
                <td><span class="sy-status" :class="r.level === '严重' ? 'is-warn' : r.level === '预警' ? 'is-mid' : 'is-done'">{{ r.level }}</span></td>
                <td><span class="sy-status" :class="{ 'is-off': !r.enabled }">{{ r.enabled ? '启用' : '停用' }}</span></td>
                <td>{{ r.updatedBy }}</td>
                <td class="sy-mono">{{ r.updatedAt }}</td>
                <td>
                  <button type="button" class="sy-link" @click="toggleRule(r.id)">{{ r.enabled ? '停用' : '启用' }}</button>
                  <button type="button" class="sy-link is-danger" @click="removeRule(r.id)">删除</button>
                </td>
              </tr>
              <tr v-if="!filtered.length"><td colspan="12" class="sy-empty">当前筛选条件下没有阈值规则</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ac-toast { color: #4ade80; font-size: 12px; }
.ac-add .sy-panel-row { gap: 10px; }
.ac-type { display: inline-block; padding: 2px 9px; border-radius: 3px; font-size: 11px; white-space: nowrap; }
.ac-type.is-unit { background: rgba(59, 157, 255, 0.16); color: #7dc0ff; }
.ac-type.is-total { background: rgba(245, 166, 35, 0.16); color: #ffc266; }
.ac-threshold { color: #6fb4ff; font-weight: 600; font-variant-numeric: tabular-nums; }
.sy-status.is-mid { background: rgba(245, 166, 35, 0.16); color: #ffc266; }
.sy-status.is-done { background: rgba(74, 222, 128, 0.14); color: #4ade80; }
.ac-del { margin-left: 6px; border-color: #7a3440; color: #ff9aa8; }
.ac-del:hover { border-color: #ff4d4f; color: #fff; }
.ac-empty { text-align: center; color: #8ea6cc; padding: 22px 0; }
</style>
