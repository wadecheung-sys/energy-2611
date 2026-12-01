<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">组织：集团 — 分公司 — 部门 — 班组。每个部门下设 A / B / C / D 四个班组，四组两班倒，4 天一循环（白班 08:00–20:00，夜班 20:00–08:00）。点击单元格可临时调整。</div>
      <div class="up-actions">
        <el-select v-model="query.company" size="small" style="width:170px" @change="changeCompany">
          <el-option v-for="c in companies" :key="c.name" :label="c.name" :value="c.name"></el-option>
        </el-select>
        <el-select v-model="query.deptId" size="small" style="width:150px" @change="load">
          <el-option v-for="d in depts" :key="d.id" :label="d.name" :value="String(d.id)"></el-option>
        </el-select>
        <el-date-picker v-model="query.start" type="date" value-format="yyyy-MM-dd" size="small" style="width:150px" @change="load"></el-date-picker>
        <el-select v-model="query.days" size="small" style="width:100px" @change="load">
          <el-option :value="8" label="8 天"></el-option>
          <el-option :value="16" label="16 天"></el-option>
          <el-option :value="30" label="30 天"></el-option>
        </el-select>
      </div>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="轮班模式" value="四组两班倒" tone="blue" size="26px"></up-kpi>
      <up-kpi label="循环周期" value="4" unit="天" sub="白 A→C→D→B" tone="cyan"></up-kpi>
      <up-kpi label="班组数" :value="d.teams ? d.teams.length : 0" unit="个" :sub="dept.name" sub-unit="" tone="green"></up-kpi>
      <up-kpi label="已调整" :value="d.changed || 0" unit="处" tone="orange"></up-kpi>
    </div>

    <up-panel :title="(dept.company || '') + ' · ' + (dept.name || '') + ' 排班表'">
      <template slot="extra">
        <span v-if="dept.leader" class="up-muted" style="margin-right:14px">部门负责人：{{ dept.leader }}</span>
        <el-button type="text" size="small" @click="reset">恢复默认轮班</el-button>
      </template>
      <el-table :data="rows" class="up-el-table up-schedule" size="small" style="width:100%" :header-cell-style="{ background: '#1B294F' }">
        <el-table-column prop="name" label="班次" width="150" fixed>
          <template slot-scope="s"><b style="color:#fff">{{ s.row.name }}</b><div class="up-muted" style="font-size:12px">{{ s.row.time }}</div></template>
        </el-table-column>
        <el-table-column v-for="c in cols" :key="c.date" min-width="118">
          <template slot="header">
            <div :class="{ today: c.today }">{{ c.date.slice(5) }} · {{ c.week }}</div>
            <div class="up-muted" style="font-size:11px;font-weight:normal">{{ c.label }}</div>
          </template>
          <template slot-scope="s">
            <div class="shift-cell" :class="'t' + s.row.cells[c.date]" @click="openEdit(c, s.row.key)">
              <span class="letter">{{ s.row.cells[c.date] }}</span>{{ teamName(s.row.cells[c.date]) }}
            </div>
          </template>
        </el-table-column>
      </el-table>
    </up-panel>

    <up-panel title="班组信息" class="up-mt12">
      <el-table :data="teamRows" class="up-el-table" size="small" style="width:100%">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column label="班组" min-width="150">
          <template slot-scope="s"><span class="shift-cell mini" :class="'t' + s.row.letter"><span class="letter">{{ s.row.letter }}</span>{{ s.row.name }}</span></template>
        </el-table-column>
        <el-table-column prop="company" label="分公司" min-width="130"></el-table-column>
        <el-table-column prop="dept" label="部门" min-width="110"></el-table-column>
        <el-table-column prop="leader" label="班组长" width="100"></el-table-column>
        <el-table-column prop="users" label="人数" width="80"></el-table-column>
        <el-table-column prop="dayCount" label="本时段白班（天）" width="140"></el-table-column>
        <el-table-column prop="nightCount" label="本时段夜班（天）" width="140"></el-table-column>
      </el-table>
    </up-panel>

    <el-dialog title="调整排班" :visible.sync="dialog" width="420px" custom-class="up-dialog">
      <el-form label-width="80px" v-if="form">
        <el-form-item label="日期">{{ form.date }}</el-form-item>
        <el-form-item label="班次">{{ form.key === 'day' ? '白班（08:00 - 20:00）' : '夜班（20:00 - 08:00）' }}</el-form-item>
        <el-form-item label="班组">
          <el-select v-model="form.letter" style="width:100%">
            <el-option v-for="t in (d.teams || [])" :key="t.letter" :label="t.name" :value="t.letter"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button size="small" @click="saveEdit('')">恢复默认</el-button>
        <el-button size="small" @click="dialog = false">取消</el-button>
        <el-button size="small" type="primary" @click="saveEdit(form && form.letter)">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import UpMix from '../mixin'

