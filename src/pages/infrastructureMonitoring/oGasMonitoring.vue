<template>
  <div class="PUE-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域：">
          <el-select v-model="formInline.factory" placeholder="请选择" @change="changeFactory">
            <el-option v-for="item in factoryOptions" :key="item.id" :value="item.id" :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="配电室：">
          <el-select v-model="formInline.transformer" placeholder="请选择" @change="changeOption">
            <el-option v-for="item in transformerOptions" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="时间范围：">
          <el-date-picker
            v-model="date_from"
            type="datetime"
            placeholder="选择日期时间"
            align="right"
            format="yyyy-MM-dd HH:mm"
            value-format="yyyy-MM-dd HH:mm"
            :picker-options="pickerOptions0"
          ></el-date-picker>
          <el-date-picker
            v-model="date_to"
            type="datetime"
            placeholder="选择日期时间"
            align="right"
            format="yyyy-MM-dd HH:mm"
            value-format="yyyy-MM-dd HH:mm"
            :picker-options="pickerOptions1"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="left" style="margin-left: 20px;" @click="getHistoryData">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="device-warp">
      <div class="device-list">
        <div class="device-item">
          <el-row :gutter="10">
            <div class="box-row">
              <el-col :xs="18" :md="18">
                <gradient-box>
                  <div class="box-title">1#液氧罐压力</div>
                  <div class="lineChart" id="energyLineChart1"></div>
                </gradient-box>
              </el-col>

              <el-col :xs="6" :md="6">
                <gradient-box>
                  <ul class="params">

                    <li class="param-item">
                      <div class="param">1#液氧罐压力（kg/㎡）</div>
                      <div class="paramVal val">{{list[0].actual_pressure || '0'}}</div>
                    </li>
                    <li class="param-item">
                      <div class="param">上限设定（kg/㎡）</div>
                      <div class="paramVal input"><span>{{list[0].setting_pressure_high || '0'}}</span>
                      </div>
                    </li>
                    <li class="param-item">
                      <div class="param">下限设定（kg/㎡）</div>
                      <div class="paramVal input"><span>{{list[0].setting_pressure_low || '0'}}</span>
                      </div>
                    </li>
                    <li class="param-item">
                      <div class="param">上限报警</div>
                      <div class="paramVal status"><span :class="!list[0].alerm_high?'nomal':'alerm'"></span></div>
                    </li>
                    <li class="param-item">
                      <div class="param">下限报警</div>
                      <div class="paramVal status"><span :class="!list[0].alerm_low?'nomal':'alerm'"></span></div>
                    </li>
                    <li class="param-item">
                      <div class="param">设备使用时长</div>
                      <div class="paramVal val">{{list[0].duration || ''}}</div>
                    </li>
                  </ul>
                </gradient-box>
              </el-col>
            </div>
          </el-row>
        </div>
        <div class="device-item">
          <el-row :gutter="10">
            <div class="box-row">
              <el-col :xs="18" :md="18">
                <gradient-box>
                  <div class="box-title">2#液氧罐压力</div>
                  <div class="lineChart" id="energyLineChart2"></div>
                  <!--<div class="empty-data-warp" v-show="!list[1].chartData">-->
                  <!--<empty-data></empty-data>-->
                  <!--</div>-->
                </gradient-box>
              </el-col>

              <el-col :xs="6" :md="6">
                <gradient-box>
                  <ul class="params">

                    <li class="param-item">
                      <div class="param">2#液氧罐压力（kg/㎡）</div>
                      <div class="paramVal val">{{list[1].actual_pressure || '0'}}</div>
                    </li>
                    <li class="param-item">
                      <div class="param">上限设定（kg/㎡）</div>
                      <div class="paramVal input"><span>{{list[1].setting_pressure_high || '0'}}</span>
                      </div>
                    </li>
                    <li class="param-item">
                      <div class="param">下限设定（kg/㎡）</div>
                      <div class="paramVal input"><span>{{list[1].setting_pressure_low || '0'}}</span>
                      </div>
                    </li>
                    <li class="param-item">
                      <div class="param">上限报警</div>
                      <div class="paramVal status"><span :class="!list[1].alerm_high?'nomal':'alerm'"></span></div>
                    </li>
                    <li class="param-item">
                      <div class="param">下限报警</div>
                      <div class="paramVal status"><span :class="!list[1].alerm_low?'nomal':'alerm'"></span></div>
                    </li>
                    <li class="param-item">
                      <div class="param">设备使用时长</div>
                      <div class="paramVal val">{{list[1].duration || ''}}</div>
                    </li>
                  </ul>
                </gradient-box>
              </el-col>
            </div>
          </el-row>
        </div>
        <div class="device-item">
          <el-row :gutter="10">
            <div class="box-row">
              <el-col :xs="18" :md="18">
                <gradient-box>
                  <div class="box-title">3#液氧罐压力</div>
                  <div class="lineChart" id="energyLineChart3"></div>
                  <!--<div class="empty-data-warp" v-show="!list[2].chartData">-->
                  <!--<empty-data></empty-data>-->
                  <!--</div>-->
                </gradient-box>
              </el-col>

              <el-col :xs="6" :md="6">
                <gradient-box>
                  <ul class="params">

                    <li class="param-item">
                      <div class="param">3#液氧罐压力（kg/㎡）</div>
                      <div class="paramVal val">{{list[2].actual_pressure || '0'}}</div>
                    </li>
                    <li class="param-item">
                      <div class="param">上限设定（kg/㎡）</div>
                      <div class="paramVal input"><span>{{list[2].setting_pressure_high || '0'}}</span>
                      </div>
                    </li>
                    <li class="param-item">
                      <div class="param">下限设定（kg/㎡）</div>
                      <div class="paramVal input"><span>{{list[2].setting_pressure_low || '0'}}</span>
                      </div>
                    </li>
                    <li class="param-item">
                      <div class="param">上限报警</div>
                      <div class="paramVal status"><span :class="!list[2].alerm_high?'nomal':'alerm'"></span></div>
                    </li>
                    <li class="param-item">
                      <div class="param">下限报警</div>
                      <div class="paramVal status"><span :class="!list[2].alerm_low?'nomal':'alerm'"></span></div>
                    </li>
                    <li class="param-item">
                      <div class="param">设备使用时长</div>
                      <div class="paramVal val">{{list[2].duration || ''}}</div>
                    </li>
                  </ul>
                </gradient-box>
              </el-col>
            </div>
          </el-row>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
  import { getSession } from '@/utils/tools';
  import gradientBox from '@/components/gradientBox';
  import emptyData from '@/pages/common/empty';

  export default {
    name: 'oGasMonitoring',
    components: {gradientBox, emptyData},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        formInline: {
          factory: '',
          transformer: ''
        },
        factoryOptions: [],
        transformerOptions: [],
        list: [
          {
            actual_pressure: 0,
            setting_pressure_high: '',
            setting_pressure_low: '',
            alerm_high: '',
            alerm_low: '',
            creat_time: '',
            chartData: ''
          },
          {
            actual_pressure: 0,
            setting_pressure_high: '',
            setting_pressure_low: '',
            alerm_high: '',
            alerm_low: '',
            creat_time: '',
            chartData: ''
          },
          {
            actual_pressure: 0,
            setting_pressure_high: '',
            setting_pressure_low: '',
            alerm_high: '',
            alerm_low: '',
            creat_time: '',
            chartData: ''
          },
        ],
        timer: null,
        chart: null,
        date_from: '',
        date_to: '',
        start_time: '',
        end_time: '',
        xAxisData: [],
        pickerOptions0: {
          disabledDate: time => {
            return time.getTime() > Date.now();
          }
        },
        pickerOptions1: {
          disabledDate: time => {
            return (
              time.getTime() > Date.now()
            );
          }
        },
      };
    },
    destroyed () {
      clearInterval(this.timer);
    },

    mounted () {
      let $this = this;
      this.getFactoryList().then(function () {
        $this.getTransformerroomListByFid().then(function () {
          $this.renderPage();
          $this.getHistoryData();
        });
      });

      // this.timer = setInterval(function () {
      //   $this.renderPage();
      // }, 10000)
    },
    methods: {
      getHistoryData () { //获取左侧历史数据
        if (!this.date_from) {
          this.date_from = this.getZeroDate();
        }
        if (!this.date_to) {
          this.date_to = this.getCurrentDate();
        }
        if (this.setStartDate()) {
          this.$post('php', 'LiquidOxygen/getHistoryData', {
            factory_id: this.formInline.factory_id,
            room_id: this.formInline.transformer,
            date_from: this.date_from,
            date_to: this.date_to
          }).then((response) => {
            let chartData = response.data;
            let index = 0;
            if (chartData) {
              for (let item in chartData) {
                // this.list[index].chartData = chartData[item];
                index++;
                this.initLineChart(chartData[item]);
              }
            } else {
              this.list.forEach(function (item, i) {
                item.chartData = '';
              });
            }
          });
        }
      },
      renderPage: function () {
        let $this = this;
        this.getData().then(function (response) { //获取实时数据
          $this.list = response.data;
        });
      },
      getFactoryList: function () {
        let $this = this;
        return this.$post('php', 'common/get_factory_by_project', {}).then((response) => {
          $this.factoryOptions = response.data.data_list;
          $this.formInline.factory = response.data.data_list[0].id;
        });
      },
      getTransformerroomListByFid: function () {
        let $this = this;
        return this.$post('php', 'common/get_room_by_factory', {
          factory_id: $this.formInline.factory,
          room_type_id: 1, 
        }).then((response) => {
          $this.transformerOptions = response.data.data_list;
          $this.formInline.transformer = response.data.data_list[0].id;
        });
      },
      changeFactory () {
        this.getTransformerroomListByFid();
      },
      getData: function () { //获取右侧实时数据的函数
        return this.$post('php', 'LiquidOxygen/getActualData', {
          factory_id: this.formInline.factory_id,
          room_id: this.formInline.transformer,
        });
      },
      initLineChart: function (data) {
        let $this = this;
        let id = '';
        switch (data.name) {
          case '1#液氧罐':
            id = 'energyLineChart1';
            break;
          case '2#液氧罐':
            id = 'energyLineChart2';
            break;
          case '3#液氧罐':
            id = 'energyLineChart3';
            break;
          default:
            id = 'energyLineChart1';
            break;
        }
        this.chart = this.$echarts.init(document.getElementById(id));
        let option = {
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
            data: data.xAxis,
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
          },
          series: [{
            name: '今日用电量',
            type: 'line',
            symbolSize: 8,
            smooth: true,
            symbol: 'circle',
            itemStyle: {
              normal: {
                color: '#39DCDE'
              }
            },
            data: data.data
          }]
        };
        this.chart.resize();
        this.chart.setOption(option);
//        function t() {
//          $this.resizeHandler()
//        }
//        t();
        // 绑定监听事件
        window.addEventListener('resize', $this.resizeHandler);
      },
      resizeHandler: function () {
        this.$echarts.init(document.getElementById('energyLineChart1')).resize();
        this.$echarts.init(document.getElementById('energyLineChart2')).resize();
        this.$echarts.init(document.getElementById('energyLineChart3')).resize();
      },
      setStartDate () {
        let start_y = this.date_from.split(' ')[0].split('-')[0];
        let start_m = this.date_from.split(' ')[0].split('-')[1] - 1;
        let start_d = this.date_from.split(' ')[0].split('-')[2];
        let start_h = this.date_from.split(' ')[1].split(':')[0];
        let start_mi = this.date_from.split(' ')[1].split(':')[1];
        this.start_time = new Date(start_y, start_m, start_d, start_h, start_mi, 0);
        let end_y = this.date_to && this.date_to.split(' ')[0].split('-')[0];
        let end_m = this.date_to && this.date_to.split(' ')[0].split('-')[1] - 1;
        let end_d = this.date_to && this.date_to.split(' ')[0].split('-')[2];
        let end_h = this.date_to && this.date_to.split(' ')[1].split(':')[0];
        let end_mi = this.date_to && this.date_to.split(' ')[1].split(':')[1];
        this.end_time = this.date_to && new Date(end_y, end_m, end_d, end_h, end_mi, 0);
        let range = this.date_to && this.end_time.getTime() - this.start_time.getTime();
        let max_range = 24 * 60 * 60 * 1000;
        if (range > max_range) {
          this.query_end_token = false;
          this.$message({
            type: 'error',
            message: '时间范围不能超过24小时！'
          });
          return false;
        } else {
          this.query_end_token = true;
        }
        if (this.date_to && this.start_time > this.end_time) {
          this.query_start_token = false;
          this.$message({
            type: 'error',
            message: '开始日期不能大于结束日期！'
          });
          return false;
        } else {
          this.query_start_token = true;
          return true;
        }
      },
      setRange () {
        let start_y = this.date_from && this.date_from.split(' ')[0].split('-')[0];
        let start_m = this.date_from && this.date_from.split(' ')[0].split('-')[1] - 1;
        let start_d = this.date_from && this.date_from.split(' ')[0].split('-')[2];
        let start_h = this.date_from && this.date_from.split(' ')[1].split(':')[0];
        let start_mi = this.date_from && this.date_from.split(' ')[1].split(':')[1];
        this.start_time = this.date_from && new Date(start_y, start_m, start_d, start_h, start_mi, 0);
        let end_y = this.date_to.split(' ')[0].split('-')[0];
        let end_m = this.date_to.split(' ')[0].split('-')[1] - 1;
        let end_d = this.date_to.split(' ')[0].split('-')[2];
        let end_h = this.date_to.split(' ')[1].split(':')[0];
        let end_mi = this.date_to.split(' ')[1].split(':')[1];
        this.end_time = new Date(end_y, end_m, end_d, end_h, end_mi, 0);
      },
      getCurrentDate () {
        var now = new Date();
        var year = now.getFullYear(); //得到年份
        var month = now.getMonth();//得到月份
        var date = now.getDate();//得到日期
        var day = now.getDay();//得到周几
        var hour = now.getHours();//得到小时
        var minu = now.getMinutes();//得到分钟
        month = month + 1;
        if (month < 10) month = '0' + month;
        if (date < 10) date = '0' + date;
        if (hour < 10) hour = '0' + hour;
        var time = year + '-' + month + '-' + date + ' ' + hour + ':' + minu;
        return time;
      },
      getZeroDate () {
        var date1 = new Date(new Date(new Date().toLocaleDateString()).getTime());
        var startTime = date1.getFullYear() + '-' + ((date1.getMonth() + 1) < 10 ? '0' + (date1.getMonth() + 1) : (date1.getMonth() + 1)) + '-' + (date1.getDate() < 10 ? '0' + date1.getDate() : date1.getDate()) + ' ' + (date1.getHours() < 10 ? '0' + date1.getHours() : date1.getHours()) + ':' + (date1.getMinutes() < 10 ? '0' + date1.getMinutes() : date1.getMinutes());
        return startTime;
      },
      changeOption (val) {
        this.formInline.transformer = val;
        this.renderPage();
        this.getHistoryData();
      }
    }
  };
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;
    padding: 10px;
    color: $light;
    background-color: $stable;
    margin-bottom: 10px;
    ul {
      padding: 0;
    }
    .condition-warp {
      width: 100%;
      display: flex;
    }
    .box-title {
      margin-top: 5px;
      .unit {
        color: $positive-fa;
        font-size: $font-size-big;
      }
    }
    .empty-data-warp {
      height: 50%;
      .empty-warp {
        padding: 2.8%;
      }
    }
    .device-warp {
      .device-list {
        .device-item {
          margin-top: 10px;
          .params {
            .param-item {
              line-height: 40px;
              .param {
                width: 70%;
                display: inline-block;
                padding-left: 10px;
              }
              .paramVal {
                width: 28%;
                display: block;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                float: right;
                margin-right: 2%;
                &.status {
                  span {
                    display: inline-block;
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    &.nomal {
                      background-color: $normal;
                    }
                    &.alerm {
                      background-color: $alerm;
                    }
                  }
                }
                &.input {
                  span {
                    height: 26px;
                    width: 80px;
                    display: inline-block;
                    border: 1px solid $positive;
                    line-height: 20px;
                    text-align: center;
                  }
                }
              }
            }

          }
          .lineChart {
            width: 100%;
            height: 215px;
            div {
              width: 100% !important;
            }
          }
        }
      }
    }
  }
</style>
