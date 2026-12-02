<template>
  <div class="icon_right">
    <img ref="iconImg" src="./assets/icon_right.png" alt="">
  </div>
</template>

<script>
import {gsap} from 'gsap';

export default {
  name: "icon",
  mounted() {
    gsap.to(this.$refs.iconImg, {
      x: '+=5', // 在y轴上移动20px
      repeat: -1, // 无限重复
      yoyo: true, // 在每次迭代结束时反向动画
      duration: 1, // 动画持续时间为0.5秒
      ease: 'power1.inOut' // 使用'inOut'缓动函数
    });
  }
}
</script>

<style lang="scss" scoped>

.icon_right {
  width: 15px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  margin-left: -15px;

  img {
    width: 15px;
    position: relative;
  }
}

</style>
