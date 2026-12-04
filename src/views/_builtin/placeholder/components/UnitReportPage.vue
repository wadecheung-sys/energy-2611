<script setup lang="ts">
import { computed, ref } from 'vue';

defineOptions({ name: 'UnitReportPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

type MediumKey = '电' | '水' | '油' | '气';

interface TreeUnit {
  name: string;
  children: string[];
}

/** 单位区域组织架构：一级单位可展开到下属部门/设备，可勾选联动报表 */
const TREE: TreeUnit[] = [
  { name: '一公司', children: ['大冶西办公', '大冶东照明', '老变区办公', '老变区照明', '辅助生产', '门机'] },
  { name: '二公司', children: ['综合办公', '码头照明', '装卸班组', '辅助生产'] },
  { name: '三公司', children: ['综合办公', '泊位照明', '装卸班组'] },
  { name: '煤炭', children: ['翻车机', '堆场照明', '皮带机'] },
  { name: '专煤', children: ['装船机', '办公用电', '辅助生产'] },
  { name: '矿石', children: ['卸船机', '堆场照明', '皮带机'] },
  { name: '铁路公司', children: ['信号楼', '机车整备', '办公用电'] },
  { name: '港机公司', children: ['维修车间', '办公用电', '门机'] },
  { name: '矿三', children: ['装卸班组', '照明用电'] },
  { name: '液化', children: ['罐区', '泵房', '办公用电'] },
  { name: '物业', children: ['办公楼', '公共照明', '食堂'] },
  { name: '外供', children: ['转供计量', '办公用电'] }
];

const MEDIUM: Record<MediumKey, { label: string; unit: string; factor: number }> = {
  电: { label: '电量', unit: 'kWh', factor: 1 },
  水: { label: '水量', unit: 't', factor: 0.83 },
  油: { label: '油量', unit: 'L', factor: 1.14 },
  气: { label: '气量', unit: 'm³', factor: 0.92 }
};

const COLUMNS = [
  { key: 'id', label: '序号' },
  { key: 'company', label: '公司部门' },
  { key: 'device', label: '设备类型' },
  { key: 'work', label: '作业量(t)' },
  { key: 'energy', label: '总能耗(kWh)' },
  { key: 'avg', label: '平均能耗(kWh)' },
  { key: 'coal', label: '标准煤(t)' },
  { key: 'carbon', label: '碳排放(t)' },
  { key: 'equiv', label: '总能耗折合电量' },
  { key: 'avgCarbon', label: '平均碳排放量' },
  { key: 'index', label: '平均碳效指数' }
];

interface BaseRow {
  device: string;
  energy: number;
  coal: number;
}

/** 原版单位报表明细：设备类型与用量基数 */
const BASE_ROWS: BaseRow[] = [
  { device: '大冶西办公', energy: 3531.3, coal: 2.3 },
  { device: '大冶东照明灯', energy: 8992.5, coal: 4.56 },
  { device: '老变区办公用电', energy: 28800.53, coal: 18.64 },
  { device: '老变区照明灯', energy: 15437.71, coal: 6.8 },
  { device: '辅助生产', energy: 941.91, coal: 0.61 },
  { device: '门机', energy: 116226.16, coal: 75.73 }
];

const company = ref('唐港股份');
const medium = ref<MediumKey>('电');
const period = ref<'月' | '年'>('月');

const PERIODS: Array<'月' | '年'> = ['月', '年'];

function setPeriod(p: '月' | '年') {
  period.value = p;
}
const monthFrom = ref('2026-10');
const monthTo = ref('2026-10');
const expanded = ref<Set<string>>(new Set(['一公司']));
const checked = ref<Set<string>>(new Set(['一公司']));
const activeChild = ref('');
const querySeq = ref(0);

const mediumMeta = computed(() => MEDIUM[medium.value]);

/** 数值按介质、统计期与查询次数确定性变化，默认电 / 2026-10 与原版一致 */
const scale = computed(() => {
  const month = Number(monthFrom.value.slice(-2)) || 10;
  return mediumMeta.value.factor * (1 + (month - 10) * 0.03 + querySeq.value * 0.001);
});

interface ReportRow {
  id: number;
  company: string;
  device: string;
  work: string;
  energy: string;
  avg: string;
  coal: string;
  carbon: string;
  equiv: string;
  avgCarbon: string;
  index: string;
}

function fmt(v: number): string {
  if (!Number.isFinite(v)) return '-';
  return v.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
}

const rows = computed<ReportRow[]>(() => {
  const selected = TREE.filter(n => checked.value.has(n.name));
  const units = selected.length ? selected : TREE;
  const out: ReportRow[] = [];
  let id = 1;
  for (const u of units) {
    for (const b of BASE_ROWS) {
      const energy = b.energy * scale.value;
      const coal = b.coal * scale.value;
      out.push({
        id: id++,
        company: u.name,
        device: b.device,
        work: '0',
        energy: fmt(energy),
        avg: '-',
        coal: fmt(coal),
        carbon: '0',
        equiv: '-',
        avgCarbon: '0.00',
        index: '-'
      });
    }
  }
  return out;
});

const totals = computed(() => {
  let energy = 0;
  let coal = 0;
  for (const u of TREE.filter(n => checked.value.has(n.name)).length
    ? TREE.filter(n => checked.value.has(n.name))
    : TREE) {
    for (const b of BASE_ROWS) {
      energy += b.energy * scale.value;
      coal += b.coal * scale.value;
    }
  }
  return { energy: fmt(energy), coal: fmt(coal) };
});

const rangeLabel = computed(() => {
  const [y, m] = monthFrom.value.split('-');
  const last = new Date(Number(y), Number(m), 0).getDate();
  return `${y}-${m}-1——${y}-${m}-${last}`;
});

const tableTitle = computed(() => `${rangeLabel.value} 总用${mediumMeta.value.label}排名`);

function toggleExpand(name: string) {
  const next = new Set(expanded.value);
  if (next.has(name)) next.delete(name);
  else next.add(name);
  expanded.value = next;
}

function toggleCheck(name: string) {
  const next = new Set(checked.value);
  if (next.has(name)) next.delete(name);
  else next.add(name);
  checked.value = next;
}

function pickChild(name: string, child: string) {
  activeChild.value = `${name}/${child}`;
  if (!checked.value.has(name)) toggleCheck(name);
}

function query() {
  querySeq.value += 1;
}

const tip = ref('');
let tipTimer: ReturnType<typeof setTimeout> | null = null;
function toast(text: string) {
  tip.value = text;
  if (tipTimer) clearTimeout(tipTimer);
  tipTimer = setTimeout(() => {
    tip.value = '';
  }, 1800);
}

function csvText(): string {
  const head = COLUMNS.map(c => c.label).join(',');
  const body = rows.value.map(r =>
    [r.id, r.company, r.device, r.work, r.energy, r.avg, r.coal, r.carbon, r.equiv, r.avgCarbon, r.index].join(',')
  );
  return [head, ...body].join('\n');
}

function downloadCsv(fileName: string) {
  const blob = new Blob([`\ufeff${csvText()}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function exportData() {
  downloadCsv(`单位报表_${monthFrom.value}.csv`);
  toast(`已导出${mediumMeta.value.label}`);
}

function download() {
  downloadCsv(`单位报表_${monthFrom.value}.csv`);
  toast('已生成下载文件');
}

function printPage() {
  toast('已发送至打印');
  try {
    window.print();
  } catch {
    /* 浏览器禁用打印时仅保留操作反馈 */
  }
}
</script>

<template>
  <div class="unit-report" :data-page-title="props.title">
    <div class="ur-body">
      <!-- 左侧：单位部门 + 能源类型 + 可展开组织架构 -->
      <aside class="ur-side">
        <div class="ur-side-title">单位部门</div>
        <label class="ur-field">
          <select v-model="company" class="ur-select">
            <option>唐港股份</option>
            <option>唐山港集团</option>
            <option>第一港埠公司</option>
            <option>第二港埠公司</option>
            <option>第三港埠公司</option>
            <option>煤炭公司</option>
            <option>物业公司</option>
            <option>铁路公司</option>
            <option>港机公司</option>
          </select>
        </label>

        <div class="ur-label">能源类型</div>
        <label class="ur-field">
          <select v-model="medium" class="ur-select">
            <option value="电">电</option>
            <option value="水">水</option>
            <option value="油">油</option>
            <option value="气">气</option>
          </select>
        </label>

        <div class="ur-tree-head">单位区域筛选</div>
        <div class="ur-tree">
          <div v-for="n in TREE" :key="n.name" class="ur-node">
            <div class="ur-node-row">
              <button type="button" class="ur-arrow" @click="toggleExpand(n.name)">
                {{ expanded.has(n.name) ? '▾' : '▸' }}
              </button>
              <button
                type="button"
                class="ur-check"
                :class="{ 'is-checked': checked.has(n.name) }"
                :data-unit="n.name"
                @click="toggleCheck(n.name)"
              ></button>
              <button type="button" class="ur-node-name" @click="toggleExpand(n.name)">{{ n.name }}</button>
            </div>
            <div v-if="expanded.has(n.name)" class="ur-children">
              <button
                v-for="c in n.children"
                :key="c"
                type="button"
                class="ur-child"
                :class="{ 'is-active': activeChild === `${n.name}/${c}` }"
                @click="pickChild(n.name, c)"
              >
                <span class="ur-child-dot"></span>{{ c }}
              </button>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧：筛选 + 报表 -->
      <main class="ur-main">
        <div class="ur-toolbar">
          <div class="ur-period">
            <button
              v-for="p in PERIODS"
              :key="p"
              type="button"
              :class="['ur-period-btn', { 'is-active': period === p }]"
              @click="setPeriod(p)"
            >{{ p }}</button>
          </div>
          <span class="ur-toolbar-label">时间范围</span>
          <input v-model="monthFrom" class="ur-date" type="month" />
          <span class="ur-date-sep">至</span>
          <input v-model="monthTo" class="ur-date" type="month" />
          <button type="button" class="ur-btn ur-btn-query" @click="query">查询</button>
        </div>

        <div class="ur-export-row">
          <button type="button" class="ur-btn ur-btn-export" @click="exportData">导出{{ mediumMeta.label }}</button>
        </div>

        <div class="ur-table-title">
          <span class="ur-table-name">{{ tableTitle }}</span>
          <div class="ur-table-tools">
            <button type="button" class="ur-btn ur-btn-small" @click="download">下载</button>
            <button type="button" class="ur-btn ur-btn-small" @click="printPage">打印</button>
          </div>
        </div>

        <div class="ur-tablewrap">
          <table class="ur-table">
            <thead>
              <tr>
                <th v-for="c in COLUMNS" :key="c.key">{{ c.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in rows" :key="r.id">
                <td>{{ r.id }}</td>
                <td>{{ r.company }}</td>
                <td>{{ r.device }}</td>
                <td>{{ r.work }}</td>
                <td>{{ r.energy }}</td>
                <td>{{ r.avg }}</td>
                <td>{{ r.coal }}</td>
                <td>{{ r.carbon }}</td>
                <td>{{ r.equiv }}</td>
                <td>{{ r.avgCarbon }}</td>
                <td>{{ r.index }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="ur-total">
                <td colspan="3">以上总计</td>
                <td>-</td>
                <td>{{ totals.energy }}</td>
                <td>-</td>
                <td>{{ totals.coal }}</td>
                <td>0</td>
                <td>-</td>
                <td>0.00</td>
                <td>-</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </main>
    </div>

    <div v-if="tip" class="ur-toast">{{ tip }}</div>
  </div>
</template>

<style scoped>
.unit-report {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: calc(100vh - 180px);
  background: #0d1b2e;
  color: #dbe7ff;
  border: 1px solid #20365c;
  border-radius: 8px;
  overflow: hidden;
  font-size: 13px;
}
.ur-body {
  display: flex;
  flex: 1;
  min-height: 0;
}
.ur-side {
  flex: 0 0 232px;
  display: flex;
  flex-direction: column;
  padding: 14px 14px 10px;
  background: #0e1c31;
  border-right: 1px solid #20365c;
  min-height: 0;
}
.ur-side-title {
  color: #4da3ff;
  font-size: 14px;
  font-weight: 600;
  padding-bottom: 12px;
}
.ur-label {
  color: #8ea6cc;
  font-size: 12px;
  padding: 12px 0 6px;
}
.ur-field {
  display: block;
}
.ur-select,
.ur-date {
  width: 100%;
  height: 32px;
  padding: 0 10px;
  color: #dbe7ff;
  background: #132441;
  border: 1px solid #2c4d86;
  border-radius: 3px;
  outline: none;
  font-size: 12px;
}
.ur-select:focus,
.ur-date:focus {
  border-color: #3b9dff;
}
.ur-tree-head {
  color: #8ea6cc;
  font-size: 12px;
  padding: 16px 0 8px;
  border-bottom: 1px solid #1b2c4a;
}
.ur-tree {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-top: 8px;
}
.ur-node-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 2px;
}
.ur-arrow {
  width: 14px;
  height: 18px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #6f8db8;
  font-size: 11px;
  cursor: pointer;
}
.ur-arrow:hover {
  color: #7fd4ff;
}
.ur-check {
  width: 13px;
  height: 13px;
  flex: none;
  padding: 0;
  border: 1px solid #6f8db8;
  border-radius: 2px;
  background: #f2f6ff;
  cursor: pointer;
}
.ur-check.is-checked {
  background: #3b9dff;
  border-color: #3b9dff;
  box-shadow: inset 0 0 0 2px #132441;
}
.ur-node-name {
  flex: 1;
  padding: 0;
  border: 0;
  background: transparent;
  color: #c8d6ea;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.ur-node-name:hover {
  color: #7fd4ff;
}
.ur-children {
  padding: 2px 0 4px 26px;
}
.ur-child {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 4px 4px;
  border: 0;
  background: transparent;
  color: #9db2d2;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.ur-child:hover,
.ur-child.is-active {
  color: #7fd4ff;
  background: rgba(59, 157, 255, 0.1);
  border-radius: 3px;
}
.ur-child-dot {
  width: 5px;
  height: 5px;
  flex: none;
  border-radius: 50%;
  background: #3b9dff;
}
.ur-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 14px 16px 16px;
}
.ur-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid #1b2c4a;
}
.ur-period {
  display: flex;
  align-items: center;
  gap: 4px;
}
.ur-period-btn {
  min-width: 34px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 3px;
  background: transparent;
  color: #8ea6cc;
  font-size: 12px;
  cursor: pointer;
}
.ur-period-btn.is-active {
  background: #2f6bff;
  color: #fff;
}
.ur-toolbar-label {
  color: #8ea6cc;
  font-size: 12px;
}
.ur-date {
  width: 150px;
  height: 28px;
}
.ur-date-sep {
  color: #8ea6cc;
  font-size: 12px;
}
.ur-btn {
  border: 0;
  border-radius: 3px;
  background: #2f6bff;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.ur-btn:hover {
  background: #3b9dff;
}
.ur-btn-query {
  height: 28px;
  padding: 0 18px;
}
.ur-export-row {
  padding: 12px 0;
}
.ur-btn-export {
  height: 28px;
  padding: 0 16px;
}
.ur-table-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
}
.ur-table-name {
  color: #dbe7ff;
  font-size: 12px;
}
.ur-table-tools {
  display: flex;
  gap: 8px;
}
.ur-btn-small {
  height: 24px;
  padding: 0 13px;
}
.ur-tablewrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: 1px solid #20365c;
}
.ur-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}
.ur-table thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 10px 10px;
  background: #2f6bff;
  color: #fff;
  font-weight: 500;
  text-align: center;
  border-right: 1px solid rgba(255, 255, 255, 0.18);
}
.ur-table tbody td {
  padding: 9px 10px;
  color: #c8d6ea;
  text-align: center;
  border-right: 1px solid #1b2c4a;
  border-bottom: 1px solid #1b2c4a;
}
.ur-table tbody tr:nth-child(even) {
  background: rgba(19, 36, 65, 0.55);
}
.ur-table tfoot td {
  padding: 10px 10px;
  color: #7fd4ff;
  font-weight: 600;
  text-align: center;
  background: #101f38;
  border-top: 1px solid #2c4d86;
}
.ur-toast {
  position: absolute;
  right: 20px;
  top: 16px;
  padding: 8px 16px;
  background: #132441;
  border: 1px solid #3b9dff;
  border-radius: 4px;
  color: #7fd4ff;
  font-size: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
</style>
