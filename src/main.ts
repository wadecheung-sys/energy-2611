import { setupVueRootValidator } from 'vite-plugin-vue-transition-root-validator/client';
import { createApp } from 'vue';
import { setupAppVersionNotification, setupDayjs, setupIconifyOffline, setupLoading, setupNProgress } from './plugins';
import './plugins/assets';
import { getLocale, setupI18n } from './locales';
import { setupStore } from './store';
import { setupRouter } from './router';
import App from './App.vue';

async function setupApp() {
  // 登录态由登录页写入：未登录时路由守卫跳 /login，登录后落 VITE_ROUTE_HOME（数据大屏），
  // 再由大屏「进入后台」回到带导航框架的业务页面。
  setupLoading();

  setupNProgress();

  setupIconifyOffline();

  setupDayjs();

  const app = createApp(App);

  setupStore(app);

  await setupRouter(app);

  setupI18n(app);

  setupAppVersionNotification();

  setupVueRootValidator(app, {
    lang: getLocale() === 'zh-CN' ? 'zh' : 'en'
  });

  app.mount('#app');
}

setupApp();
