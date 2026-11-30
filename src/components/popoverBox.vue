<!--科技感3d弹框-->
<template>
  <div class="pop-warp">
    <div class="pop-header"><span class="title">{{title}}</span><img :src="headerBg" alt=""></div>
    <div class="pop-body">
      <slot></slot>
    </div>

  </div>
</template>

<script>
  import headerBg from '@/assets/images/three/title_350.png';
  export default {
    name: "reactBox",
    props: {
      'title': String,
      //左右线的样式可以通过传参改变
      lineStyle: {
        type: String,
        default: 'min-height: 390px;top:30px;'
      }
    },
    data() {
      return {
        headerBg:headerBg,
      };
    }
  };
</script>
<style scoped lang="scss">
  .pop-warp {

    .pop-header{
      position: relative;
      width: 437px;
      height: 149px;
      line-height: 149px;
      color: #fff;
      text-align: left;
      font-size: 18px;
      font-weight: 400;
      margin: 0;
      z-index: 30;

      .title{
        position: absolute;
        padding-left: 105px;
      }
    }

    .pop-body{
      position: relative;
      top:-53px;
      background-color: rgba(21,30,49,.5);
      border: 1px solid #151e31;
      width: 348px;
      margin: 0 auto;
      padding: $box-inner-gap;
    }
  }
</style>
