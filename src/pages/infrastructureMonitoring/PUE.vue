<template>
  <div class="PUE-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域：">
          <el-select v-model="formInline.factoryId" placeholder="请选择">
            <el-option v-for="item in formInline.factory" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="选择时间：">
          <el-date-picker
            v-model="currentSelectedTime"
            value-format="yyyy-MM-dd"
            type="date"
            placeholder="时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="box-warp">
      <el-row :gutter="5">
        <div class="box-row">
          <el-col :xs="16" :md="16">
            <div class="building-box box-bg">
              <img :src="buildingImg" alt="">
              <div class="cabinet">
                <div class="directive">
                  <span class="dot"></span>
                </div>
                <div class="vals">
                  机柜：<span class="val">65</span>台
                </div>
              </div>
              <div class="airCondition">
                <div class="directive">
                  <span class="dot"></span>
                </div>
                <div class="vals">
                  空调：<span class="val">5</span>台
                </div>
              </div>
              <div class="ups">
                <div class="directive">
                  <span class="dot"></span>
                </div>
                <div class="vals">
                  UPS：<span class="val">12</span>台
                </div>
              </div>
            </div>
          </el-col>
          <el-col :xs="8" :md="8">
            <div class="box-bg">
              <div id="panelChart"></div>
            </div>

          </el-col>
        </div>
      </el-row>
      <el-row :gutter="5">
        <div class="box-row">
          <el-col :xs="8" :md="8">
            <div class="box-bg">
              <div class="box-title">能耗分布图(%)</div>
              <div id="energyPieChart"></div>
            </div>
          </el-col>
          <el-col :xs="16" :md="16">
            <div class="box-bg">
              <div class="box-title">PUE能耗分析</div>
              <div id="energyLineChart"></div>
            </div>
          </el-col>
        </div>
      </el-row>
      <el-row :gutter="5">
        <div class="box-row">
          <el-col :xs="12" :md="12">
            <div class="box-bg">
              <div class="box-title">温度曲线图(℃)</div>
              <div id="temLineChart"></div>
            </div>
          </el-col>
          <el-col :xs="12" :md="12">
            <div class="box-bg">
              <div class="box-title">日平均用电量柱状图(kWh)</div>
              <div id="barChart"></div>
            </div>
          </el-col>
        </div>
      </el-row>
    </div>
  </div>
