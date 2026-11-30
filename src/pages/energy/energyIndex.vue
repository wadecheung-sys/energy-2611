<template>
  <div class="wrap index_warp">
    <div class="layer" v-if="isTsg"></div>
    <el-container class="container-warp">
      <v-header></v-header>
      <el-container class="frame-warp">
        <v-slider/>
        <el-main class="main-warp">
          <template>
            <v-tags/>

            <div class="frame-box" :style="globalval.isAllScreen == true?'height:100vh':'height:88vh'">
              <app-main/>
            </div>

          </template>
        </el-main>
      </el-container>
      <el-notify></el-notify>
      <div class="copyright-box footer_img_box">
        <!-- <img :src="footer" alt="" v-if="!globalfooter.hideFooter"> -->
      </div>
    </el-container>
  </div>
</template>
<script>
  import vHeader from '@/components/newHeader.vue';
  import vSlider from '@/components/newSlider.vue';
  import vTags from '@/components/newTags.vue';
  import appMain from '@/components/appMain.vue';
  import operation_ks from '@/assets/images/ks/zu308.png';
  import operation from '@/assets/images/newMenu/zu306.png';
  import elNotify from '@/components/notify';
  import { getSession } from '@/utils/tools';
  import footer from '@/assets/images/newMenu/footer.png';
  import globalval from "@/utils/globalval";
  import globalfooter from "@/utils/globalfooter";

  export default {
    name: 'index',
    components: {
      vHeader,
      vSlider,
      vTags,
      appMain,
      elNotify
    },
    data () {
      return {
        globalval,
        globalfooter,
        footer,
        bg: getSession('company_name')=='矿石'?operation_ks:operation,
        isTsg:getSession('company_name')=='矿石'?false:true,
        systems: [],
        hideFooter: 0
      };
    },
    watch: {

    },
    created (){
      globalfooter.set_status(this.hideFooter)
    },
    mounted () {
      
    },
    methods: {

    }
  };
</script>
<style scoped lang="scss">
  .index_warp {
    position: absolute;
    height: 100vh;
    width: 100%;

    .layer {
      background: #121721;
      width: 100%;
      height: 100%;
      position: absolute;
      z-index: -1;
    }


    .container-warp {
      height: calc(100% - 65px);
      margin-top: 60px;
      display: block;
    }
    .frame-warp {
      height: 100vh;
      margin-top: 5px;
      padding-bottom: 10px;
      text-align: left;
      padding-right: 10px;
    }

    .frame-box {
      overflow-y: auto;
      overflow-x: hidden;
      height: 88vh;
    }

    .copyright-box{
      position: fixed;
      right: 0px;
      bottom: 0px;
      z-index: 0;
      img{
        width: 100%;
      }
    }
  }
</style>
