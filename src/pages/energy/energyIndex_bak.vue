<template>
  <div class="energy-wrap">

    <common-header v-on:stateCollapse="getcollapse"></common-header>
    <el-container class="main-box">
      <v-slider :switchCollapse="isCollapse"></v-slider>
      <!--中间内容-->
      <el-main :class="{isCollapsed:isCollapse}">
        <template>
          <v-tags></v-tags>
          <div class="content-warp">
            <app-main/>
          </div>
        </template>
      </el-main>
    </el-container>
    <!--<router-view/>-->
  </div>

</template>

<script>
  import commonHeader from '@/components/header.vue'
  import vSlider from '@/components/slider.vue'
  import vTags from '@/components/tags.vue'
  import appMain from '@/components/appMain.vue'
  import bus from '../../components/bus'
  export default {
    name: 'energyIndex',
    components:{
      commonHeader,
      vSlider,
      vTags,
      appMain
    },
    data() {
      return {
        activeName2: 'first',
        isCollapse:false
      }
    },
    methods: {
      getcollapse:function (data) {
        this.isCollapse = data;
      },
      handleOpen(key, keyPath) {
      },
      handleClose(key, keyPath) {
      },
      handleClick(tab, event) {
      },
      //打开新的页面
      addPage:function (e) {

      },
      //关闭当前tab
      removeTab:function () {

      }
    },
    mounted(){
      // this.tagsList.push('colligationEnergy');
      console.log('energyIndx');
    },
    created(){
      bus.$on('collapse', msg => {
        this.collapse = msg;
      })

      // 只有在标签页列表里的页面才使用keep-alive，即关闭标签之后就不保存到内存中了。
      bus.$on('tags', msg => {
        let arr = [];
        for(let i = 0, len = msg.length; i < len; i ++){
          msg[i].name && arr.push(msg[i].name);
        }
        this.tagsList = arr;
      })
    }
  }
</script>
<style scoped lang="scss">
  .energy-wrap {
    height: 100vh;
    overflow: auto;

    .main-box {
      height: calc(100% - 60px);
      margin-top: 60px;
      display: block;
      text-align: left;
      background-color: $bg;
      position: relative;
      /*overflow-y: auto;*/
      .content-warp {
        padding-bottom: 0;
      }
      .el-main {
        background-color: $bg;
        padding-left: 210px;
        &.isCollapsed {
          padding-left: 20px;
        }
      }
    }
  }

</style>
