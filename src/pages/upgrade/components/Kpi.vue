<template>
  <div class="up-kpi" :class="tone">
    <div class="up-kpi-label">{{ label }}</div>
    <div class="up-kpi-value">
      <span class="num" :style="{ fontSize: size }">{{ display }}</span>
      <span class="unit" v-if="unit">{{ unit }}</span>
    </div>
    <div class="up-kpi-sub" v-if="sub !== null && sub !== undefined">
      <i v-if="trend === 'up'" class="el-icon-top"></i>
      <i v-if="trend === 'down'" class="el-icon-bottom"></i>
      <span v-if="typeof sub === 'number'" class="num">{{ sub > 0 && trend !== 'down' ? '+' : '' }}{{ sub }}{{ subUnit || '%' }}</span>
      <span v-else>{{ sub }}</span>
      <span class="dim" v-if="trendText && typeof sub === 'number'">{{ trendText }}</span>
    </div>
  </div>
</template>
<script>
export default {
  name: 'UpKpi',
  props: {
    label: String,
    value: [Number, String],
    unit: String,
    sub: [Number, String],
    subUnit: String,
    trend: String, // up | down | flat
    trendText: { type: String, default: '同比' },
    tone: { type: String, default: 'blue' }, // blue | cyan | green | orange | red | purple
    digits: { type: Number, default: 2 },
    size: { type: String, default: '28px' }
  },
  computed: {
    display () {
      const v = this.value
      if (typeof v !== 'number') return v === undefined || v === null || v === '' ? '--' : v
      if (!isFinite(v)) return '--'
      return v.toLocaleString('zh-CN', { maximumFractionDigits: this.digits, minimumFractionDigits: 0 })
    }
  }
}
</script>
