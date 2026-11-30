<template>
  <div>
    <div class="warp header-warp">
      <el-header>
        <img src="../assets/images/top_logo.png" alt="" class="header-logo">
        <div class="slider-collapse">
          <div @click="handleChange"><i class="iconfont">&#xe665;</i></div>
        </div>
        <div class="rt-bar">

          <!--<div class="right setting-box" @click="quitConfirm">-->
          <!--<i class="iconfont">&#xe65b;</i>-->
          <!--</div>-->

          <!--<div class="right pwd-box" :title="uname">-->
          <!--<el-button type="primary" @click="openChangePwd">修改密码</el-button>-->
          <!--</div>-->

          <div class="right setting-btn">
            <el-dropdown :hide-on-click="false" @command="onSettingBtn">
              <span class="el-dropdown-link">
                <i class="iconfont">&#xe61f;</i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="goBack">返回首页</el-dropdown-item>
                <el-dropdown-item command="updatePwd" v-if="isPersistUser === 'true'">修改密码</el-dropdown-item>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div class="right text-box" @click="quitConfirm">
            <span>欢迎您，{{uname}}</span>
          </div>
          <div class="right header-box" :title="uname">
            <img src="../assets/images/header_default.png" alt="">
          </div>


          <!--<el-dropdown class="right select-system">-->
          <!--<span class="el-dropdown-link">-->
          <!--综合能源检测<i class="el-icon-arrow-down el-icon&#45;&#45;right"></i>-->
          <!--</span>-->
          <!--<el-dropdown-menu slot="dropdown">-->
          <!--<el-dropdown-item-->
          <!--v-for="item in systems"-->
          <!--:key="item.value"-->
          <!--:label="item.label"-->
          <!--:value="item.value"-->
          <!--:disabled="item.disabled">{{item.label}}</el-dropdown-item>-->
          <!--</el-dropdown-menu>-->
          <!--</el-dropdown>-->

        </div>

      </el-header>
    </div>

    <change-pwd :showFlag="showFlag" @onShowFlag="onShowFlag"></change-pwd>
  </div>

</template>
<script>
  import { getSession, clearSession } from '@/utils/tools';
  import changePwd from '@/pages/common/changePwd';
  import store from '@/store';

  export default {
    name: 'top',
    components: {changePwd},
    data () {
      return {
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
      };
    },

    mounted () {
//      console.log("header:"+process.env.P_API)
      this.isPersistUser=getSession("isPersistUser");

    },
    methods: {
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
      onSettingBtn(val){

        switch (val){
          case 'goBack':
            store.dispatch('setLoadMenu', false);
            this.$router.push('/index');
            break;
          case 'updatePwd':            this.openChangePwd();
            break;
          case 'logout':
            this.quitConfirm();
            break;
        }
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

  .header-warp {
    /*position: fixed;*/
    position: absolute;
    width: 100%;
    left: 0;
    top: 0;
    z-index: 1500;
    background-color: $stable;

    .left {
      float: left;
    }
    .right {
      float: right;
    }
    .el-header {
      /*display: flex;*/
      text-align: left;
      position: relative;
      .header-logo {
        display: inline-block;
        position: absolute;
        width: 150px;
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
          font-size: $font-size-base;
          padding: 0 8px;
        }

        .setting-btn{
          padding: 0 10px;
          cursor: pointer;
          i {
            font-size: 26px;
            color: $positive-fa;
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
