<template>
  <div class="swiper-container" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <!-- :autoplay="false"-->
    <el-carousel :interval="4000" arrow="always" height="950px">
      <el-carousel-item v-for="item in swiperList">
        <img :src="item.imgUrl" alt="">
      </el-carousel-item>
    </el-carousel>
  </div>
</template>
<script>
  import { getSession } from '@/utils/tools';
  import byd from '@/assets/images/newMenu/cases/byd.png';
  import jt from '@/assets/images/newMenu/cases/szxz.png';
  import mljc from '@/assets/images/newMenu/cases/mljc.png';
  import slgc from '@/assets/images/newMenu/cases/ylblh.png';
  import ylyy from '@/assets/images/newMenu/cases/ylyy.png';
  import ycgs from '@/assets/images/newMenu/cases/ycgs.png';
  import gt from '@/assets/images/newMenu/cases/gt.png';

  export default {
    name: 'carrousel',
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        swiperList: [
          {
            id: '0001',
            imgUrl: slgc
          },
          {
            id: '0002',
            imgUrl: jt
          },
          {
            id: '0003',
            imgUrl: mljc
          },
          {
            id: '0004',
            imgUrl: ycgs
          },
          {
            id: '0005',
            imgUrl: gt
          },
          {
            id: '0006',
            imgUrl: byd
          },
          {
            id: '0007',
            imgUrl: ylyy
          },
        ]
      };
    },
    mounted () {
    },
    methods: {}
  };
</script>

<style scoped lang="scss">

  .swiper-container {
    width: 100%;
    background-color: $stable;
    color: $light;
    height: 100%;

    /deep/ .el-carousel__arrow{
      border: 2px solid #fff;
      width: 50px;
      height: 50px;
      i{
        font-size: 16px;
      }
    }
    img {
      width: 100%;
      height: 100%;
    }
  }
</style>
