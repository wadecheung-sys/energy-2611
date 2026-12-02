<template>
  <div class="numeric-flow-container">
    <div
        v-for="(num, index) in numbers"
        :key="index"
        class="num"
        :style="getStyle(index)"
        ref="elRefs"
    >
      {{ num }}
    </div>
  </div>
</template>

<script>
import gsap from 'gsap';

export default {
  name: 'NumericFlow',
  // 数据定义
  data() {
    return {
      count: 10,
      numbers: [],
      animationId: null,
      lastUpdateTime: 0,
      updateInterval: 120 // 增加更新间隔，减少频率
    };
  },
  // 生命周期钩子 - 挂载完成后执行
  mounted() {
    // 初始化 numbers 数组
    this.numbers = Array(this.count).fill(0);

    this.randomizeNumbers();

    // 启动主动画循环
    this.animationId = requestAnimationFrame(this.animate);

    // 在下一帧确保 DOM 已渲染完成后执行 GSAP 动画
    this.$nextTick(() => {
      // Vue 2 中 v-for 使用 ref 会自动创建数组
      const elements = this.$refs.elRefs;

      if (elements && elements.length > 0) {
        // 简化 GSAP 动画，避免重复动画
        gsap.set(elements, {
          y: 0,
          opacity: 1
        });

        // 使用更简单的动画效果
        gsap.to(elements, {
          y: -2,
          duration: 1,
          stagger: 0.1,
          repeat: -1,
          yoyo: true,
          ease: 'power1.inOut'
        });
      }
    });
  },
  // 生命周期钩子 - 销毁前清理
  beforeDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    // 清理 GSAP 动画
    if (this.$refs.elRefs) {
      gsap.killTweensOf(this.$refs.elRefs);
    }
  },
  // 方法定义
  methods: {
    // 获取样式
    getStyle(index) {
      const maxSize = 24;
      const minSize = 10;
      const size = maxSize - ((maxSize - minSize) / (this.count - 1)) * index;
      const opacity = 1 - index / (this.count - 1);

      return {
        fontSize: size + 'px',
        color: '#5cb8fa',
        opacity: opacity,
        filter: 'drop-shadow(0 0 10px #3ea7ef)',
        // 添加硬件加速
        transform: 'translateZ(0)',
        willChange: 'transform'
      };
    },

    // 随机生成数字 - 减少不必要的更新
    randomizeNumbers() {
      const newNumbers = [];
      for (let i = 0; i < this.count; i++) {
        newNumbers[i] = Math.floor(Math.random() * 10);
      }
      this.numbers = newNumbers;
    },

    // 使用 requestAnimationFrame 替代 setInterval
    animate(currentTime) {
      if (currentTime - this.lastUpdateTime >= this.updateInterval) {
        this.randomizeNumbers();
        this.lastUpdateTime = currentTime;
      }

      this.animationId = requestAnimationFrame(this.animate);
    }
  }
};
</script>

<style scoped>
.numeric-flow-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  width: 40px;
}

.num {
  font-weight: bold;
  user-select: none;
  font-family: 'DingTalkJinBuTi';
  /* 启用硬件加速 */
  transform: translateZ(0);
  backface-visibility: hidden;
}
</style>
