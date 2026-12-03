<template>
  <div class="itemBody">
    <div class="homeMainTop">
      <div
          class="item wow fadeInDown"
          :data-wow-delay="0.5 * index + 's'"
          v-for="(item, index) in topList"
          :key="index"
      >
        <div class="icon">
          <div class="iconbg">
            <sequence />
          </div>

          <div class="lottieIconMain">
            <lottieIcon
                :animationData="item.lottie"
                :ref="(el) => setIconRef(el, index)"
                color="#3a7ee9"
                inner-color="#fff"
            />
          </div>
        </div>

        <div class="itemRight">
          <div class="itemRightName">
            <span>{{ item.name }}</span>
          </div>

          <div class="itemRightNum">
            <gsapNumDot
                :number="item.value"
                :delay="0.5 * index"
                :precision="item.precision"
                :comma="true"
            />
            <span v-if="item.unit">{{ item.unit }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { screenState, current, STATIC } from '@/data/energy.js'
import { gsap } from "gsap"

import gsapNumDot from "@/components/gsapNum/index.vue"
import sequence from "./sequence/index.vue"
import lottieIcon from "@/components/lottieIcon/index.vue"

// KPI 图标按指标语义匹配（模板自带动态图标，风格/动效保持一致）：
// 12.json 火焰 → 综合能耗（火焰表征能源更合理）
// 10.json 双树 → 清洁能源使用率（沿用模板）
// 11.json 枝叶 → 绿电总发电量（沿用模板）
// 1.json  松树 → 等效植树（树木口径，替代原先错配的火焰）
import iconEnergy from "@/fonts/lottieIcon/12.json"
import iconClean from "@/fonts/lottieIcon/10.json"
import iconGreen from "@/fonts/lottieIcon/11.json"
import iconTree from "@/fonts/lottieIcon/1.json"

// 数据
const topList = ref([])
const iconComps = ref([])

// 存储子组件 ref
function setIconRef(comp, index) {
  iconComps.value[index] = comp || null
}

// 随机整数
function getRandomInt(min, max) {
  min = Math.ceil(min)
  max = Math.floor(max)
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 随机小数
function getRandomFloat(min, max, decimal = 1) {
  const rand = Math.random() * (max - min) + min
  return Math.round(rand * Math.pow(10, decimal)) / Math.pow(10, decimal)
}

// 整数波动
function jitterInt(base, ratio = 0.02) {
  const delta = Math.round(base * ratio)
  return getRandomInt(base - delta, base + delta)
}

// 小数波动
function jitterFloat(base, ratio = 0.02, decimal = 1) {
  const delta = base * ratio
  return getRandomFloat(base - delta, base + delta, decimal)
}

// 数据源：能源核心指标（随日/月/年周期联动）
function generateRandomData() {
  const k = current().kpis || []
  const icons = [iconEnergy, iconClean, iconGreen, iconTree]
  topList.value = k.map((item, i) => {
    // 绿电总发电量原始为 kWh，展示换算为万kWh 以免长数字贴边溢出
    const isKwh = item.unit === 'kWh'
    return {
      name: item.label,
      value: isKwh ? +(item.value / 10000).toFixed(2) : item.value,
      unit: isKwh ? '万kWh' : item.unit,
      precision: (item.unit === '颗' || item.unit === '次') ? 0 : 2,
      lottie: icons[i]
    }
  })
}

// 获取图标元素
function getIconElByIndex(index) {
  const comp = iconComps.value[index]
  if (!comp) return null
  return comp.$refs?.root || null
}

// 停止图标动画
function killIconTweens() {
  topList.value.forEach((_, index) => {
    const el = getIconElByIndex(index)
    if (el) gsap.killTweensOf(el)
  })
}

// 开始图标悬浮动画
function startIconAnimation() {
  setTimeout(() => {
    killIconTweens()
    topList.value.forEach((_, index) => {
      const el = getIconElByIndex(index)
      if (!el) return
      gsap.to(el, {
        y: -8,
        duration: 1.5,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: index * 0.2,
      })
    })
  }, 300)
}

watch(() => screenState.period, () => { generateRandomData() })

// 生命周期
onMounted(() => {
  generateRandomData()
  startIconAnimation()
})
</script>

<style lang="scss" scoped>
.itemBody {
  position: relative;
  width: calc(100% - 0px);
  height: 100%;
  margin: 0 auto;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  flex-wrap: wrap;
  flex-direction: column;
  align-content: flex-start;

  .homeMainTop {
    height: 100%;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    flex-direction: row;
    align-content: flex-start;

    .item {
      display: flex;
      width: calc(25% - 5px);
      height: calc(100% - 0px);
      justify-content: flex-start;
      align-items: center;
      flex-wrap: nowrap;
      flex-direction: row;
      align-content: flex-start;
      position: relative;
      background: url(./assets/itembg.png) no-repeat;
      background-size: 100% 100%;
      margin-bottom: 10px;

      .icon {
        position: relative;
        width: 75px;
        height: 70px;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-shrink: 0;
        margin-right: 10px;
        margin-left: 20px;

        .iconbg {
          position: absolute;
          background: url(./assets/dizuo.png) no-repeat;
          width: 75px;
          height: 75px;
          background-size: 100% 100%;
          z-index: 1;
        }

        .lottieIconMain {
          position: absolute;
          z-index: 10;
          width: 35%;
          height: 35%;
          margin-top: -10%;
        }

        .lottie-root {
          position: relative;
          z-index: 2;
          width: 28px;
          height: 28px;
          margin-top: -10px;
          transition: all 0.3s ease;
        }

        .lottie-root:hover {
          transform: scale(1.1);
        }
      }

      .itemRight {
        display: flex;
        justify-content: flex-start;
        align-items: flex-start;
        flex-wrap: nowrap;
        flex-direction: column;
        align-content: flex-start;
        width: calc(100% - 0px);

        .itemRightName {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          flex-wrap: nowrap;
          flex-direction: row;
          align-content: flex-start;
          width: 100%;

          span {
            font-family: DingTalkJinBuTi;
            font-weight: 400;
            font-size: 14px;
            color: #c2d6eb;
          }
        }

        .itemRightNum {
          display: flex;
          justify-content: flex-start;
          align-items: center;
          flex-wrap: nowrap;
          flex-direction: row;
          align-content: flex-start;
          margin-top: 5px;

          span {
            font-family: DingTalkJinBuTi;
            font-weight: 400;
            font-size: 14px;
            color: #ffffff;
            margin-left: 2px;
            margin-top: 3px;
          }
        }

        :deep(.gsapNum) {
          font-family: DingTalkJinBuTi;
          font-weight: 400;
          font-size: 18px;
          color: #ffffff;
          text-shadow: 0 0 0px #3778d5;
        }
      }
    }
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>