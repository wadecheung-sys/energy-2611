<template>
  <div class="echarts1" ref="echartsRef">
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { screenState, current, STATIC } from '@/data/energy.js'
import * as echarts from "echarts"
import { FontChart } from "@/utils/utils.js"

// DOM 引用
const echartsRef = ref(null)
const resizeObserver = ref(null)

// 森林病虫害分类
const nameList = ref([])
const chartData = ref([])

// 数据源：分类用能构成（原始量 × 折标系数 → tce），随周期联动
function generateData() {
  const bars = current().energyBars || []
  nameList.value = bars.map(b => b.name)
  chartData.value = bars.map(b => ({ name: b.name, value: b.tce }))
}

// 严格按照你指定的风格绘制图表
function drawEcharts() {
  let myChart = echarts.init(echartsRef.value)
  window.addEventListener('resize', function () {
    myChart.resize()
  })

  let data = chartData.value
  var valueList = data.map(obj => obj.value)
  let min = Math.min(...valueList)
  let max = Math.max(...valueList)

  const option = {
    grid: {
      top: FontChart(20),
      bottom: FontChart(20),
      left: FontChart(20),
      right: FontChart(50),
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      confine: false,
      appendToBody: true,
      className: 'custom-tooltip',
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderWidth: 0,
      padding: 0,
      extraCssText: 'box-shadow: none; z-index: 9999;',
      formatter: function (params) {
        let html = `<div class="tooltip-box">
              <div class="tooltip-title">分类用能构成</div>`

        params.forEach(item => {
          let dotColor = ''
          if (item.dataIndex % 2 === 0) dotColor = '#12A7FF'
          if (item.dataIndex % 2 === 1) dotColor = '#FFBC51'

          let unit = ''
          html += `
              <div class="tooltip-item">
                <span class="tooltip-dot" style="background:${dotColor};"></span>
                ${item.seriesName}:<span class="tooltip-value">${item.value}${unit}</span>
              </div>`
        })

        html += `</div>`
        return html
      }
    },
    legend: {
      top: 0,
      right: FontChart(20),
      show: false,
      itemWidth: FontChart(10),
      itemHeight: FontChart(10),
      textStyle: {
        color: 'rgba(157, 185, 233, 1)',
        fontSize: FontChart(12)
      },
    },
    xAxis: [{
      type: 'value',
      axisLabel: {
        margin: FontChart(10),
        interval: 0,
        color: 'rgba(211, 229, 255, 1)',
        fontSize: FontChart(14),
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(8, 61, 98, 1.00)',
          type: 'dashed',
          width: FontChart(1),
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.12)',
          width: FontChart(1),
          type: 'dashed',
        }
      },
      axisTick: {
        show: false
      },
    }],
    yAxis: [
      {
        type: 'category',
        data: data.map(obj => obj.name),
        axisLabel: {
          color: 'rgba(204, 217, 229, 1)',
          fontSize: FontChart(14),
          formatter: function (value) {
            return value.length > 6 ? value.slice(0, 6) + '...' : value
          }
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(8, 61, 98, 1.00)',
            type: 'dashed',
            width: FontChart(1),
          }
        },
        axisTick: {
          show: false
        },
        splitLine: {
          show: false
        }
      }],
    series: [
      {
        name: '折标能耗',
        type: 'bar',
        data: data.map((obj, index) => {
          return {
            value: obj.value,
            label: {
              show: true,
              position: 'right',
              formatter: '{c}',
              color: index % 2 === 0 ? 'rgba(18, 167, 255, 1)' : 'rgba(255, 188, 81, 1)',
              fontSize: FontChart(14)
            }
          }
        }),
        barWidth: FontChart(15),
        itemStyle: {
          normal: {
            color: (params) => {
              let colorList = [{
                color1: 'rgba(18, 167, 255, 1)',
                color2: 'rgba(18, 64, 255, 0)',
              }, {
                color1: 'rgba(255, 188, 81, 1)',
                color2: 'rgba(255, 188, 81, 0)',
              }]
              let index = params.dataIndex % colorList.length
              return new echarts.graphic.LinearGradient(0, 0, 1, 0, [{
                offset: 0,
                color: colorList[index].color2
              }, {
                offset: 1,
                color: colorList[index].color1
              }], false)
            },
            barBorderRadius: [0, FontChart(2), FontChart(2), 0]
          }
        }
      }
    ]
  }

  myChart.clear()
  myChart.resize()
  myChart.setOption(option)
}

watch(() => screenState.period, () => { generateData(); setTimeout(() => drawEcharts(), 80) })

// ============ lifecycle ============
onMounted(() => {
  generateData()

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