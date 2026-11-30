// The Vue build version to load with the `import` command
// (runtime-only or standalone) has been set in webpack.base.conf with an alias.
import Vue from 'vue';
import App from './App';
import router from './router';
import axios from 'axios';
import md5 from 'js-md5';
import jsPdf from './utils/jspdf';

import ElementUI from 'element-ui';
import * as echarts from 'echarts';
import 'echarts-gl'
import 'echarts-liquidfill';
import 'element-ui/lib/theme-chalk/index.css';
import './assets/scss/variables.scss';
import '../theme/index.css';
import './assets/scss/base.scss';
import './assets/scss/rewriteElement.scss';
import './assets/scss/upgrade.scss';
import promise from 'es6-promise';
import Konva   from 'konva';


import VueAwesomeSwiper from 'vue-awesome-swiper';
// import 'swiper/dist/css/swiper.css';

promise.polyfill();

import 'babel-polyfill'; //转换es6+语法
import { get, post } from './utils/api';
import store from './store';

import './utils/permission' // permission control

import { sendSock, socketClose } from './utils/socket';

// import 'swiper/swiper-bundle.css';

import dataV from '@jiaminghi/data-view'

Vue.use(dataV)

Vue.use(VueAwesomeSwiper);
// Vue.prototype.$VueAwesomeSwiper = VueAwesomeSwiper;
Vue.prototype.$sendSock = sendSock;
Vue.prototype.$socketClose = socketClose;

//定义全局变量
Vue.prototype.$get = get;
Vue.prototype.$post = post;
Vue.prototype.$md5 = md5;
Vue.prototype.$echarts = echarts;

Vue.use(ElementUI, {size: 'small'});
Vue.use(Konva)
Vue.config.productionTip = false;

Vue.prototype.$ajax = axios;
Vue.prototype.$addStorageEvent = function (type, key, data) {
  if (type === 1) {
  // 创建一个StorageEvent事件
  var newStorageEvent = document.createEvent('StorageEvent');
  const storage = {
      setItem: function (k, val) {
          localStorage.setItem(k, val);
          // 初始化创建的事件
          newStorageEvent.initStorageEvent('setItem', false, false, k, null, val, null, null);
          // 派发对象
          window.dispatchEvent(newStorageEvent);
      }
  }
  return storage.setItem(key, data);
} else {
  // 创建一个StorageEvent事件
  var newStorageEvent = document.createEvent('StorageEvent');
  const storage = {
      setItem: function (k, val) {
          sessionStorage.setItem(k, val);
          // 初始化创建的事件
          newStorageEvent.initStorageEvent('setItem', false, false, k, null, val, null, null);
          // 派发对象
          window.dispatchEvent(newStorageEvent);
      }
  }
  return storage.setItem(key, data);
}
}

Vue.use(jsPdf);

/* eslint-disable no-new */
new Vue({
  el: '#app',
  router,
  store,
  components: {App},
  template: '<App/>'
});
