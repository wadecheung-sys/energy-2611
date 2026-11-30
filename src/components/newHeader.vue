<template>
  <div class="warp header-warp" :class="!isKs?'bg_tsg':''">
    <!--<img :src="bg" alt="" class="header-bg">-->
    <span v-if="!isKs" class="title-bar">{{title}}</span>
    <el-header>
      <img v-if="!isKs" :src="logo" alt="" class="header-logo">

      <div class="rt-bar">
        <div class="right setting-btn">
          <el-dropdown :hide-on-click="false" @command="onSettingBtn">
              <span class="el-dropdown-link">
                <i class="el-icon-setting"></i>
              </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="updatePwd">修改密码</el-dropdown-item>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>

        <div class="right setting-btn all-screen" @click="goAllScreen" title="全屏">
          <i class="el-icon-full-screen" :style="isAllScreen?'color:#13ec33;':'color:#fff;'"></i>
        </div>

        <!-- <div class="right text-box" title="待办">
          <span class="iconfont">&#xe611;</span>
        </div> -->
        <div class="btn-nygk-box">
          <div class="btn-nygk" @click="toHome">驾驶舱</div>
        </div>
        <!-- <div class="right text-box" title="报警">
          <span class="iconfont">&#xe652;</span>
        </div> -->
        <div class="right cases" @click="goCases">
          <div class="cases-content">
            <!-- <span class="iconfont">&#xe625;</span> -->
            <!-- <div class="title">
              行业解决方案
            </div> -->
          </div>

        </div>
      </div>
    </el-header>

    <change-pwd :showFlag="showFlag" @onShowFlag="onShowFlag"></change-pwd>
  </div>
</template>
<script>
  import { getSession, clearSession } from '@/utils/tools';
  import changePwd from '@/pages/common/changePwd';
  import store from '@/store';
  import bg from '@/assets/images/newMenu/header_bg.png';
  import globalval from '@/utils/globalval'
  import screenfull from 'screenfull'
  import logo from "@/assets/images/logo1.png";

  export default {
    name: 'vHeader',
    components: {changePwd},
    data () {
      return {
        logo,
        isKs:getSession('company_name')=='矿石'?true:false,
        systems: [
          {label: '综合能源检测', value: '1', url: '/energy/energyIndex'},
          {label: '能效管理', value: '2', url: ''},
          {label: '设备管理', value: '3', url: ''},
          {label: '智慧运维', value: '4', url: ''},
          {label: '退出', value: '5', url: ''}],
        selectedSystem: '',
        showFlag: false,

        collapsed: false,
        uname: getSession('uname'),
        isPersistUser:false,
        bg: bg,
        title: getSession('company_name')=='矿石'?'京唐港首钢码头有限公司智慧能源综合管控平台':'数据可视化平台',
        isAllScreen: false,
        allScreenText: '全屏',
        isMenuShow: 'block'
      };
    },

    mounted () {
//      console.log("header:"+process.env.P_API)
      this.isPersistUser=getSession("isPersistUser");
      this.screenFull();
    },
    methods: {
      toHome(){
        this.$router.push('/bigScreen')
      },
      screenFull() {
        //监听f11事件
        window.addEventListener("keydown", (e)=>{
          if(e.keyCode==112){
            globalval.set_status(this.isAllScreen)
            this.isAllScreen = !this.isAllScreen;//你要切换得图标使用得属性
          }
        }, true); 
        //这些监听,可以监听到esc按键按下导致的全屏变化,但是监听不到F11的打开全屏的变化,isScreenFull
        document.addEventListener("fullscreenchange", () => {
          this.isAllScreen = !this.isAllScreen;//你要切换得图标使用得属性
          globalval.set_status(this.isAllScreen)
        });
      },
      //接收子组件更改的窗口状态
      onShowFlag: function (data) {
        this.showFlag = data;
      },
      handleChange: function () {
        this.collapsed = !this.collapsed;
        this.$emit('stateCollapse', this.collapsed);
      },
      openPage: function (url) {
        this.$router.push(url);
      },
      onSettingBtn (val) {

        switch (val) {
          case 'updatePwd':
            this.openChangePwd();
            break;
          case 'logout':
            this.quitConfirm();
            break;
        }
      },
      goCases () {
        let routeData = this.$router.resolve({
          path: '/casesIndex'
        });
        window.open(routeData.href, '_blank');
      },
      goAllScreen () {
        screenfull.toggle()
      },
      quitConfirm: function () {
        this.$confirm('确定要退出吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          this.$get('php', 'login/logout').then((response) => {
            //清空session
            clearSession();

            store.dispatch('setLoadMenu', false);

            this.$router.push('/login');
          });

        }).catch(() => {

        });
      },
      openChangePwd: function () {
        this.showFlag = true;
      }
    }
  };
