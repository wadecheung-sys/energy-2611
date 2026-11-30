<template>
  <div class="up-panel" :style="bodyStyle">
    <i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i>
    <sec-title v-if="title" :title="title" :small="small">
      <slot name="extra"></slot>
    </sec-title>
    <div class="up-panel-body" :class="{ pad: pad }">
      <slot></slot>
    </div>
  </div>
</template>
<script>
import SecTitle from './SecTitle.vue'

export default {
  name: 'UpPanel',
  components: { SecTitle },
  props: {
    title: { type: String, default: '' },
    small: { type: Boolean, default: false },
    pad: { type: Boolean, default: true },
    height: { type: String, default: '' }
  },
  computed: {
    bodyStyle () { return this.height ? { height: this.height } : {} }
  }
}
</script>