const OFFSET_DAYS = 1 // 默认从明天起看
function fmt (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
export default {
  name: 'TeamSchedule',
  mixins: [UpMix],
  data () {
    const s = new Date(); s.setDate(s.getDate() + OFFSET_DAYS)
    return { companies: [], depts: [], query: { company: '', deptId: '', start: fmt(s), days: 8 }, d: { cols: [], teams: [] }, dialog: false, form: null }
  },
  computed: {
    dept () { return this.d.dept || {} },
    cols () { return this.d.cols || [] },
    rows () {
      const shift = this.d.info || { day: { name: '白班', time: '08:00 - 20:00' }, night: { name: '夜班', time: '20:00 - 08:00' } }
      return ['day', 'night'].map((k) => {
        const cells = {}
        this.cols.forEach((c) => { cells[c.date] = c[k] })
        return { key: k, name: shift[k].name, time: shift[k].time, cells }
      })
    },
    teamRows () {
      return (this.d.teams || []).map((t) => {
        let dayCount = 0; let nightCount = 0
        this.cols.forEach((c) => { if (c.day === t.letter) dayCount++; if (c.night === t.letter) nightCount++ })
        return Object.assign({}, t, { dayCount, nightCount })
      })
    }
  },
  watch: { '$route': 'load' },
  mounted () {
    this.$post('php', 'upgrade/team/org', {}).then((res) => {
      if (res.status !== 200) return
      this.companies = res.data.companies
      if (this.companies.length) { this.query.company = this.companies[0].name; this.depts = this.companies[0].depts; this.query.deptId = String(this.depts[0].id); this.load() }
    })
  },
  methods: {
    teamName (letter) { const t = (this.d.teams || []).find((x) => x.letter === letter); return t ? t.name : '' },
    changeCompany () { this.depts = (this.companies.find((c) => c.name === this.query.company) || { depts: [] }).depts; this.query.deptId = this.depts.length ? String(this.depts[0].id) : ''; this.load() },
    load () {
      if (!this.query.deptId) return
      this.$post('php', 'upgrade/team/schedule', { deptId: this.query.deptId, start: this.query.start, days: this.query.days }).then((res) => { if (res.status === 200) this.d = res.data })
    },
    openEdit (col, key) { this.form = { date: col.date, key, letter: col[key] }; this.dialog = true },
    saveEdit (letter) {
      const f = this.form
      const index = this.cols.findIndex((c) => c.date === f.date); const col = this.cols[index]
      if (letter && col) {
        const other = f.key === 'day' ? 'night' : 'day'
        const adjacent = f.key === 'day' ? (index > 0 && this.cols[index - 1].night === letter) : (index < this.cols.length - 1 && this.cols[index + 1].day === letter)
        if (col[other] === letter || adjacent) { this.$message.warning('同一班组不可在同日或相邻班次连续值班，请调整班组'); return }
      }
      this.$post('php', 'upgrade/team/schedule_set', { deptId: this.query.deptId, date: f.date, field: f.key, letter: letter, start: this.query.start, days: this.query.days }).then((res) => {
        if (res.status === 200) { this.d = res.data; this.dialog = false; this.$message.success(letter ? '排班已调整' : '已恢复默认轮班') }
      })
    },
    reset () {
      this.$confirm('确定恢复该部门的默认轮班吗？已调整的单元格将被清除。', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }).then(() => {
        this.$post('php', 'upgrade/team/schedule_reset', { deptId: this.query.deptId, start: this.query.start, days: this.query.days }).then((res) => { if (res.status === 200) { this.d = res.data; this.$message.success('已恢复默认轮班') } })
      }).catch(() => {})
    }
  }
}
</script>
<style scoped lang="scss">
.up-schedule {
  .el-table__cell, .cell { padding-left: 6px; padding-right: 6px; }
  .today { color: #3de08c; font-weight: 600; }
}
.shift-cell {
  display: inline-flex; align-items: center; min-width: 96px; padding: 4px 8px; border-radius: 4px; cursor: pointer;
  background: rgba(47,183,255,0.14); border: 1px solid rgba(47,183,255,0.35); color: #dfe9f5; font-size: 13px;
  white-space: nowrap;
  &:hover { filter: brightness(1.25); }
  .letter { font-weight: 700; margin-right: 6px; font-family: 'DIN Alternate', Arial, sans-serif; }
  &.tA { background: rgba(47,183,255,0.16); border-color: rgba(47,183,255,0.5); .letter { color: #2fb7ff; } }
  &.tB { background: rgba(0,212,200,0.14); border-color: rgba(0,212,200,0.5); .letter { color: #00d4c8; } }
  &.tC { background: rgba(255,177,74,0.14); border-color: rgba(255,177,74,0.5); .letter { color: #ffb14a; } }
  &.tD { background: rgba(61,224,140,0.14); border-color: rgba(61,224,140,0.5); .letter { color: #3de08c; } }
  &.mini { cursor: default; &:hover { filter: none; } }
}
</style>
