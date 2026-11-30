<template>
  <div class="light-index-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <el-row :gutter="5">
      <el-col :xs="12" :md="12">
        <div class="panel top">
          <div class="box-title">节能效果</div>
          <div class="left">
            <span>同比下降：</span>
            <span class="val">18% <i class="iconfont">&#xe738;</i></span>
          </div>
          <div class="left">
            <span>节电：</span>
            <span class="val">160592kWh <i class="iconfont">&#xe738;</i></span>
          </div>
          <span class="note"><i>*</i>自项目改造后节能效果</span>
        </div>
      </el-col>
      <el-col :xs="12" :md="12">
        <div class="panel top">
          <ul>
            <li class="elec-item">
              <div class="name">改造前日均用电量</div>
              <div class="val">
                1780kWh
              </div>
            </li>
            <li class="elec-item">
              <div class="name">改造后日均用电量</div>
              <div class="val">
                1080kWh
              </div>
            </li>
            <li class="elec-item">
              <div class="name">日用电量同比下降</div>
              <div class="val">
                20%
              </div>
            </li>
            <li class="elec-item">
              <div class="name">预计全年节电</div>
              <div class="val">
                19800kWh
              </div>
            </li>
            <li class="elec-item">
              <div class="name">预计减少支出</div>
              <div class="val">
                30000元
              </div>
            </li>
          </ul>
        </div>
      </el-col>
    </el-row>
    <el-row :gutter="5">

      <el-col :xs="12" :md="12">
        <div class="panel">
          <div class="box-title">全年单月用电量对比
            <el-tooltip class="right helpTxt" effect="dark" content="改造前后全年用电量每月对比数据" placement="bottom">
              <i class="iconfont">&#xe602;</i>
            </el-tooltip>
          </div>
          <div class="y-unit">(kWh)</div>
          <div id="monthBarChart"></div>
          <!--<div class="empty-data-warp" v-else>-->
          <!--<empty-data></empty-data>-->
          <!--</div>-->
        </div>
      </el-col>

      <el-col :xs="12" :md="12">
        <div class="panel">
          <div class="box-title">全年单月日平均照明时长对比
            <el-tooltip class="right helpTxt" effect="dark" content="改造前后全年照明时长每月对比数据" placement="bottom">
              <i class="iconfont">&#xe602;</i>
            </el-tooltip>
          </div>
          <div class="y-unit">(h)</div>
          <div id="dayBarChart"></div>
          <!--<div class="empty-data-warp" v-else>-->
          <!--<empty-data></empty-data>-->
          <!--</div>-->
        </div>
      </el-col>

    </el-row>
    <el-row :gutter="5">
      <el-col :xs="24" :md="24">
        <div class="panel">
          <div class="box-title">全年节能累积量对比（月积累）
            <el-tooltip class="right helpTxt" effect="dark" content="改造前后全年节能每月累积对比数据" placement="bottom">
              <i class="iconfont">&#xe602;</i>
            </el-tooltip>
          </div>
          <div class="y-unit">(kWh)</div>
          <div id="yearBarChart"></div>
          <!--<div class="empty-data-warp" v-else>-->
          <!--<empty-data></empty-data>-->
          <!--</div>-->
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'
  import emptyData from '@/pages/common/empty'

  export default {
    name: 'lightIndex',
    components: {emptyData},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        monthBarChartData: '22',
        dayBarChart: '11',
        yearBarChart: '33'
      }
    },


    mounted() {
      this.getData();
      this.buildLightMonthChart();
      this.buildLightHourChart();
      this.buildLightYearChart();
    },
    methods: {
      getData: function () {

      },
      buildLightMonthChart: function () {
        let xdata = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];
        let yDataBefore = [36834.00, 32748.00, 36955.00, 32834.00, 34748.00, 34956.00, 38884.00, 38405.00, 34335.00, 33664.00, 35308.00, 38956.00]
        let yDataAfter = [30203.00, 26859.00, 33079.00, 27252.00, 28493.36, 28663.92, 31884.88, 31492.1, 28154.7, 27604.48, 28952.56, 31943.92];
//        let yDataBefore = [270, 355.17, 399.92,496.07, 849.71, 1011.5, 1187.33, 1235.07, 535.83, 350, 308,1101.2];
//        let yDataAfter =[230, 335.17, 309.92,466.07, 829.71, 911.5, 1087.67, 1135.01, 515.07, 349.05, 300.23,1090.56];
        let data = {};
        data.container = 'monthBarChart', data.xData = xdata, data.yDataBefore = yDataBefore, data.yDataAfter = yDataAfter;
        this.initBarChart(data);
      },
      buildLightHourChart: function () {
        let xdata = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];
        let yDataBefore = [16,17.7,18.9,20.0,19.0,18.3,16,17.7,18.9,20,19.0,18.3];
        let yDataAfter = [13,12,14.3,10.3,14.2,12.3,13,12,14.3,10.3,14.2,12.3];
