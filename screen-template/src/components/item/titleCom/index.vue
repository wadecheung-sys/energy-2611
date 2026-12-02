<template>
  <div class="pageTitle" v-if="titleArray.length > 0">
    <!--线条动画-->
    <lineAnimate :type="type"></lineAnimate>

    <div class="pageTitlel">

      <!--lottie动画-->
      <div class="iconMain">
        <lottieIcon :loop="true" color="#fff" :animationData="lottieData"></lottieIcon>
      </div>

      <!-- titleType = 0：原逐字 appear -->
      <template v-if="titleType === 0">
        <p
            class="text"
            v-for="(char, index) in titleArray"
            :key="index"
            :style="{ '--delay': index * 0.1 + 0.8 + 's' }"
        >
          {{ char }}
        </p>
      </template>

      <!-- titleType = 1：AI 打字机逐字输出（无光标） -->
      <p v-else class="typingText">
        {{ displayText }}
      </p>
    </div>
  </div>
</template>

<script>
import lineAnimate from './lineAnimate/index.vue'
import lottieIcon from '@/components/lottieIcon/index.vue'

export default {
  name: 'PageTitle',
  components: {
    lineAnimate,
    lottieIcon
  },
  props: {
    name: {
      type: String,
      default() {
        return ''
      }
    },
    type: {
      type: Number,
      default() {
        return 0
      }
    },
    lottieData: {
      type: Object,
      default() {
        return null
      }
    },
    // 0：原效果；1：打字机
    titleType: {
      type: Number,
      default() {
        return 0
      }
    }
  },
  data() {
    return {
      displayText: '',
      typingTimer: null
    }
  },
  computed: {
    titleArray() {
      return this.name.split('')
    },
    titleZsStyle() {
      return {
        left: this.type === 0 ? '44%' : '23%'
      }
    }
  },
  watch: {
    name: {
      immediate: true,
      handler(val) {
        if (this.titleType === 1) this.startTyping(val || '')
        else this.stopTyping()
      }
    },
    titleType: {
      immediate: true,
      handler(val) {
        if (val === 1) this.startTyping(this.name || '')
        else this.stopTyping()
      }
    }
  },
  beforeDestroy() {
    // Vue2：组件销毁前清除定时器
    this.stopTyping()
  },
  methods: {
    stopTyping() {
      if (this.typingTimer) clearInterval(this.typingTimer)
      this.typingTimer = null
      this.displayText = ''
    },
    startTyping(text) {
      if (this.typingTimer) clearInterval(this.typingTimer)
      this.displayText = ''

      let i = 0
      const speed = 80

      this.typingTimer = setInterval(() => {
        if (i >= text.length) {
          clearInterval(this.typingTimer)
          this.typingTimer = null
          return
        }
        this.displayText += text.charAt(i)
        i++
      }, speed)
    }
  }
}
</script>

<style lang="scss" scoped>
.pageTitle {
  width: 100%;
  height: 40px;
  position: relative;
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: nowrap;
  flex-direction: row;

  .corner {
    position: absolute;
    width: 6px;
    height: 2px;
    background-color: #f4e17e;
  }

  .top-left {
    top: 0;
    left: 0;
  }

  .top-right {
    top: 0;
    right: 0;
  }

  .bottom-left {
    bottom: 1px;
    left: 0;
  }

  .bottom-right {
    bottom: 1px;
    right: 0;
  }

  .pageTitlel {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    flex-wrap: nowrap;
    flex-direction: row;

.iconMain {
      width: 40px;
      height: 20px;
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-wrap: nowrap;
      flex-direction: row;
      align-content: flex-start;
    }
    img {
      width: 38px;
      margin-left: 10px;
    }

    .text {
      opacity: 0;
      font-family: DingTalkJinBuTi;
      font-weight: 600;
      font-size: 18px;
      color: #FFFFFF;
      transform: translateY(1em);
      animation: appear 0.5s forwards;
      animation-delay: var(--delay);
    }

    /* titleType=1：打字机文本（无光标） */
    .typingText {
      margin: 0;
      font-family: DingTalkJinBuTi;
      font-weight: 600;
      font-size: 18px;
      color: #FFFFFF;
      white-space: nowrap;
    }
  }
}

@keyframes appear {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.titlezhuangshi2 {
  width: 60px;
  height: 22.5px;
  position: absolute;
  top: -20%;
  pointer-events: none;
}
</style>
