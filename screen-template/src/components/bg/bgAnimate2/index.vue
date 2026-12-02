<template>
  <div
      class="particle-background"
      :class="{ 'fullscreen': fullscreen }"
      ref="particleContainer"
  >
    <canvas ref="particlesCanvas" id="particles-canvas"></canvas>
    <slot></slot>
  </div>
</template>

<script>
import * as THREE from 'three';

export default {
  name: 'ParticleBackground',
  props: {
    // 粒子数量
    particleCount: {
      type: Number,
      default: 500
    },
    // 粒子颜色
    particleColor: {
      type: String,
      default: '#5cb8fa'
    },
    // 粒子大小
    particleSize: {
      type: Number,
      default: 10
    },
    // 是否全屏显示
    fullscreen: {
      type: Boolean,
      default: false
    },
    // 粒子透明度
    opacity: {
      type: Number,
      default: 1
    },
    // 是否启用辉光效果
    glow: {
      type: Boolean,
      default: true
    },
    // 辉光颜色
    glowColor: {
      type: String,
      default: ''
    },
    // 旋转速度
    rotationSpeed: {
      type: Object,
      default: function () {
        return {x: 0.001, y: 0.002};
      }
    },
    // 粒子分布范围
    particleRange: {
      type: Number,
      default: 1500
    },
    // 是否启用自动旋转
    autoRotate: {
      type: Boolean,
      default: true
    },
    // 粒子形状：'circle' 为圆形，'square' 为方形
    particleShape: {
      type: String,
      default: 'circle',
      validator: function (value) {
        return ['circle', 'square'].indexOf(value) !== -1;
      }
    }
  },
  // 重要：不要在data中声明Three.js对象，避免响应式代理
  data: function () {
    return {
      isInitialized: false
    }
  },
  computed: {
    finalGlowColor: function () {
      return this.glowColor || this.particleColor;
    },
    particleColorHex: function () {
      // 将颜色字符串转换为十六进制数值
      const color = this.particleColor.replace('#', '');
      return parseInt(color, 16);
    }
  },
  mounted: function () {
    var self = this;
    this.$nextTick(function () {
      self.initParticles();
      self.startAnimation();
    });

    // 监听窗口大小变化
    window.addEventListener('resize', this.handleResize);
  },
  beforeDestroy: function () {
    this.cleanup();
    window.removeEventListener('resize', this.handleResize);
  },
  watch: {
    particleCount: function () {
      this.reinitParticles();
    },
    particleColor: function () {
      this.updateParticleColor();
    },
    particleSize: function () {
      this.updateParticleSize();
    },
    particleShape: function () {
      this.reinitParticles();
    },
    rotationSpeed: {
      handler: function () {
        // 旋转速度变化时无需重新初始化，直接在动画循环中生效
      },
      deep: true
    }
  },
  methods: {
    // 创建圆形纹理
    createCircleTexture: function () {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;

      const context = canvas.getContext('2d');
      const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.2, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.4, 'rgba(255,255,255,0.8)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');

      context.fillStyle = gradient;
      context.fillRect(0, 0, 64, 64);

      return new THREE.CanvasTexture(canvas);
    },

    // 初始化 Three.js 粒子系统
    initParticles: function () {
      if (this.isInitialized) {
        this.cleanup();
      }

      const canvas = this.$refs.particlesCanvas;
      if (!canvas) return;

      // 将Three.js对象直接赋值给this，避免响应式代理
      // 这是关键修复：不通过data()声明，而是直接赋值
      this.scene = new THREE.Scene();

      // 创建相机
      const width = canvas.offsetWidth || window.innerWidth;
      const height = canvas.offsetHeight || window.innerHeight;
      this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 2000);
      this.camera.position.z = 1000;

      // 创建渲染器
      this.renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
      });
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // 创建粒子几何体
      const geometry = new THREE.BufferGeometry();
      const vertices = [];

      for (let i = 0; i < this.particleCount; i++) {
        vertices.push(
            (Math.random() - 0.5) * this.particleRange * 2,
            (Math.random() - 0.5) * this.particleRange * 2,
            (Math.random() - 0.5) * this.particleRange * 2
        );
      }

      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

      // 创建粒子材质
      const materialOptions = {
        color: this.particleColorHex,
        size: this.particleSize,
        transparent: true,
        opacity: this.opacity,
        blending: this.glow ? THREE.AdditiveBlending : THREE.NormalBlending,
        vertexColors: false,
        sizeAttenuation: true
      };

      // 根据形状设置不同的材质
      if (this.particleShape === 'circle') {
        // 使用纹理创建圆形粒子
        materialOptions.map = this.createCircleTexture();
        materialOptions.alphaTest = 0.001;
      }

      const material = new THREE.PointsMaterial(materialOptions);

      // 创建粒子系统
      this.points = new THREE.Points(geometry, material);
      this.scene.add(this.points);

      // 保存动画ID
      this.animationFrameId = null;
      this.isInitialized = true;
    },

    // 动画循环
    animate: function () {
      if (!this.isInitialized || !this.points || !this.scene || !this.camera || !this.renderer) {
        return;
      }

      var self = this;
      this.animationFrameId = requestAnimationFrame(function () {
        self.animate();
      });

      if (this.autoRotate) {
        this.points.rotation.x += this.rotationSpeed.x;
        this.points.rotation.y += this.rotationSpeed.y;
      }

      this.renderer.render(this.scene, this.camera);
    },

    // 开始动画
    startAnimation: function () {
      if (this.isInitialized && !this.animationFrameId) {
        this.animate();
      }
    },

    // 停止动画
    stopAnimation: function () {
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
    },

    // 重新初始化粒子
    reinitParticles: function () {
      this.stopAnimation();
      this.initParticles();
      this.startAnimation();
    },

    // 更新粒子颜色
    updateParticleColor: function () {
      if (this.points && this.points.material) {
        this.points.material.color.setHex(this.particleColorHex);
        this.points.material.needsUpdate = true;
      }
    },

    // 更新粒子大小
    updateParticleSize: function () {
      if (this.points && this.points.material) {
        this.points.material.size = this.particleSize;
        this.points.material.needsUpdate = true;
      }
    },

    // 处理窗口大小变化
    handleResize: function () {
      if (!this.camera || !this.renderer) return;

      const canvas = this.$refs.particlesCanvas;
      if (!canvas) return;

      const width = canvas.offsetWidth || window.innerWidth;
      const height = canvas.offsetHeight || window.innerHeight;

      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    },

    // 清理资源
    cleanup: function () {
      this.stopAnimation();

      if (this.points && this.scene) {
        this.scene.remove(this.points);
        if (this.points.geometry) {
          this.points.geometry.dispose();
        }
        if (this.points.material) {
          // 清理纹理
          if (this.points.material.map) {
            this.points.material.map.dispose();
          }
          this.points.material.dispose();
        }
        this.points = null;
      }

      if (this.renderer) {
        this.renderer.dispose();
        this.renderer = null;
      }

      this.scene = null;
      this.camera = null;
      this.isInitialized = false;
    }
  }
}
</script>

<style scoped>
.particle-background {
  position: fixed;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 10;
  top: 0;
  left: 0;
  pointer-events: none;
}

.particle-background.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 1;
}

#particles-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* 确保 slot 内容在粒子之上 */
.particle-background > :not(canvas) {
  position: relative;
  z-index: 2;
}
</style>
