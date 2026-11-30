<template>
  <div class="slider-warp">
    <!--<el-aside >-->
    <!--<el-row class="tac">-->
    <!--<el-col :span="24">-->

    <el-menu width="200px" :collapse="switchCollapse" class="sidebar-el-menu" :default-active="defaultPage"
             background-color="#151e31"
             active-text-color="#7bf8fa" unique-opened router>
      <template v-for="item in navArr">
        <template v-if="item.subNav">
          <el-submenu :index="item.index" :key="item.url" style="color:#999">
            <template slot="title">
              <i :class="item.icon"></i><span slot="title">{{ item.title }}</span>
            </template>

            <!--二级导航-->
            <template v-for="(subItem,i) in item.subNav">
              <el-menu-item :index="subItem.index" :key="subItem.url">
                {{ subItem.title }}
              </el-menu-item>
            </template>
          </el-submenu>
        </template>

        <!--无子集的-->
        <template v-else>
          <el-menu-item :index="item.index" :key="item.url">
            <i :class="item.icon"></i><span slot="title">{{ item.title }}</span>
          </el-menu-item>
        </template>
      </template>
    </el-menu>
    <!--</el-col>-->

    <!--</el-row>-->
    <!--</el-aside>-->
  </div>

</template>
<script>
  import bus from '../components/bus'

  export default {
    name: 'slider',
    data() {
      return {
        collapse: false,
        navArrss: [
          {
            title: '能耗分析',
            icon: '',
            url: 'waterAnalysis',
            index: 'waterAnalysis',
            subNav: [
              {
                title: '综合能耗',
                url: 'colligation',
                index: 'colligation',
                icon: ''
              },
              {
                title: '用电分析',
                url: 'electricityAnalysis',
                index: 'electricityAnalysis'
              },
              {
                title: '用水分析',
                url: 'waterAnalysis',
                index: 'waterAnalysis'
              },
              {
                title: '用气分析',
                url: 'gasAnalysis',
                index: 'gasAnalysis'
              },
              {
                title: 'PUE',
                url: 'PUE',
                index: 'PUE'
              },
              {
                title: "生活热水",
                url: "lifeWater",
                index: "lifeWater"
              }
            ]
          },
          {
            title: '能效管理',
            icon: "",
            url: "energyFlowDiagram",
            index: "energyFlowDiagram",
            subNav: [

              {
                title: "园区能耗",
                url: "parkColligationEnergy",
                index: "parkColligationEnergy"
              },
              {
                title: "能耗数据",
                url: "energyData",
                index: "energyData"
              },
              {
                title: "能流图",
                url: "energyFlowDiagram",
                index: "energyFlowDiagram"
              },
              {
                title: '定额管理',
                url: 'energyQuota',
                index: 'energyQuota'
              },
              {
                title: '能耗考核',
                url: 'energyEvaluation',
                index: 'energyEvaluation'
              },
              {
                title: '能耗排名',
                url: 'energyRank',
                index: 'energyRank'
              },
              {
                title: '能耗对比',
                url: 'energyComparison',
                index: 'energyComparison'
              },
              {
                title: '能耗趋势分析',
                url: 'energyAnalysis',
                index: 'energyAnalysis'
              },
              {
                title: '需量分析',
                url: 'energyDemandAnalysis',
                index: 'energyDemandAnalysis'
              },
              {
                title: '能耗平衡分析',
                url: 'energyBalance',
                index: 'energyBalance'
              },

              // {
              //   title:'定额设置',
              //   url:'quotaConfig',
              //   index:'quotaConfig'
              // },



            ]
          }
        ]
      }
    },
    props: {
      switchCollapse: {
        type: Boolean
      }
    },
    mounted() {
      this.$on('isCollapsed', msg => {
        this.collapse = msg;
      })
    },
    methods: {
      openMenu: function () {
        this.collapse = !this.collapse;
      },
      //打开新的页面
      addPage: function (e) {

      },
      //关闭当前tab
      removeTab: function () {

      }
    },
    computed: {
      defaultPage() {
        return this.$route.path.replace('/', '');
      }
    },
    created() {
      this.$emit('stateCollapse', !this.stateCollapse)
    }
  }

</script>
<style scoped lang="scss">
  .slider-warp {
    background-color: $stable;
    position: fixed;
    left: 0;
    height: 912px;
    overflow-y: auto;
    .el-aside {
      background-color: $stable;
      height: 100%;
      overflow-y: hidden;
      .el-menu {
        border-color: $stable;
        border: 0;
        .el-submenu__title {
          color: #fff;
        }
        .el-submenu__title * {
          font-size: 18px;
        }
      }

    }
  }
</style>
