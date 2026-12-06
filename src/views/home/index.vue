<script setup lang="ts">
/**
 * 系统落地页 / 首页驾驶舱：全屏承载能源数据大屏
 * ----------------------------------------------------------------
 * 登录成功后由 VITE_ROUTE_HOME 落到此页；「首页驾驶舱」一级导航也指向此页。
 * 大屏右上角「进入后台」通过 postMessage 通知父页面，由此跳回带导航框架的业务页面。
 * 大屏产物来自 v4 已定稿的独立工程，仅原样嵌入，不改动其内容。
 */
import { onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

/** 点「进入后台」后的默认后台落地页：数据监测 · 用水表计监测（进入后自动展开「数据监测」一级导航） */
const BACKEND_PATH = '/monitor/water';

function onScreenMessage(event: MessageEvent) {
  if (event?.data?.type === 'energy:enter-backend') {
    router.push(BACKEND_PATH).catch(() => {});
  }
}

onMounted(() => window.addEventListener('message', onScreenMessage));
onUnmounted(() => window.removeEventListener('message', onScreenMessage));
</script>

<template>
  <div class="screen-embed-wrap">
    <iframe
      class="screen-embed-frame"
      src="./static/dashboard/index.html"
      frameborder="0"
      allowfullscreen
      title="智慧能源综合管控平台 · 数据大屏"
    ></iframe>
  </div>
</template>

<style scoped>
.screen-embed-wrap {
  position: fixed;
  inset: 0;
  z-index: 9999;
  overflow: hidden;
  background: #04101f;
}

.screen-embed-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}
</style>