//       let yDataBefore = [720, 700, 669,680, 660, 670, 698, 678, 701, 689, 708,701];
//        let yDataAfter =[530, 535.17, 509.92,566.07, 529.71, 511.5, 527.67, 535.01, 515.07, 549.05, 500.23,560.56];
        let data = {};
        data.container = 'dayBarChart', data.xData = xdata, data.yDataBefore = yDataBefore, data.yDataAfter = yDataAfter;
        this.initBarChart(data);
      },
      buildLightYearChart: function () {
        let xdata = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];
        let yDataBefore = [36834.00, 32748.00, 36955.00, 32834.00, 34748.00, 34956.00, 38884.00, 38405.00, 34335.00, 33664.00, 35308.00, 38956.00]
        let yDataAfter = [28203.00, 22859.00, 31079.00, 21252.00, 22493.36, 22663.92, 30884.88, 30492.1, 22154.7, 21604.48, 21952.56, 30943.92];
        let data = {};
        data.container = 'yearBarChart', data.xData = xdata, data.yDataBefore = yDataBefore, data.yDataAfter = yDataAfter;
        this.initBarChart(data);
      },
      initBarChart: function (data) {
        let lineChart = this.$echarts.init(document.getElementById(data.container));
        let $this = this;
        let option = {
          // Make gradient line here
          legend: {
            orient: 'horizontal',
//            x: 'right',
            right: "40",
            icon: "circle",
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
            boundaryGap: true,
            data: data.xData,
            axisLabel: {
              textStyle: {
                color: '#ddd'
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
                color: '#ddd'
              }
            },
            splitLine: {
              show: true,
              lineStyle: {
                //设置刻度线粗度(粗的宽度)
                width: 1,
                //颜色数组，数组数量要比刻度线数量大才能不循环使用
                color: "#222A44"
              }
            }
          },
          series: [{
            name: '节能前',
            type: 'bar',
            //symbolSize: 7,
            barWidth: 10,//柱图宽度
            symbol: "circle",
            itemStyle: {
              normal: {
                color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
                  [
                    {offset: 0, color: '#FF8C6B'},
                    {offset: 1, color: '#FF618F'}
                  ]),
                barBorderRadius: 5
              },
              emphasis: {
                color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
                  [
                    {offset: 0, color: '#FF8C6B'},
                    {offset: 1, color: '#FF618F'}
                  ]),
                barBorderRadius: 5
              }
            },
            data: data.yDataBefore
          }, {
            name: '节能后',
            type: 'bar',
            //symbolSize: 7,
            barWidth: 10,//柱图宽度
            symbol: "circle",
            itemStyle: {
              normal: {
                color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
                  [
                    {offset: 0, color: '#39dcde'},
                    {offset: 1, color: '#49b4f0'}
                  ]),
                barBorderRadius: 5
              },
              emphasis: {
                color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
                  [
                    {offset: 0, color: '#39dcde'},
                    {offset: 1, color: '#49b4f0'}
                  ]),
                barBorderRadius: 5
              }
            },
            data: data.yDataAfter
          }]
        };
        lineChart.setOption(option);
      }
    }
  }
</script>
<style scoped lang="scss">
  .light-index-wrap {
    width: 100%;
    height: 100%;
    ul {
      padding: 0;
    }
    .helpTxt {
      color: #999;
    }
    #monthBarChart, #dayBarChart, #yearBarChart {
      height: 320px;
    }
    .empty-data-warp {
      .empty-warp {
        padding: 10.6%;
      }
    }
    .panel {
      background-color: $stable;
      padding: $box-inner-gap;
      margin-top: $box-outer-gap;
      color: $light;
      position: relative;

      &.top {
        height: 130px;
        margin-top: 0;
        .left {
          width: 50%;
          line-height: 75px;
          padding-left: 10px;

          .val {
            font-size: 30px;
            color: $positive-fa;
          }
        }
        .note {
          color: #999;
          i {
            color: $alerm;
          }
        }
        ul {
          overflow: hidden;

          .elec-item {
            display: inline-block;
            text-align: center;
            /*padding: 10px 30px;*/
            width: 20%;
            float: left;

            .name {
              line-height: 30px;
              font-size: $font-size-small;
            }
            .val {
              color: $positive-fa;
              line-height: 76px;
            }
          }
        }

      }
      .y-unit {
        position: absolute;
        top: 60px;
        left: 22px;
        color: #fff;
        z-index: 999;
      }
    }
  }
</style>
