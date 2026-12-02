<template>
  <div class="itemBody" :data-module-id="name">
    <div class="itemBody2" ref="inner" v-if="show">
      <titleCom :type="type" :lottieData="lottieData" :name="name"></titleCom>
      <div class="itemBodyInner" :class="{ itemBodyInner2: !name }">
        <slot></slot>
        <div class="zhuangshi">
          <zhuangshi></zhuangshi>
        </div>
        <div class="zhuangshi2">
          <zhuangshi></zhuangshi>
        </div>
      </div>
    </div>

    <div class="bg" ref="bg" v-if="!show"></div>
  </div>
</template>

<script>
import {gsap} from 'gsap'
import lottieIcon from '@/components/lottieIcon/index.vue'
import titleCom from "./titleCom/index.vue";
import zhuangshi from "./zhuangshi/index.vue";
export default {
  data() {
    return {
      show: false
    }
  },
  components: {
    lottieIcon,
    titleCom,
    zhuangshi
  },
  props: {
    delay: {
      type: Number,
      default() {
        return 0
      }
    },
    duration: {
      type: Number,
      default() {
        return 0.5
      }
    },
    name: {
      type: String,
      default() {
        return ''
      }
    },
    type: {
      type: Number,
      default() {
        return 0;
      },
    },
    /**
     * 新增：父组件传入的 lottie json 对象
     * 用法：:lottieData="import进来的json"
     */
    lottieData: {
      type: Object,
      default() {
        return null
      }
    },

    // 你原来这个 icon 字段先保留（如果不用可以后续删掉）
    icon: {
      type: String,
      default() {
        return ''
      }
    }
  },
  computed: {
    titleArray() {
      return this.name.split('')
    }
  },
  mounted() {
    const that = this
    gsap.to(this.$refs.bg, {
      height: '100%',
      delay: that.delay,
      duration: that.duration,
      ease: 'none',
      onComplete: () => {
        this.getMainAnimation()
      }
    })
  },
  methods: {
    getMainAnimation() {
      const that = this
      setTimeout(() => {
        that.show = true
        that.$nextTick(() => {
          gsap.to(that.$refs.inner, {
            opacity: 1,
            duration: 1
          })
        })
      }, 100)
    }
  }
}
</script>

<style lang="scss" scoped>
.itemBody {
  position: relative;
  width: 100%;
  height: 100%;

  .itemBody2 {
    position: relative;
    width: 100%;
    height: calc(100% - 0px);
    background: url("./assets/itembg.png");
    background-size: 100%;
    border-top: 0;
    backdrop-filter: blur(10px);
  }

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
        width: 20px;
        height: 20px;
        position: relative;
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
    }
  }

  .itemBodyInner {
    position: relative;
    width: calc(100% - 0px);
    margin-left: 0px;
    height: calc(100% - 45px);
    display: flex;
    margin-top: 5px;
    justify-content: center;
    align-items: center;
    flex-wrap: nowrap;
    flex-direction: column;
    align-content: flex-start;
    box-shadow: inset 0 0 10px rgb(7, 101, 177);
  }

  .itemBodyInner2 {
    height: calc(100% - 0px) !important;
  }

  .bg {
    height: 0%;
    margin-top: 5px;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    border-top: 0;
    background: linear-gradient(to bottom, rgba(#3683bf, 0.3), rgba(#3683bf, 0.8));
  }
}

@keyframes appear {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.iconMain {
  width: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: nowrap;
  flex-direction: row;
  align-content: flex-start;
  margin-right: 8px;
  margin-left: 10px;

  i {
    font-size: 20px;
    // 渐变色
    background: linear-gradient(to bottom, #fff 0%, #79efff 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    color: transparent;
  }
}
.zhuangshi{
  position: absolute;
  left: 0;
  bottom: -5px;
  width: 75px;
  height: 57px;
  transform: scaleY(-1);
  transform-origin: center;
}
.zhuangshi2{
  position: absolute;
  right: 0;
  top: -5px;
  width: 75px;
  height: 57px;
  transform: scaleX(-1);
  transform-origin: center;
}
</style>