<!-- 3D配电室 -->
<template>
  <div class="ElectricRoom">
    <img :src="bg" alt="" class="bg">
  </div>
</template>

<script>
  import contentBg from '@/assets/images/newMenu/infrastructure/jps.png';

  export default {
    name: '3DElectricRoom',
    data () {
      return {
        bg: contentBg
      };
    }
  };
</script>

<style lang='scss' scoped>
  .ElectricRoom {
    width: 100%;
    height: 100%;
    img {
      width: 100%;
      height: 100%;
      margin-bottom: 60px;
    }
  }
</style>
