<script setup lang="ts">
import { computed, ref } from 'vue';

defineOptions({ name: 'ReportTemplatePage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

type MediumKey = 'elec' | 'water' | 'work' | 'oil' | 'gas';
type PeriodKey = 'share' | 'day' | 'month' | 'year' | 'base';

interface TreeNode {
  name: string;
  children: string[];
}

interface MediumConfig {
  label: string;
  unit: string;
  tree: TreeNode[];
  device: string;
  meter: string;
  periods: Array<{ key: PeriodKey; label: string }>;
}

const SHARE_PERIODS: Array<{ key: PeriodKey; label: string }> = [
  { key: 'share', label: '分时报表' },
  { key: 'day', label: '日报表' },
  { key: 'month', label: '月报表' },
  { key: 'year', label: '年报表' },
  { key: 'base', label: '表底数据' }
];
const PLAIN_PERIODS: Array<{ key: PeriodKey; label: string }> = [
  { key: 'share', label: '分时报表' },
  { key: 'day', label: '日报表' },
  { key: 'month', label: '月报表' },
  { key: 'year', label: '年报表' }
];

const MEDIA: Record<MediumKey, MediumConfig> = {
  elec: {
    label: '用电报表',
    unit: 'kWh',
    device: '门机',
    meter: '16#变电所',
    periods: SHARE_PERIODS,
    tree: [
      { name: '一公司', children: ['16#变电所', '17#变电所', '18#变电所', '门机', '照明'] },
      { name: '二公司', children: ['1#变电所', '2#变电所', '门机', '照明'] },
      { name: '三公司', children: ['3#变电所', '门机', '照明'] },
      { name: '矿石', children: ['卸船机', '皮带机', '堆场照明'] },
      { name: '煤炭', children: ['翻车机', '皮带机', '办公用电'] },
      { name: '专煤', children: ['装船机', '取料机', '辅助生产'] },
      { name: '铁路公司', children: ['信号楼', '机车整备', '办公用电'] },
      { name: '液化', children: ['罐区', '泵房', '办公用电'] },
      { name: '亦供', children: ['转供计量', '办公用电'] },
      { name: '物业', children: ['办公楼', '公共照明', '食堂'] },
      { name: '港机公司', children: ['维修车间', '门机', '办公用电'] },
      { name: '矿三', children: ['装卸班组', '照明用电'] },
      { name: '矿石一货栈', children: ['1#表计', '2#表计'] },
      { name: '矿石二货栈', children: ['1#表计', '2#表计'] },
      { name: '矿石三货栈', children: ['1#表计', '2#表计'] },
      { name: '矿石四货栈', children: ['1#表计', '2#表计'] },
      { name: '矿石五货栈', children: ['1#表计', '2#表计'] },
      { name: '矿石装车楼', children: ['装车线', '照明'] }
    ]
  },
  water: {
    label: '用水报表',
    unit: 'm³',
    device: '水表',
    meter: '自来水',
    periods: PLAIN_PERIODS,
    tree: [
      { name: '矿石', children: ['自来水', '供水保障中心水表手动录入', '供水科值班室', '1#变电所', '2#变电所', '30KV站', '18中心变', '北京金楼1#—4#所总表', '供电实训基地', '250方污水处理站'] },
      { name: '安保中心', children: ['安保中心水表手动录入', '1#门岗卫生间', '2#门岗卫生间', '3#门岗卫生间', '消防队北侧路北材料库南', '19#门港停车场南侧绿地'] },
      { name: '二公司', children: ['14#变电所（南变）', '12#位候工楼西北角井内', '综合办公', '码头照明'] },
      { name: '一公司', children: ['大冶西办公', '大冶东照明', '老变区办公', '老变区照明'] },
      { name: '三公司', children: ['综合办公', '泊位照明', '装卸班组'] },
      { name: '煤炭', children: ['翻车机', '堆场喷淋', '办公用水'] },
      { name: '物业', children: ['办公楼', '公共卫生间', '食堂'] }
    ]
  },
  work: {
    label: '作业量报表',
    unit: 't',
    device: '设备',
    meter: '作业量',
    periods: PLAIN_PERIODS,
    tree: [
      { name: '专煤', children: ['卸船机', '装船机', '装车线', '卸车线', '取料机', '堆取料机', '高杆灯', '喷枪', '办公楼等'] },
      { name: '一公司', children: ['门机', '岸桥', '场桥', '叉车'] },
      { name: '二公司', children: ['门机', '岸桥', '皮带机'] },
      { name: '三公司', children: ['门机', '装船机'] },
      { name: '矿石', children: ['卸船机', '皮带机', '堆取料机'] },
      { name: '煤炭', children: ['翻车机', '装船机', '皮带机'] }
    ]
  },
  oil: {
    label: '用油报表',
    unit: 'L',
    device: '车辆',
    meter: '加油量',
    periods: PLAIN_PERIODS,
    tree: [
      { name: '一公司', children: ['1#装载机', '2#装载机', '3#自卸车', '4#自卸车'] },
      { name: '二公司', children: ['1#叉车', '2#叉车', '3#牵引车'] },
      { name: '三公司', children: ['1#装载机', '2#自卸车'] },
      { name: '矿石', children: ['1#装载机', '2#装载机', '推土机'] },
      { name: '煤炭', children: ['1#叉车', '2#牵引车'] },
      { name: '铁路公司', children: ['内燃机车', '轨道车'] }
    ]
  },
  gas: {
    label: '用气报表',
    unit: 'm³',
    device: '燃气表',
    meter: '用气量',
    periods: PLAIN_PERIODS,
    tree: [
      { name: '一公司', children: ['食堂', '锅炉房', '办公采暖'] },
      { name: '二公司', children: ['食堂', '锅炉房'] },
      { name: '三公司', children: ['食堂', '采暖'] },
      { name: '物业', children: ['机关食堂', '浴池', '采暖锅炉'] },
      { name: '液化', children: ['罐区', '泵房'] }
    ]
  }
};

const MEDIUM_KEYS: MediumKey[] = ['elec', 'water', 'work', 'oil', 'gas'];

const medium = ref<MediumKey>('elec');
const period = ref<PeriodKey>('share');
const company = ref('唐港股份');
const date = ref('2026-10-07');
const querySeq = ref(0);
const expanded = ref<Set<string>>(new Set(['一公司']));
const checked = ref<Set<string>>(new Set(['一公司']));
const activeChild = ref('');

const meta = computed(() => MEDIA[medium.value]);
const periods = computed(() => meta.value.periods);

/** 周期列：分时按所选日期的 24 小时，日报/表底按逐日 1~31，月报按 1~12，年报按近 5 年 */
const columns = computed(() => {
  const p = period.value;
  if (p === 'share') return Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
  if (p === 'month') return Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
  if (p === 'year') return ['2022', '2023', '2024', '2025', '2026'];
  return Array.from({ length: 31 }, (_, i) => `${i + 1}日`);
});

function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function num(seed: string): number {
  const h = hash32(seed);
  if (period.value === 'base') return 120000 + (h % 90000);
  if (period.value === 'year') return Math.round((200 + (h % 8000)) / 10) / 10;
  const v = (h % 9800) / 100;
  return h % 7 === 0 ? 0 : Math.round(v * 100) / 100;
}

interface Row {
  unit: string;
  device: string;
  meter: string;
  values: number[];
}

const rows = computed<Row[]>(() => {
  const selected = meta.value.tree.filter(n => checked.value.has(n.name));
  const nodes = selected.length ? selected : meta.value.tree.slice(0, 4);
  const out: Row[] = [];
  for (const n of nodes) {
    const children = n.children.slice(0, 5);
    for (const c of children) {
      const values = columns.value.map((_, i) =>
        num(`${medium.value}|${period.value}|${date.value}|${querySeq.value}|${n.name}|${c}|${i}`)
      );
      out.push({ unit: n.name, device: meta.value.device, meter: c, values });
    }
  }
  return out;
});

const totals = computed(() =>
  columns.value.map((_, i) => Math.round(rows.value.reduce((s, r) => s + r.values[i], 0) * 100) / 100)
);

function fmt(v: number): string {
  return v.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
}

function setMedium(k: MediumKey) {
  medium.value = k;
  period.value = 'share';
  const first = MEDIA[k].tree[0]?.name;
  expanded.value = new Set(first ? [first] : []);
  checked.value = new Set(first ? [first] : []);
  activeChild.value = '';
}

function setPeriod(k: PeriodKey) {
  period.value = k;
}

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
  const head = ['单位', '设备类型', '表计名称', ...columns.value].join(',');
  const body = rows.value.map(r => [r.unit, r.device, r.meter, ...r.values].join(','));
  const foot = ['以上总计', '', '', ...totals.value].join(',');
  return [head, ...body, foot].join('\n');
}

function download() {
  const blob = new Blob([`\ufeff${csvText()}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${meta.value.label}_${period.value}_${date.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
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
  <div class="report-tpl" :data-page-title="props.title">
    <div class="rt-medium-row">
      <button
        v-for="k in MEDIUM_KEYS"
        :key="k"
        type="button"
        class="rt-medium-tab"
        :class="{ 'is-active': medium === k }"
        :data-medium="MEDIA[k].label"
        @click="setMedium(k)"
      >{{ MEDIA[k].label }}</button>
    </div>

    <div class="rt-body">
      <aside class="rt-side">
        <div class="rt-side-caption">报表类型：<span>分项报表</span></div>
        <label class="rt-field">
          <select v-model="company" class="rt-select">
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

        <div class="rt-tree-head">分类能耗</div>
        <div class="rt-tree">
          <div v-for="n in meta.tree" :key="n.name" class="rt-node">
            <div class="rt-node-row">
              <button type="button" class="rt-arrow" @click="toggleExpand(n.name)">
                {{ expanded.has(n.name) ? '▾' : '▸' }}
              </button>
              <button
                type="button"
                class="rt-check"
                :class="{ 'is-checked': checked.has(n.name) }"
                :data-unit="n.name"
                @click="toggleCheck(n.name)"
              ></button>
              <button type="button" class="rt-node-name" @click="toggleExpand(n.name)">{{ n.name }}</button>
            </div>
            <div v-if="expanded.has(n.name)" class="rt-children">
              <button
                v-for="c in n.children"
                :key="c"
                type="button"
                class="rt-child"
                :class="{ 'is-active': activeChild === `${n.name}/${c}` }"
                @click="pickChild(n.name, c)"
              >
                <span class="rt-child-dot"></span>{{ c }}
              </button>
            </div>
          </div>
        </div>
      </aside>

      <main class="rt-main">
        <div class="rt-period-row">
          <button
            v-for="p in periods"
            :key="p.key"
            type="button"
            class="rt-period-tab"
            :class="{ 'is-active': period === p.key }"
            :data-period="p.key"
            @click="setPeriod(p.key)"
          >{{ p.label }}</button>
        </div>

        <div class="rt-toolbar">
          <span class="rt-label">选择日期：</span>
          <input v-model="date" class="rt-date" type="date" />
          <button type="button" class="rt-btn rt-btn-query" @click="query">查询</button>
          <span class="rt-unit-label">单位：{{ meta.unit }}</span>
          <div class="rt-tools">
            <button type="button" class="rt-btn" @click="download">下载</button>
            <button type="button" class="rt-btn" @click="printPage">打印</button>
          </div>
        </div>

        <div class="rt-tablewrap">
          <table class="rt-table">
            <thead>
              <tr>
                <th class="rt-fixed-head">单位</th>
                <th class="rt-fixed-head">设备类型</th>
                <th class="rt-fixed-head">表计名称</th>
                <th v-for="(c, i) in columns" :key="i">{{ c }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, ri) in rows" :key="`${r.unit}-${r.meter}-${ri}`">
                <td>{{ r.unit }}</td>
                <td>{{ r.device }}</td>
                <td class="rt-meter">{{ r.meter }}</td>
                <td v-for="(v, i) in r.values" :key="i" class="rt-num">{{ fmt(v) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="rt-total">
                <td colspan="3">以上总计</td>
                <td v-for="(v, i) in totals" :key="i" class="rt-num">{{ fmt(v) }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </main>
    </div>

    <div v-if="tip" class="rt-toast">{{ tip }}</div>
  </div>
</template>

<style scoped>
.report-tpl {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: calc(100vh - 180px);
  background: #0b1526;
  color: #dbe7ff;
  border: 1px solid #1e3358;
  border-radius: 6px;
  overflow: hidden;
  font-size: 12px;
}
.rt-medium-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #0e1b31;
  border-bottom: 1px solid #1e3358;
}
.rt-medium-tab,
.rt-period-tab {
  height: 24px;
  padding: 0 16px;
  border: 1px solid #24406e;
  border-radius: 3px;
  background: #152742;
  color: #9db6dc;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.rt-medium-tab:hover,
.rt-period-tab:hover {
  color: #bfe0ff;
  border-color: #3b7fdc;
}
.rt-medium-tab.is-active,
.rt-period-tab.is-active {
  background: #2f6bff;
  border-color: #2f6bff;
  color: #fff;
}
.rt-body {
  display: flex;
  flex: 1;
  min-height: 0;
}
.rt-side {
  flex: 0 0 218px;
  display: flex;
  flex-direction: column;
  padding: 12px 12px 8px;
  background: #0d1a2f;
  border-right: 1px solid #1e3358;
  min-height: 0;
}
.rt-side-caption {
  color: #8ea6cc;
  font-size: 12px;
  padding-bottom: 8px;
}
.rt-side-caption span {
  color: #dbe7ff;
}
.rt-select,
.rt-date {
  height: 28px;
  padding: 0 8px;
  color: #dbe7ff;
  background: #132441;
  border: 1px solid #2c4d86;
  border-radius: 3px;
  outline: none;
  font-size: 12px;
}
.rt-select {
  width: 100%;
}
.rt-select:focus,
.rt-date:focus {
  border-color: #3b9dff;
}
.rt-tree-head {
  color: #4da3ff;
  font-size: 12px;
  font-weight: 600;
  padding: 14px 0 8px;
  border-bottom: 1px solid #1b2c4a;
}
.rt-tree {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-top: 6px;
}
.rt-node-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 2px;
}
.rt-arrow {
  width: 13px;
  height: 17px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #6f8db8;
  font-size: 11px;
  cursor: pointer;
}
.rt-arrow:hover {
  color: #7fd4ff;
}
.rt-check {
  width: 12px;
  height: 12px;
  flex: none;
  padding: 0;
  border: 1px solid #6f8db8;
  border-radius: 2px;
  background: #f2f6ff;
  cursor: pointer;
}
.rt-check.is-checked {
  background: #3b9dff;
  border-color: #3b9dff;
  box-shadow: inset 0 0 0 2px #132441;
}
.rt-node-name {
  flex: 1;
  padding: 0;
  border: 0;
  background: transparent;
  color: #c8d6ea;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.rt-node-name:hover {
  color: #7fd4ff;
}
.rt-children {
  padding: 2px 0 4px 24px;
}
.rt-child {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 3px 4px;
  border: 0;
  background: transparent;
  color: #9db2d2;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.rt-child:hover,
.rt-child.is-active {
  color: #7fd4ff;
  background: rgba(59, 157, 255, 0.1);
  border-radius: 3px;
}
.rt-child-dot {
  width: 4px;
  height: 4px;
  flex: none;
  border-radius: 50%;
  background: #3b9dff;
}
.rt-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 10px 14px 14px;
}
.rt-period-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid #1b2c4a;
}
.rt-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
}
.rt-label,
.rt-unit-label {
  color: #8ea6cc;
  font-size: 12px;
  white-space: nowrap;
}
.rt-unit-label {
  margin-left: 10px;
  color: #6f8db8;
}
.rt-date {
  width: 148px;
}
.rt-btn {
  height: 26px;
  padding: 0 14px;
  border: 0;
  border-radius: 3px;
  background: #2f6bff;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.rt-btn:hover {
  background: #3b9dff;
}
.rt-tools {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.rt-tablewrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: 1px solid #20365c;
}
.rt-table {
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}
.rt-table thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  min-width: 62px;
  padding: 8px 10px;
  background: #2f6bff;
  color: #fff;
  font-weight: 500;
  text-align: center;
  border-right: 1px solid rgba(255, 255, 255, 0.18);
}
.rt-table thead th.rt-fixed-head {
  position: sticky;
  left: 0;
  z-index: 3;
  min-width: 78px;
  background: #2455d6;
}
.rt-table thead th.rt-fixed-head:nth-child(2) {
  left: 78px;
}
.rt-table thead th.rt-fixed-head:nth-child(3) {
  left: 156px;
  min-width: 168px;
}
.rt-table tbody td {
  padding: 7px 10px;
  color: #c8d6ea;
  text-align: center;
  border-right: 1px solid #1b2c4a;
  border-bottom: 1px solid #1b2c4a;
}
.rt-table tbody tr:nth-child(even) {
  background: rgba(19, 36, 65, 0.55);
}
.rt-table tbody td.rt-meter {
  text-align: left;
  min-width: 168px;
}
.rt-table td.rt-num {
  font-variant-numeric: tabular-nums;
}
.rt-table tfoot td {
  position: sticky;
  bottom: 0;
  z-index: 2;
  padding: 8px 10px;
  color: #7fd4ff;
  font-weight: 600;
  text-align: center;
  background: #101f38;
  border-top: 1px solid #2c4d86;
  border-right: 1px solid #1b2c4a;
}
.rt-toast {
  position: absolute;
  right: 20px;
  top: 52px;
  padding: 8px 16px;
  background: #132441;
  border: 1px solid #3b9dff;
  border-radius: 4px;
  color: #7fd4ff;
  font-size: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
</style>
