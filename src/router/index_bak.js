import Vue from 'vue';
import Router from 'vue-router';

Vue.use(Router);
export const constantRouterMap = [
  //菜单无展示路由
  {
    path: '/',
    component: resolve => require(['../pages/energy/energyIndex.vue'], resolve),
    hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
    hidden: true,
    meta: {
      title: ''
    },
    children: [
      {
        path: '/3d',
        component: resolve => require(['../pages/models/park.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '3d',
        meta: {
          title: '3d'
        }
      },
      {
        path: '/energyInfo',
        component: resolve => require(['../pages/energy/energyInfo.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '能耗详情',
        meta: {
          title: '能耗详情'
        }
      },
      {
        path: '/print',
        component: resolve => require(['../pages/alarm/print.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '打印',
        meta: {
          title: '打印'
        }
      },
      {
        path: '/threeIndex',
        component: resolve => require(['../pages/three/threeIndex.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '园区首页',
        meta: {
          title: '园区首页'
        }
      },
      {
        path: '/pagePrint',
        component: resolve => require(['../pages/common/pagePrint.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '打印',
        meta: {
          title: '打印'
        }
      },
      {
        path: '/msgManagementCheck',
        component: resolve => require(['../pages/msgManagement/msgCheck.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '详情',
        meta: {
          title: '详情'
        }
      },
      {
        path: '/quotaConfig',
        component: resolve => require(['../pages/energy/quotaConfig.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '定额设置',
        meta: {
          title: '定额设置'
        }
      },

    ]
  },
  {
    path: '/threeOperator',
    meta: {title: '登录', noCache: true}, component: resolve => require(['../pages/three/threeOperator.vue'], resolve),
    hidden: true,
    children: [],
    name: '3D',
    meta: {
      title: '3D'
    }
  },
  {
    path: '/login',
    meta: {title: '登录', noCache: true}, component: resolve => require(['../pages/login.vue'], resolve),
    hidden: true,
    children: [],
    type: 'layout'
  },
  {
    path: '/index',//四类型
    component: resolve => require(['../pages/index.vue'], resolve),
    hidden: true,
    children: [],
    type: 'layout'
  },
  {
    path: '/404',
    meta: {title: '404', noCache: true},
    component: resolve => require(['../pages/common/404.vue'], resolve),
    hidden: true,
    children: [],
    type: 'layout'
  },
  {
    path: '/bigRoom',
    meta: {title: '配电室', noCache: true},
    component: resolve => require(['../pages/models/bigRoom.vue'], resolve),
    hidden: true,
    children: [],
    type: 'layout'
  },
  {
    path: '/smallRoom',
    meta: {title: '配电室', noCache: true},
    component: resolve => require(['../pages/models/smallRoom.vue'], resolve),
    hidden: true,
    children: [],
    type: 'layout'
  },
];
export default new Router({
  mode: 'hash',
  scrollBehavior: () => ({y: 0}),
  routes: constantRouterMap
});
