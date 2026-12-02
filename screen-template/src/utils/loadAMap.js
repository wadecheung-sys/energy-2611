// src/utils/loadAMap.js
import { key, security } from '@/config/amap-config.js'

let isLoaded = false

export function loadAMap() {
    return new Promise((resolve, reject) => {
        // 已加载
        if (window.AMap && isLoaded) {
            resolve(window.AMap)
            return
        }

        // 正在加载中，复用同一个 Promise
        if (window.__AMAP_SCRIPT_LOADING__) {
            window.__AMAP_SCRIPT_LOADING__.then(resolve).catch(reject)
            return
        }

        // 没有 key 直接拒绝，避免加载无效脚本
        if (!key || !key.trim() || !security || !security.trim()) {
            reject(new Error('缺少高德 key 或 securityJsCode'))
            return
        }

        // 开始加载
        window._AMapSecurityConfig = {
            securityJsCode: security
        }

        const script = document.createElement('script')
        script.type = 'text/javascript'
        script.src = `https://webapi.amap.com/maps?v=1.4.15&key=${key}&plugin=AMap.Driving`
        script.async = true

        window.__AMAP_SCRIPT_LOADING__ = new Promise((innerResolve, innerReject) => {
            script.onload = () => {
                isLoaded = true
                innerResolve(window.AMap)
            }
            script.onerror = (e) => {
                innerReject(new Error('高德地图脚本加载失败'))
            }
        })

        window.__AMAP_SCRIPT_LOADING__.then(resolve).catch(reject)

        document.head.appendChild(script)
    })
}