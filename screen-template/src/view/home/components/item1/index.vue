<template>
  <div class="echartsBodys">
    <echarts1 :name="name" :total="total" :list="list" ref="echartsRef"></echarts1>

    <div class="list">
      <div
          class="listItem cur wow fadeInRight"
          :data-wow-delay="index * 0.3 + 's'"
          @click="getChecked(index)"
          v-for="(item, index) in list"
          :key="index"
      >
        <div class="listIteml">
          <div
              class="dot"
              :class="{ disabled: !item.checked }"
          >
            <div
                class="dot-inner"
                :style="'background: linear-gradient(0deg,' + item.color1 + ' , ' + item.color2 + ' )'"
            ></div>
          </div>
          <span :class="{ disabled: !item.checked }">{{ item.name }}</span>
        </div>

        <div
            class="num2"
            v-if="item.checked"
            :style="'background: linear-gradient(0deg,' + item.color1 + ' , ' + item.color2 + ' );-webkit-background-clip: text;-webkit-text-fill-color: transparent;'"
        >
          {{ ((item.value / checkedTotal) * 100).toFixed(1) }}%
        </div>

        <div class="num2" v-else :class="{ disabled: true }">
          {{ ((item.value / checkedTotal) * 100).toFixed(1) }}%
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { screenState, current, STATIC } from '@/data/energy.js'
import echarts1 from './components/echarts.vue'

// 森林资源主题配色（5组）
const THEME = [
  { color1: '#3B82F6', color2: '#1D4ED8' },
  { color1: '#10B981', color2: '#059669' },
  { color1: '#F59E0B', color2: '#D97706' },
  { color1: '#8B5CF6', color2: '#6D28D9' },
  { color1: '#EC4899', color2: '#BE185D' }
]

// 数据
const name = ref('绿电供应构成')
const list = ref([])
const echartsRef = ref(null)

// 计算属性
const total = computed(() => {
  return list.value.reduce((sum, item) => sum + item.value, 0)
})

const checkedTotal = computed(() => {
  return (
      list.value
          .filter((item) => item.checked)
          .reduce((sum, item) => sum + item.value, 0) || 1
  )
})

// 数据源：绿电供应构成（6 类含外购绿电），随日/月/年周期联动
const buildList = () => {
  const rows = current().greenComposition || []
  return rows.map((item) => ({
    name: item.name,
    value: item.value,
    checked: true,
    color1: item.color1,
    color2: item.color2
  }))
}
const initData = () => { list.value = buildList() }
const getData = () => {
  list.value = buildList()
  nextTick(() => { echartsRef.value?.drawEcharts() })
}
watch(() => screenState.period, () => { getData() })

// 点击切换显示/隐藏
const getChecked = (index) => {
  list.value[index].checked = !list.value[index].checked
  echartsRef.value?.drawEcharts()
}

// 生命周期
onMounted(() => {
  initData()
})
</script>

<style lang="scss" scoped>
.list {
  margin-left: 0px;
  position: relative;
  width: 50%;
  height: calc(100% - 10px);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: nowrap;
  flex-direction: column;
  align-content: flex-start;

  .listItem {
    font-size: 14px;
    display: flex;
    height: 30px;
    width: calc(100% - 20px);
    margin: 0 auto;
    justify-content: flex-start;
    align-items: center;
    flex-wrap: nowrap;
    flex-direction: row;
    align-content: flex-start;

    .listIteml {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      flex-wrap: nowrap;
      flex-direction: row;
      align-content: flex-start;
      font-size: 14px;
      font-family: MicrosoftYaHei;
      font-weight: 400;
      color: #ffffff;
      width: 170px;
    }

    span {
      font-size: 14px;
      font-family: PingFang SC-Regular, PingFang SC;
      font-weight: 400;
      line-height: 20px;
    }

    /* 外层圆环 */
    .dot {
      width: 12px;
      height: 12px;
      margin-right: 10px;
      flex-shrink: 0;
      border-radius: 50%;
      border: 1px solid rgba(255,255,255,0.3);
      display: flex;
      align-items: center;
      justify-content: center;

      &.disabled {
        border-color: rgba(153, 153, 153, 0.5) !important;
      }
    }

    /* 内层实心点 */
    .dot-inner {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    .dot.disabled .dot-inner {
      background: rgba(153, 153, 153, 0.8) !important;
    }

    span.disabled {
      color: rgba(153, 153, 153, 0.8) !important;
    }

    .num2 {
      font-size: 14px;
      width: 70px;
      font-family: DIN-Bold;
      font-weight: bold;
      color: #ebffff;
      text-align: left;
    }

    .num2.disabled {
      color: rgba(153, 153, 153, 0.8) !important;
      background: none !important;
      -webkit-background-clip: unset !important;
      -webkit-text-fill-color: unset !important;
    }
  }
}

.echartsBodys {
  width: 100%;
  position: relative;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: nowrap;
  flex-direction: row;
  align-content: flex-start;
}
</style>