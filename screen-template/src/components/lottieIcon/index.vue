<template>
  <div ref="lottie" class="lottie"></div>
</template>

<script>
import lottie from 'lottie-web'

export default {
  name: 'LottieIcon',
  props: {
    // 父组件传入的 lottie json 对象（必传）
    animationData: { type: Object, required: true },

    renderer: { type: String, default: 'svg' }, // svg / canvas
    loop: { type: Boolean, default: true },
    autoplay: { type: Boolean, default: true },

    // 外部动态传入外圈颜色
    color: { type: String, default: '#fff' },

    // inner 预合成整体颜色（新增）
    innerColor: { type: String, default: '#010b17' },

    // 是否同时修改描边和填充
    affectStroke: { type: Boolean, default: true },
    affectFill: { type: Boolean, default: true },

    // 是否强制保留原 alpha
    keepOriginalAlpha: { type: Boolean, default: true },

    // inner 预合成层名称（可选：你的 AE/Bodymovin 可能不叫 inner）
    innerLayerName: { type: String, default: 'inner' }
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
    animationData: {
      deep: true,
      handler() {
        this.load()
      }
    },
    color() {
      this.load()
    },
    innerColor() {
      this.load()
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
    },
    innerLayerName() {
      this.load()
    }
  },
  methods: {
    load() {
      this.destroy()
      if (!this.animationData) return

      const outerRgba01 = this.parseColorToRgba01(this.color) // [r,g,b,a] 0~1
      const innerRgba01 = this.parseColorToRgba01(this.innerColor)

      // 重要：deep clone，避免复用同一个 animationData 对象被 lottie-web 内部修改导致问题
      //（尤其包含 repeaters 时，多次 loadAnimation 复用同对象更容易出问题）[web:8][web:5]
      const data = this.deepClone(this.animationData)

      this.applyColorToLottieJson(data, {
        outerRgba01,
        innerRgba01,
        innerLayerName: this.innerLayerName,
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

    /**
     * JSON 改色核心：
     * - 默认用 outerRgba01（props.color）
     * - 遍历到 inner 预合成层（ty:0 且 nm===innerLayerName），以及其引用到的 assets 预合成内容时用 innerRgba01（props.innerColor）
     *
     * 说明：
     * - Lottie “预合成层”是 layer ty=0，并通过 refId 指向 assets 里某个 precomp。[web:10][web:13]
     */
    applyColorToLottieJson(root, opt) {
      const { outerRgba01, innerRgba01, affectStroke, affectFill, keepOriginalAlpha } = opt

      const [or, og, ob, oa] = outerRgba01
      const [ir, ig, ib, ia] = innerRgba01

      // 名称命中 inner：包含 inner 即可（inner2/inner3/inner4 等都命中）[web:1]
      const nameContainsInner = (nm) =>
          typeof nm === 'string' && nm.toLowerCase().includes('inner')

      // 根据“当前是否在 inner”决定使用哪套颜色
      const replaceColor = (colorObj, isInner) => {
        if (!colorObj) return
        const [nr, ng, nb, na] = isInner ? [ir, ig, ib, ia] : [or, og, ob, oa]

        // 静态色：a:0, k:[...]
        if (colorObj.a === 0 && Array.isArray(colorObj.k)) {
          const old = colorObj.k
          const alpha = keepOriginalAlpha && old.length >= 4 ? old[3] : na
          colorObj.k = [nr, ng, nb, alpha]
          return
        }

        // 关键帧色：a:1, k:[{s:[...]...}]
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

      /**
       * 递归遍历：
       * ctx.isInnerRootLayer = 当前遍历上下文是否处于 inner 预合成内部
       */
      const walk = (node, ctx = {}) => {
        if (!node) return

        if (Array.isArray(node)) {
          node.forEach((child) => walk(child, ctx))
          return
        }

        if (typeof node !== 'object') return

        // 预合成层（ty:0），只要 layer 名称包含 inner 就认为进入 inner 预合成上下文
        if (node.ty === 0) {
          const isInnerCompLayer = nameContainsInner(node.nm) || nameContainsInner(node.refId)
          const nextCtx = { ...ctx, isInnerRootLayer: isInnerCompLayer ? true : ctx.isInnerRootLayer === true }

          Object.keys(node).forEach((k) => {
            const v = node[k]
            if (v && typeof v === 'object') walk(v, nextCtx)
          })
          return
        }

        // assets 里的预合成：不再写死 comp_0，只要 id 或 nm 含 inner 就当作 inner 预合成内容
        //（多数 Lottie 预合成在 assets 里有 id/nm/layers 结构）[web:12]
        if (Array.isArray(node.layers) && (nameContainsInner(node.nm) || nameContainsInner(node.id))) {
          const nextCtx = { ...ctx, isInnerRootLayer: true }
          Object.keys(node).forEach((k) => {
            const v = node[k]
            if (v && typeof v === 'object') walk(v, nextCtx)
          })
          return
        }

        // st = stroke，fl = fill
        if (node.ty === 'st' && affectStroke) {
          replaceColor(node.c, ctx.isInnerRootLayer === true)
        }
        if (node.ty === 'fl' && affectFill) {
          replaceColor(node.c, ctx.isInnerRootLayer === true)
        }

        // 继续往下遍历
        Object.keys(node).forEach((k) => {
          const v = node[k]
          if (v && typeof v === 'object') walk(v, ctx)
        })
      }

      walk(root, {})
    },

    // ---------- 颜色解析：把各种 CSS 色值转成 [r,g,b,a] 0~1 ----------
    parseColorToRgba01(input) {
      const s = String(input || '').trim()

      // #RGB / #RRGGBB / #RRGGBBAA
      if (s.startsWith('#')) {
        let hex = s.slice(1).trim()
        if (hex.length === 3) hex = hex.split('').map((ch) => ch + ch).join('')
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
        const parts = m[1].split(',').map((x) => x.trim())
        const r = this.clamp01(this.to255(parts[0]) / 255)
        const g = this.clamp01(this.to255(parts[1]) / 255)
        const b = this.clamp01(this.to255(parts[2]) / 255)
        const a = parts.length >= 4 ? this.clamp01(parseFloat(parts[3])) : 1
        return [r, g, b, a]
      }

      // 兜底：用浏览器解析任意合法 CSS 颜色名
      if (typeof window !== 'undefined' && window.document) {
        const el = document.createElement('div')
        el.style.color = s
        document.body.appendChild(el)
        const cs = getComputedStyle(el).color
        document.body.removeChild(el)
        return this.parseColorToRgba01(cs)
      }

      return [1, 1, 1, 1]
    },

    to255(v) {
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
