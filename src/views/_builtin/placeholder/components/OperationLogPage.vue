<script setup lang="ts">
import { computed, ref } from 'vue';
import { LOG_MODULES, LOG_ACTIONS, logStore, type OpLog } from '@/data/system-pages';

defineOptions({ name: 'OperationLogPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const dateFrom = ref('');
const dateTo = ref('');
const keyword = ref('');
const moduleFilter = ref('全部模块');
const actionFilter = ref('全部操作');
const resultFilter = ref('全部');
const page = ref(1);
const pageSize = 14;
const detailLog = ref<OpLog | null>(null);
const toast = ref('');

const filtered = computed<OpLog[]>(() => {
  const kw = keyword.value.trim().toLowerCase();
  return logStore.list.filter(l => {
    const day = l.time.slice(0, 10);
    if (dateFrom.value && day < dateFrom.value) return false;
    if (dateTo.value && day > dateTo.value) return false;
    if (moduleFilter.value !== '全部模块' && l.module !== moduleFilter.value) return false;
    if (actionFilter.value !== '全部操作' && l.action !== actionFilter.value) return false;
    if (resultFilter.value !== '全部' && l.result !== resultFilter.value) return false;
    if (kw && !l.operator.toLowerCase().includes(kw) && !l.detail.toLowerCase().includes(kw) && !l.ip.includes(kw)) return false;
    return true;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize));
const stats = computed(() => ({
  total: logStore.list.length,
  success: logStore.list.filter(l => l.result === '成功').length,
  failed: logStore.list.filter(l => l.result === '失败').length
}));

function changePage(delta: number) {
  page.value = Math.min(totalPages.value, Math.max(1, page.value + delta));
}
function applyFilter() {
  page.value = 1;
  toast.value = `已查询到 ${filtered.value.length} 条日志`;
  window.setTimeout(() => { toast.value = ''; }, 3000);
}
function resetFilter() {
  dateFrom.value = '';
  dateTo.value = '';
  keyword.value = '';
  moduleFilter.value = '全部模块';
  actionFilter.value = '全部操作';
  resultFilter.value = '全部';
  page.value = 1;
  toast.value = '';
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
    <div class="sy-toolbar is-config">
      <span class="sy-label">操作日期</span>
      <input v-model="dateFrom" class="sy-select" type="date" data-field="dateFrom" />
      <span class="sy-label">至</span>
      <input v-model="dateTo" class="sy-select" type="date" data-field="dateTo" />
      <span class="sy-label">模块</span>
      <select v-model="moduleFilter" class="sy-select" data-field="module">
        <option value="全部模块">全部模块</option>
        <option v-for="m in LOG_MODULES" :key="m" :value="m">{{ m }}</option>
      </select>
      <span class="sy-label">操作类型</span>
      <select v-model="actionFilter" class="sy-select" data-field="action">
        <option value="全部操作">全部操作</option>
        <option v-for="a in LOG_ACTIONS" :key="a" :value="a">{{ a }}</option>
      </select>
      <span class="sy-label">结果</span>
      <select v-model="resultFilter" class="sy-select" data-field="result">
        <option value="全部">全部结果</option>
        <option value="成功">成功</option>
        <option value="失败">失败</option>
      </select>
      <input v-model="keyword" class="sy-input" type="text" placeholder="操作人 / 内容 / IP" />
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="applyFilter">查询</button>
        <button type="button" class="sy-btn" @click="resetFilter">重置</button>
        <button type="button" class="sy-btn is-primary" @click="exportCsv">导出日志</button>
      </div>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-subbar">
          <span class="sy-subbar-title">操作记录</span>
          <span class="sy-subbar-path">共 {{ filtered.length }} 条 · 第 {{ page }} / {{ totalPages }} 页</span>
          <div class="sy-actions"><span v-if="toast" class="sy-toast">{{ toast }}</span></div>
        </div>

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
                <th>操作</th>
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
                <td><button type="button" class="sy-link" @click="detailLog = l">详情</button></td>
              </tr>
              <tr v-if="paged.length === 0"><td colspan="11" class="sy-empty">没有符合条件的操作记录</td></tr>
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

    <div class="sy-mini">
      <span>日志总数 <b>{{ stats.total }}</b></span>
      <span>成功 <b>{{ stats.success }}</b></span>
      <span>失败 <b>{{ stats.failed }}</b></span>
      <span>覆盖 <b>{{ LOG_MODULES.length }}</b> 个模块 · <b>{{ LOG_ACTIONS.length }}</b> 类操作</span>
      <span class="is-right">按操作时间倒序留痕</span>
    </div>

    <div v-if="detailLog" class="sy-modal" @click.self="detailLog = null">
      <div class="sy-dialog">
        <div class="sy-dialog-head">
          <span>操作日志详情 · {{ detailLog.id }}</span>
          <button type="button" class="sy-dialog-close" @click="detailLog = null">×</button>
        </div>
        <div class="sy-dialog-body">
          <dl class="sy-detail-grid">
            <dt>操作时间</dt><dd class="sy-mono">{{ detailLog.time }}</dd>
            <dt>操作人</dt><dd>{{ detailLog.operator }}</dd>
            <dt>所属组织</dt><dd>{{ detailLog.org }}</dd>
            <dt>操作模块</dt><dd>{{ detailLog.module }}</dd>
            <dt>操作类型</dt><dd>{{ detailLog.action }}</dd>
            <dt>操作内容</dt><dd>{{ detailLog.detail }}</dd>
            <dt>IP 地址</dt><dd class="sy-mono">{{ detailLog.ip }}</dd>
            <dt>客户端</dt><dd>{{ detailLog.agent }}</dd>
            <dt>执行结果</dt><dd>{{ detailLog.result }}</dd>
            <dt>耗时</dt><dd>{{ detailLog.cost }} ms</dd>
          </dl>
        </div>
        <div class="sy-dialog-foot">
          <button type="button" class="sy-btn is-primary" @click="detailLog = null">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>
