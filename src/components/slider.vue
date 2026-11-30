<template>
  <div class="slider-warp">
    <!--<el-aside>-->
    <!--<el-row class="tac">-->
    <!--<el-col :span="24">-->
    <el-menu class="sidebar-el-menu" :default-active="$route.path" :collapse="switchCollapse"
             background-color="#151e31"
             text-color="#fff" active-text-color="#7bf8fa" :show-timeout="200">
      <!--菜单子项-->
      <!--<sidebar-item v-for="route in permission_routers" :key="route.path" :item="route"-->
      <!--:base-path="route.path">-->

      <!--</sidebar-item>-->

      <el-col :span="24">

        <el-menu class="sidebar-el-menu" :default-active="defaultPage" background-color="#151e31"
                 text-color="#fff" active-text-color="#7bf8fa" unique-opened router>

          <template v-for="item,$index in permission_routers">
            <template v-if="item.children.length > 0">


              <!--有子集的，有二级目录-->
              <el-submenu :index="item.index" :key="item.path" v-if="!item.hidden && item.children.length > 0">
                <template slot="title">
                  <i :class=""></i>
                  <span slot="title">{{ item.name }}</span>
                </template>
                <!--二级导航-->
                <template v-for="(subItem,i) in item.children" v-if="!item.hidden && !item.hiddenPage">

                  <el-menu-item :index="subItem.index" :key="subItem.path" v-if="!subItem.hidden">
                    {{ subItem.name }}
                  </el-menu-item>
                </template>

              </el-submenu>

              <!--无子集的,仅有一级目录-->
              <template v-else>
                <template v-if="!item.hiddenPage">
                  <el-menu-item :index="item.index" :key="item.path" class="single-menu">
                    <i :class=""></i><span slot="title">{{ item.name }}</span>
                  </el-menu-item>
                </template>
              </template>

            </template>


          </template>
        </el-menu>


      </el-col>

    </el-menu>
    <!--</el-col>-->

    <!--</el-row>-->
    <!--</el-aside>-->
  </div>

</template>
<script>
  import { mapGetters } from 'vuex';

  export default {
    name: 'slider',
    props: {
      switchCollapse: {
        type: Boolean
      }
    },
    mounted () {
      this.$on('isCollapsed', msg => {
        this.collapse = msg;
      });
    },
    methods: {},
    computed: {
      ...mapGetters([
        'permission_routers',
        'sidebar'
      ]),
      isCollapse () {
        return !this.sidebar.opened;
      },
      defaultPage () {
        return this.$route.path.replace('/', '');
      }
    },
    created () {
      this.$emit('stateCollapse', !this.stateCollapse);
    }
  };

</script>
<style scoped lang="scss">
  .slider-warp {
    background-color: $stable;
    position: fixed;
    left: 0;
    width: 200px;
    height: 100%;
    .sidebar-el-menu {
      background-color: $stable;
      height: 852px;
      overflow-y: auto;
      overflow-x: hidden;
      .single-menu {
        padding: 0 35px !important;
        font-size: $font-size-base;
      }
      .el-menu {
        border-color: $stable;
        border: 0;
        .el-submenu__title {
          color: #fff;
        }

        .el-submenu__title * {
          font-size: $font-size-base;
        }
      }

    }
  }
</style>
