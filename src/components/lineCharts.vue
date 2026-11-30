<!--折线图模板-->
<template>
  <div class="lineChart-template-wrap">
    <div :id="uid" :style="{height:height + 'px'}" v-if="showChart">
    </div>
    <div class="empty-data-warp" :style="{height:height + 'px'}" v-else>
      <empty-data></empty-data>
    </div>
  </div>
</template>
<script>
  import { getSession } from "@/utils/tools";
  import emptyData from "@/pages/common/empty";
  //uuid
  import uuid from "uuid/v1";

  export default {
    name: "lineChart",
    props: {
      //图表数据
      chartData: {
        type: Object,
        default: {}
      },
      //图表高度
      height: {
        type: Number,
        default: 360
      },
      // 图表形状颜色, ecahrt依次选择颜色渲染
      color: {
        type: Array,
        default: function () {
          return this.colors;
        }
      },
    },
    components: {emptyData},
    data () {
      return {
        lineChart: null,
        showChart: false,
        uid: "",
        colors: [
          "#7BF8FA",
          "#3567E7",
          "#FE8281",
          "#FFAB01",
          "#CC4B08",
          "#6EC759",
          "#ff9374",
          "#85d1c1",
          "#ef7184",
          "#db96fb",
          "#3374f6"
        ],
      };
    },
    watch: {
      "chartData": function (newVal) {
        let $this = this;
        $this.showChart = newVal.data.length > 0 ? true : false;//之后要更换字段名称todo
        if (this.showChart) {
          this.renderLineChart(this.chartData);
        }
      }
    },
    created () {
      //生成唯一id
      this.uid = uuid();
    },
    mounted () {
      this.lineChart = this.$echarts.init(document.getElementById(this.uid));
      // window.addEventListener("resize", this.resizeHandler);
      this.$nextTick(() => {
        this.renderLineChart(this.chartData);
      });

    },
    methods: {
      renderLineChart (data) {
        let $this = this;
        this.lineChart = this.lineChart ? this.lineChart : this.$echarts.init(document.getElementById(this.uid));

        //todo mock数据
        data["unit"] = "kWh";

        //处理seriesData:格式为data.data=[{data:[0,3,4,5,...]},{data:[1,3,4,5,...]},...]
        let lineSeriesData = [], legendData = [];
        data.data.forEach(function (item) {
          let arr = {};
          arr["type"] = "line";
          arr["smooth"] = true;
          arr["name"] = item.name;
          arr["data"] = item.data;
          lineSeriesData.push(arr);
          legendData.push(item.name);
        });

        let option = {
          color: data.colors ? data.colors : $this.colors,
          tooltip: {
            trigger: "axis",
            backgroundColor: "rgba(0,0,0,0.3)",
          },
          toolbox: {
            show: true
          },
          grid: {
            left: 60,
            top: 70,
            right: 40,
            bottom: 40
          },
          legend: {
            orient: "horizontal",
//            x: 'right',
//            right: "40",
            icon: "circle",
            textStyle: {//图例文字的样式
              color: "#fff",
            },
            data: legendData
          },
          xAxis: [
            {
              type: "category",
              data: data.x_axis,
              axisLabel: {
                textStyle: {
                  color: "#fff",
                  fontSize: 14,
                }
              },
              axisTick: {
                show: false
              }
            }
          ],
          yAxis: [
            {
              type: "value",
              axisLine: {
                show: false
              },
              axisTick: {
                show: false
              },
              name: "(" + data.unit + ")",
              nameTextStyle: {
                color: "#fff",
              },
              position: "left",
              axisLabel: {
                textStyle: {
                  color: "#FFFEFE"
                }
              },
              position: "left",
              splitLine: {
                show: true,
                lineStyle: {
                  //设置刻度线粗度(粗的宽度)
                  width: 1,
                  //颜色数组，数组数量要比刻度线数量大才能不循环使用
                  color: "#222A44"
                }
              },
            },
            {
              type: "value",
              axisLine: {
                show: false
              },
              position: "right",
              splitLine: {
                show: true,
                lineStyle: {
                  color: "#202A46"
                }
              },
              axisLabel: {
                textStyle: {
                  color: "#fff" // 这是y轴的颜色
                },
                formatter: "{value}"
              }
            }
          ],
          series: lineSeriesData
        };

        this.lineChart.setOption(option, true);
        this.lineChart.resize();

        window.addEventListener("resize", () => {
          this.lineChart.resize();
        });
      },
//      resizeHandler: function () {
//        this.lineChart.resize();
//      },
    }
  };
</script>
<style scoped lang="scss">
  .lineChart-template-wrap {
    #line-box {
      height: 360px;
    }
  }
</style>
