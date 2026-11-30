import axios from 'axios'
import Vue from 'vue'
var qs = require('qs');
import { getSession,setSession,clearSession } from '@/utils/tools';

import { Message,Loading} from 'element-ui';//引入elm组件
import router from '../router'
import { installLocalApi } from '@/local';//本地数据层：LOCAL_API=on 时以 adapter 形式接管全部请求

// 本地数据层（原型离线运行；关闭后恢复请求真实后端）
installLocalApi(axios);

axios.defaults.timeout = '100000';
//请求api接口地址
var pRoot = process.env.P_API;
var jRoot = process.env.J_API;
Vue.prototype.phpRootUrl = process.env.P_API;
Vue.prototype.javaRootUrl = process.env.J_API;
// var url = base_url;


//请求拦截
//请求拦截
axios.interceptors.request.use(
  config => {
    if(config.headers['Content-Type']){
      // config.header = {
      //   'content-type': 'multipart/form-data'
      // }
      config.transformRequest= [function (data) {
        return data
      }]
      //data对象转换字符串
      config.data = config.data;
    }else {
      config.header = {
        'content-type': 'application/x-www-form-urlencoded'
      }
      //data对象转换字符串
      config.data = qs.stringify(config.data);
    }

    config.crossDomain = true;
    config.withCredentials = true;  //设置cross跨域 并设置访问权限 允许跨域携带cookie信息

    // 如果需要传token等可以在这里设置

    return config;
  }, error => {
    return Promise.reject(error)
  }
)

//响应拦截
axios.interceptors.response.use(
  response => {
    /*
     * 拦截错误码做状态页跳转及提示等
     */
    switch (response.data.status) {
      case 450://登录过期
        //hack 本地session和服务器cookie不同步
        clearSession();
        router.push({
          path: '/login',
        })
        break;
      case 404://请求资源不存在
        Message({
          showClose: true,
          message: response.data.msg,
          type: 'warning'
        });
        break;
      case 500://登录过期
        Message({
          showClose: true,
          message: '服务器报错',
          type: 'warning'
        });
        break;
    }

    return response.data;
  }, error => {

    return Promise.reject(error)
  }
)


//get方法
export function get (type = type, url, params = params) {
  if (type === "php") {
    url = pRoot + url;
  } else if(type === "java") {
    url = jRoot + url;
  }
  return new Promise((resolve, reject) => {
    axios.get(url, {
      params: params
    })
      .then(reponse => {
        resolve(reponse.data)
      })
  })
}

//post方法
export function post(type = type, url, params = params) {
  if (type === "php") {
    url = pRoot + url;
  } else if(type === "java") {
    url = jRoot + url;
  }
  return new Promise((resolve, reject) => {
    axios.post(url, params)
      .then(reponse => {
        resolve(reponse)
      },err => {
        if(Vue){
          Message({
            showClose: true,
            message: '网络异常',
            type: 'warning'
          });
        }
        return reject(err)
      })
  })
}
