<template>
  <div class="wrap index_warp">
    <div class="logo-bar">
      <img src="../assets/images/logo.png" alt="">
    </div>
    <img src="../assets/images/index_bg.png" alt="">
    <div class="system-box">
      <div class="system-item" @click="openPage(item)" v-for="(item,index) in systems">{{item.name}}</div>
    </div>
  </div>
</template>
<script>
  import store from '@/store';
  import { getSession,setSession,removeSession } from '@/utils/tools';

  export default {
    name: 'index',
    data () {
      return {
        systems: [

          ]
//        systems: []
      };
    },
    mounted () {
      this.init();
      this.$store.state.tagsView.visitedViews=[];
      this.$store.state.tagsView.cachedViews=[];
    },
    methods: {
      init: function () {
        let $this = this;
        //当前域名
        //todo
        //获取当前域名相关信息
        this.$post('php', 'common/goMainPage'
        ).then((response) => {
          if(response.status === 200){
            this.systems = response.data;
          }else{
            this.$message.error(response.msg);
          }
        });
      },
      openPage: function (item) {
        //存放当前点击模块
        setSession('curModelType',JSON.stringify(item));
        this.$router.push(item.redirect);
      }
    }
  };
</script>
<style scoped lang="scss">
  .index_warp {
    position: relative;
    height: 100vh;
    width: 100%;

    img {
      width: 100%;
      height: 100%;
    }

    .logo-bar {
      position: absolute;
      top: 10px;
      left: 30px;
      width: 170px;
    }

    .system-box {
      width: 632px;
      margin: 170px auto 0;
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;

      .system-item {
        float: left;
        width: 48%;
        height: 205px;
        line-height: 205px;
        text-align: center;
        font-size: 30px;
        color: #fff;
        cursor: pointer;
        background-size: 100% 100%;
        margin-bottom: 15px;

        &:nth-child(odd) {
          margin-right: 1%;
          background-image: url('../assets/images/index_left_bg.png');
        }
        &:nth-child(even) {
          margin-left: 1%;
          background-image: url('../assets/images/index_right_bg.png');
        }
      }
    }
  }
</style>
