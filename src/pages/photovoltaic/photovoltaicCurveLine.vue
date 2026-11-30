<template>
  <div class="main-warp">
      <div class="loap_wrap">
        <p class="box-title">
          {{title}}
        </p>
        <div class="chart_box" :id="chartsId"></div>
      </div>
  </div>
</template>

<script>
import gradientBox from "../../components/gradientBox";

export default {
  name: "photovoltaicCurve",
  components: {
    gradientBox
  },
  created() {},
  mounted() {
    this.getLine();
  },
  props: {
    legend: {
      type: Array,
      default: function() {
        return null;
      }
    },
    uData: {
      type: Array,
      default: function() {
        return null;
      }
    },
    chartsId: {
      type: String,
      default: "charts"
    },
    titleHeader: {
      type: String,
      default: "charts"
    },
    legend1: {
      type: Array,
      default: function() {
        return null;
      }
    },
    uData1: {
      type: Array,
      default: function() {
        return null;
      }
    }
  },
  data() {
    return {
      title: "",
      unit: ""
    };
  },
  watch: {
    uData: {
      deep: true,
      handler(val) {
        this.$nextTick(() => {
          this.getLine();
        });
      }
    }
  },
  methods: {
    // 折线图
    getLine() {
      // 本组件为曲线图子组件，由父组件传入 legend / uData；单独打开（无图例数据）时不绘制
      if (!this.legend || !this.legend.length) {
        return;
      }
      // 基于准备好的dom，初始化echarts实例
      let myChart1 = this.$echarts.init(document.getElementById(this.chartsId));
      let series = [];
      if (this.legend[0].indexOf("温") != -1) {
        this.unit = "温度";
        this.title = this.titleHeader + "温度";
      } else if (this.legend[0].indexOf("电流") != -1) {
        this.unit = "电流";
        this.title = this.titleHeader + "电流";
      } else if (this.legend[0].indexOf("电压") != -1) {
        this.unit = "电压";
        this.title = this.titleHeader + "电压";
      }
      let xData = this.uData[0]["xAxis"];
      for (let i = 0; i < this.legend.length; i++) {
        let obj = new Object();
        obj.name = this.legend[i];
        obj.type = "line";
        obj.symbol = "none";
        obj.stack = "总量";
        obj.data = this.uData[i]["data"];
        series.push(obj);
      }
      let option = {
        tooltip: {
          // trigger: "axis"
        },
        color: ["#E8EC48", "#65BF52", "#E74449"],
        legend: {
          orient: "horizontal",
          icon: "circle",
          textStyle: {
            //图例文字的样式
            color: "#fff"
          },
          data: this.legend
        },
        grid: {
          top: "12%",
          left: "2%",
          right: "3%",
          bottom: "4%",
          containLabel: true
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          axisLabel: {
            textStyle: {
              color: "#fff"
            }
          },
          // axisTick: {
          //   show: false
          // },
          data: xData
        },
        yAxis: {
          type: "value",
          name: "(" + this.unit + ")",
          nameTextStyle: {
            color: "#fff",
            fontSize: 12
          },
          axisLabel: {
            textStyle: {
              color: "#fff"
            }
          },
          axisTick: {
            show: false
            //  length:5,                //坐标轴刻度的长度。
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: "#222A44",
              width: 1
            }
          }
        },
        series: []
      };
      option.series = series;
      myChart1.setOption(option, true);
    }
  }
};
</script>

<style scoped lang="scss">
.con_wrap {
  position: relative;
  .main-warp {
    background-color: $stable;
    margin-top: $box-outer-gap;
    padding: $box-inner-gap;
    .box-title {
      border-left: none;
      margin: 0;
      span {
        width: 4px;
        height: 16px;
        background: $positive-fa;
        border-radius: 4px;
        margin-right: 10px;
      }
      .el-button {
        margin-right: 10px;
      }
    }
    .chart_box {
      height: 300px;
      width: 100%;
    }
  }
}
</style>
