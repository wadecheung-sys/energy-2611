<!--柱状图模板[支持多维度展示柱状图，默认渐变色，暂不支持自定义颜色]-->
<template>
  <div class="barChart-template-wrap">
    <div :id="uid" :style="{height:height + 'px'}" v-if="showChart">
    </div>
    <div class="empty-data-warp" v-else :style="{height:height + 'px'}">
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
    name: "barChart",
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
        barChart: null,
        showChart: false,
        uid: "",

      };
    },

    watch: {
      "chartData": function (newVal) {
        let $this = this;
        $this.showChart = newVal.data.length > 0 ? true : false;//之后要更换字段名称todo
        if (this.showChart) {
          this.renderChart(this.chartData);
        }
      }
    },
    created () {
      //生成唯一id
      this.uid = uuid();
    },
    mounted () {
      this.barChart = this.$echarts.init(document.getElementById(this.uid));
     // window.addEventListener("resize", this.resizeHandler);
      this.$nextTick(() => {
        this.renderChart(this.chartData);
      });

    },
    methods: {
      renderChart (data) {
        let $this = this;
        this.barChart = this.barChart ? this.barChart : this.$echarts.init(document.getElementById(this.uid));

        //todo mock数据
        data["unit"] = "kWh";
        let colors=[
          {
            normal: {
              color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
                [
                  {offset: 0, color: "#FF8C6B"},
                  {offset: 1, color: "#FF618F"}
                ]),
              barBorderRadius: [5, 5, 0, 0]
            },
            emphasis: {
              color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
                [
                  {offset: 0, color: "#FF8C6B"},
                  {offset: 1, color: "#FF618F"}
                ]),
              barBorderRadius: [5, 5, 0, 0]
            }
          },
          {
            normal: {
              color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
                [
                  {offset: 0, color: "#39dcde"},
                  {offset: 1, color: "#49b4f0"}
                ]),
              barBorderRadius: [5, 5, 0, 0]
            },
            emphasis: {
              color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
                [
                  {offset: 0, color: "#39dcde"},
                  {offset: 1, color: "#49b4f0"}
                ]),
              barBorderRadius: [5, 5, 0, 0]
            }
          }
        ];

        //处理seriesData:格式为data.data=[{data:[0,3,4,5,...],name:'昨日'},{data:[1,3,4,5,...],name:'今日'},...]
        let seriesData=[],legendData=[];
        data.data.forEach(function (item,i) {
           let obj={
             name:item.name,
             type: "bar",
             symbolSize: 7,
             barWidth: 10,//柱图宽度
             symbol: "circle",
             itemStyle: colors[i],
             data:item.data,
           }
          seriesData.push(obj);
          legendData.push(item.name);
        })


        let option = {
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
            data:legendData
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
            }
          ],
          series: seriesData
        };

        this.barChart.setOption(option, true);
        this.barChart.resize();

        window.addEventListener("resize", ()=>{
          this.barChart.resize()
        });
      },
//      resizeHandler: function () {
//        this.barChart.resize();
//      },
    }
  };
</script>
<style scoped lang="scss">
  .barChart-template-wrap {
    #line-box {
      height: 360px;
    }
  }
</style>
