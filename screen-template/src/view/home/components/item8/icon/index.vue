<template>
  <div class="digitalIcon">
    <div class="iconTop">
      <div ref="titleLeft" class="titleLeft"></div>
      <span>{{ item.title }}</span>
      <div ref="titleRight" class="titleRight"></div>
    </div>
    <div class="biaozhu">
      <sequence></sequence>
    </div>
  </div>
</template>

<script>
import {gsap} from 'gsap';
import sequence from './sequence/index.vue'

export default {
  props: ['item'],
  components: {sequence},
  data() {
    return {
      list: [],
    }
  },
  mounted() {
    // 创建相反方向左右晃动动画
    this.createOppositeShakeAnimation();
  },
  methods: {
    createOppositeShakeAnimation() {
      // 创建时间线动画，实现无限循环的相反方向晃动效果
      const tl = gsap.timeline({ repeat: -1, yoyo: true });

      // 第一阶段：左侧向右，右侧向左（向中心收缩）
      tl.to(this.$refs.titleLeft, {
        x: 5, // 左侧元素向右移动5像素
        duration: 0.8,
        ease: "power2.inOut"
      })
          .to(this.$refs.titleRight, {
            x: -5, // 右侧元素向左移动5像素
            duration: 0.8,
            ease: "power2.inOut"
          }, "<") // "<" 表示与上一个动画同时开始

          // 第二阶段：左侧向左，右侧向右（向两边扩展）
          .to(this.$refs.titleLeft, {
            x: -5, // 左侧元素向左移动5像素
            duration: 0.8,
            ease: "power2.inOut"
          })
          .to(this.$refs.titleRight, {
            x: 5, // 右侧元素向右移动5像素
            duration: 0.8,
            ease: "power2.inOut"
          }, "<"); // 与上一个动画同时开始

      // 方式二：更简洁的实现方式（使用不同的初始值）
      // gsap.set([this.$refs.titleLeft, this.$refs.titleRight], { x: 0 }); // 重置初始位置

      // const tl = gsap.timeline({ repeat: -1, yoyo: true });

      // tl.to(this.$refs.titleLeft, {
      //   x: "+=5", // 左侧元素相对当前位置向右移动5像素
      //   duration: 0.8,
      //   ease: "power2.inOut"
      // })
      // .to(this.$refs.titleRight, {
      //   x: "-=5", // 右侧元素相对当前位置向左移动5像素
      //   duration: 0.8,
      //   ease: "power2.inOut"
      // }, 0); // 0 表示与第一个动画同时开始

      // 方式三：使用 fromTo 方法实现精确控制
      // const tl = gsap.timeline({ repeat: -1, yoyo: true });

      // tl.fromTo(this.$refs.titleLeft,
      //   { x: 0 },
      //   { x: 5, duration: 0.8, ease: "power2.inOut" }
      // )
      // .fromTo(this.$refs.titleRight,
      //   { x: 0 },
      //   { x: -5, duration: 0.8, ease: "power2.inOut" },
      //   0
      // );
    }
  }
}
</script>

<style lang="scss" scoped>
.digitalIcon {
  position: relative;
  width: 160PX;
  height: 76PX;
  display: flex;
  flex-direction: column;
  align-items: center; // 水平居中
  justify-content: flex-start; // 内容从底部开始排列

  .iconTop {
    width: 100%;
    height: 26PX;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: nowrap;
    flex-direction: row;
    align-content: flex-start;
    position: relative;
    font-size: 18px;
    font-family: DingTalkJinBuTi;
    background: url("./assets/titlebg.png") no-repeat;
    background-size: 100% 100%;

    span {
      flex: 1 1 auto;
      min-width: 0;
      text-align: center;
      white-space: nowrap;
      font-size: 16px;
      letter-spacing: 0;
      color: #dff4ff;
      text-shadow: 0 0 8px rgba(60, 190, 255, .8);
    }
  }

}

.biaozhu {
  position: relative;
  width: 50PX;
  height: 50PX;
  flex-shrink: 0;
}

.titleLeft {
  background: url("./assets/titleLeft.png") no-repeat;
  width: 13PX;
  height: 28PX;
  background-size: 100% 100%;
}

.titleRight {
  background: url("./assets/titleLeft.png") no-repeat;
  width: 13PX;
  height: 28PX;
  background-size: 100% 100%;
  transform: scaleX(-1); // 横向镜像翻转
}
</style>
