<template>
  <div ref="root" class="lottiebg">
    <!-- 背景层：默认隐藏，动画 complete 后显示 -->
    <div class="bg" :class="{ show: completed }" :style="bgStyle"></div>
    <template v-if="completed">
      <animatebgBig v-if="type==2"></animatebgBig>
      <animatebg v-else></animatebg>
    </template>
    <div ref="lottie" class="lottie"></div>
  </div>
</template>

<script>
import lottie from 'lottie-web'
import data from './data/data.json'
import data2 from './data/data2.json'
import bg2 from './aseets/bg2.png'
import bg2Big from './aseets/bg2Big.png'
import animatebg from './animatebg/index.vue'
import animatebgBig from './animatebgBig/index.vue'

export default {
  name: 'lottiebg',
  components: {
    animatebg,
    animatebgBig
  },
  emits: ['done'],
  props: {
    type: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      anim: null,
      completed: false,
      emitted: false
    }
  },
  computed: {
    bgStyle() {
      const img = this.type === 0 ? bg2 : bg2Big
      return {
        backgroundImage: `url("${img}")`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: '100% 100%'
      }
    }
  },
  mounted() {
    this.initOnce()
  },
  beforeUnmount() {
    this.destroy()
  },
  methods: {
    initOnce() {
      if (this.anim) return

      // type=0 用 data，否则用 data2
      const source = this.type === 0 ? data : data2
      const json = JSON.parse(JSON.stringify(source))

      this.anim = lottie.loadAnimation({
        container: this.$refs.lottie,
        renderer: 'svg',
        loop: false,
        autoplay: true,
        animationData: json,
        rendererSettings: {
          viewBoxOnly: true,
          preserveAspectRatio: 'none'
        }
      })

      this.anim.addEventListener('DOMLoaded', () => {
        const c = this.$refs.lottie
        const svg = c && c.querySelector('svg')
        if (!svg) return
        svg.setAttribute('width', '100%')
        svg.setAttribute('height', '100%')
        svg.setAttribute('preserveAspectRatio', 'none')
        svg.style.width = '100%'
        svg.style.height = '100%'
        svg.style.display = 'block'
      })

      this.anim.addEventListener('complete', () => {
        if (this.completed) return
        this.completed = true

        // 可选：固定最后一帧
        const tf = this.anim.totalFrames || 1
        const last = Math.max(0, tf - 1)
        if (this.anim.goToAndStop) this.anim.goToAndStop(last, true)

        if (this.emitted) return
        this.emitted = true
        this.$emit('done')
      })
    },

    destroy() {
      if (this.anim) {
        this.anim.destroy()
        this.anim = null
      }
    }
  }
}
</script>

<style scoped>
.lottiebg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 1;
  pointer-events: none;
}

/* 背景：默认不显示，等动画 complete 后才显示 */
.bg {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  height: 100%;

  transition: opacity 300ms ease;
  will-change: opacity;
}

.bg.show {
  opacity: 1;
}

.lottie {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}
</style>
