<template>
  <div class="up-sec-title" :class="{ sm: small }">
    <span class="txt">{{ title }}</span>
    <span class="hatch"></span>
    <span class="dash"></span>
    <span class="extra"><slot></slot></span>
  </div>
</template>
<script>
export default {
  name: 'SecTitle',
  props: {
    title: { type: String, default: '' },
    small: { type: Boolean, default: false }
  }
}
</script>
