<template>
  <div ref="lottie" class="lottie"></div>
</template>

<script>
import lottie from 'lottie-web'
import alarmData from './data/data.json'

export default {
  name: 'LottieIcon',
  props: {
    renderer: { type: String, default: 'svg' }, // svg / canvas
    loop: { type: Boolean, default: true },
    autoplay: { type: Boolean, default: true },

    // 外部动态传入颜色：'#fff' / '#ffffff' / 'rgb(255,255,255)' / 'rgba(255,255,255,1)'
    color: { type: String, default: '#1f95ed' },

    // 是否同时修改描边和填充
    affectStroke: { type: Boolean, default: true },
    affectFill: { type: Boolean, default: true },

    // 是否强制保留原 alpha（很多动画用 alpha 做渐隐；你也可以改为 false 让 alpha 跟随 color）
    keepOriginalAlpha: { type: Boolean, default: true }
  },
  data() {
    return {
      anim: null
    }
  },
  mounted() {
    this.load()
  },
  beforeUnmount() {
    this.destroy()
  },
  watch: {
    color: {
      handler() {
        // 颜色变更 => 重新生成 animationData 并重载
        this.load()
      }
    },
    renderer() {
      this.load()
    },
    loop() {
      this.load()
    },
    autoplay() {
      this.load()
    },
    affectStroke() {
      this.load()
    },
    affectFill() {
      this.load()
    },
    keepOriginalAlpha() {
      this.load()
    }
  },
  methods: {
    load() {
      this.destroy()

      const rgba01 = this.parseColorToRgba01(this.color) // [r,g,b,a]，0~1
      const data = this.deepClone(alarmData)
      this.applyColorToLottieJson(data, rgba01, {
        affectStroke: this.affectStroke,
        affectFill: this.affectFill,
        keepOriginalAlpha: this.keepOriginalAlpha
      })

      this.anim = lottie.loadAnimation({
        container: this.$refs.lottie,
        renderer: this.renderer,
        loop: this.loop,
        autoplay: this.autoplay,
        animationData: data
      })
    },

    destroy() {
      if (this.anim) {
        this.anim.destroy()
        this.anim = null
      }
    },

    // ---------- JSON 改色核心：遍历所有 shapes，把 st(描边)/fl(填充) 的 c.k 改掉 ----------
    applyColorToLottieJson(root, rgba01, opt) {
      const { affectStroke, affectFill, keepOriginalAlpha } = opt
      const [nr, ng, nb, na] = rgba01

      const replaceColor = (colorObj) => {
        // colorObj 形如：{ a:0, k:[r,g,b,a], ix:... } 或关键帧：{ a:1, k:[{s:[...]}...] }
        if (!colorObj) return

        // 1) 静态色：a:0, k:[...]
        if (colorObj.a === 0 && Array.isArray(colorObj.k)) {
          const old = colorObj.k
          const alpha = keepOriginalAlpha && old.length >= 4 ? old[3] : na
          colorObj.k = [nr, ng, nb, alpha]
          return
        }

        // 2) 动画关键帧：a:1, k:[{s:[...]}...]
        if (colorObj.a === 1 && Array.isArray(colorObj.k)) {
          colorObj.k.forEach((kf) => {
            if (kf && Array.isArray(kf.s)) {
              const old = kf.s
              const alpha = keepOriginalAlpha && old.length >= 4 ? old[3] : na
              kf.s = [nr, ng, nb, alpha]
            }
            if (kf && Array.isArray(kf.e)) {
              const old = kf.e
              const alpha = keepOriginalAlpha && old.length >= 4 ? old[3] : na
              kf.e = [nr, ng, nb, alpha]
            }
          })
        }
      }

      const walk = (node) => {
        if (!node) return

        if (Array.isArray(node)) {
          node.forEach(walk)
          return
        }

        if (typeof node !== 'object') return

        // Lottie 的 shape item：
        // st = stroke，fl = fill；颜色字段通常在 item.c
        if (node.ty === 'st' && affectStroke) {
          replaceColor(node.c)
        }
        if (node.ty === 'fl' && affectFill) {
          replaceColor(node.c)
        }

        // 继续递归遍历常见字段
        // layers / shapes / it / assets 等都可能嵌套
        Object.keys(node).forEach((k) => {
          const v = node[k]
          if (v && (typeof v === 'object')) walk(v)
        })
      }

      walk(root)
    },

    // ---------- 颜色解析：把各种 CSS 色值转成 [r,g,b,a] 0~1 ----------
    parseColorToRgba01(input) {
      const s = String(input || '').trim()

      // #RGB / #RRGGBB / #RRGGBBAA
      if (s.startsWith('#')) {
        let hex = s.slice(1).trim()
        if (hex.length === 3) {
          hex = hex.split('').map(ch => ch + ch).join('')
        }
        if (hex.length === 6) {
          const r = parseInt(hex.slice(0, 2), 16)
          const g = parseInt(hex.slice(2, 4), 16)
          const b = parseInt(hex.slice(4, 6), 16)
          return [r / 255, g / 255, b / 255, 1]
        }
        if (hex.length === 8) {
          const r = parseInt(hex.slice(0, 2), 16)
          const g = parseInt(hex.slice(2, 4), 16)
          const b = parseInt(hex.slice(4, 6), 16)
          const a = parseInt(hex.slice(6, 8), 16) / 255
          return [r / 255, g / 255, b / 255, a]
        }
      }

      // rgb()/rgba()
      const m = s.match(/^rgba?\((.+)\)$/i)
      if (m) {
        const parts = m[1].split(',').map(x => x.trim())
        const r = this.clamp01(this.to255(parts[0]) / 255)
        const g = this.clamp01(this.to255(parts[1]) / 255)
        const b = this.clamp01(this.to255(parts[2]) / 255)
        const a = parts.length >= 4 ? this.clamp01(parseFloat(parts[3])) : 1
        return [r, g, b, a]
      }

      // 兜底：用浏览器解析任意合法 CSS 颜色名（white/red/...）
      // 通过临时元素取 computedStyle 转 rgba
      if (typeof window !== 'undefined' && window.document) {
        const el = document.createElement('div')
        el.style.color = s
        document.body.appendChild(el)
        const cs = getComputedStyle(el).color // "rgb(...)" or "rgba(...)"
        document.body.removeChild(el)
        return this.parseColorToRgba01(cs)
      }

      // 最后兜底：白色
      return [1, 1, 1, 1]
    },

    to255(v) {
      // 支持 "100%" 这种写法
      const str = String(v || '').trim()
      if (str.endsWith('%')) {
        const p = parseFloat(str.slice(0, -1))
        return this.clamp(255 * (p / 100), 0, 255)
      }
      return this.clamp(parseFloat(str), 0, 255)
    },

    clamp(x, min, max) {
      const n = Number.isFinite(x) ? x : min
      return Math.min(max, Math.max(min, n))
    },

    clamp01(x) {
      return this.clamp(x, 0, 1)
    },

    deepClone(obj) {
      // animationData 必须每次新对象，避免多次改色互相污染
      return JSON.parse(JSON.stringify(obj))
    }
  }
}
</script>

<style scoped>
.lottie {
  width: 100%;
  height: 100%;
  position: absolute;
  left: 0;
  top: 0;
}
</style>
