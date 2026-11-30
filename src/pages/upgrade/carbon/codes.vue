<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">各单位 / 班组碳效码：碳效等级（A / B / C）、碳排放强度与同比一码呈现，扫码可查看碳效档案。</div>
      <el-select v-model="kind" size="small" clearable placeholder="全部类型" style="width:140px">
        <el-option label="分公司" value="分公司"></el-option>
        <el-option label="班组" value="班组"></el-option>
      </el-select>
    </div>
    <up-panel>
      <div class="up-qr-grid">
        <div class="up-qr-card" v-for="c in rows" :key="c.id">
          <up-tag :text="c.grade"></up-tag>
          <div class="qr"><canvas :ref="'qr' + c.id" width="98" height="98"></canvas></div>
          <div class="nm">{{ c.name }}</div>
          <div class="cd">{{ c.code }}</div>
          <div class="meta">
            <span>碳排放 <b style="color:#fff">{{ c.carbon }}</b> t</span>
            <span>同比 <b :style="{ color: c.yoy > 0 ? '#ff6b6b' : '#3de08c' }">{{ c.yoy > 0 ? '+' : '' }}{{ c.yoy }}%</b></span>
          </div>
        </div>
      </div>
    </up-panel>
  </div>
</template>
<script>
import UpMix from '../mixin'

function pseudoQr (ctx, seed, n) {
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 98, 98)
  ctx.fillStyle = '#0b1424'
  const cell = 98 / n
  let s = seed
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 }
  const finder = (x, y) => {
    ctx.fillRect(x * cell, y * cell, 7 * cell, 7 * cell)
    ctx.fillStyle = '#fff'; ctx.fillRect((x + 1) * cell, (y + 1) * cell, 5 * cell, 5 * cell)
    ctx.fillStyle = '#0b1424'; ctx.fillRect((x + 2) * cell, (y + 2) * cell, 3 * cell, 3 * cell)
  }
  finder(0, 0); finder(n - 7, 0); finder(0, n - 7)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const inFinder = (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8)
      if (!inFinder && rnd() < 0.46) ctx.fillRect(x * cell, y * cell, cell - 0.4, cell - 0.4)
    }
  }
}

export default {
  name: 'CarbonCodes',
  mixins: [UpMix],
  data () { return { list: [], kind: '' } },
  computed: { rows () { return this.kind ? this.list.filter((c) => c.kind === this.kind) : this.list } },
  mounted () { this.load() },
  methods: {
    load () {
      this.$post('php', 'upgrade/carbon_codes', {}).then((res) => {
        if (res.status === 200) {
          this.list = res.data.list
          this.$nextTick(() => this.list.forEach((c, i) => {
            const cv = this.$refs['qr' + c.id]
            if (cv && cv[0]) pseudoQr(cv[0].getContext('2d'), 17 + i * 7, 21 + (i % 3) * 2)
          }))
        }
      })
    }
  }
}
</script>
