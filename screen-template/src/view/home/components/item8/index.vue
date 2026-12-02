<template>
  <div class="maps">
    <div ref="allmapRef" class="bodymap">
      <!-- GIS 风格唐山市底图（离线矢量：行政区/经纬网/指北针/比例尺/渤海湾） -->
      <div class="region-svg" v-html="gisSvg"></div>

      <!-- 港口地名标注 -->
      <span v-for="(p, i) in places" :key="'p' + i" class="place-label"
            :style="{ left: p.left + '%', top: p.top + '%' }">{{ p.name }}</span>

      <!-- 模板原款标记点：气泡标题条 + 倒三角逐帧定位针 -->
      <div v-for="(m, i) in markers" :key="'m' + i" class="map-marker"
           :class="{ 'is-active': active === i }"
           :style="{ left: m.left + '%', top: m.top + '%' }"
           @click.stop="active = active === i ? null : i">
        <MarkerIcon :item="{ type: m.type, title: m.title }" />
      </div>

      <!-- 点击信息窗（沿用模板 popbg） -->
      <div v-if="active !== null" class="map-pop" :style="popStyle">
        <div class="pop-title">{{ markers[active].title }}</div>
        <div class="pop-row"><span>监管类型</span><b>{{ markers[active].category }}</b></div>
        <div class="pop-row"><span>状态等级</span>
          <em :class="markers[active].type === 'warning' ? 'tag-warning' : 'tag-normal'">{{ markers[active].level }}</em>
        </div>
        <div class="pop-desc">{{ markers[active].desc }}</div>
        <span class="pop-close" @click.stop="active = null">×</span>
      </div>
    </div>

    <!-- 边框装饰（模板原样保留） -->
    <div class="biankuang">
      <div class="biankuangTitle"><span>区域态势总览</span></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import MarkerIcon from './icon/index.vue'
import gisSvg from './assets/gisBaseMap.svg?raw'
import { STATIC } from '@/data/energy.js'
import { geoPct } from '@/data/gisProj.js'

// lon/lat 经投影换算为容器百分比（与 gisBaseMap.svg 同一投影参数）
const markers = STATIC.MAP_MARKERS.map(m => ({ ...m, ...geoPct(m.lon, m.lat) }))
const places = STATIC.MAP_PLACES.map(p => ({ ...p, ...geoPct(p.lon, p.lat) }))
const active = ref(null)
const popStyle = computed(() => {
  if (active.value === null) return {}
  const m = markers[active.value]
  const left = Math.min(72, Math.max(6, m.left - 6))
  const top = m.top > 55 ? Math.max(4, m.top - 34) : Math.min(62, m.top + 12)
  return { left: left + '%', top: top + '%' }
})
</script>

<style scoped lang="scss">
.bodymap {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 45%, rgba(7, 30, 60, .6) 0%, rgba(3, 14, 30, .94) 80%);
}
.maps {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}
.region-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: .9;
  :deep(svg) { display: block; width: 100%; height: 100%; }
}
.place-label {
  position: absolute;
  transform: translate(-50%, -50%);
  font-size: 12px;
  color: rgba(159, 200, 232, .72);
  letter-spacing: 1px;
  white-space: nowrap;
  pointer-events: none;
  text-shadow: 0 0 8px rgba(3, 14, 30, .9), 0 1px 2px rgba(3, 14, 30, 1);
}
.map-marker {
  position: absolute;
  transform: translate(-50%, -58%);
  cursor: pointer;
  z-index: 3;
  transition: filter .2s ease, transform .2s ease;
  &:hover, &.is-active { filter: brightness(1.25) drop-shadow(0 0 8px rgba(80, 200, 255, .7)); transform: translate(-50%, -62%) scale(1.04); }
}
.map-pop {
  position: absolute;
  z-index: 8;
  width: 268px;
  padding: 16px 18px;
  color: #d7f3ff;
  background: url("./assets/popbg.png") no-repeat center / 100% 100%;
  filter: drop-shadow(0 6px 18px rgba(0, 0, 0, .6));
}
.pop-title {
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 700;
  color: #49d7ff;
  border-left: 3px solid #49d7ff;
  padding-left: 8px;
}
.pop-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 7px;
  font-size: 12px;
  span { width: 58px; color: #8fbfd6; flex-shrink: 0; }
  b { color: #e8faff; font-weight: 500; }
  em {
    font-style: normal; padding: 1px 9px; border-radius: 10px; font-size: 11px;
    &.tag-normal { color: #0b3b22; background: linear-gradient(90deg, #6effb1, #b8ffdb); }
    &.tag-warning { color: #4a2200; background: linear-gradient(90deg, #ffb14a, #ffd089); }
  }
}
.pop-desc { font-size: 12px; line-height: 1.65; color: #a9d6ea; }
.pop-close { position: absolute; right: 10px; top: 8px; cursor: pointer; color: #7fb6d6; font-size: 18px; }
.biankuang {
  width: 100%; height: 100%; position: absolute; pointer-events: none; top: 0; left: 0;
  box-shadow: inset 0 0 32px 0 rgba(68, 151, 250, .8);
}
.biankuangTitle {
  display: flex; justify-content: center; align-items: center; position: absolute; top: 0; left: 0;
  background: url("./assets/biankuang.png") center top no-repeat;
  width: 100%; height: 28px; background-size: 353px 28px;
  span {
    font-size: 20px; font-family: DingTalkJinBuTi; font-weight: 400; line-height: 23px; letter-spacing: 1px;
    background: linear-gradient(88deg, #52c5f7 0%, #05d5f8 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
}
</style>
