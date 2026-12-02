<template>
  <div class="echarts1" ref="echartsRef"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { screenState, current, STATIC } from '@/data/energy.js'
import * as echarts from "echarts"
import { FontChart } from "@/utils/utils.js"

// 接收 props
const props = defineProps({
  list: {
    type: Array,
    default: () => []
  }
})

// 图表 DOM 引用
const echartsRef = ref(null)
const resizeObserver = ref(null)

// 图表配置
const chartTitle = '用能考核完成率'
const indicators = ref([
  { name: '电力', max: 100, unit: '%', color: '#00c2ff' },
  { name: '水耗', max: 100, unit: '%', color: '#00c2ff' },
  { name: '油料', max: 100, unit: '%', color: '#00c2ff' },
  { name: '燃气', max: 100, unit: '%', color: '#f9cf67' },
  { name: '吞吐量', max: 100, unit: '%', color: '#f9cf67' },
  { name: '碳排', max: 100, unit: '%', color: '#f9cf67' }
])

// 生成 70~100 随机完成率
const getRandomValue = () => {
  return (Math.random() * 30 + 70).toFixed(1)
}

// 绘制图表
function drawEcharts() {
  let myChart = echarts.init(echartsRef.value)

  window.addEventListener('resize', function () {
    myChart.resize()
  })

  // 随机生成 本周 / 上周 数据
  const factor = { day: 0.93, month: 0.97, year: 1 }[screenState.period] || 1
  const currentWeekData = STATIC.RADAR.current.map(v => +(v * factor).toFixed(1))
  const lastWeekData = STATIC.RADAR.previous.map(v => +(v * factor).toFixed(1))

  const option = {
    color: ['#00c2ff', '#f9cf67'],
    legend: {
      show: true,
      top: 0,
      right: 10,
      itemWidth: 14,
      itemHeight: 14,
      itemGap: 21,
      textStyle: {
        fontSize: FontChart(14),
        color: '#ade3ff'
      },
      data: ['本期', '上期']
    },
    tooltip: {
      trigger: 'item',
      renderMode: 'html',
      confine: false,
      appendTo: 'body',
      className: 'custom-tooltip',
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderWidth: 0,
      padding: 0,
      extraCssText: 'box-shadow:none; z-index:9999;',
      formatter(params) {
        const values = Array.isArray(params.value) ? params.value : []
        const itemsHtml = indicators.value
            .map((item, index) => {
              const value = values[index] ?? 0
              const dotColor = item.color
              return `
                  <div class="tooltip-item">
                    <div class="tooltip-item-left">
                      <span class="tooltip-dot" style="background:${dotColor};"></span>
                      <span class="tooltip-name">${item.name}</span>
                    </div>
                    <div class="tooltip-item-right">
                      <span class="tooltip-value">${value}</span>
                      <span class="tooltip-unit">${item.unit || ''}</span>
                    </div>
                  </div>
                `
            })
            .join('')

        return `
              <div class="tooltip-box">
                <div class="tooltip-title">${chartTitle}</div>
                ${itemsHtml}
              </div>
            `
      }
    },
    radar: [
      {
        shape: 'circle',
        indicator: indicators.value.map(item => ({
          text: item.name,
          max: item.max
        })),
        textStyle: {
          fontSize: FontChart(14),
          color: '#fff'
        },
        center: ['50%', '50%'],
        radius: '70%',
        startAngle: 90,
        splitNumber: 4,
        name: {
          formatter: '{value}',
          textStyle: {
            fontSize: FontChart(14),
            color: '#fff'
          }
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: ['rgba(0,0,0,0)', 'rgba(0,0,0,0)']
          }
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(76, 151, 219, 1.00)'
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(76, 151, 219, 1.00)',
            width: 1
          }
        }
      }
    ],
    series: [
      {
        name: '用能考核完成率',
        type: 'radar',
        data: [
          {
            name: '本期',
            value: currentWeekData,
            areaStyle: {
              normal: {
                color: {
                  type: 'linear',
                  x: 0, y: 0, x2: 1, y2: 1,
                  colorStops: [
                    { offset: 0, color: 'rgba(0,194,255,0.3)' },
                    { offset: 1, color: 'rgba(0,194,255,0)' }
                  ]
                },
                opacity: 0.8
              }
            },
            symbolSize: 3,
            itemStyle: {
              normal: {
                borderColor: '#00c2ff',
                borderWidth: 2.5
              }
            }
          },
          {
            name: '上期',
            value: lastWeekData,
            areaStyle: {
              normal: {
                color: {
                  type: 'linear',
                  x: 0, y: 0, x2: 1, y2: 1,
                  colorStops: [
                    { offset: 0, color: 'rgba(249,207,103,0.3)' },
                    { offset: 1, color: 'rgba(249,207,103,0)' }
                  ]
                },
                opacity: 0.8
              }
            },
            symbolSize: 3,
            itemStyle: {
              normal: {
                borderColor: '#f9cf67',
                borderWidth: 2.5
              }
            }
          }
        ]
      }
    ]
  }

  myChart.clear()
  myChart.resize()
  myChart.setOption(option)
}

watch(() => screenState.period, () => { setTimeout(() => drawEcharts(), 80) })

// ============ lifecycle ============
onMounted(async () => {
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
})
</script>

<style lang="scss" scoped>
.echarts1 {
  position: relative;
  width: 100%;
  height: calc(100% - 10px);
}
</style>