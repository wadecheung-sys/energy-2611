<template>
  <canvas ref="animationCanvas" class="animation_canvas" id="animation_canvas"></canvas>
</template>

<script>
export default {
  name: 'AnimationCanvas',

  props: {
    fileLength: {
      type: Number,
      default: 124
    },
    IntervalTime: {
      type: Number,
      default: 50
    },
    startAnimation: {
      type: Boolean,
      default: true
    }
  },

  data() {
    return {
      imagesLoaded: false,
      _cleanupTimer: null,
      _images: [],
      _ctx: null,
      _canvasWidth: 0,
      _canvasHeight: 0
    };
  },

  watch: {
    // startAnimation 从 false -> true 时，确保 interval 已经启动；从 true -> false 时仅暂停绘制（沿用你原逻辑）
    startAnimation() {
      // 这里不强制 clearInterval，只保持 playImages 内部的“return 暂停绘制”行为
      // 若你希望 startAnimation=false 时完全停掉定时器，可在此处 clearInterval 并在 true 时重启
    }
  },

  methods: {
    async loadImages2(sources) {
      // 依次动态引入 1..fileLength
      for (let i = 1; i <= this.fileLength; i++) {
        const image = await import(`./bg/${i}.png`);
        sources.push(image.default || image);
      }
    },

    loadImages(sources, callback) {
      let loadedImages = 0;
      const numImages = sources.length;
      const images = new Array(numImages);

      for (let i = 0; i < numImages; i++) {
        images[i] = new Image();
        images[i].onload = () => {
          loadedImages += 1;
          if (loadedImages >= numImages) callback(images);
        };
        images[i].src = sources[i];
      }
    },

    playImages(images, ctx, width, height, intervalTime) {
      let imageNow = 0;

      const timer = setInterval(() => {
        if (!this.startAnimation) {
          // 沿用你原来的逻辑：不绘制，相当于暂停
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(images[imageNow], 0, 0, width, height);
        imageNow = (imageNow + 1) % images.length;
      }, intervalTime);

      return () => clearInterval(timer);
    }
  },

  async mounted() {
    // Vue2 中用 this.$nextTick 获取 DOM 后再拿 canvas ref [web:5][web:7]
    await this.$nextTick();

    const canvas = this.$refs.animationCanvas;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      // eslint-disable-next-line no-console
      console.error('Failed to get canvas context');
      return;
    }

    this._ctx = ctx;

    const sources = [];

    // 先加载并显示第 0 张
    const firstImage = await import(`./bg/0.png`);
    sources.push(firstImage.default || firstImage);

    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;

    this._canvasWidth = width;
    this._canvasHeight = height;

    canvas.width = width;
    canvas.height = height;

    const firstImgElement = new Image();
    firstImgElement.src = sources[0];
    firstImgElement.onload = () => {
      ctx.drawImage(firstImgElement, 0, 0, width, height);
    };

    // 再加载剩余图片路径
    await this.loadImages2(sources);

    // 预加载所有图片并开始播放
    this.loadImages(sources, (images) => {
      this.imagesLoaded = true;
      this._images = images;

      if (this.startAnimation) {
        const cleanup = this.playImages(images, ctx, width, height, this.IntervalTime);
        this._cleanupTimer = cleanup;
      }
    });
  },

  beforeDestroy() {
    // Vue2 销毁前清理定时器（对应 Vue3 onUnmounted）[web:2]
    if (typeof this._cleanupTimer === 'function') {
      this._cleanupTimer();
      this._cleanupTimer = null;
    }
  }
};
</script>

<style scoped>
.animation_canvas {
  height: 50%;          /* 或者你想要的具体宽度 */
  aspect-ratio: 1 / 1;  /* 宽高比1:1 */
  position: absolute;
  z-index: -1;
  pointer-events: none;
  display: block;       /* 避免inline元素带来的空隙 */
  opacity: 1;
}
</style>
