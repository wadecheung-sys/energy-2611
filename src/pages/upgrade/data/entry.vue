<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">{{ tab === 'handling' ? '各单位每月按固定格式录入吞吐量（外贸 / 内贸），录入后作业量报表与相关分析即时采用。' : '按所选月份录入各单位能耗目标值，用能考核按目标值与实际用量计算完成率。' }}</div>
      <el-date-picker v-model="month" type="month" value-format="yyyy-MM" size="small" style="width:130px" @change="load"></el-date-picker>
    </div>

    <el-tabs v-model="tab" type="card" class="up-tabs" @tab-click="load" style="margin-bottom:12px">
      <el-tab-pane label="吞吐量" name="handling"></el-tab-pane>
      <el-tab-pane label="能耗目标值" name="target"></el-tab-pane>
    </el-tabs>

    <up-panel :title="(tab === 'handling' ? '吞吐量录入' : '能耗目标值录入') + '（' + month + '）'">
      <template slot="extra">
        <span class="up-muted" style="margin-right:12px">数据来源：<up-tag text="人工录入"></up-tag></span>
        <el-button type="primary" size="small" @click="save">保存</el-button>
      </template>

      <el-table :data="rows" class="up-el-table" size="small" style="width:100%" v-if="tab === 'handling'">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="company" label="单位" min-width="150"></el-table-column>
        <el-table-column label="外贸（TEU）" min-width="170">
          <template slot-scope="s"><el-input-number v-model="s.row.foreign" :controls="false" :min="0" :precision="2" size="small" style="width:100%"></el-input-number></template>
        </el-table-column>
        <el-table-column label="内贸（TEU）" min-width="170">
          <template slot-scope="s"><el-input-number v-model="s.row.domestic" :controls="false" :min="0" :precision="2" size="small" style="width:100%"></el-input-number></template>
        </el-table-column>
        <el-table-column label="合计（TEU）" min-width="130"><template slot-scope="s"><span class="up-num" style="color:#fff">{{ round((s.row.foreign || 0) + (s.row.domestic || 0)) }}</span></template></el-table-column>
        <el-table-column label="上次来源" width="110"><template slot-scope="s">{{ s.row.source }}</template></el-table-column>
        <el-table-column prop="time" label="录入时间" width="150"></el-table-column>
      </el-table>

      <el-table :data="rows" class="up-el-table" size="small" style="width:100%" v-else>
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="company" label="单位" min-width="150"></el-table-column>
        <el-table-column label="电（万kWh）" min-width="160">
          <template slot-scope="s"><el-input-number v-model="s.row.elec" :controls="false" :min="0" :precision="2" size="small" style="width:100%"></el-input-number></template>
        </el-table-column>
        <el-table-column label="水（t）" min-width="150">
          <template slot-scope="s"><el-input-number v-model="s.row.water" :controls="false" :min="0" :precision="2" size="small" style="width:100%"></el-input-number></template>
        </el-table-column>
        <el-table-column label="油（t）" min-width="140">
          <template slot-scope="s"><el-input-number v-model="s.row.oil" :controls="false" :min="0" :precision="2" size="small" style="width:100%"></el-input-number></template>
        </el-table-column>
        <el-table-column label="上次来源" width="110"><template slot-scope="s">{{ s.row.source }}</template></el-table-column>
        <el-table-column prop="time" label="录入时间" width="150"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix from '../mixin'

export default {
  name: 'DataEntry',
  mixins: [UpMix],
  data () { return { tab: 'handling', month: '2026-11', rows: [] } },
  computed: {
    api () { return this.tab === 'handling' ? 'upgrade/entry_handling' : 'upgrade/entry_target' }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    round (v) { return Math.round(v * 100) / 100 },
    load () { this.$post('php', this.api, { month: this.month }).then((res) => { if (res.status === 200) this.rows = res.data.list }) },
    save () {
      const rows = this.rows.map((r) => Object.assign({}, r, { time: undefined }))
      this.$post('php', this.api + '_save', { month: this.month, rows }).then((res) => {
        if (res.status === 200) {
          this.rows = res.data.list
          this.$message.success(this.tab === 'handling' ? '已保存，作业量报表、能耗分析、公司报表、节能报告与碳强度即时采用' : '已保存，用能考核按新目标值重新计算')
        }
      })
    }
  }
}
</script>
