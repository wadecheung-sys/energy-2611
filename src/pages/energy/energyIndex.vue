<template>
  <div class="wrap index_warp">
    <div class="layer" v-if="isTsg"></div>
    <el-container class="container-warp">
      <v-header></v-header>
      <el-container class="frame-warp">
        <v-slider/>
        <v-tags v-if="globalval.isAllScreen == false"/>
        <el-main class="main-warp">
          <div class="frame-box">
            <app-main/>
          </div>
        </el-main>
      </el-container>
      <el-notify></el-notify>
    </el-container>
  </div>
</template>

<script>
import vHeader from '@/components/newHeader.vue'
import vSlider from '@/components/newSlider.vue'
import vTags from '@/components/newTags.vue'
import appMain from '@/components/appMain.vue'
import operationKs from '@/assets/images/ks/zu308.png'
import operation from '@/assets/images/newMenu/zu306.png'
import elNotify from '@/components/notify'
import { getSession } from '@/utils/tools'
import globalval from '@/utils/globalval'
import globalfooter from '@/utils/globalfooter'

export default {
  name: 'index',
  components: { vHeader, vSlider, vTags, appMain, elNotify },
  data () {
    return {
      globalval,
      globalfooter,
      bg: getSession('company_name') === '矿石' ? operationKs : operation,
      isTsg: getSession('company_name') !== '矿石',
      hideFooter: 0
    }
  },
  created () {
    globalfooter.set_status(this.hideFooter)
  }
}
</script>

<style scoped lang="scss">
.index_warp {
  position: absolute;
  width: 100%;
  height: 100vh;
  background: #071726;
  overflow: hidden;
}
.layer {
  position: absolute;
  z-index: -1;
  width: 100%;
  height: 100%;
  background: #071726;
}
.container-warp {
  display: block;
  height: 100vh;
  margin: 0;
  padding-top: 60px;
  box-sizing: border-box;
}
.frame-warp {
  display: flex;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0 10px 10px 0;
  box-sizing: border-box;
  text-align: left;
  overflow: hidden;
}
.main-warp {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 0 0 10px;
  overflow: hidden;
  box-sizing: border-box;
}
.frame-box {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background: #071726;
  scrollbar-width: thin;
  scrollbar-color: #2a566e #071726;
}
@media (max-width: 1100px) {
  .frame-warp { padding-right: 0; }
  .main-warp { padding-left: 6px; }
}
</style>