</template>
<script>
  import { getSession, getFactoryList } from '@/utils/tools';
  import gradientBox from '@/components/gradientBox';
  import building from '@/assets/images/pue/pue_building.png';

  export default {
    name: 'PUE',
    components: {
      gradientBox
    },
    data () {
      return {
        loadLock: false,
        buildingImg: building,
        currentSelectedTime: '',
        pid: getSession('projectId'),
        formInline: {
          factory: [],
          factoryId: '',
        }
      };
    },

    mounted () {
      let $this = this;
      //厂区列表
      getFactoryList().then(function (response) {
        if (response.status === 200) {
          $this.formInline.factory = response.data.data_list;
          $this.formInline.factoryId = $this.formInline.factory[0].id;
        } else {
          $this.$message.error(response.msg);
        }
      });
      this.getData();
      this.initPanelChart();
      this.initEnergyPieChart();
      this.initEnergyLineChart();
      this.initTemLineChart();
      this.initBarChart();
    },
    beforeDestroy () {
      clearInterval(this.pueTimer);
    },
    methods: {
      getData: function () {
        let $this = this;

      },
      onSubmit: function () {

      },
      initPanelChart: function () {
        let chart = this.$echarts.init(document.getElementById('panelChart'));
        let option = {
          tooltip: {
            formatter: '{a} <br/>{b} : {c}%'
          },
//          toolbox: {
//            feature: {
//              restore: {},
//              saveAsImage: {}
//            }
//          },
          color: ['#85D1C1', '#EF7184', '#84CBFC', '#79A0FD', '#79a0fd', '#3374f6', '#ff9374', '#85d1c1'],
          series: [
            {
              center: ['50%', '65%'], // 仪表位置
              radius: '100%', //仪表大小
              startAngle: 183, //开始角度 左侧角度
              endAngle: 0, //结束角度 右侧
              name: '',
              type: 'gauge',
              max: 3,
              min: 0,
              detail: {formatter: 'PUE={value}', textStyle: {color: 'white', fontSize: 20},},
              data: [{value: 1, name: ''}],
              axisLine: {
                lineStyle: {
                  color: [[0.2, '#85D1C1'], [0.8, '#EF7184'], [1, '#84CBFC']],
                  width: 10,
                }
              }
            }
          ]
        };

        this.pueTimer = setInterval(function () {
          option.series[0].data[0].value = ((Math.random() * (1.5 - 1.4)) + 1.4).toFixed(2);
          chart.setOption(option, true);
        }, 10000);
      },
      initEnergyPieChart: function () {
        let chart = this.$echarts.init(document.getElementById('energyPieChart'));
        let option = {
          title: {
            text: '',
            left: 'center'
          },
          tooltip: {
            trigger: 'item',
            formatter: '{b} : {c} ({d}%)'
          },
          legend: {
            // orient: 'vertical',
            // top: 'middle',
            bottom: 10,
            icon: 'circle',
            textStyle: {//图例文字的样式
              color: '#fff',
            },
            left: 'center',
            data: ['IT设备', '制冷设备', '其他设备']
          },
          color: ['#ef7184', '#db96fb', '#84cbfc', '#fac074', '#79a0fd', '#3374f6', '#ff9374', '#85d1c1'],
          series: [
            {
              type: 'pie',
              radius: ['50%', '70%'],
              avoidLabelOverlap: false,
              label: {
                normal: {
                  formatter: '{b|{b}：}{per|{d}%}  ',
                  rich: {
                    a: {
                      color: '#999',
                      lineHeight: 22,
                      align: 'center'
                    },
                    hr: {
                      borderColor: '#aaa',
                      width: '100%',
                      borderWidth: 0.5,
                      height: 0
                    },
                    b: {
                      fontSize: 14,
                      lineHeight: 33
                    },
                    per: {
                      color: '#eee',
                      padding: [2, 4],
                      borderRadius: 2
                    }
                  }
                }
              },
              data: [
                {value: 45, name: 'IT设备'},//13.5
                {value: 37.5, name: '制冷设备'},//23
                {value: 17.5, name: '其他设备'}//63.5
              ],
              itemStyle: {
                emphasis: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
              }
            }
          ]
        };
        chart.setOption(option, true);
      },
      initEnergyLineChart: function () {
        let lineChart = this.$echarts.init(document.getElementById('energyLineChart'));
        let option = {
          // Make gradient line here
          legend: {
            orient: 'horizontal',
//            x: 'right',
            icon: 'circle',
            textStyle: {//图例文字的样式
              color: '#fff',
            }
          },
          title: [{
            left: '',
            text: ''
          }],
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['0h', '1h', '2h', '3h', '4h', '5h', '6h', '7h', '8h', '9h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h', '18h', '19h', '20h', '21h', '22h', '23h'],
            axisLabel: {
              textStyle: {
                color: '#fff'
              }
            }
          },
          grid: {
            left: 50,
            top: 70,
            right: 40,
            bottom: 40
          },
          yAxis: {
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              textStyle: {
                color: '#ccc'
              }
            },
            splitLine: {
              show: true,
              lineStyle: {
                //设置刻度线粗度(粗的宽度)
                width: 1,
                //颜色数组，数组数量要比刻度线数量大才能不循环使用
                color: '#222A44'
              }
            },
          },
          series: [{
            name: 'PUE值',
            type: 'line',
            symbolSize: 8,
            symbol: 'circle',
            itemStyle: {
              normal: {
                color: '#39DCDE'
              }
            },
            data: [1.3, 1.43, 1.46, 1.5, 1.47, 1.4, 1.46, 1.37, 1.46, 1.47, 1.49, 1.37, 1.46, 1.43, 1.47, 1.46, 1.41, 1.46, 1.47, 1.46, 1.43, 1.47, 1.46, 1.48]
          }]
        };
        lineChart.setOption(option);
      },
      initTemLineChart: function () {
        let lineChart = this.$echarts.init(document.getElementById('temLineChart'));
        let option = {
          // Make gradient line here
          legend: {
            orient: 'horizontal',
//            x: 'right',
            icon: 'circle',
            textStyle: {//图例文字的样式
              color: '#fff',
            }
          },
          title: [{
            left: '',
            text: ''
          }],
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['0h', '1h', '2h', '3h', '4h', '5h', '6h', '7h', '8h', '9h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h', '18h', '19h', '20h', '21h', '22h', '23h'],
            axisLabel: {
              textStyle: {
                color: '#fff'
              }
            }
          },
          grid: {
            left: 50,
            top: 70,
            right: 40,
            bottom: 40
          },
          yAxis: {
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              textStyle: {
                color: '#ccc'
              }
            },
            splitLine: {
              show: true,
              lineStyle: {
                //设置刻度线粗度(粗的宽度)
                width: 1,
                //颜色数组，数组数量要比刻度线数量大才能不循环使用
                color: '#222A44'
              }
            },
          },
          series: [{
            name: '日平均温度值',
            type: 'line',
            symbolSize: 8,
            symbol: 'circle',
            itemStyle: {
              normal: {
                color: '#ef7184'
              }
            },
            data: [20, 20, 23, 22, 22, 21, 21.7, 20.8, 23.5, 21, 20, 20, 24, 23, 21, 24, 21.7, 21.5, 23.33, 25.07, 21.83, 20, 23, 21]
          }]
        };
        lineChart.setOption(option);
      },
      initBarChart: function () {
        let barChart = this.$echarts.init(document.getElementById('barChart'));
        let $this = this;

        let option = {
          title: {
            text: '',
            subtext: ''
          },
          legend: {
            orient: 'horizontal',
            icon: 'circle',
            textStyle: {//图例文字的样式
              color: '#fff',
            }
          },
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['0h', '1h', '2h', '3h', '4h', '5h', '6h', '7h', '8h', '9h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h', '18h', '19h', '20h', '21h', '22h', '23h'],
            axisLabel: {
              textStyle: {
                color: '#fff'
              }
            }
          },
          grid: {
            left: 50,
            top: 70,
            right: 40,
            bottom: 40
          },
          yAxis: {
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              textStyle: {
                color: '#ccc'
              }
            },
            splitLine: {
              show: true,
              lineStyle: {
                //设置刻度线粗度(粗的宽度)
                width: 1,
                //颜色数组，数组数量要比刻度线数量大才能不循环使用
                color: '#222A44'
              }
            },
          },
          dataZoom: [
            {
              type: 'inside'
            }
          ],
          series: [
            { // For shadow
              type: 'bar',
              barWidth: 8,
              name: '日平均用电量',
              itemStyle: {
                normal: {
                  color: new $this.$echarts.graphic.LinearGradient(
                    0, 0, 0, 1,
                    [
                      {offset: 0, color: '#39dcde'},
                      {offset: 1, color: '#49b4f0'}
                    ]
                  ),
                  barBorderRadius: [5, 5, 0, 0]
                },
                emphasis: {
                  color: new $this.$echarts.graphic.LinearGradient(
                    0, 0, 0, 1,
                    [
                      {offset: 0, color: '#39dcde'},
                      {offset: 1, color: '#49b4f0'}
                    ]
                  ),
                  barBorderRadius: [5, 5, 0, 0]
                }
              },
              data: [90, 103, 200, 230, 140, 160, 150, 170, 150, 110, 200, 206, 310, 305, 301, 320, 240, 307, 310, 303.07, 302.83, 250, 260, 270],
              animation: false
            }
          ]
        };

        barChart.setOption(option);
      }
    }
  };
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;
    .condition-warp {
      width: 100%;
      background-color: $stable;
      padding: $box-inner-gap;
    }

    .el-row {
      margin-top: $box-outer-gap;
    }
    .box-warp {
      #panelChart {
        height: 250px;
      }

      .box-bg{
        background-color: $stable;
        padding-top: 5px;
      }

      #energyPieChart, #energyLineChart, #temLineChart, #barChart {
        height: 320px;
      }
      .box-title {
        margin: 5px;
      }
      .building-box {
        height: 255px;
        position: relative;
        color: $light;
        background-color: $stable;
        img {
          margin: 35px;
        }

        .directive {
          display: inline-block;
          height: 2px;
          border-bottom: 1px solid $positive;
          position: relative;

          .dot {
            display: inline-block;
            width: 6px;
            height: 6px;
            position: absolute;
            border-radius: 50%;
            background-color: $positive;
            top: -1px;
          }
        }

        .vals {
          display: inline-block;
        }

        .cabinet {
          position: absolute;
          top: 84px;
          left: 381px;
          .directive {
            width: 350px;
          }
        }
        .airCondition {
          position: absolute;
          top: 141px;
          left: 286px;
          .directive {
            width: 370px;
          }
        }
        .ups {
          position: absolute;
          top: 193px;
          left: 327px;
          .directive {
            width: 250px;
          }
        }
      }
    }
  }
</style>
