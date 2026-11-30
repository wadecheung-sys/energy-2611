<!-- 智慧电力新增总览页 -->
<template>
  <div class="electricGenral">
    <img :src="bg" alt="" class="bg">
  </div>
</template>

<script>
  import contentBg from '@/assets/images/demo/zhdlZl.png';

  export default {
    name: 'electricGenral',
    data () {
      return {
        bg: contentBg
      };
    }
  };
</script>

<style lang='scss' scoped>
  .electricGenral {
    width: 100%;
    height: 100%;
    img {
      width: 100%;
      height: 100%;
    }
  }
</style>
