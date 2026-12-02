<template>
  <canvas ref="cv" class="screen-frames" :class="{ 'is-behind': behind }" aria-hidden="true"></canvas>
</template>

<script>
/**
 * 逐帧动效播放器（Vue 2 / canvas）。
 * 帧序列放在 static/screen/frames/<name>/0.png...，由 CopyWebpackPlugin 原样拷贝，
 * 不经过 url-loader，也不使用 import() 动态导入，因此不会产生大量 chunk，
 * file:// 与 GitHub Pages 下均以文档 URL 为基准按相对路径加载。
 */
export default {
  name: 'ScreenFrames',
  props: {
    name: { type: String, required: true },
    count: { type: Number, default: 125 },
    interval: { type: Number, default: 50 },
    step: { type: Number, default: 1 },
    behind: { type: Boolean, default: false },
    light: { type: Boolean, default: true },
    active: { type: Boolean, default: true }
  },
  data () {
    return {
      images: [],
      index: 0,
      timer: null,
      loadToken: 0,
      visible: true
    }
  },
  computed: {
    baseUrl () {
      const href = window.location.href.split('#')[0]
      return href.replace(/[^/]*$/, '') + 'static/screen/frames/' + this.name + '/'
    }
  },
  watch: {
    name: function () { this.restart() },
    step: function () { this.restart() },
    active: function (v) { this.setRunning(v && this.visible) }
  },
  mounted () {
    document.addEventListener('visibilitychange', this.onVisibility)
    window.addEventListener('resize', this.resize)
    this.restart()
  },
  beforeDestroy () {
    this.stop()
    document.removeEventListener('visibilitychange', this.onVisibility)
    window.removeEventListener('resize', this.resize)
  },
  methods: {
    frameNumbers () {
      const out = []
      for (let i = 0; i < this.count; i += Math.max(1, this.step)) out.push(i)
      return out
    },
    resize () {
      const cv = this.$refs.cv
      if (!cv) return
      const p = cv.parentElement
      const w = Math.max(1, Math.round((p && p.clientWidth) || cv.clientWidth || 200))
      const h = Math.max(1, Math.round((p && p.clientHeight) || cv.clientHeight || 200))
      if (cv.width !== w || cv.height !== h) {
        cv.width = w
        cv.height = h
      }
      this.draw()
    },
    draw () {
      const cv = this.$refs.cv
      if (!cv || !this.images.length) return
      const ctx = cv.getContext('2d')
      if (!ctx) return
      const img = this.images[this.index]
      ctx.clearRect(0, 0, cv.width, cv.height)
      if (img && img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, cv.width, cv.height)
    },
    restart () {
      this.stop()
      const token = ++this.loadToken
      const cv = this.$refs.cv
      if (!cv) return
      this.resize()
      const nums = this.frameNumbers()
      const loaded = new Array(nums.length)
      let done = 0
      const first = new Image()
      first.onload = () => {
        if (token !== this.loadToken) return
        loaded[0] = first
        this.images = loaded
        this.draw()
      }
      first.src = this.baseUrl + nums[0] + '.png'
      nums.forEach((n, i) => {
        if (i === 0) return
        const im = new Image()
        im.onload = im.onerror = () => {
          if (token !== this.loadToken) return
          loaded[i] = im
          done++
          if (done >= nums.length - 1) {
            this.images = loaded
            this.setRunning(this.active && this.visible)
          }
        }
        im.src = this.baseUrl + n + '.png'
      })
      // 首帧到位后即可先播放，后续帧边下边补
      this.setRunning(this.active && this.visible)
    },
    setRunning (on) {
      this.stop()
      if (!on || !this.images.length) return
      this.timer = setInterval(() => {
        if (!this.visible || !this.active) return
        this.index = (this.index + 1) % this.images.length
        this.draw()
      }, Math.max(30, this.interval * Math.max(1, this.step)))
    },
    stop () {
      if (this.timer) { clearInterval(this.timer); this.timer = null }
      this.index = 0
    },
    onVisibility () {
      this.visible = !document.hidden
      this.setRunning(this.active && this.visible)
    }
  }
}
</script>

<style scoped>
.screen-frames { display: block; width: 100%; height: 100%; pointer-events: none; }
.screen-frames.is-behind { position: absolute; inset: 0; z-index: 0; }
</style>
