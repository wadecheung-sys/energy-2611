<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">内置国家生态环境部公示的碳排放因子及交通运输部港口行业因子库，支持手动修改更新；修改后碳排放核算即时生效。</div>
      <div class="up-actions">
        <el-select v-model="cat" size="small" clearable placeholder="全部分类" style="width:160px;margin-right:10px">
          <el-option v-for="c in categories" :key="c" :label="c" :value="c"></el-option>
        </el-select>
        <el-button size="small" type="primary" @click="openAdd">新增因子</el-button>
      </div>
    </div>

    <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
      <el-table-column prop="id" label="序号" width="70"></el-table-column>
      <el-table-column prop="category" label="分类" width="110">
        <template slot-scope="s"><up-tag :text="s.row.category === '绿电' ? 'A' : 'C'"></up-tag> {{ s.row.category }}</template>
      </el-table-column>
      <el-table-column prop="name" label="因子名称" min-width="200"></el-table-column>
      <el-table-column prop="activity" label="活动水平" width="100"></el-table-column>
      <el-table-column prop="unit" label="单位" width="90"></el-table-column>
      <el-table-column prop="factor" label="因子值（tCO₂/单位）" width="170">
        <template slot-scope="s"><span class="up-num" style="color:#fff;font-weight:600">{{ s.row.factor }}</span></template>
      </el-table-column>
      <el-table-column prop="source" label="数据来源" min-width="260" show-overflow-tooltip></el-table-column>
      <el-table-column prop="updated" label="更新时间" width="120"></el-table-column>
      <el-table-column label="操作" width="150">
        <template slot-scope="s">
          <el-button type="text" size="small" @click="openEdit(s.row)">修改</el-button>
          <el-button type="text" size="small" @click="openHistory(s.row)">历史</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog :title="form && form.id ? '修改碳排放因子' : '新增碳排放因子'" :visible.sync="dialog" width="520px" custom-class="up-dialog">
      <el-form :model="form" label-width="120px" v-if="form">
        <el-form-item label="分类"><el-input v-model="form.category" :disabled="!!form.id"></el-input></el-form-item>
        <el-form-item label="因子名称"><el-input v-model="form.name" :disabled="!!form.id"></el-input></el-form-item>
        <el-form-item label="活动水平"><el-input v-model="form.activity" :disabled="!!form.id"></el-input></el-form-item>
        <el-form-item label="单位"><el-input v-model="form.unit" :disabled="!!form.id"></el-input></el-form-item>
        <el-form-item label="因子值"><el-input-number v-model="form.factor" :precision="6" :step="0.0001" :controls="false" style="width:100%"></el-input-number></el-form-item>
        <el-form-item label="数据来源"><el-input v-model="form.source"></el-input></el-form-item>
      </el-form>
      <div slot="footer">
        <el-button size="small" @click="dialog = false">取消</el-button>
        <el-button size="small" type="primary" @click="save">保存</el-button>
      </div>
    </el-dialog>

    <el-dialog title="因子修改历史" :visible.sync="histDialog" width="560px" custom-class="up-dialog">
      <el-table :data="history" size="small" style="width:100%">
        <el-table-column prop="time" label="时间" width="150"></el-table-column>
        <el-table-column prop="from" label="原值" width="120"></el-table-column>
        <el-table-column prop="to" label="新值" width="120"></el-table-column>
        <el-table-column prop="by" label="操作人"></el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>
<script>
import UpMix from '../mixin'

export default {
  name: 'CarbonFactors',
  mixins: [UpMix],
  data () {
    return { list: [], categories: [], historyMap: {}, cat: '', dialog: false, histDialog: false, form: null, cur: null }
  },
  computed: {
    rows () { return this.cat ? this.list.filter((f) => f.category === this.cat) : this.list },
    history () { return this.cur && this.cur.id ? (this.historyMap[this.cur.id] || []) : [] }
  },
  mounted () { this.load() },
  methods: {
    load () {
      this.$post('php', 'upgrade/carbon_factors', {}).then((res) => {
        if (res.status === 200) { this.list = res.data.list; this.categories = res.data.categories; this.historyMap = res.data.history || {} }
      })
    },
    openEdit (row) { this.cur = row; this.form = Object.assign({}, row); this.dialog = true },
    openAdd () { this.cur = null; this.form = { category: '电力', activity: '电量', unit: 'MWh', factor: 0, source: '手动录入' }; this.dialog = true },
    openHistory (row) { this.cur = row; this.histDialog = true },
    save () {
      const f = this.form
      if (!f.name || !f.category) { this.$message.warning('请填写分类与因子名称'); return }
      if (f.id) {
        this.$post('php', 'upgrade/carbon_factor_save', { id: f.id, factor: f.factor, source: f.source }).then((res) => {
          if (res.data && res.data.status === 400) { this.$message.error(res.data.msg); return }
          this.afterSave(res.data)
        })
      } else {
        this.$post('php', 'upgrade/carbon_factor_add', f).then((res) => {
          if (res.status === 200) { this.categories = res.data.list.map((x) => x.category).filter((c, i, a) => a.indexOf(c) === i); this.afterSave(res.data) }
        })
      }
    },
    afterSave (data) {
      this.list = data.list
      this.historyMap = data.history || {}
      this.dialog = false
      this.$message.success('已保存，碳排放核算将按新因子计算')
    }
  }
}
</script>
