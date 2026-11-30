<template>
  <div class="slider-warp" v-if="globalval.isAllScreen == false">
    <ul class="menu-list">
      <!--<li class="menu-item" v-for="item in permission_routers">{{ item.name }}</li>-->
      <li class="menu-item" @click="goHome" :class="{'selected': curMenuId == ''}">
        <div class="home">
        </div>
        <div data-v-190ee641="" class="title-bar">首页</div>
      </li>
      <template v-if="!item.hidden"
        v-for="(item,index) in permission_routers">
        <li class="menu-item" :key="index"
        @click="goPage(item)"
            :class="{'selected': curMenuId == item.id}">
          <div class="menu-item-box" :class="'icon'+item.id+'Item'">
            <img :src="menuImgs[item.icon] || menuImgs['moren']" alt="">
            <!-- <i class="iconfont" v-html="item.meta.icon?item.meta.icon:'&#xeb84;'"></i> -->
          </div>
          <div class="title-bar">{{item.name}}</div>
        </li>
      </template>
    </ul>

    <!--自动化-->
    <!--<div class="auto-bar" v-if="showAuto">-->
      <!--<i class="iconfont">&#xe644;</i>-->
      <!--<div class="title-bar">工业自动化</div>-->
    <!--</div>-->
  </div>

</template>
<script>
  import { mapGetters } from 'vuex';
  import store from '@/store';
  import router from '@/router';
  import { filterAsyncRouter } from '@/store/modules/permission';
  import { buildMenus } from '@/utils/auth';
  import { getSession, setSession } from '@/utils/tools';
  import gongsiyongneng from '@/assets/images/newMenu/gongsiyongneng.png';
  import shuilijiance from '@/assets/images/newMenu/shuilijiance.png';
  import jiayouchejiance from '@/assets/images/newMenu/jiayouchejiance.png';
  import dianlijiankong from '@/assets/images/newMenu/dianlijiankong.png';
  import yongnengkaohe from '@/assets/images/newMenu/yongnengkaohe.png';
  import xitongguanli from '@/assets/images/newMenu/xitongguanli.png';
  import shujubulu from '@/assets/images/newMenu/shujubulu.png';
  import moren from '@/assets/images/newMenu/moren.jpg';
  import nenghaobaobiao from '@/assets/images/newMenu/nenghaobaobiao.png';
  import jienengfenxi from '@/assets/images/newMenu/jienengfenxi.png';
  import shuangtan from '@/assets/images/newMenu/shuangtan.png';
  import jiliangbiaoji from '@/assets/images/newMenu/jiliangbiaoji.png';
  import shujuduijie from '@/assets/images/newMenu/shujuduijie.png';
  import lvdian from '@/assets/images/newMenu/lvdian.png';
  import nengyuancaiji from '@/assets/images/newMenu/nengyuancaiji.png';
  import globalval from '@/utils/globalval'
 
  
  export default {
    name: 'slider',
    data () {
      return {
        menuImgs:{
          gongsiyongneng,
          shuilijiance,
          jiayouchejiance,
          dianlijiankong,
          yongnengkaohe,
          xitongguanli,
          shujubulu,
          nenghaobaobiao,
          jienengfenxi,
          shuangtan,
          jiliangbiaoji,
          shujuduijie,
          lvdian,
          nengyuancaiji,
          moren
        },
        curMenuId: '',
        showAuto: true,
        enableclick:true,
        globalval
      };
    },
    watch: {
      $route (newValue, oldValue) {
        this.curMenuId = parseInt(getSession('curActiveMenuId'));
        if(newValue.fullPath=== "/summarySituation"){
          this.showAuto = true;
        }else{
          this.showAuto = false;
        }
      },
      permission_routers(val){
        // this.$nextTick(()=>{
           this.enableclick=true//菜单更新完毕，可以点击了
        // })

      }
    },
    computed: {
      ...mapGetters([
        'permission_routers',
        'sidebar'
      ]),

    },
    mounted () {
      if(getSession('curActiveMenuId')){
        this.curMenuId = parseInt(getSession('curActiveMenuId'));
      }
      
      console.log('======',this.curMenuId);
    },
    methods: {

      addActive (e) {
        if (e.currentTarget.className.indexOf('active') === -1) {
          e.currentTarget.className = 'menu-item active';
        }

      },
      removeActive (e) {
        if (e.currentTarget.className.indexOf('selected') === -1) {
          e.currentTarget.className = 'menu-item';
        } else {
          e.currentTarget.className = 'menu-item selected';
        }

      },
      isActive (path) {
        return path === this.$route.fullPath;
      },
      goHome () {

         this.enableclick=false//点击一次之后禁用菜单（防止在菜单更新前点击，出现问题），菜单更新完毕设置为可点击）
        if (getSession('curModelId') === 'home') {
          return false;
        }
        //存放当前点击模块
        // setSession('curModelId', 'home');

        setSession('curActiveMenuId', '');

        //同时清空路由
        setSession('curModelChildren', '[]');

        this.$store.state.tagsView.visitedViews = [];
        this.$store.state.tagsView.cachedViews = [];

        this.$router.push('/summarySituation');
         this.$addStorageEvent(2,"bgType", 'operation');
      },
      goPage (cur) {
        // debugger
        // this.$nextTick(()=>{

        if (cur.path && getSession('curModelId') === 'home') {
          if(!cur.has_auth){
            this.$message({
              message: '您还没有开通此模块权限，请联系管理员开通',
              type: 'warning'
            });
            return false;
          }
          //存放当前点击模块
          setSession('curModelId', cur.id);

          buildMenus().then(res => {
            //console.log(111)
            //console.log(res);
            // 修复：vue-router 3.6 的 addRoutes 会触发一次“当前路由”的重导航并抢占 pending，
            // 若先 push 再 addRoutes，刚发起的跳转会被取消（表现为点一次无响应）；
            // 改为路由注册完成后再跳转。
            this.buildNewRouter(res, () => {
              //同时缓存路由
              setSession('curModelChildren', JSON.stringify(res[0].children));

              //存放当前点击菜单
              setSession('curActiveMenuId', res[0].id);
              // 首次进入模块时路由守卫会注册路由并重定向一次，vue-router 以 rejected promise 上报该重定向，属正常流程
              this.$router.push(res[0].path).catch(() => {});
            });
          });
          this.enableclick=false//点击一次之后禁用菜单（防止在菜单更新前点击，出现问题），菜单更新完毕设置为可点击）
        } else {
          if(cur.path === '/'){
            this.$message({
              message: '此模块正在开发中，敬请期待',
              type: 'warning'
            });
            return false;
          }
          this.$router.push(cur.path).catch(() => {});

          //存放当前点击菜单
          setSession('curActiveMenuId', cur.id);
          //同时缓存路由
          setSession('curModelChildren', JSON.stringify(cur.children));

          return false;
        }
 // 背景图
 //        if(cur.id=='347'){
 //          // 单位能耗
 //          this.$addStorageEvent(2,"bgType", 'jzx');
 //        }else if(cur.id=='348'){
 //          // 重点设备能耗
 //          this.$addStorageEvent(2,"bgType", 'menji');
 //        }


        // })




      },
      buildNewRouter (res, done) {
        let asyncRouter = filterAsyncRouter(res);
        //存放路由
        store.dispatch('GenerateRoutes', asyncRouter).then(() => { // 存储路由
           //console.log(asyncRouter)
          router.addRoutes(asyncRouter); // 动态添加可访问路由表
          if (done) { this.$nextTick(done); } // 路由注册完成后的回调（如页面跳转）
        });
      },
    },

    created () {
      this.$emit('stateCollapse', !this.stateCollapse);
    }
  };

