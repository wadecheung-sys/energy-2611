import router from '@/router';
import store from '@/store';
import { getToken, loadMenus } from '@/utils/auth';
import { getSession, setSession, removeSession } from '@/utils/tools';
import { Message } from 'element-ui';//引入elm组件

const whiteList = ['/login'];// no redirect whitelist

//系统名称：与 index.html 的 <title> 保持一致（原写死为「智慧能源及园区软件系统」，与本系统不符）
const SYSTEM_TITLE = '唐山港集团综合能源管控系统';

router.beforeEach(function (to, from, next) {

  //浏览器标签标题：「页面名 - 系统名」（页面名取路由 meta.title）
  const pageTitle = (to.meta && to.meta.title) ? String(to.meta.title) : '';
  document.title = pageTitle ? pageTitle + ' - ' + SYSTEM_TITLE : SYSTEM_TITLE;
  if (getSession('ove_session')) {
    //是否已经加载路由
    let loadedMenu = (store.state.permission && store.state.permission.loadMenus);
    let curModelId = getSession('curModelId');
    let curActiveMenuId = getSession('curActiveMenuId');

    // 已登录且要跳转的页面是登录页,直接跳转到首页
    if (to.path === '/login' || to.path === '/') {
      next({path: '/summarySituation'});
    } else {

      if (to.fullPath === '/summarySituation') {
        //同时清空路由
        setSession('curModelChildren', '[]');
        loadMenus(next, to, 'home');
      }

      if(!loadedMenu && to.fullPath !== '/summarySituation'){
        loadMenus(next, to, 'menu');
      }

      if (!loadedMenu && from.fullPath === '/summarySituation') {
        loadMenus(next, to, 'menu');
      } else {
        next();
      }

      //loadedMenu:false && curActiveMenuId = [] &&to.fullPath !== '/summarySituation'


    }
  } else {
    if (to.fullPath === '/login') {
      next();
    } else {
      next({path: '/login'});
    }
  }
});

router.afterEach(() => {
  //NProgress.done() // finish progress bar
});
