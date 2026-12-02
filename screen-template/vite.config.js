import {defineConfig} from 'vite';
import vue from '@vitejs/plugin-vue';
import {link} from "./src/config/config.js";
import path from 'path'

export default ({mode}) => {
    return defineConfig({
        plugins: [vue()],
        base: link,
        server: {
            host: "127.0.0.1",
        },
        build: {
            modulePreload: false  // 禁用 modulePreload 防止Referer丢失
        },
        assetsInclude: ['**/*.glb'],
        resolve: {
            alias: [
                {
                    find: '@',
                    replacement: path.resolve(__dirname, 'src')
                },
            ]
        },
        css: {
            preprocessorOptions: {
                scss: {
                    api: 'modern', // 使用新版API
                    silenceDeprecations: ['legacy-js-api'], // 临时消除警告
                    sassOptions: {
                        outputStyle: 'compressed',
                    },
                },
            },
        }
    });
}
