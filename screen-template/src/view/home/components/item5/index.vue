<template>
  <div class="echarts1" ref="echartsRef"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { screenState, current, STATIC } from '@/data/energy.js'
import * as echarts from "echarts";
import { FontChart } from "@/utils/utils.js";

// DOM 引用
const echartsRef = ref(null)
const resizeObserver = ref(null)

// 坐标轴公共配置
function axisCommon() {
  return {
    axisLabel: {
      color: "#fff",
      fontSize: FontChart(14),
    },
    axisLine: {
      lineStyle: {
        color: "rgba(88,160,255,.25)",
      },
    },
    axisTick: {
      show: false,
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: "rgba(88,205,255,0.35)",
        type: "dashed",
      },
    },
  };
}

// Tooltip HTML 拼接
function getTooltipHtml(title, list) {
  let html = `<div class="tooltip-box">
        <div class="tooltip-title">${title}</div>`;

  list.forEach((item) => {
    let unit = " kWh";

    html += `
          <div class="tooltip-item">
            <span class="tooltip-dot" style="background: linear-gradient(0deg, ${item.color1}, ${item.color2});"></span>
            ${item.label}：<span class="tooltip-value">${item.value}${unit}</span>
          </div>`;
  });

  html += `</div>`;
  return html;
}

// 严格按照你指定的风格绘制图表
function drawEcharts() {
  let myChart = echarts.init(echartsRef.value)
  window.addEventListener('resize', function () {
    myChart.resize()
  })
  const axisCommonConfig = axisCommon();

  // 数据源：分类绿电产能（X 轴随日/月/年变粒度）
  const g = current().greenTrendByPeriod
  const pv = g.pv, wind = g.wind, purchase = g.purchase
  const xData = pv.x
  const barColor = { color1: "rgba(255,180,95,0.95)", color2: "rgba(255,222,122,0.55)" }
  const carbonData = pv.generation.map(v => ({ value: v, ...barColor }))
  const repairData = wind.generation.map(v => Number(v).toFixed(2))
  const industryData = purchase.generation.map(v => Number(v).toFixed(2))

  const option = {
    grid: {
      top: FontChart(40),
      bottom: FontChart(20),
      left: FontChart(10),
      right: FontChart(10),
      containLabel: true,
    },
    tooltip: {
      trigger: "axis",
      confine: true,
      appendToBody: true,
      className: "custom-tooltip",
      backgroundColor: "transparent",
      borderColor: "transparent",
      borderWidth: 0,
      padding: 0,
      extraCssText: "box-shadow: none; z-index: 9999;",
      axisPointer: {
        type: "shadow",
        shadowStyle: {
          color: "rgba(88,160,255,.08)",
        },
      },
      formatter: (params) => {
        const list = params.map((item) => {
          const data = item.data || {};
          return {
            label: item.seriesName,
            value: item.value,
            color1: data.color1 || item.color || "#35D4FF",
            color2: data.color2 || item.color || "#35D4FF",
          };
        });
        return getTooltipHtml(params[0].axisValue, list);
      },
    },
    legend: {
      top: 0,
      icon: "roundRect",
      itemWidth: FontChart(18),
      itemHeight: FontChart(10),
      textStyle: {
        color: "rgba(216,230,255,1)",
        fontSize: FontChart(14),
      },
      data: ["光伏发电量", "风电发电量", "外购绿电"],
    },
    xAxis: {
      type: "category",
      data: xData,
      ...axisCommonConfig,
    },
    // 左Y轴：碳汇 / 万吨
    yAxis: [
      {
        type: "value",
        name: "绿电/kWh",
        ...axisCommonConfig,
        nameTextStyle: {
          color: "#fff",
          fontSize: FontChart(14),
          padding: [0, 0, 0, FontChart(6)],
        },
      },
      // 右Y轴：产值 / 亿元
      {
        type: "value",
        name: "辅轴/kWh",
        ...axisCommonConfig,
        nameTextStyle: {
          color: "#fff",
          fontSize: FontChart(14),
          padding: [0, 0, 0, FontChart(6)],
        },
        axisLine: {
          lineStyle: {
            color: "rgba(88,160,255,.25)",
          },
        },
      },
    ],
    series: [
      {
        name: "光伏发电量",
        type: "bar",
        yAxisIndex: 0,
        data: carbonData,
        barWidth: FontChart(8),
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
            { offset: 0, color: "rgba(255,222,122,0.45)" },
            { offset: 1, color: "rgba(255,180,95,0.95)" },
          ]),
          borderColor: "rgba(255,222,122,0.9)",
          borderWidth: 1,
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
              { offset: 0, color: "rgba(255,222,122,0.65)" },
              { offset: 1, color: "rgba(255,180,95,1)" },
            ]),
          },
        },
      },
      {
        name: "风电发电量",
        type: "line",
        yAxisIndex: 1,
        data: repairData,
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        z: 3,
        lineStyle: {
          width: 2,
          color: "#35D4FF",
        },
        itemStyle: {
          color: "#35D4FF",
          borderColor: "#ffffff",
          borderWidth: 1,
        },
        areaStyle: {
          color: "rgba(53,212,255,.10)",
        },
      },
      {
        name: "外购绿电",
        type: "line",
        yAxisIndex: 1,
        data: industryData,
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        z: 3,
        lineStyle: {
          width: 2,
          color: "#35FFB3",
        },
        itemStyle: {
          color: "#35FFB3",
          borderColor: "#ffffff",
          borderWidth: 1,
        },
        areaStyle: {
          color: "rgba(53,255,179,.08)",
        },
      },
    ],
  };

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

onBeforeUnmount(() => {
  if (resizeObserver.value) {
    resizeObserver.value.disconnect();
    resizeObserver.value = null;
  }
})
</script>

<style lang="scss" scoped>
.echarts1 {
  position: relative;
  width: 100%;
  height: calc(100% - 0px);
}
</style>