</script>
<style scoped lang="scss">
.btn-nygk-box{
  float: right;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
}
.btn-nygk{
  width: 5vw;
  margin-right: 10px;
  height: 32px;
  color: #fff;
  background: #00a2ff;
  display: flex;
  align-items: center;
  font-size: 16px;
  border-radius: 10px;
  justify-content: center;
}
.all-screen {
  cursor: pointer;
}

.all-screen>button {
  cursor: pointer;
}

.bg_tsg{
  background: url('../assets/images/newMenu/header.png') no-repeat;
}
@font-face{
  font-family: 'YouSheBiaoTiHei';
  src: url('../assets/font/YouSheBiaoTiHei-2.ttf');
}


  .header-warp {
    /*position: fixed;*/
    position: absolute;
    width: 100%;
    left: 0;
    top: 0;
    z-index: 1;
    //height: 100px;
    //background: url('../assets/images/ks/toubu.png') no-repeat;
    //background: url('../assets/images/newMenu/header_bg.png') no-repeat;
    //background-size: cover;
    background-position: 0 0 ;
    height: 65px;
    //background: url('../assets/images/newMenu/header_bg.png') no-repeat;
    background-size: 100% 100%;
    background-position: 100%;


    .header-bg {
      width: 100%;
      height: 100%;
    }

    .left {
      float: left;
    }
    .right {
      float: right;
    }

    .title-bar {
      letter-spacing: 7px;
      display: block;
      position: absolute;
      top: 14px;
      margin: 0 auto;
      left: 0;
      right: 0;
      font-size: 28px;
      font-weight: bold;
      font-family: 'YouSheBiaoTiHei';
      @include gradual-text(bottom, #e0e6e9, #aed3f4);
    }

    .el-header {
      /*display: flex;*/
      text-align: left;
      position: relative;
      z-index: 2;
      .header-logo {
        position: absolute;
        width: 200px;
        top: 8px;
        left: 10px;
      }
      .slider-collapse {
        color: $positive-fa;
        cursor: pointer;
        position: absolute;
        left: 210px;
        top: 15px;
      }

      .rt-bar {
        /*flex: 1;*/
        line-height: 60px;
        text-align: left;

        .el-input__inner {
          color: red;
        }
        .select-system {
          color: $light;
          .el-input--small .el-input__inner {
            border: none;
          }

        }
        .header-box {
          width: 45px;
          height: 45px;
          margin-top: 7px;
          image {
            width: 100%;
            height: 100%;
          }
        }

        .pwd-box {
          margin-left: 10px;
        }

        .text-box {
          color: $light;
          padding: 0 10px;
          cursor: pointer;

          .iconfont {
            font-size: $font-size-big;
          }
        }
        .cases {
          color: $light;
          margin-right: 30px;
          padding: 0 10px;
          text-align: center;
          line-height: 40px;
          background-color: #407298;
          transform: skewX(-30deg);
          cursor: pointer;

          .cases-content {
            transform: skewX(30deg);
          }
          .title {
            line-height: 16px;
            word-break: keep-all;
            position: relative;
            top: -5px;
            left: -10px;
          }
          .iconfont {
            font-size: $font-size-larger;
          }
        }

        .setting-btn {
          cursor: pointer;
          i {
            font-size: 26px;
            color: $light;
            padding: 0 10px;
          }
        }

        .setting-box {
          padding: 0 5px;
          cursor: pointer;
          i {
            font-size: 26px;
            color: $positive-fa;
            padding: 0 10px;
          }

        }
      }
    }

  }
</style>
