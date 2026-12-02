<template>
  <canvas
      ref="animationCanvas"
      class="animation_canvas"
      id="animation_canvas"
  ></canvas>
</template>

<script>
export default {
  name: 'AnimationCanvas',

  props: {
    fileLength: {
      type: Number,
      default: 74
    },
    IntervalTime: {
      type: Number,
      default: 50
    },
    startAnimation: {
      type: Boolean,
      default: true
    }
  },

  data() {
    return {
      imagesLoaded: false,
      _cleanupTimer: null,
      _images: [],
      _ctx: null,
      _canvasWidth: 0,
      _canvasHeight: 0,
      _currentFrameIndex: 0,
      _resizeHandler: null,
      _retryTimer: null,
      _isMounted: false
    }
  },

  watch: {
    startAnimation(newVal) {
      if (!this.imagesLoaded || !this._ctx || !this._images.length) return

      if (newVal) {
        this.startPlayback()
      } else {
        this.stopPlayback()
        this.drawCurrentFrame()
      }
    }
  },

  methods: {
    async loadImages2(sources) {
      for (let i = 1; i <= this.fileLength; i++) {
        const image = await import(`./bg/${i}.png`)
        sources.push(image.default || image)
      }
    },

    loadImages(sources, callback) {
      let loadedImages = 0
      const numImages = sources.length
      const images = new Array(numImages)

      if (!numImages) {
        callback([])
        return
      }

      for (let i = 0; i < numImages; i++) {
        images[i] = new Image()
        images[i].onload = () => {
          loadedImages += 1
          if (loadedImages >= numImages) callback(images)
        }
        images[i].onerror = () => {
          loadedImages += 1
          if (loadedImages >= numImages) callback(images.filter(Boolean))
        }
        images[i].src = sources[i]
      }
    },

    getCanvasSize() {
      const canvas = this.$refs.animationCanvas
      const parent = canvas && canvas.parentElement

      if (!canvas || !parent) {
        return { width: 0, height: 0 }
      }

      const rect = parent.getBoundingClientRect()
      const width = Math.round(rect.width || parent.clientWidth || canvas.offsetWidth || 0)
      const height = Math.round(rect.height || parent.clientHeight || canvas.offsetHeight || 0)

      return { width, height }
    },

    resizeCanvas() {
      const canvas = this.$refs.animationCanvas
      if (!canvas) return false

      const { width, height } = this.getCanvasSize()

      if (!width || !height) return false

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }

      this._canvasWidth = width
      this._canvasHeight = height

      return true
    },

    drawFrame(index) {
      if (!this._ctx || !this._images.length || !this._canvasWidth || !this._canvasHeight) return

      const img = this._images[index]
      if (!img) return

      this._ctx.clearRect(0, 0, this._canvasWidth, this._canvasHeight)
      this._ctx.drawImage(img, 0, 0, this._canvasWidth, this._canvasHeight)
    },

    drawCurrentFrame() {
      this.drawFrame(this._currentFrameIndex)
    },

    stopPlayback() {
      if (typeof this._cleanupTimer === 'function') {
        this._cleanupTimer()
        this._cleanupTimer = null
      }
    },

    startPlayback() {
      if (!this.imagesLoaded || !this._ctx || !this._images.length) return
      if (!this._canvasWidth || !this._canvasHeight) return
      if (this._cleanupTimer) return

      const cleanup = this.playImages(
          this._images,
          this._ctx,
          this.IntervalTime
      )
      this._cleanupTimer = cleanup
    },

    playImages(images, ctx, intervalTime) {
      const timer = setInterval(() => {
        if (!this.startAnimation) return
        if (!this._canvasWidth || !this._canvasHeight) return
        if (!images.length) return

        this.drawFrame(this._currentFrameIndex)
        this._currentFrameIndex = (this._currentFrameIndex + 1) % images.length
      }, intervalTime)

      return () => clearInterval(timer)
    },

    async initCanvasWithRetry(retryCount = 0) {
      if (!this._isMounted) return

      await this.$nextTick()

      const canvas = this.$refs.animationCanvas
      if (!canvas) return

      if (!this._ctx) {
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          console.error('Failed to get canvas context')
          return
        }
        this._ctx = ctx
      }

      const ok = this.resizeCanvas()

      if (!ok) {
        if (retryCount < 10) {
          this._retryTimer = setTimeout(() => {
            this.initCanvasWithRetry(retryCount + 1)
          }, 120)
        }
        return
      }

      if (this.imagesLoaded) {
        this.drawCurrentFrame()
        if (this.startAnimation) {
          this.startPlayback()
        }
      }
    },

    handleResize() {
      this.stopPlayback()

      this.$nextTick(() => {
        const ok = this.resizeCanvas()
        if (!ok) return

        this.drawCurrentFrame()

        if (this.startAnimation) {
          this.startPlayback()
        }
      })
    }
  },

  async mounted() {
    this._isMounted = true

    await this.$nextTick()

    const canvas = this.$refs.animationCanvas
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      console.error('Failed to get canvas context')
      return
    }
    this._ctx = ctx

    this._resizeHandler = () => {
      this.handleResize()
    }
    window.addEventListener('resize', this._resizeHandler)

    await this.initCanvasWithRetry()

    const sources = []

    const firstImage = await import(`./bg/0.png`)
    sources.push(firstImage.default || firstImage)

    await this.loadImages2(sources)

    this.loadImages(sources, (images) => {
      if (!this._isMounted) return

      this._images = images
      this.imagesLoaded = images.length > 0
      this._currentFrameIndex = 0

      this.initCanvasWithRetry()

      if (this.imagesLoaded) {
        this.drawCurrentFrame()
        if (this.startAnimation) {
          this.startPlayback()
        }
      }
    })
  },

  beforeDestroy() {
    this._isMounted = false

    this.stopPlayback()

    if (this._retryTimer) {
      clearTimeout(this._retryTimer)
      this._retryTimer = null
    }

    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler)
      this._resizeHandler = null
    }

    this._images = []
    this._ctx = null
  }
}
</script>

<style scoped>
.animation_canvas {
  width: 100%;
  height: 100%;
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  pointer-events: none;
}
</style>