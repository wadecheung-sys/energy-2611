<template>
  <div class="screen-embed-wrap">
    <iframe
      ref="screenFrame"
      class="screen-embed-frame"
      src="./static/dashboard/index.html"
      frameborder="0"
      allowfullscreen
      title="智慧能源综合管控平台大屏"
    ></iframe>
  </div>
</template>

<script>
export default {
  name: 'energyScreenEmbed',
  mounted () {
    window.addEventListener('message', this.onScreenMessage)
  },
  beforeDestroy () {
    window.removeEventListener('message', this.onScreenMessage)
  },
  methods: {
    // 大屏右上角「进入后台」发出的消息：回到系统业务首页
    onScreenMessage (e) {
      if (e && e.data && e.data.type === 'energy:enter-backend') {
        this.$router.push('/summarySituation').catch(() => {})
      }
    }
  }
}
</script>

<style scoped>
.screen-embed-wrap {
  position: fixed;
  inset: 0;
  z-index: 9999;
  overflow: hidden;
  background: #04101f;
}
.screen-embed-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}
</style>