</script>
<style scoped lang="scss">
  .slider-warp {
    flex-shrink: 0;
    z-index: 1;

    ul {
      padding: 0;
      margin: 0;
    }
    .auto-bar {
      width: 95px;
      height: 85px;
      line-height: 85px;
      margin: 0 auto;
      background: url(../assets/images/newMenu/menu_item_bg.png) no-repeat;
      background-size: cover;
      cursor: pointer;

      position: absolute;
      bottom: 150px;
      left: 25px;
      text-align: center;

      .iconfont {
        font-size: 28px;
        color: $light;
      }
      .title-bar{
        color: $light;
        line-height: 20px;
        font-size: $font-size-base;
        position: relative;
        bottom: 18px;
      }
    }
    .menu-list {
      width: 100px;
      overflow-y: auto;
      height: 90vh;
      .menu-item {
        text-align: center;
        width: 100%;
        margin: 2px auto;
        color: $light;

        &.active, &.selected {
          .title-bar{
            color: #fff;
          }
        }
        &:hover {
          .menu-item-box {
            .iconfont {
              text-shadow: 0px 0px 10px $positive-fa;
              color: $menu-active;
            }
          }
        }

        .home {
          background-image: url(../assets/images/newMenu/shouye.png);
          background-size: cover;
          cursor: pointer;
          width: 56px;
          height: 56px;
          margin: 0 auto;
        }

        .menu-item-box {
          //@at-rootwidth: 95px;
          height: 44px;
          line-height: 44px;
          margin: 0 auto;
          //background: url(../assets/images/newMenu/menu_item_bg.png) no-repeat;
          //background-size: cover;
          //cursor: pointer;
          img{
            width: 44px;
            height: 44px;
          }
          .iconfont {
            font-size: 30px;
            color: $light;
          }
          &.icon1Item, &.icon219Item, &.icon220Item {
            .iconfont {
              font-size: 38px;
            }
          }
        }

        .title-bar {
          font-size: 13px;
          color: #648396;
          position: relative;
          margin: 0;
          line-height: 16px;
        }

      }
    }

  }
</style>
