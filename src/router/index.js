import Vue from 'vue';
import Router from 'vue-router';
import { getSession, setSession } from '@/utils/tools';

Vue.use(Router);
// 解决编程式路由往同一地址跳转时会报错的情况
const originalPush = Router.prototype.push;
const originalReplace = Router.prototype.replace;

// push
// Router.prototype.push = function push(location, onResolve, onReject) {
//   if (onResolve || onReject)
//     return originalPush.call(this, location, onResolve, onReject);
//   return originalPush.call(this, location).catch(err => err);
// };

//replace
Router.prototype.replace = function push(location, onResolve, onReject) {
  if (onResolve || onReject)
    return originalReplace.call(this, location, onResolve, onReject);
  return originalReplace.call(this, location).catch(err => err);
};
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
        path: '/summarySituation',
        component: resolve =>getSession('company_name')=='矿石'? require(['../pages/homePage/home.vue'], resolve):require(['../pages/homePage/newhome.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '总体态势',
        meta: {
          title: '总体态势'
        }
      },
      {
        path: '/electricityAnalysis',
        component: resolve => require(['../pages/electric/electricityAnalysis.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '能耗分析',
        meta: {
          title: '能耗分析'
        }
      },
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
        path: '/energyComparison',
        component: resolve => require(['../pages/energy/energyComparison.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: 'energyComparison',
        meta: {
          title: 'energyComparison'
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
        path: '/cumuLative',
        component: resolve => require(['../pages/monthlyReport/cumuLative.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '集团累计报表',
        meta: {
          title: '集团累计报表'
        }
      },
      {
        path: '/groupData',
        component: resolve => require(['../pages/dataRepair/groupData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '班组管理',
        meta: {
          title: '班组管理'
        }
      },
      {
        path: '/energyPb',
        component: resolve => require(['../pages/energy/energyPb.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '班组排班',
        meta: {
          title: '班组排班'
        }
      },
      {
        path: '/energyBz',
        component: resolve => require(['../pages/energy/energyBz.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '班组考核',
        meta: {
          title: '班组考核'
        }
      },
      {
        path: '/monthlyIndex',
        component: resolve => require(['../pages/monthlyReport/monthlyIndex.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '月报表',
        meta: {
          title: '月报表'
        }
      },
      {
        path: '/monthepkb',
        component: resolve => require(['../pages/monthlyReport/monthepkb.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '可比月报表',
        meta: {
          title: '可比月报表'
        }
      },
      {
        path: '/monthepkblj',
        component: resolve => require(['../pages/monthlyReport/monthepkblj.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '可比累计表',
        meta: {
          title: '可比累计表'
        }
      },
      {
        path: '/monthepkbxq',
        component: resolve => require(['../pages/monthlyReport/monthepkbxq.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '可比详情表',
        meta: {
          title: '可比详情表'
        }
      },
      {
        path: '/monthepjsny',
        component: resolve => require(['../pages/monthlyReport/monthepjsny.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '能源数据',
        meta: {
          title: '能源数据'
        }
      },
      {
        path: '/monthepjsgb',
        component: resolve => require(['../pages/monthlyReport/monthepjsgb.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '国标数据',
        meta: {
          title: '国标数据'
        }
      },
      {
        path: '/monthepjsjcgb',
        component: resolve => require(['../pages/monthlyReport/monthepjsjcgb.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '基础对国标',
        meta: {
          title: '基础对国标'
        }
      },
      {
        path: '/monthepgsbb',
        component: resolve => require(['../pages/monthlyReport/monthepgsbb.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '公司报表',
        meta: {
          title: '公司报表'
        }
      },
      {
        path: '/monthepgsbbdgb',
        component: resolve => require(['../pages/monthlyReport/monthepgsbbdgb.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '国标对比表',
        meta: {
          title: '国标对比表'
        }
      },
      {
        path: '/oliData',
        component: resolve => require(['../pages/dataRepair/oliData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '油数据',
        meta: {
          title: '油数据'
        }
      },
      {
        path: '/fuelGasData',
        component: resolve => require(['../pages/dataRepair/fuelGasData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '气数据',
        meta: {
          title: '气数据'
        }
      },
      {
        path: '/elecData',
        component: resolve => require(['../pages/dataRepair/elecData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '电数据',
        meta: {
          title: '电数据'
        }
      },
      {
        path: '/xieliData',
        component: resolve => require(['../pages/dataRepair/xieliData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '协力单位能源',
        meta: {
          title: '协力单位能源'
        }
      },
      {
        path: '/wurenData',
        component: resolve => require(['../pages/dataRepair/wurenData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '无人平板车',
        meta: {
          title: '无人平板车'
        }
      },
      {
        path: '/jiayoujiData',
        component: resolve => require(['../pages/dataRepair/jiayoujiData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '加油机',
        meta: {
          title: '加油机'
        }
      },
      {
        path: '/mubiaoData',
        component: resolve => require(['../pages/dataRepair/mubiaoData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '目标值',
        meta: {
          title: '目标值'
        }
      },
      {
        path: '/waterData',
        component: resolve => require(['../pages/dataRepair/waterData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '水数据',
        meta: {
          title: '水数据'
        }
      },
      {
        path: '/handlingCapacityData',
        component: resolve => require(['../pages/dataRepair/handlingCapacityData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '吞吐量数据',
        meta: {
          title: '吞吐量数据'
        }
      },
      {
        path: '/gansanhuoData',
        component: resolve => require(['../pages/dataRepair/gansanhuoData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '干散货数据',
        meta: {
          title: '干散货数据'
        }
      },
      {
        path: '/budgetData',
        component: resolve => require(['../pages/dataRepair/budgetData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '预算指标',
        meta: {
          title: '预算指标'
        }
      },
      {
        path: '/shouciData',
        component: resolve => require(['../pages/dataRepair/shouciData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '艘次数据',
        meta: {
          title: '艘次数据'
        }
      },
      {
        path: '/yingyeData',
        component: resolve => require(['../pages/dataRepair/yingyeData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '营业额数据',
        meta: {
          title: '营业额数据'
        }
      },
      {
        path: '/coefficientData',
        component: resolve => require(['../pages/dataRepair/coefficientData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '公司系数',
        meta: {
          title: '公司系数'
        }
      },
      {
        path: '/communicationAlarm',
        component: resolve => require(['../pages/alarm/communicationAlarm.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '报警管理',
        meta: {
          title: '报警管理'
        }
      },
      {
        path: '/customerData',
        component: resolve => require(['../pages/dataRepair/customerData.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '权限管理',
        meta: {
          title: '权限管理'
        }
      },
      {
        path: '/adminLogs',
        component: resolve => require(['../pages/logs/adminLogs.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '操作记录',
        meta: {
          title: '操作记录'
        }
      },
      {
        path: '/userLogs',
        component: resolve => require(['../pages/logs/userLogs.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '登入登出记录',
        meta: {
          title: '登入登出记录'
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
      {
        path: '/powerCheck',
        component: resolve => require(['../pages/energy/powerCheck.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '能耗考核',
        meta: {
          title: '能耗考核'
        }
      },
      {
        path: '/energyQuota',
        component: resolve => require(['../pages/energy/energyQuota.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '定额管理',
        meta: {
          title: '定额管理'
        }
      },
      {
        path: '/tsg_overall_trend',
        component: resolve => require(['../pages/energy/tsg_overall_trend.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '流程能耗',
        meta: {
          title: '流程能耗'
        }
      },
      {
        path: '/coldSource',
        component: resolve => require(['../pages/coldSource/coldSource.vue'], resolve),
        hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
        hidden: true,
        name: '冷源监测',
        meta: {
          title: '冷源监测'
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
    ]
  },
  // {
  //   path: '/monthepkb',
  //   meta: {title: '可比能耗表', noCache: true}, component: resolve => require(['../pages/monthlyReport/monthepkb.vue'], resolve),
  //   hidden: true,
  //   children: [],
  //   name: '可比能耗表',
  //   meta: {
  //     title: '可比能耗表'
  //   }
  // },
  {
    path: '/casesIndex',
    meta: {title: '成功案例', noCache: true}, component: resolve => require(['../pages/cases/index.vue'], resolve),
    hidden: true,
    children: [],
    name: '成功案例',
    meta: {
      title: '成功案例'
    }
  },
  {
    path: '/cases',
    meta: {title: '成功案例', noCache: true}, component: resolve => require(['../pages/cases/cases.vue'], resolve),
    hidden: true,
    children: [],
    name: '成功案例',
    meta: {
      title: '成功案例'
    }
  },
  {
    path: '/energyScreen',
    meta: {title: '能源大屏', noCache: true},
    component: resolve => require(['../pages/energyScreen.vue'], resolve),
    hidden: true,
    children: [],
    type: 'layout'
  },
  {
    path: '/dashboard',
    meta: {title: '智慧能源综合管控平台', noCache: true},
    component: resolve => require(['../pages/energyScreenEmbed.vue'], resolve),
    hidden: true,
    children: [],
    type: 'layout'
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
    component: resolve => require(['../pages/pageFrame.vue'], resolve),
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
  {
    path: '/print',
    component: resolve => require(['../pages/alarm/print.vue'], resolve),
    hiddenPage: true, //此字段为了支持前端hardcode隐藏页面
    hidden: true,
    children: [],
    name: '打印',
    meta: {
      title: '打印'
    }
  },
  {
    path: '/sparePartsInPrint',
    component: resolve => require(['../pages/device/spareParts/sparePartsInPrint.vue'], resolve),
    hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
    hidden: true,
    name: '入库单',
    children: [],
    type: 'layout',
    meta: {
      title: '入库单'
    },
  },
  {
    path: '/sparePartsOutApplyPrint',
    component: resolve => require(['../pages/device/spareParts/sparePartsOutApplyPrint.vue'], resolve),
    hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
    hidden: true,
    name: '申请单',
    children: [],
    type: 'layout',
    meta: {
      title: '申请单'
    },
  },
  {
    path: '/sparePartsOutDetailPrint',
    component: resolve => require(['../pages/device/spareParts/sparePartsOutDetailPrint.vue'], resolve),
    hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
    hidden: true,
    name: '出库单',
    children: [],
    type: 'layout',
    meta: {
      title: '出库单'
    },
  },
  {
    path: '/myProtectWorkorderDetailPrint',
    component: resolve => require(['../pages/device/analysis/myProtectWorkorderDetailPrint.vue'], resolve),
    hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
    hidden: true,
    name: '维修工单详情',
    children: [],
    type: 'layout',
    meta: {
      title: '维修工单详情'
    },
  },
  {
    path: '/maintainDetainPrint',
    component: resolve => require(['../pages/device/maintainManage/maintainDetainPrint.vue'], resolve),
    hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
    hidden: true,
    name: '维保工单详情',
    children: [],
    type: 'layout',
    meta: {
      title: '维保工单详情'
    },
  },
  {
    path: '/qrCodePrint',
    component: resolve => require(['../pages/device/deviceMonitor/qrCodePrint.vue'], resolve),
    hiddenPage: true,//此字段为了支持前端hardcode隐藏页面
    hidden: true,
    name: '设备二维码',
    children: [],
    type: 'layout',
    meta: {
      title: '设备二维码'
    }
  }
];
export default new Router({
  mode: 'hash',
  scrollBehavior: () => ({y: 0}),
  routes: constantRouterMap
});
