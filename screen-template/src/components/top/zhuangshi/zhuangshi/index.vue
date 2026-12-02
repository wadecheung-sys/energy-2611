<template>
  <div class="arrow-container">
    <img
        v-for="index in 7"
        :key="index"
        :ref="'arrow_' + (index - 1)"
        src="./assets/zhuangshi.png"
        alt="arrow"
        class="arrow-item"
    >
  </div>
</template>

<script>
import { gsap } from 'gsap'

export default {
  name: 'ArrowAnimation',
  methods: {
    startAnimation() {
      const validArrows = []
      for (let i = 0; i < 7; i++) {
        const el = this.$refs['arrow_' + i]
        if (el) validArrows.push(el)
      }

      if (validArrows.length === 0) return

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.5 })

      for (let i = validArrows.length - 1; i >= 0; i--) {
        tl.to(validArrows[i], {
          opacity: 0.2,
          duration: 0.3,
          ease: 'power2.inOut'
        }, (validArrows.length - 1 - i) * 0.2)
      }

      const fadeOutEndTime = (validArrows.length - 1) * 0.2 + 0.3

      tl.to({}, { duration: 0 })

      for (let i = validArrows.length - 1; i >= 0; i--) {
        tl.to(validArrows[i], {
          opacity: 1,
          duration: 0.3,
          ease: 'power2.inOut'
        }, fadeOutEndTime + (validArrows.length - 1 - i) * 0.2)
      }
    }
  },
  mounted() {
    setTimeout(() => {
      this.startAnimation()
    }, 100)
  }
}
</script>

<style scoped lang="scss">
.arrow-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 20px;
}

.arrow-item {
  width: 15px;
  height: 9px;
  opacity: 1;

  &:hover {
    cursor: pointer;
  }
}
</style>
