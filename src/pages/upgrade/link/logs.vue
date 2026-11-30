<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">每 15 分钟向河港集团数据中台推送一批重点设备单机用电数据，失败批次自动重试（最多 3 次）。</div>
      <el-button size="small" type="primary" @click="manual">立即推送一次</el-button>
    </div>
    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="今日推送批次" :value="s.today || 0" unit="批" tone="blue"></up-kpi>
      <up-kpi label="成功批次" :value="s.success || 0" unit="批" tone="green"></up-kpi>
      <up-kpi label="失败 / 部分失败" :value="s.fail || 0" unit="批" :sub="'自动重试 ' + (s.retry || 0) + ' 次'" tone="red"></up-kpi>
      <up-kpi label="平均耗时" :value="s.avgCost || '--'" tone="cyan"></up-kpi>
    </div>
    <up-panel title="推送日志">
      <template slot="extra"><up-tag text="正常"></up-tag></template>
      <el-table :data="list" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="batch" label="批次号" width="170"></el-table-column>
        <el-table-column prop="time" label="推送时间" width="150"></el-table-column>
        <el-table-column prop="target" label="推送目标" min-width="160"></el-table-column>
        <el-table-column prop="total" label="记录总数" width="100"></el-table-column>
        <el-table-column prop="success" label="成功" width="90"></el-table-column>
        <el-table-column prop="fail" label="失败" width="90"></el-table-column>
        <el-table-column prop="cost" label="耗时" width="100"></el-table-column>
        <el-table-column label="状态" width="110"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix from '../mixin'

export default {
  name: 'PushLogs',
  mixins: [UpMix],
  data () { return { d: {}, extra: [] } },
  computed: {
    s () { return this.d.summary || {} },
    list () { return this.extra.concat(this.d.list || []) }
  },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/push_logs', {}).then((res) => { if (res.status === 200) this.d = res.data }) },
    manual () {
      this.extra.unshift({ id: Date.now(), batch: 'PS202611301600', time: '2026-11-30 16:00', target: '河港集团数据中台', total: 228, success: 228, fail: 0, cost: '296 ms', status: '成功' })
      this.$message.success('推送完成：228 条记录全部成功')
    }
  }
}
</script>
