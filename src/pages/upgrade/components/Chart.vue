<template>
  <div class="up-chart" :style="{ height: height, width: '100%' }"></div>
</template>
<script>
import * as echarts from 'echarts'

export default {
  name: 'UpChart',
  props: {
    option: { type: Object, default: null },
    height: { type: String, default: '300px' }
  },
  data () { return { chart: null } },
  watch: {
    option: {
      deep: true,
      handler (v) { this.render(v) }
    }
  },
  mounted () {
    this.chart = echarts.init(this.$el)
    this.render(this.option)
    this._onResize = () => this.chart && this.chart.resize()
    window.addEventListener('resize', this._onResize)
  },
  beforeDestroy () {
    window.removeEventListener('resize', this._onResize)
    if (this.chart) { this.chart.dispose(); this.chart = null }
  },
  methods: {
    render (opt) {
      if (!this.chart) return
      if (!opt) { this.chart.clear(); return }
      this.chart.setOption(opt, true)
      this.$nextTick(() => this.chart && this.chart.resize())
    }
  }
}
</script>
