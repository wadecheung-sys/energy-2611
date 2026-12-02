import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import './utils/flexible'
import App from './App.vue'
import router from './router'
import 'wow.js/css/libs/animate.css'
import 'echarts-liquidfill'
import disableDevtool from 'disable-devtool'
import { VueSeamlessScroll } from '@meruem117/vue-seamless-scroll'


// ✅ 引入 Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// 检查当前域名是否符合 *.wanjunshijie.com
function checkDomain() {
    return window.location.hostname.endsWith('.wanjunshijie.com')
}

// 如果符合条件,禁用开发者工具并设置重定向
if (checkDomain()) {
    disableDevtool({
        url: 'http://192.168.1.1',
        ondevtoolopen: function () {
            window.location.href = 'http://192.168.1.1'
        }
    })
}

// 创建Pinia实例
const pinia = createPinia()

// 创建应用实例
const app = createApp(App)

app.use(router)
app.use(pinia)
app.use(VueSeamlessScroll)

// ✅ 注册 Element Plus（可加全局配置）
app.use(ElementPlus/*, { size: 'small', zIndex: 3000 }*/)

app.mount('#app')
