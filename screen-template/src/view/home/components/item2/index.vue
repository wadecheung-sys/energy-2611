<template>
  <div class="echarts1" ref="echartsRef"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { screenState, current, STATIC } from '@/data/energy.js'
import * as echarts from "echarts"
import dot1 from './assets/icon_dot1.png'
import dot2 from './assets/icon_dot2.png'
import { FontChart } from "@/utils/utils.js"

// DOM 引用
const echartsRef = ref(null)
const resizeObserver = ref(null)

// 数据源：分类用能趋势（总体折标 tce），X 轴随日/月/年变粒度
function generateRandomData() {
  const t = current().energyTrendByType.total
  return t.x.map((name, i) => ({ name: name, value1: t.cur[i], value2: t.prev[i] }))
}

// 严格按照你指定的风格绘制图表
function drawEcharts() {
  let myChart = echarts.init(echartsRef.value)
  window.addEventListener('resize', function () {
    myChart.resize()
  })

  const chartData = generateRandomData()

  const option = {
    grid: {
      top: FontChart(50),
      bottom: FontChart(20),
      left: FontChart(20),
      right: FontChart(20),
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      appendToBody: true,
      className: 'custom-tooltip',
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderWidth: 0,
      padding: 0,
      textStyle: {
        color: '#ffffff'
      },
      extraCssText: 'box-shadow: none;',
      formatter: function (params) {
        let html = `<div class="tooltip-box">
        <div class="tooltip-title">${params[0].name}</div>`

        params.forEach(item => {
          html += `
        <div class="tooltip-item">
            <span class="tooltip-dot" style="background:${item.color};"></span>
            ${item.seriesName}:<span class="tooltip-value">${item.value} tce</span>
        </div>`
        })

        html += `</div>`
        return html
      }
    },
    legend: {
      top: FontChart(10),
      right: '0',
      itemWidth: FontChart(10),
      itemHeight: FontChart(10),
      textStyle: {
        color: '#fff',
        fontSize: FontChart(14)
      },
      data: [
        { name: '当期用能', icon: 'image://' + dot1 },
        { name: '同期用能', icon: 'image://' + dot2 },
      ]
    },
    xAxis: [
      {
        type: 'category',
        data: chartData.map(obj => obj.name),
        axisLabel: {
          margin: FontChart(10),
          color: 'rgba(202, 215, 245, 1)',
          fontSize: FontChart(14)
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(134, 146, 185, 0.36)',
            width: FontChart(1)
          }
        },
        splitLine: { show: false },
        axisTick: { show: false }
      }
    ],
    yAxis: [
      {
        type: 'value',
        name: 'tce',
        nameTextStyle: {
          color: 'rgba(202, 215, 245, 1)',
          fontSize: FontChart(12)
        },
        axisLabel: {
          color: 'rgba(202, 215, 245, 1)',
          fontSize: FontChart(14)
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(134, 146, 185, 1)',
            width: FontChart(1)
          }
        },
        axisTick: { show: false },
        splitLine: {
          show: true,
          lineStyle: { color: '#7cabe9', type: 'dashed' }
        }
      }
    ],
    series: [
      {
        name: '当期用能',
        type: 'line',
        data: chartData.map(obj => obj.value1),
        smooth: true,
        symbol: 'image://' + dot1,
        symbolSize: FontChart(11),
        itemStyle: {
          color: '#23bce9',
          lineStyle: {
            color: '#23bce9',
            width: FontChart(2)
          }
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(35, 188, 233, 0.5)' },
            { offset: 1, color: 'rgba(35, 188, 233, 0)' }
          ])
        }
      },
      {
        name: '同期用能',
        type: 'line',
        data: chartData.map(obj => obj.value2),
        smooth: true,
        symbol: 'image://' + dot2,
        symbolSize: FontChart(11),
        itemStyle: {
          color: '#edbd2a',
          lineStyle: {
            color: '#edbd2a',
            width: FontChart(2)
          }
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(237, 189, 42, 0.5)' },
            { offset: 1, color: 'rgba(237, 189, 42, 0)' }
          ])
        }
      }
    ]
  }

  myChart.clear()
  myChart.resize()
  myChart.setOption(option)
}

watch(() => screenState.period, () => { setTimeout(() => drawEcharts(), 80) })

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

// 销毁时释放资源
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
</script>

<style lang="scss" scoped>
.echarts1 {
  position: relative;
  width: 100%;
  height: 100%;
}
</style>