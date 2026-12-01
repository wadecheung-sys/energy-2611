<template>
  <el-dialog title="定制化能耗报表" :visible.sync="visible" width="94%" top="4vh" custom-class="up-dialog custom-report-dialog" :close-on-click-modal="false">
    <div class="custom-report">
      <div class="custom-report-tip">选择数据源、统计周期和指标，保存为模板后可复用；导出内容与当前预览一致。</div>
      <div class="custom-report-tools">
        <el-select v-model="source" size="small" style="width:160px" @change="sourceChanged">
          <el-option v-for="s in sources" :key="s.key" :label="s.label" :value="s.key"></el-option>
        </el-select>
        <el-radio-group v-model="ptype" size="small" @change="load(true)">
          <el-radio-button v-for="p in periods" :key="p.value" :label="p.value">{{ p.label }}</el-radio-button>
        </el-radio-group>
        <el-select v-model="templateId" size="small" clearable filterable placeholder="选择已保存模板" style="width:210px" @change="applyTemplate">
          <el-option v-for="t in templates" :key="t.id" :label="t.name" :value="t.id"></el-option>
        </el-select>
        <el-input v-model="keyword" size="small" clearable placeholder="筛选当前对象" style="width:170px"></el-input>
      </div>

      <div class="custom-report-metrics">
        <span class="metric-label">展示指标</span>
        <el-checkbox-group v-model="selectedMetrics">
          <el-checkbox v-for="m in config.metrics || []" :key="m.key" :label="m.key">{{ m.label }}<span v-if="m.unit" class="metric-unit">（{{ m.unit }}）</span></el-checkbox>
        </el-checkbox-group>
      </div>

      <div class="custom-report-template">
        <el-input v-model="templateName" size="small" maxlength="40" show-word-limit placeholder="输入模板名称" style="width:260px"></el-input>
        <el-button size="small" type="primary" :disabled="!selectedMetrics.length" @click="saveTemplate">保存模板</el-button>
        <el-button size="small" :disabled="!templateId" @click="deleteTemplate">删除模板</el-button>
        <span class="custom-report-count">当前 {{ filteredRows.length }} 条记录 · {{ selectedMetrics.length }} 项指标</span>
        <el-button size="small" icon="el-icon-download" :disabled="!selectedMetrics.length || !filteredRows.length" @click="exportCsv">导出当前报表</el-button>
      </div>

      <el-table v-loading="loading" :data="filteredRows" class="up-el-table" size="small" max-height="470" style="width:100%;margin-top:12px">
        <el-table-column type="index" label="序号" width="60" fixed></el-table-column>
        <el-table-column :prop="config.nameKey || 'name'" :label="config.nameLabel || '对象'" min-width="140" fixed></el-table-column>
        <el-table-column v-for="c in columns" :key="c.key" :prop="c.key" :label="c.unit ? c.label + '（' + c.unit + '）' : c.label" :min-width="c.key === 'carbonBasis' ? 250 : 140" show-overflow-tooltip></el-table-column>
        <el-table-column v-if="!columns.length" label="提示" min-width="180"><template>请至少选择一项展示指标</template></el-table-column>
      </el-table>
    </div>
  </el-dialog>
</template>

