import { setupVueRootValidator } from 'vite-plugin-vue-transition-root-validator/client';
import { createApp } from 'vue';
import { setupAppVersionNotification, setupDayjs, setupIconifyOffline, setupLoading, setupNProgress } from './plugins';
import './plugins/assets';
import { getLocale, setupI18n } from './locales';
import { setupStore } from './store';
import { setupRouter } from './router';
import { localStg } from './utils/storage';
import App from './App.vue';

async function setupApp() {
  // 预览阶段：静态路由模式预置本地登录态，直接进入系统确认导航结构
  if (import.meta.env.VITE_AUTH_ROUTE_MODE === 'static' && !localStg.get('token')) {
    localStg.set('token', 'local-preview-token');
  }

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
