<template>
  <div class="container" ref="containerRef">
    <div
        v-for="flow in flows"
        :key="flow.id"
        class="flow-item"
        :style="getFlowStyle(flow)"
    >
      <NumericFlow />
    </div>
  </div>
</template>

<script>
import NumericFlow from './NumericFlow.vue';

export default {
  name: 'FlowContainer',
  // 注册组件
  components: {
    NumericFlow
  },
  // 数据定义
  data() {
    return {
      flows: [],
      animationId: null,
      containerWidth: 0,
      containerHeight: 0,
      flowCount: 0,
      resizeTimeout: null,
      // 限制最大流数量
      MAX_FLOWS: 6
    };
  },
  // 生命周期钩子 - 挂载完成后执行
  mounted() {
    this.updateContainerSize();
    this.initializeFlows();
    this.animateFlows();

    window.addEventListener('resize', this.handleResize, { passive: true });
  },
  // 生命周期钩子 - 销毁前清理
  beforeDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }
    window.removeEventListener('resize', this.handleResize);
  },
  // 方法定义
  methods: {
    // 生成随机流
    generateRandomFlow() {
      const scale = Math.random() * 0.5 + 0.7; // 减小范围避免性能问题
      const speed = Math.random() * 1.5 + 1;

      return {
        id: this.flowCount++,
        x: Math.random() * (this.containerWidth - 50),
        y: this.containerHeight + 50,
        scale: scale,
        speed: speed,
        opacity: Math.random() * 0.3 + 0.7,
      };
    },

    // 获取流的样式
    getFlowStyle(flow) {
      return {
        position: 'absolute',
        left: flow.x + 'px',
        top: flow.y + 'px',
        transform: `scale(${flow.scale}) translateZ(0)`, // 添加硬件加速
        opacity: flow.opacity,
        willChange: 'transform', // 提示浏览器优化
      };
    },

    // 更新容器尺寸
    updateContainerSize() {
      if (this.$refs.containerRef) {
        const rect = this.$refs.containerRef.getBoundingClientRect();
        this.containerWidth = rect.width;
        this.containerHeight = rect.height;
      }
    },

    // 优化动画循环
    animateFlows() {
      // 批量更新所有流的位置
      this.flows = this.flows.filter(flow => {
        flow.y -= flow.speed * 1.5; // 稍微减慢速度
        return flow.y > -200;
      });

      // 控制流的数量，避免无限增长
      if (this.flows.length < this.MAX_FLOWS && Math.random() < 0.2) { // 降低生成概率
        this.flows.push(this.generateRandomFlow());
      }

      this.animationId = requestAnimationFrame(this.animateFlows);
    },

    // 初始化流
    initializeFlows() {
      this.flows = [];
      // 初始流数量也要控制
      const initialCount = Math.min(6, this.MAX_FLOWS);
      for (let i = 0; i < initialCount; i++) {
        const flow = this.generateRandomFlow();
        flow.y = Math.random() * this.containerHeight;
        this.flows.push(flow);
      }
    },

    // 节流处理窗口大小变化
    handleResize() {
      if (this.resizeTimeout) {
        clearTimeout(this.resizeTimeout);
      }
      this.resizeTimeout = setTimeout(() => {
        this.updateContainerSize();
        this.flows.forEach(flow => {
          if (flow.x > this.containerWidth - 50) {
            flow.x = Math.random() * (this.containerWidth - 50);
          }
        });
      }, 100);
    }
  }
};
</script>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  /* 启用合成层 */
  transform: translateZ(0);
  pointer-events: none;
}

.flow-item {
  will-change: transform;
  /* 启用硬件加速 */
  transform: translateZ(0);
  backface-visibility: hidden;
}
</style>
