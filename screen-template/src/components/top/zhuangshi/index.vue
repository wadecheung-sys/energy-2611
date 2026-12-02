<template>
  <div class="zhuangshi">
    <div class="leftZhuangshi">
      <zhuangshi></zhuangshi>
    </div>
    <div class="rightZhuangshi">
      <zhuangshi></zhuangshi>
    </div>
  </div>
</template>

<script>
import zhuangshi from "./zhuangshi/index.vue";

export default {
  name: "PageTop",

  components: {
    zhuangshi
  },
};
</script>

<style lang="scss" scoped>
.pageTop {
  width: 100%;
  height: 300px;
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-wrap: nowrap;
  flex-direction: row;
  align-content: flex-start;
  position: relative;
  z-index: 12;
  pointer-events: none;

  .leftZhuangshi {
    position: absolute;
    left: 27%;
    top: 50px;
  }

  .rightZhuangshi {
    position: absolute;
    right: 27%;
    top: 50px;
    transform: scaleX(-1);
  }
}
</style>
