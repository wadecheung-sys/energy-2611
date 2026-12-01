import router from '@/router';
import store from '@/store';
import { loadMenus } from '@/utils/auth';
import { getSession, setSession } from '@/utils/tools';

const SYSTEM_TITLE = '唐山港集团综合能源管控系统';

router.beforeEach(function (to, from, next) {
  const pageTitle = (to.meta && to.meta.title) ? String(to.meta.title) : '';
  document.title = pageTitle ? pageTitle + ' - ' + SYSTEM_TITLE : SYSTEM_TITLE;

  if (!getSession('ove_session')) {
    if (to.fullPath === '/login') next();
    else next({ path: '/login' });
    return;
  }

  if (to.path === '/login' || to.path === '/') {
    next({ path: '/summarySituation' });
    return;
  }

  const loadedMenu = store.state.permission && store.state.permission.loadMenus;
  if (to.fullPath === '/summarySituation') {
    setSession('curModelChildren', '[]');
    if (loadedMenu) {
      setSession('curModelId', 'home');
      next();
    } else {
      loadMenus(next, to, 'home');
    }
    return;
  }

  // 未初始化时仅加载一次；加载完成后由 storeRouter 重放当前目标路由。
  if (!loadedMenu) {
    loadMenus(next, to, 'menu');
    return;
  }
  next();
});

router.afterEach(() => {
  //NProgress.done() // finish progress bar
});
