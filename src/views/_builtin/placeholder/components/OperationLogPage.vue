<script setup lang="ts">
import { computed, ref } from 'vue';
import { buildLogs, LOG_MODULES, LOG_ACTIONS, type OpLog } from '@/data/system-pages';

defineOptions({ name: 'OperationLogPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const refresh = ref(0);
const keyword = ref('');
const moduleFilter = ref('全部模块');
const actionFilter = ref('全部操作');
const resultFilter = ref<'全部' | '成功' | '失败'>('全部');
const page = ref(1);
const pageSize = 14;

function fmt(n: number): string {
  return Number(n || 0).toLocaleString('zh-CN');
}

const logs = computed<OpLog[]>(() => buildLogs(year.value, month.value, refresh.value));

const filtered = computed<OpLog[]>(() => {
  const kw = keyword.value.trim();
  return logs.value.filter(l => {
    if (moduleFilter.value !== '全部模块' && l.module !== moduleFilter.value) return false;
    if (actionFilter.value !== '全部操作' && l.action !== actionFilter.value) return false;
    if (resultFilter.value !== '全部' && l.result !== resultFilter.value) return false;
    if (kw && !l.operator.includes(kw) && !l.detail.includes(kw) && !l.ip.includes(kw)) return false;
    return true;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize));

const stats = computed(() => {
  const all = logs.value;
  return {
    total: all.length,
    success: all.filter(l => l.result === '成功').length,
    failed: all.filter(l => l.result === '失败').length,
    avgCost: Math.round(all.reduce((s, l) => s + l.cost, 0) / (all.length || 1))
  };
});

function changePage(delta: number) {
  page.value = Math.min(totalPages.value, Math.max(1, page.value + delta));
}
function resetFilter() {
  keyword.value = '';
  moduleFilter.value = '全部模块';
  actionFilter.value = '全部操作';
  resultFilter.value = '全部';
  page.value = 1;
}
function onSelectPeriod(e: Event) {
  const m = String((e.target as HTMLSelectElement).value).match(/(\d+)\s*年\s*(\d+)\s*月/);
  if (m) { year.value = Number(m[1]); month.value = Number(m[2]); page.value = 1; }
}

function exportCsv() {
  const head = ['序号', '操作时间', '操作人', '所属组织', '操作模块', '操作类型', '操作内容', 'IP 地址', '结果', '耗时(ms)'];
  const lines = filtered.value.map((l, i) => [i + 1, l.time, l.operator, l.org, l.module, l.action, l.detail, l.ip, l.result, l.cost].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '操作日志.csv';
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="sy-page">
    <div class="sy-toolbar">
      <span class="sy-label">统计期</span>
      <select class="sy-select" :value="`${year} 年 ${month} 月`" @change="onSelectPeriod">
        <option v-for="o in [year + ' 年 ' + (month - 1 > 0 ? month - 1 : 12) + ' 月', year + ' 年 ' + month + ' 月']" :key="o" :value="o">{{ o }}</option>
      </select>
      <span class="sy-label">模块</span>
      <select v-model="moduleFilter" class="sy-select">
        <option value="全部模块">全部模块</option>
        <option v-for="m in LOG_MODULES" :key="m" :value="m">{{ m }}</option>
      </select>
      <span class="sy-label">操作类型</span>
      <select v-model="actionFilter" class="sy-select">
        <option value="全部操作">全部操作</option>
        <option v-for="a in LOG_ACTIONS" :key="a" :value="a">{{ a }}</option>
      </select>
      <span class="sy-label">结果</span>
      <select v-model="resultFilter" class="sy-select">
        <option value="全部">全部结果</option>
        <option value="成功">成功</option>
        <option value="失败">失败</option>
      </select>
      <input v-model="keyword" class="sy-input" type="text" placeholder="操作人 / 内容 / IP" />
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="resetFilter">重置</button>
        <button type="button" class="sy-btn is-primary" @click="exportCsv">导出日志</button>
      </div>
      <span class="sy-current">{{ title }} · 全模块操作留痕、可追溯与审计</span>
    </div>

    <div class="sy-tabs">
      <button type="button" class="sy-tab" :class="{ 'is-active': resultFilter === '全部' }" @click="resultFilter = '全部'">全部结果</button>
      <button type="button" class="sy-tab" :class="{ 'is-active': resultFilter === '成功' }" @click="resultFilter = '成功'">成功</button>
      <button type="button" class="sy-tab" :class="{ 'is-active': resultFilter === '失败' }" @click="resultFilter = '失败'">失败</button>
      <span class="sy-scope">共 {{ filtered.length }} 条 · 第 {{ page }} / {{ totalPages }} 页</span>
    </div>

    <div class="sy-kpis">
      <div class="sy-kpi">
        <span class="sy-kpi-label">日志总数</span>
        <strong class="sy-kpi-value">{{ fmt(stats.total) }}<i>条</i></strong>
      </div>
      <div class="sy-kpi is-ok">
        <span class="sy-kpi-label">成功操作</span>
        <strong class="sy-kpi-value is-ok">{{ fmt(stats.success) }}<i>条</i></strong>
      </div>
      <div class="sy-kpi is-warn">
        <span class="sy-kpi-label">异常操作</span>
        <strong class="sy-kpi-value is-warn">{{ fmt(stats.failed) }}<i>条</i></strong>
      </div>
      <div class="sy-kpi">
        <span class="sy-kpi-label">平均响应</span>
        <strong class="sy-kpi-value">{{ fmt(stats.avgCost) }}<i>ms</i></strong>
      </div>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-tablewrap">
          <table class="sy-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>操作时间</th>
                <th>操作人</th>
                <th>所属组织</th>
                <th>操作模块</th>
                <th>操作类型</th>
                <th>操作内容</th>
                <th>IP 地址</th>
                <th>结果</th>
                <th class="is-num">耗时 (ms)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(l, i) in paged" :key="l.id" :class="{ 'is-off': l.result === '失败' }">
                <td class="is-idx">{{ (page - 1) * pageSize + i + 1 }}</td>
                <td class="sy-mono">{{ l.time }}</td>
                <td class="sy-name">{{ l.operator }}</td>
                <td>{{ l.org }}</td>
                <td><span class="sy-tag">{{ l.module }}</span></td>
                <td>{{ l.action }}</td>
                <td>{{ l.detail }}</td>
                <td class="sy-mono">{{ l.ip }}</td>
                <td><span class="sy-status" :class="{ 'is-warn': l.result === '失败' }">{{ l.result }}</span></td>
                <td class="is-num">{{ l.cost }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="sy-pager">
          <button type="button" class="sy-btn" @click="changePage(-1)">上一页</button>
          <span>第 <b>{{ page }}</b> / {{ totalPages }} 页 · 共 <b>{{ filtered.length }}</b> 条</span>
          <button type="button" class="sy-btn" @click="changePage(1)">下一页</button>
        </div>
      </div>
    </div>

    <div class="sy-statbar">
      <span class="sy-stat-title">日志汇总</span>
      <span class="sy-stat-item">成功 <b class="is-ok">{{ stats.success }}</b></span>
      <span class="sy-stat-item">失败 <b class="is-warn">{{ stats.failed }}</b></span>
      <span class="sy-stat-item">成功率 <b>{{ Math.round((stats.success / (stats.total || 1)) * 1000) / 10 }}</b>%</span>
      <span class="sy-stat-item">覆盖 <b>{{ LOG_MODULES.length }}</b> 个模块 · <b>{{ LOG_ACTIONS.length }}</b> 类操作</span>
      <span class="sy-stat-total">{{ title }} · {{ year }} 年 {{ month }} 月</span>
    </div>
  </div>
</template>
