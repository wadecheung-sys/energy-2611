import Cookies from 'js-cookie';
import router from '@/router';
import store from '@/store';
import { post } from '@/utils/api';
import { getSession, setSession, removeSession } from '@/utils/tools';
import { filterAsyncRouter } from '@/store/modules/permission';
import { Message } from 'element-ui';//引入elm组件
import { Loading } from 'element-ui';

const TokenKey = 'ove_session';

export function getToken () {
  return Cookies.get(TokenKey);
}

export function setToken (token) {
  return Cookies.set(TokenKey, token);
}

export function removeToken () {
  return Cookies.remove(TokenKey);
}
function buildModels (next) {
  let loadingInstance1 = Loading.service({
    lock: true,
    text: '菜单加载中',
    spinner: 'el-icon-loading',
    background: 'rgba(0, 0, 0, 0.7)'
  });
  return new Promise(function (resolve, reject) {
    post('php', 'common/goMainPage', {}).then((response) => {
      if (response.status === 200) {
        if (response.status === 200) {
          resolve(
            response.data
          );
          loadingInstance1.close();
        } else {
          this.$message.error(response.msg);
        }
      }
    });
  });
}

export const buildMenus = (next) => {

  return new Promise(function (resolve, reject) {
    let loadingInstance2 = Loading.service({
      lock: true,
      text: '菜单加载中',
      spinner: 'el-icon-loading',
      background: 'rgba(0, 0, 0, 0.7)'
    });
    let curModelId = getSession('curModelId');
    post('php', 'common/main_nav', {parent_menu_id: curModelId === 'home'?0:curModelId}).then((response) => {
      if (response.status === 200) {
        //resolve(response.data.menu_tree);
        let menuTree = response.data.menu_tree;
        // let menuTree = [{
        //   aid: "2301",
        //   // children: [{id: "358", pid: "356", name: "月报表", order: "1", component: "monthlyReport/monthlyIndex",…}]
        //   component: "energy/energyIndex",
        //   description: "",
        //   display: "1",
        //   icon: "&#xe64e;",
        //   id: "356",
        //   index: "monthlyIndex",
        //   meta: {title: "月报表", icon: "&#xe64e;"},
        //   name: "月报表",
        //   order: "11",
        //   path: "/monthlyIndex",
        //   pid: "221",
        //   redirect: "/monthlyIndex",
        //   uri: "monthlyIndex",
        // }];
        //如果没数据 直接跳转到summarySituation页
        if (menuTree.length === 0) {
          next({path: '/summarySituation'});
          Message({
            showClose: true,
            message: '此模块正在开发中，敬请期待',
            type: 'warning'
          });
          return false;
        } else {
          //处理仅有一级目录
          let newData = [];
          menuTree.forEach((item, i) => {
            // if (!item.children || item.children.length === 0) {
            //   let layout = {
            //     component: 'energy/energyIndex',
            //     children: [],
            //     redirect: '',
            //     index: '',
            //     path: '',
            //     meta: {title: '', icon: ''},
            //     name: '',
            //     hidden: true
            //   };
            //   layout.children.push(item);
            //   layout.redirect = item.path;
            //   layout.path = item.path;
            //   layout.index = item.index;
            //   layout.name = item.name;
            //
            //   newData.push(layout);
            // } else {

              newData.push(item);
			  //console.log(newData);
            // }
          });

          resolve(
            newData
          );
          loadingInstance2.close();
        }

      } else {
        Message({
          showClose: true,
          message: '您还没有权限查看此模块',
          type: 'warning'
        });
        return false;
      }

    });

  });
};

function storeRouter (next, to, res) {
  const asyncRouter = filterAsyncRouter(res);
  //存放路由
  store.dispatch('GenerateRoutes', asyncRouter).then(() => { // 存储路由
    router.addRoutes(asyncRouter); // 动态添加可访问路由表
    next({...to, replace: true});// hack方法 确保addRoutes已完成
  });
}

// 按目标路径定位所属模块，并写入左侧选中项、模块 id 与页签（curModelChildren）。
// 覆盖“直接访问页面地址”的场景：此时未经左侧导航点击，页签上下文为空。
export const applyModuleContext = (res, to) => {
  const mod = res.find(r => (r.path === to.path) || (to.redirectedFrom === r.path) ||
    (r.children || []).some(c => c.path === to.path)) || null;
  if (!mod) return false;
  setSession('curModelId', mod.id);
  setSession('curActiveMenuId', mod.id);
  setSession('curModelChildren', JSON.stringify(mod.children || []));
  return true;
};

// 首页模块列表的加载标记：记录加载时的会话，会话变化（重新登录）后重新加载
let homeModelsSession = null;

export const loadMenus = (next, to,type) => {
  let curModelId = getSession('curModelId');
  if(type === 'home'){
    // 修复：原逻辑每次进入首页都重新拉取模块并 addRoutes 后重新导航，重新导航又会进入本分支，
    // 接口应答快于导航完成时会形成死循环；模块列表已加载（且会话未变）时直接放行。
    if (homeModelsSession && homeModelsSession === getSession('ove_session')) {
      setSession('curModelId','home');
      return;
    }
    buildModels(next).then(res => {
      homeModelsSession = getSession('ove_session');
      storeRouter(next, to, res);
      setSession('curModelId','home');
    });
  }else{
    buildMenus(next).then(res => {
      applyModuleContext(res, to);
      storeRouter(next, to, res);
      store.dispatch('setLoadMenu', true);
    });
  }

};
