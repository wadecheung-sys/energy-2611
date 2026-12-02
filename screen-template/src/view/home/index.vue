<template>
  <div class="home" id="home">
    <bg></bg>
    <top class="wow fadeInDown" name="智慧能源综合管控平台"></top>
    <div class="homeMain">
      <div class="homeMainl">
        <div class="item1">
          <item :name="leftTop.name" :duration="0.5"
                :lottieData="leftTop.icon"
                :delay="leftTop.delay">
            <component :is="leftTop.comp"></component>
          </item>
        </div>
        <div class="item1">
          <item name="分类用能趋势" :duration="0.5"
                :lottieData="lottieIcons[1]"
                :delay="0.5">
            <item2></item2>
          </item>
        </div>
        <div class="item1">
          <item name="分类用能构成" :duration="0.5"
                :lottieData="lottieIcons[2]"
                :delay="1">
            <item3></item3>
          </item>
        </div>
      </div>
      <div class="homeMainc">
        <div class="item0 wow fadeInDown" name="能源核心指标" data-module-id="能源核心指标">
          <item7></item7>
        </div>
        <div class="item1" ref="mapModule" name="区域态势总览" data-module-id="区域态势总览">
          <item8></item8>
        </div>
        <div class="item3">
          <div class="item3Inner1">
            <item name="重点设备能耗明细" :duration="0.5"
                  :lottieData="lottieIcons[6]"
                  :type="2"
                  :delay="0.5">
              <item9></item9>
            </item>
          </div>
          <div class="item3Inner2">
            <item name="用能考核完成率" :duration="0.5"
                  :lottieData="lottieIcons[7]"
                  :delay="0.5">
              <item10></item10>
            </item>
          </div>
        </div>
      </div>
      <div class="homeMainr">
        <div class="item1">
          <item :name="rightTop.name" :duration="0.5"
                :lottieData="rightTop.icon"
                :delay="rightTop.delay">
            <component :is="rightTop.comp"></component>
          </item>
        </div>
        <div class="item1">
          <item name="分类绿电产能" :duration="0.5"
                :lottieData="lottieIcons[4]"
                :delay="0.5">
            <item5></item5>
          </item>
        </div>
        <div class="item1">
          <item name="节能整改待办" :duration="0.5"
                :lottieData="lottieIcons[5]"
                :delay="1">
            <item6></item6>
          </item>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import WOW from 'wow.js'
import { gsap } from 'gsap'

// 组件引入
import top from '@/components/top/index.vue'
import bg from '@/components/bg/index.vue'
import item from '@/components/item/index.vue'
import item1 from './components/item1/index.vue'
import item2 from './components/item2/index.vue'
import item3 from './components/item3/index.vue'
import item4 from './components/item4/index.vue'
import item5 from './components/item5/index.vue'
import item6 from './components/item6/index.vue'
import item7 from './components/item7/index.vue'
import item8 from './components/item8/index.vue'
import item9 from './components/item9/index.vue'
import item10 from './components/item10/index.vue'

// lottie 图标
import icon1 from '@/fonts/lottieIcon/1.json'
import icon2 from '@/fonts/lottieIcon/2.json'
import icon3 from '@/fonts/lottieIcon/3.json'
import icon4 from '@/fonts/lottieIcon/4.json'
import icon5 from '@/fonts/lottieIcon/5.json'
import icon6 from '@/fonts/lottieIcon/6.json'
import icon7 from '@/fonts/lottieIcon/7.json'
import icon8 from '@/fonts/lottieIcon/8.json'
import icon9 from '@/fonts/lottieIcon/9.json'
import icon10 from '@/fonts/lottieIcon/10.json'

// 常量
const AUTO_REFRESH_MS = 30 * 60 * 1000

// 响应式数据
const lottieIcons = [icon1, icon2, icon3, icon4, icon5, icon6, icon7, icon8, icon9, icon10]
const refreshTimerId = ref(null)
const mapModule = ref(null) // DOM 引用

