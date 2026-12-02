<template>
  <div class="echartsBody">
    <div class="echartsBody1" ref="echartsRef"></div>
    <bgAnimate></bgAnimate>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { FontChart } from '@/utils/utils.js'
import bgAnimate from './bgAnimate/index.vue'

// Props
const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  shadowColor: {
    type: String,
    default: 'rgba(254, 175, 87, 0.5)'
  },
  name: {
    type: String,
    default: ''
  },
  total: {
    type: [String, Number],
    default: 0
  }
})

// Ref
const echartsRef = ref(null)
const resizeObserver = ref(null)

// 颜色计算
const colorList = () => {
  const colorList = []
  props.list.forEach((type) => {
    if (type.checked) {
      const color = new echarts.graphic.LinearGradient(0, 0, 1, 1, [
        { offset: 0, color: type.color1 },
        { offset: 1, color: type.color2 }
      ])
      colorList.push(color)
    }
  })
  return colorList
}

// 严格按照你提供的风格绘制图表
function drawEcharts() {
  let myChart = echarts.init(echartsRef.value)
  window.addEventListener('resize', () => {
    myChart.resize()
  })

  const colors = colorList()
  const data = []

  props.list.forEach((type) => {
    if (type.checked) {
      const datas = {
        ...type,
        itemStyle: {
          normal: {
            borderColor: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
              { offset: 0, color: type.color1 },
              { offset: 1, color: type.color2 }
            ]),
            shadowColor: props.shadowColor
          }
        }
      }
      data.push(datas)
    }
  })

  const option = {
    color: colors,
    tooltip: {
      trigger: 'item',
      confine: true,
      appendToBody: true,
      className: 'custom-tooltip',
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderWidth: 0,
      padding: 0,
      extraCssText: 'box-shadow: none; z-index: 9999;',
      formatter: (params) => {
        let html = `<div class="tooltip-box">
              <div class="tooltip-title">${params.name}</div>`

        html += `
              <div class="tooltip-item">
                <span class="tooltip-dot" style="background: linear-gradient(0deg, ${params.data.color1}, ${params.data.color2});"></span>
                数值：<span class="tooltip-value">${params.value}</span>
              </div>
              <div class="tooltip-item">
                <span class="tooltip-dot" style="background: linear-gradient(0deg, ${params.data.color1}, ${params.data.color2});"></span>
                占比：<span class="tooltip-value">${params.percent || 0}%</span>
              </div>`

        html += `</div>`
        return html
      }
    },
    series: [
      {
        type: 'pie',
        center: ['50%', '50%'],
        radius: ['70%', '85%'],
        labelLine: {
          normal: {
            length: 20
          }
        },
        label: {
          show: false,
          position: 'center',
          fontSize: FontChart(14),
          formatter: (params) => {
            return '{percentage|' + params.percent.toFixed(0) + '%}\n{name|' + params.name + '}'
          },
          rich: {
            name: {
              color: '#EBFFFF',
              align: 'center',
              fontSize: FontChart(14),
              fontFamily: 'PingFang',
              fontWeight: 'bold'
            },
            percentage: {
              color: '#EBFFFF',
              align: 'center',
              fontSize: FontChart(18),
              fontFamily: 'DIN-bold',
              fontWeight: 'bold'
            }
          },
          emphasis: {
            show: true,
            textStyle: {
              fontSize: FontChart(14)
            }
          }
        },
        data: data
      }
    ]
  }

  myChart.clear()
  myChart.resize()
  myChart.setOption(option)
}

// 监听数据变化
watch(
    () => props.list,
    () => {
      drawEcharts()
    },
    { deep: true }
)

// ============ lifecycle ============
onMounted(() => {
  const viewElem = document.body
  resizeObserver.value = new ResizeObserver(() => {
    setTimeout(() => {
      drawEcharts()
    }, 300)
  })
  resizeObserver.value.observe(viewElem)
})

onBeforeUnmount(() => {
  if (resizeObserver.value) {
    resizeObserver.value.disconnect()
    resizeObserver.value = null
  }
  const chartDom = echartsRef.value
  if (chartDom) {
    const myChart = echarts.getInstanceByDom(chartDom)
    if (myChart) {
      myChart.dispose()
    }
  }
})

// 暴露方法给父组件
defineExpose({
  drawEcharts
})
</script>

<style lang="scss" scoped>
.echartsBody {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;

  .echartsBody1 {
    position: relative;
    width: 100%;
    height: 100%;
  }
}
</style>