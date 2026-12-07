<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import {
  CONVERT_CATEGORIES,
  ELECTRICITY_BASELINE,
  factorStore,
  unitKwh,
  toKwh,
  fromKwh,
  fmtNum,
  addFactor,
  updateFactor,
  removeFactor,
  toggleFactor,
  type ConversionFactor,
  type ConvertCategory,
  type FactorCategory
} from '@/data/conversion-factors';

defineOptions({ name: 'CoefficientPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const keyword = ref('');
const categoryFilter = ref<ConvertCategory>('全部');
const dialogMode = ref<'add' | 'edit' | null>(null);
const editId = ref('');
const error = ref('');
const toast = ref('');
const form = reactive({
  energy: '',
  category: '油品' as FactorCategory,
  unit: 'L',
  x: 1,
  y: 1,
  status: '启用' as '启用' | '停用'
});

/* 互算：能源 A 用量 → 等效电量 kWh → 能源 B 用量；停用系数不参与计算 */
const converterOptions = computed<ConversionFactor[]>(() => [
  ELECTRICITY_BASELINE,
  ...factorStore.list.filter(f => f.status === '启用')
]);
const aId = ref('f02');
const bId = ref('f06');
const aAmount = ref(10);
const validAmount = computed(() => {
  const value = Number(aAmount.value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
});
const aFactor = computed(() => converterOptions.value.find(f => f.id === aId.value) || ELECTRICITY_BASELINE);
const bFactor = computed(() => converterOptions.value.find(f => f.id === bId.value) || ELECTRICITY_BASELINE);
const kwhA = computed(() => toKwh(aFactor.value, validAmount.value));
const amountB = computed(() => fromKwh(bFactor.value, kwhA.value));

watch(converterOptions, options => {
  if (!options.some(f => f.id === aId.value)) aId.value = ELECTRICITY_BASELINE.id;
  if (!options.some(f => f.id === bId.value)) bId.value = ELECTRICITY_BASELINE.id;
});

function normalizeAmount(e?: Event) {
  const input = e?.target as HTMLInputElement | undefined;
  const value = Number(input ? input.value : aAmount.value);
  if (!Number.isFinite(value) || value < 0) {
    aAmount.value = 0;
    if (input) input.value = '0';
  }
}

const rows = computed<ConversionFactor[]>(() => {
  const kw = keyword.value.trim().toLowerCase();
  return factorStore.list
    .filter(f => categoryFilter.value === '全部' || f.category === categoryFilter.value)
    .filter(f => !kw || f.energy.toLowerCase().includes(kw) || f.unit.toLowerCase().includes(kw))
    .sort((a, b) => a.order - b.order);
});
const stats = computed(() => ({
  total: factorStore.list.length,
  enabled: factorStore.list.filter(f => f.status === '启用').length,
  disabled: factorStore.list.filter(f => f.status === '停用').length
}));

function onCell(f: ConversionFactor, key: 'x' | 'y', e: Event) {
  const input = e.target as HTMLInputElement;
  const value = Number(input.value);
  if (!Number.isFinite(value) || value <= 0) {
    input.value = String(f[key]);
    flash('X 用量与 Y 电量均须为大于 0 的有效数值');
    return;
  }
  updateFactor(f.id, { [key]: value });
}
function flash(msg: string) {
  toast.value = msg;
  window.setTimeout(() => { toast.value = ''; }, 4000);
}
function openAdd() {
  dialogMode.value = 'add';
  editId.value = '';
  error.value = '';
  form.energy = '';
  form.category = '油品';
  form.unit = 'L';
  form.x = 1;
  form.y = 1;
  form.status = '启用';
}
function openEdit(f: ConversionFactor) {
  dialogMode.value = 'edit';
  editId.value = f.id;
  error.value = '';
  form.energy = f.energy;
  form.category = f.category;
  form.unit = f.unit;
  form.x = f.x;
  form.y = f.y;
  form.status = f.status;
}
function closeDialog() {
  dialogMode.value = null;
  error.value = '';
}
function save() {
  error.value = '';
  const energy = form.energy.trim();
  const unit = form.unit.trim();
  if (!energy || !unit) {
    error.value = '请填写能源名称与计量单位';
    return;
  }
  if (unit.toLowerCase() === 'kwh') {
    error.value = 'kWh 已是电量单位，无需再配置为电力的折算系数';
    return;
  }
  if (!(Number(form.x) > 0)) {
    error.value = 'X 用量须大于 0';
    return;
  }
  if (!(Number(form.y) > 0)) {
    error.value = 'Y 电量须大于 0';
    return;
  }
  if (factorStore.list.some(f =>
    f.id !== editId.value &&
    f.energy.trim().toLowerCase() === energy.toLowerCase() &&
    f.unit.trim().toLowerCase() === unit.toLowerCase()
  )) {
    error.value = '相同能源与计量单位的折算关系已存在';
    return;
  }
  const payload = {
    energy,
    category: form.category,
    unit,
    x: Number(form.x),
    y: Number(form.y),
    status: form.status
  };
  if (dialogMode.value === 'add') {
    addFactor(payload);
    flash(`已新增折算关系：${payload.x} ${payload.energy}（${payload.unit}） → ${payload.y} 电力（kWh）`);
  } else {
    updateFactor(editId.value, payload);
    flash('折算关系已保存');
  }
  closeDialog();
}
function del(f: ConversionFactor) {
  removeFactor(f.id);
  if (aId.value === f.id) aId.value = ELECTRICITY_BASELINE.id;
  if (bId.value === f.id) bId.value = ELECTRICITY_BASELINE.id;
  flash(`已删除：${f.energy}`);
}
function exportCsv() {
  const head = ['序号', 'X 用量', '能源名称', '计量单位', '折算', 'Y 电量(kWh)', '单位折算电量(kWh/单位)', '介质分类', '状态', '更新时间'];
  const lines = rows.value.map((f, i) => [
    i + 1, f.x, f.energy, f.unit, '电力(kWh)', f.y, fmtNum(unitKwh(f), 4), f.category, f.status, f.updated
  ].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '折算系数.csv';
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="sy-page is-console">
    <div class="sy-toolbar is-config">
      <span class="sy-label">能源检索</span>
      <input v-model="keyword" class="sy-input" type="text" placeholder="能源品种或计量单位" />
      <span class="sy-label">介质分类</span>
      <select v-model="categoryFilter" class="sy-select" data-field="category">
        <option v-for="c in CONVERT_CATEGORIES" :key="c" :value="c">{{ c }}</option>
      </select>
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="exportCsv">导出</button>
        <button type="button" class="sy-btn is-primary" @click="openAdd">新增折算</button>
      </div>
    </div>

    <div class="sy-convert">
      <span class="sy-convert-title">能源互算</span>
      <select v-model="aId" class="sy-select" data-field="aId">
        <option v-for="f in converterOptions" :key="f.id" :value="f.id">{{ f.energy }}（{{ f.unit }}）</option>
      </select>
      <input v-model.number="aAmount" class="sy-input" type="number" min="0" step="any" data-field="aAmount" @change="normalizeAmount" />
      <span class="sy-hint">{{ aFactor?.unit || '' }}</span>
      <span class="sy-convert-arrow">⇒</span>
      <span class="sy-label">等效电量</span>
      <span class="sy-convert-result" data-role="kwh">{{ fmtNum(kwhA) }}<i>kWh</i></span>
      <span class="sy-convert-arrow">⇒</span>
      <select v-model="bId" class="sy-select" data-field="bId">
        <option v-for="f in converterOptions" :key="f.id" :value="f.id">{{ f.energy }}（{{ f.unit }}）</option>
      </select>
      <span class="sy-convert-result" data-role="amountB">{{ fmtNum(amountB) }}<i>{{ bFactor?.unit || '' }}</i></span>
      <span v-if="toast" class="sy-toast">{{ toast }}</span>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-subbar">
          <span class="sy-subbar-title">折算关系</span>
          <span class="sy-subbar-path">共 {{ stats.total }} 条 · 启用 {{ stats.enabled }} · 停用 {{ stats.disabled }} · 当前显示 {{ rows.length }} 条</span>
          <span class="sy-subbar-note">单位折算电量 = Y ÷ X</span>
        </div>

        <div class="sy-tablewrap">
          <table class="sy-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>能源名称</th>
                <th>介质分类</th>
                <th>计量单位</th>
                <th>折算关系</th>
                <th class="is-num">单位折算电量 (kWh/单位)</th>
                <th>状态</th>
                <th>更新时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(f, i) in rows" :key="f.id" :class="{ 'is-off': f.status === '停用' }">
                <td class="is-idx">{{ i + 1 }}</td>
                <td class="sy-name">{{ f.energy }}</td>
                <td><span class="sy-tag">{{ f.category }}</span></td>
                <td>{{ f.unit }}</td>
                <td>
                  <div class="sy-relation">
                    <input class="sy-cell-input is-x" type="number" min="0.0001" step="any" data-k="x" :value="f.x" @change="onCell(f, 'x', $event)" />
                    <span>{{ f.energy }}（{{ f.unit }}）</span>
                    <b>⇒</b>
                    <input class="sy-cell-input is-y" type="number" min="0.0001" step="any" data-k="y" :value="f.y" @change="onCell(f, 'y', $event)" />
                    <span>电力（kWh）</span>
                  </div>
                </td>
                <td class="is-num">{{ fmtNum(unitKwh(f), 4) }}</td>
                <td><span class="sy-status" :class="{ 'is-off': f.status === '停用' }">{{ f.status }}</span></td>
                <td class="sy-mono">{{ f.updated }}</td>
                <td>
                  <button type="button" class="sy-link" @click="openEdit(f)">编辑</button>
                  <button type="button" class="sy-link" @click="toggleFactor(f.id)">{{ f.status === '启用' ? '停用' : '启用' }}</button>
                  <button type="button" class="sy-link is-danger" @click="del(f)">删除</button>
                </td>
              </tr>
              <tr v-if="rows.length === 0"><td colspan="9" class="sy-empty">没有符合条件的折算关系</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="dialogMode" class="sy-modal" @click.self="closeDialog">
      <div class="sy-dialog">
        <div class="sy-dialog-head">
          <span>{{ dialogMode === 'add' ? '新增折算关系' : '编辑折算关系' }}</span>
          <button type="button" class="sy-dialog-close" @click="closeDialog">×</button>
        </div>
        <div class="sy-dialog-body">
          <div class="sy-form">
            <div class="sy-form-item">
              <span class="sy-form-label">能源名称<i>*</i></span>
              <input v-model="form.energy" class="sy-form-input" type="text" data-field="energy" placeholder="请输入能源品种" />
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">介质分类</span>
              <select v-model="form.category" class="sy-form-select" data-field="factorCategory">
                <option v-for="c in CONVERT_CATEGORIES.slice(1)" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">计量单位<i>*</i></span>
              <input v-model="form.unit" class="sy-form-input" type="text" data-field="unit" placeholder="L / kg / m³ / t" />
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">状态</span>
              <select v-model="form.status" class="sy-form-select" data-field="status">
                <option value="启用">启用</option>
                <option value="停用">停用</option>
              </select>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">X 用量<i>*</i></span>
              <input v-model.number="form.x" class="sy-form-input" type="number" min="0.0001" step="any" data-field="x" />
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">Y 电量 (kWh)<i>*</i></span>
              <input v-model.number="form.y" class="sy-form-input" type="number" min="0.0001" step="any" data-field="y" />
            </div>
            <div class="sy-form-item is-full">
              <span class="sy-form-readonly">{{ form.x || 0 }} {{ form.energy || '能源' }}（{{ form.unit || '单位' }}） ⇒ {{ form.y || 0 }} 电力（kWh）</span>
            </div>
            <div class="sy-form-item is-full"><span class="sy-form-error">{{ error }}</span></div>
          </div>
        </div>
        <div class="sy-dialog-foot">
          <button type="button" class="sy-btn" @click="closeDialog">取消</button>
          <button type="button" class="sy-btn is-primary" @click="save">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>