// 顶栏两块布局已固化：左=绿电供应构成 / 右=能耗预警事件（原版，经视觉评估确认）。
const leftTop = { name: '绿电供应构成', icon: lottieIcons[0], comp: item1, delay: 0 }
const rightTop = { name: '能耗预警事件', icon: lottieIcons[3], comp: item4, delay: 0 }

// 地图缩放动画
const initMapAnimation = () => {
  gsap.fromTo(
      mapModule.value,
      {
        scale: 0,
        opacity: 0
      },
      {
        scale: 1,
        opacity: 1,
        duration: 1,
        ease: 'power2.out',
        delay: 0.3
      }
  )
}

// 生命周期 - 挂载完成
onMounted(() => {
  // WOW 初始化
  const wow = new WOW({})
  wow.init()

  // 地图动画
  initMapAnimation()

  // 自动刷新定时器
  refreshTimerId.value = window.setInterval(() => {
    window.location.reload()
  }, AUTO_REFRESH_MS)
})

// 生命周期 - 销毁前
onBeforeUnmount(() => {
  if (refreshTimerId.value) {
    clearInterval(refreshTimerId.value)
    refreshTimerId.value = null
  }
})
</script>

<style lang="scss" scoped>
.home {
  position: fixed;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  transition: filter 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  justify-content: flex-start;
  align-items: center;
  flex-wrap: nowrap;
  flex-direction: column;
  align-content: flex-start;

  .homeMain {
    width: 100%;
    height: calc(100% - 110px);
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: nowrap;
    flex-direction: row;
    align-content: flex-start;
    position: relative;
    top: 90px;
    z-index: 10;


    .homeMainl {
      margin-left: 20px;
      height: 100%;
      width: calc(24% - 20px);
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: nowrap;
      flex-direction: column;
      align-content: flex-start;
      pointer-events: initial;

      .item1 {
        position: relative;
        height: calc(33.33% - 8px);
        width: 100%;
        pointer-events: initial;
      }
    }

    .homeMainc {
      height: 100%;
      width: calc(52% - 30px);
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: nowrap;
      flex-direction: column;
      align-content: flex-start;

      .item0 {
        width: 100%;
        position: relative;
        height: 100px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: nowrap;
        flex-direction: row;
        align-content: flex-start;
      }

      .item1 {
        width: 100%;
        position: relative;
        height: calc(66.66% - 108px);
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: nowrap;
        flex-direction: row;
        align-content: flex-start;
      }

      .item3 {
        width: 100%;
        position: relative;
        height: calc(33.33% - 8px);
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: nowrap;
        flex-direction: row;
        align-content: flex-start;
        pointer-events: initial;

        .item3Inner {
          width: calc(50% - 8px);
          height: 100%;
          position: relative;
        }

        .item3Inner1 {
          width: calc(60% - 8px);
          height: 100%;
          position: relative;
        }

        .item3Inner2 {
          width: calc(40% - 8px);
          height: 100%;
          position: relative;
        }
      }

      .item2 {
        width: 100%;
        position: relative;
        height: calc(33.33% - 8px);
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: nowrap;
        flex-direction: row;
        align-content: flex-start;
        pointer-events: initial;

        .item2Inner {
          width: calc(50% - 8px);
          height: 100%;
          position: relative;
        }

        .item2Inner1 {
          width: calc(60% - 8px);
          height: 100%;
          position: relative;
        }

        .item2Inner2 {
          width: calc(40% - 8px);
          height: 100%;
          position: relative;
        }
      }
    }

    .homeMainr {
      margin-right: 20px;
      height: 100%;
      width: calc(24% - 20px);
      position: relative;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: nowrap;
      flex-direction: column;
      align-content: flex-start;
      pointer-events: initial;

      .item1 {
        position: relative;
        height: calc(33.33% - 8px);
        width: 100%;
        pointer-events: initial;
      }
    }
  }

  .homeMain2 {
    position: relative;
    width: calc(100% - 40px);
    height: 90px;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: nowrap;
    flex-direction: row;
    align-content: flex-start;
    margin-top: 90px;
    z-index: 9;
  }
}

/* 骨架屏扫光动画 */
@keyframes skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
