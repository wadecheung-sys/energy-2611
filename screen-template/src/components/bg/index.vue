<template>
  <div class="bgMain">
    <bgAnimate></bgAnimate>
    <bgAnimate2></bgAnimate2>
    <video ref="bgVideo" class="bg_video" autoplay loop muted playsinline>
      <source src="./assets/bg.mp4?1211" type="video/mp4">
      您的浏览器不支持 video 标签。
    </video>
  </div>
</template>

<script>
import bgAnimate from "./bgAnimate/index.vue";
import bgAnimate2 from "./bgAnimate2/index.vue";

export default {
  data() {
    return {
      bgVideo: null
    };
  },
  components: {
    bgAnimate,
    bgAnimate2
  },
  mounted() {
    this.$nextTick(() => {
      this.bgVideo = this.$refs.bgVideo;
      if (this.bgVideo) {
        // 确保视频加载完成后自动播放
        this.bgVideo.addEventListener('loadedmetadata', () => {
          this.bgVideo.play().catch(error => {
            console.error('自动播放失败:', error);
          });
        });
      }
    });
  }
};
</script>

<style scoped>
.bg_video {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: -1;
  object-fit: cover;
  pointer-events: none;
}
</style>