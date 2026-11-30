<template>
  <div class="wrap index_warp">
    <img :src="bg" class="warp-bg"></img>
    <div class="layer"></div>
    <el-container class="container-warp">
      <v-header/>
      <el-container class="frame-warp">
        <v-slider/>
        <el-main class="main-warp">
          <template>
            <v-tags/>

            <div class="frame-warp">
              <app-main/>
            </div>

          </template>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>
<script>
  import vHeader from '@/components/newHeader.vue';
  import vSlider from '@/components/newSlider.vue';
  import vTags from '@/components/newTags.vue';
  import appMain from '@/components/appMain.vue';
  import bg from '@/assets/images/newMenu/situation_bg.png';
  // import newBg from "@/assets/images/bg.png";

  export default {
    name: 'index',
    components: {
      vHeader,
      vSlider,
      vTags,
      appMain
    },
    data () {
      return {
        bg: bg,
        // newBg,
        systems: []
//        systems: []
      };
    },
    mounted () {
    },
    methods: {}
  };
</script>
<style scoped lang="scss">
  .index_warp {
    position: absolute;
    height: 100vh;
    width: 100%;

    .layer{
      background: radial-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.7));
      width: 100%;
      height: 100%;
      position: absolute;
      z-index: 1;
    }

    .warp-bg {
      width: 100%;
      height: 100%;
      position: absolute;
      display: block;

    }

    .container-warp {
      height: calc(100% - 65px);
      margin-top: 60px;
      display: block;
    }
    .frame-warp {
      height: 100vh;
      margin-top: 65px;
    }

    .main-warp {
      background: url(../../static/bg.png) no-repeat;
      background-size: 100% 100%;
    }
  }
</style>
