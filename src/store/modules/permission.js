//对权限得状态管理
import { constantRouterMap } from '@/router';
import Layout from '@/pages/energy/energyIndex';

const permission = {
  state: {
    routers: constantRouterMap,
    addRouters: [],
    // 是否加载完菜单
    loadMenus: false
  },
  mutations: {
    SET_ROUTERS: (state, routers) => {
      state.addRouters = routers;
      //整合静态和动态路由
      state.routers = constantRouterMap.concat(routers);
	  console.log(state.routers)
    },
    SET_LOAD_MENUS: (state, flag) => {
      state.loadMenus = flag;
    },
    GET_LOAD_MENUS: (state, flag) => {
      state.loadMenus = flag;
    }
  },
  actions: {
    GenerateRoutes ({commit}, asyncRouter) {
      commit('SET_ROUTERS', asyncRouter);
    },
    setLoadMenu ({commit},flag) {
      commit('SET_LOAD_MENUS', flag);
    },
    getLoadMenu ({commit},flag) {
      commit('GET_LOAD_MENUS', flag);
    }
  }
};

export const filterAsyncRouter = (routers) => {
  const accessedRouters = routers.filter(router => {
    if (router.component) {
      // if (router.component === 'Layout') {
      //   router.component = Layout
      // } else {
      const component = router.component;
      router.component = loadView(component);
      // }
    }
    if (router.children && router.children.length) {
      router.children = filterAsyncRouter(router.children);
    }
    return true;
  });
  return accessedRouters;
};

export const loadView = (view) => { // 路由懒加载
  return () => import(`@/pages/${view}`);
};

export default permission;
