<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">将重点用能设备（228 台大型港机）单机用电数据（表号、对应设备、设备资产编号、电表倍率）实时推送至河港集团数据中台，含电表通讯状态与报警提醒。</div>
      <div class="up-actions">
        <el-input v-model="q" size="small" placeholder="设备 / 资产编号 / 表号" clearable @change="search" style="width:220px;margin-right:10px"></el-input>
        <el-select v-model="type" size="small" clearable placeholder="全部类型" @change="search" style="width:120px;margin-right:10px">
          <el-option v-for="t in types" :key="t.name" :label="t.name + '（' + t.value + '）'" :value="t.name"></el-option>
        </el-select>
        <el-select v-model="status" size="small" clearable placeholder="全部状态" @change="search" style="width:120px">
          <el-option label="在线" value="在线"></el-option>
          <el-option label="离线" value="离线"></el-option>
        </el-select>
      </div>
    </div>

    <div class="up-grid-5" style="margin-bottom:12px">
      <up-kpi label="接入重点设备" :value="s.total || 0" unit="台" sub="新增单机计量 5 台" tone="blue"></up-kpi>
      <up-kpi label="通讯在线" :value="s.online || 0" unit="台" :sub="s.offline || 0" sub-unit=" 台离线" tone="green"></up-kpi>
      <up-kpi label="实时总功率" :value="s.power || 0" unit="kW" tone="cyan"></up-kpi>
      <up-kpi label="当日用电" :value="s.day || 0" unit="kWh" tone="purple"></up-kpi>
      <up-kpi label="推送状态" :value="s.success || 0" unit="成功" :sub="'待推送 ' + (s.wait || 0) + ' · 失败 ' + (s.fail || 0)" tone="orange" size="26px"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:30%">
        <up-panel title="设备类型接入">
          <up-chart :option="typeOpt" height="240px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:70%">
        <up-panel title="推送概况">
          <ul class="up-list" style="display:grid;grid-template-columns:1fr 1fr;column-gap:24px">
            <li><span class="k">推送目标</span><span class="v">{{ s.target }}</span></li>
            <li><span class="k">推送周期</span><span class="v">{{ s.cycle }}</span></li>
            <li><span class="k">最近推送时间</span><span class="v">{{ s.last }}</span></li>
            <li><span class="k">协议</span><span class="v">HTTPS · Token 鉴权 · IP 白名单</span></li>
            <li><span class="k">推送字段</span><span class="v" style="font-weight:400">表号、对应设备、资产编号、倍率、实时电耗、通讯状态</span></li>
            <li><span class="k">报警提醒</span><span class="v" style="color:#ff6b6b">{{ s.offline || 0 }} 台通讯离线</span></li>
          </ul>
          <div class="up-desc" style="margin-top:8px">满足集团资产管理系统及能碳智慧管控平台取数要求；离线设备在恢复通讯后自动补推。</div>
        </up-panel>
      </div>
    </div>

    <up-panel title="重点用能设备实时电表数据">
      <template slot="extra">
        <el-pagination layout="total, prev, pager, next" :total="total" :page-size="size" :current-page.sync="page" @current-change="load"></el-pagination>
      </template>
      <el-table :data="list" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="name" label="对应设备" min-width="130"></el-table-column>
        <el-table-column prop="type" label="设备类型" width="90"></el-table-column>
        <el-table-column prop="asset" label="设备资产编号" width="130"></el-table-column>
        <el-table-column prop="meter" label="表号" width="130"></el-table-column>
        <el-table-column prop="ratio" label="电表倍率" width="90"></el-table-column>
        <el-table-column prop="company" label="所属单位" min-width="130"></el-table-column>
        <el-table-column prop="berth" label="泊位 / 区域" width="100"></el-table-column>
        <el-table-column prop="power" label="实时功率（kW）" width="120"></el-table-column>
        <el-table-column prop="dayKwh" label="当日电量（kWh）" width="130"></el-table-column>
        <el-table-column label="通讯状态" width="90"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
        <el-table-column label="推送状态" width="90"><template slot-scope="s"><up-tag :text="s.row.push"></up-tag></template></el-table-column>
        <el-table-column prop="lastPush" label="最近推送时间" width="150"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { pieOption } from '../mixin'

export default {
  name: 'PushDevices',
  mixins: [UpMix],
  data () { return { d: {}, q: '', type: '', status: '', page: 1, size: 15 } },
  computed: {
    s () { return this.d.summary || {} },
    list () { return this.d.list || [] },
    total () { return this.d.total || 0 },
    types () { return this.d.byType || [] },
    typeOpt () { return pieOption(this.types.map((t) => ({ name: t.name, value: t.value })), { legendRight: true, radius: ['45%', '68%'] }) }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    search () { this.page = 1; this.load() },
    load () {
      this.$post('php', 'upgrade/push_devices', { q: this.q, type: this.type, status: this.status, page: this.page, size: this.size }).then((res) => { if (res.status === 200) this.d = res.data })
    }
  }
}
</script>