<script>
const PT = [{ value: 'day', label: '日' }, { value: 'month', label: '月' }, { value: 'year', label: '年' }]
export default {
  name: 'CustomReport',
  data () {
    return {
      visible: false, loading: false, source: 'company', ptype: 'month', rows: [], config: { metrics: [] }, sources: [],
      selectedMetrics: [], templates: [], templateId: '', templateName: '', keyword: ''
    }
  },
  computed: {
    periods () { const allowed = this.config.periods || ['day', 'month', 'year']; return PT.filter((p) => allowed.indexOf(p.value) > -1) },
    columns () { return (this.config.metrics || []).filter((m) => this.selectedMetrics.indexOf(m.key) > -1) },
    filteredRows () {
      const key = this.config.nameKey || 'name'; const word = String(this.keyword || '').trim().toLowerCase()
      return word ? this.rows.filter((r) => String(r[key] || '').toLowerCase().indexOf(word) > -1) : this.rows
    }
  },
  methods: {
    open () { this.visible = true; if (!this.rows.length) this.load(false) },
    sourceChanged () { this.templateId = ''; this.templateName = ''; this.selectedMetrics = []; this.load(false) },
    load (keepMetrics) {
      this.loading = true
      this.$post('php', 'upgrade/custom_report', { source: this.source, ptype: this.ptype }).then((res) => {
        this.loading = false
        if (res.status !== 200) return
        const d = res.data
        this.source = d.source; this.ptype = d.ptype; this.rows = d.rows || []; this.config = d.config || { metrics: [] }; this.sources = d.sources || []; this.templates = d.templates || []
        if (!keepMetrics || !this.selectedMetrics.length) this.selectedMetrics = (this.config.metrics || []).slice(0, 6).map((m) => m.key)
      }).catch(() => { this.loading = false })
    },
    applyTemplate (id) {
      if (!id) return
      const t = this.templates.find((x) => Number(x.id) === Number(id))
      if (!t) return
      this.source = t.source; this.ptype = t.ptype; this.selectedMetrics = t.metrics.slice(); this.templateName = t.name
      this.load(true)
    },
    saveTemplate () {
      if (!String(this.templateName || '').trim() || !this.selectedMetrics.length) { this.$message.warning('请填写模板名称并至少选择一个指标'); return }
      const params = { id: this.templateId || null, name: this.templateName, source: this.source, ptype: this.ptype, metrics: this.selectedMetrics }
      this.$post('php', 'upgrade/custom_report_template_save', params).then((res) => {
        if (res.data && res.data.status === 400) { this.$message.error(res.data.msg); return }
        if (res.status === 200) {
          this.templates = res.data.list; this.templateId = res.data.item.id; this.templateName = res.data.item.name
          this.$message.success('报表模板已保存')
        }
      })
    },
    deleteTemplate () {
      if (!this.templateId) return
      this.$confirm('删除后不会影响已导出的报表，确认删除该模板？', '删除模板', { type: 'warning' }).then(() => {
        this.$post('php', 'upgrade/custom_report_template_delete', { id: this.templateId }).then((res) => {
          if (res.status === 200) { this.templates = res.data.list; this.templateId = ''; this.templateName = ''; this.$message.success('模板已删除') }
        })
      }).catch(() => {})
    },
    exportCsv () {
      const nameKey = this.config.nameKey || 'name'
      const head = [this.config.nameLabel || '对象'].concat(this.columns.map((c) => c.unit ? c.label + '(' + c.unit + ')' : c.label))
      const lines = [head].concat(this.filteredRows.map((r) => [r[nameKey]].concat(this.columns.map((c) => r[c.key]))))
      const csv = lines.map((line) => line.map((v) => '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\n')
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (this.templateName || this.config.label || '定制报表') + '_' + this.ptype + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }
  }
}
</script>

<style scoped lang="scss">
.custom-report {
  color: #dfe9f5;
  .custom-report-tip { color: #8fa9c7; font-size: 13px; margin-bottom: 12px; }
  .custom-report-tools, .custom-report-template { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; }
  .custom-report-metrics { display: flex; align-items: flex-start; padding: 10px 12px; margin-bottom: 12px; border: 1px solid rgba(47,123,255,.25); background: rgba(8,22,40,.45); }
  .metric-label { flex: 0 0 70px; line-height: 32px; color: #b8c9dd; font-size: 13px; }
  .el-checkbox-group { display: flex; flex: 1; flex-wrap: wrap; gap: 4px 18px; }
  .el-checkbox { margin-right: 0; line-height: 32px; }
  .metric-unit { color: #8fa9c7; }
  .custom-report-count { flex: 1; min-width: 190px; color: #8fa9c7; font-size: 13px; }
}
</style>
