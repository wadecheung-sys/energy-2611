<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">为 5 台共用一块电表（{{ d.shared }}）的门机分别安装支持自动采集、远程传输的智能计量表计，实现每台门机电耗数据独立实时采集。</div>
      <up-tag :text="s.online === list.length && list.length ? '全部在线' : '部分离线'"></up-tag>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="改造门机" :value="5" unit="台" sub="原共用 1 块电表" tone="blue"></up-kpi>
      <up-kpi label="已安装计量表计" :value="s.installed || 0" unit="台" sub="施工中 1 台" tone="cyan"></up-kpi>
      <up-kpi label="已投运" :value="s.running || 0" unit="台" sub="调试中 1 台" tone="green"></up-kpi>
      <up-kpi label="独立采集在线" :value="s.online || 0" unit="台" tone="orange"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:60%">
        <up-panel title="门机单机电耗独立采集（本月 kWh）">
          <up-chart :option="chartOpt" height="300px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:40%">
        <up-panel title="计量覆盖情况">
          <ul class="up-list">
            <li><span class="k">表计安装覆盖率</span><span class="v">{{ s.installRate }}%（{{ s.installed }} / {{ list.length }}）</span></li>
            <li><span class="k">投运覆盖率</span><span class="v">{{ s.runningRate }}%（{{ s.running }} / {{ list.length }}）</span></li>
            <li><span class="k">独立采集在线率</span><span class="v" style="color:#ffb14a">{{ s.onlineRate }}%（{{ s.online }} / {{ list.length }}）</span></li>
            <li><span class="k">计量方式</span><span class="v">单机直采 · 15 分钟上送</span></li>
            <li><span class="k">数据去向</span><span class="v">河港集团数据中台</span></li>
          </ul>
          <div class="up-desc" style="margin-top:12px">改造前 5 台门机共用一块电表，无法独立计量单机用电；加装智能计量表计后，每台门机具备独立表号、资产编号与倍率，数据可按单机推送至集团资产管理与能碳管控平台。</div>
        </up-panel>
      </div>
    </div>

    <up-panel title="门机计量表计安装与采集状态">
      <el-table :data="list" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="name" label="门机" width="130"></el-table-column>
        <el-table-column prop="oldMeter" label="原共用表" min-width="170"></el-table-column>
        <el-table-column prop="newMeter" label="新装表号" width="130"></el-table-column>
        <el-table-column prop="asset" label="设备资产编号" width="130"></el-table-column>
        <el-table-column prop="company" label="所属单位" min-width="130"></el-table-column>
        <el-table-column prop="berth" label="泊位" width="80"></el-table-column>
        <el-table-column prop="ratio" label="电表倍率" width="90"></el-table-column>
        <el-table-column label="安装状态" width="100"><template slot-scope="s"><up-tag :text="s.row.install"></up-tag></template></el-table-column>
        <el-table-column label="调试状态" width="100"><template slot-scope="s"><up-tag :text="s.row.commission"></up-tag></template></el-table-column>
        <el-table-column prop="power" label="实时功率（kW）" width="120"></el-table-column>
        <el-table-column prop="day" label="当日电量（kWh）" width="130"></el-table-column>
        <el-table-column label="通讯" width="80"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
        <el-table-column label="推送" width="90"><template slot-scope="s"><up-tag :text="s.row.push"></up-tag></template></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'GateCranes',
  mixins: [UpMix],
  data () { return { d: {}, list: [] } },
  computed: {
    s () { return this.d.summary || {} },
    chartOpt () {
      const rows = this.list
      return {
        color: [COLORS.blue], tooltip: TOOLTIP, grid: Object.assign({}, GRID, { left: 120 }),
        xAxis: Object.assign({ type: 'value' }, AXIS),
        yAxis: Object.assign({ type: 'category', data: rows.map((r) => r.name).reverse() }, AXIS),
        series: [Object.assign(barSeries('本月电量', rows.map((r) => r.day * 30).reverse(), COLORS.blue), { barWidth: 14, label: { show: true, position: 'right', color: '#fff' } })]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/gate_cranes', {}).then((res) => { if (res.status === 200) { this.d = res.data; this.list = res.data.list } }) }
  }
}
</script>
