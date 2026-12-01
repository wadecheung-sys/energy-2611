<template>
  <div class="up-filter">
    <el-radio-group v-model="ptype" size="small" @change="emitChange" class="up-period">
      <el-radio-button label="day">日</el-radio-button>
      <el-radio-button label="month">月</el-radio-button>
      <el-radio-button label="year">年</el-radio-button>
    </el-radio-group>
    <template v-if="dims && dims.length">
      <span class="up-filter-label">{{ dimLabel || '维度' }}</span>
      <el-select v-model="dimValue" size="small" class="up-filter-select" @change="emitChange">
        <el-option v-for="d in dims" :key="d.value" :label="d.label" :value="d.value"></el-option>
      </el-select>
    </template>
    <slot></slot>
  </div>
</template>
<script>
export default {
  name: 'UpFilter',
  props: {
    value: { type: String, default: 'month' },
    dims: { type: Array, default: () => [] },
    dim: { type: String, default: '' },
    dimLabel: { type: String, default: '维度' }
  },
  data () { return { ptype: this.value, dimValue: this.dim } },
  watch: {
    value (v) { this.ptype = v },
    dim (v) { this.dimValue = v }
  },
  methods: {
    emitChange () {
      this.$emit('input', this.ptype)
      this.$emit('update:dim', this.dimValue)
      this.$emit('change', { ptype: this.ptype, dim: this.dimValue })
    }
  }
}
</script>
