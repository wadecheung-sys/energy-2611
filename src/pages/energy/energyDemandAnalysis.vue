<template>
  <div class="demand-analysis-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域：">
          <el-select v-model="formInline.fid">
            <el-option v-for="item in factory_list" :key="item.id" :value="item.id"
                       :label="item.category_name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="选择时间：" class="title-height">
          <el-button v-for="item in date_list" :class="['default_btn', item.id == formInline.date_type?'selected':'']"
                     @click="changeDate(item.id)">{{item.name}}
          </el-button>
        </el-form-item>
        <el-form-item label="时间范围：" class="title-height">
          <el-date-picker
            v-model="date_from"
            type="date"
            placeholder="选择开始日期"
            align="right"
            :type="date_des"
            :format='date_format'
            :value-format="date_format"
            :picker-options="pickerOptions0">
          </el-date-picker>
          <el-date-picker
            v-model="date_to"
            type="date"
            placeholder="选择结束日期"
            align="right"
            :type="date_des"
            :format='date_format'
            :value-format="date_format"
            :picker-options="pickerOptions1">
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="query">查询</el-button>
        </el-form-item>

        <div class="right">
          <el-button v-for="item in type_list" :class="['default_btn', item.id == typeId?'selected':'']"
                     @click="changeDate(item.id)">{{item.name}}
          </el-button>
        </div>
      </el-form>
    </div>

    <div class="content-block">
      <el-row class="mid-box" :gutter="10">
        <!--发生最大需量时刻各个需量的占比-->
        <el-col :xs="8" :md="8" class="pie-warp">

          <div class="box-title">
            最大需量
            <div class="tool-box">
              <el-button type="reverse" @click="downLoad({title:'最大需量饼图',selector:'#pie-warp'})">下载</el-button>
              <el-button type="reverse" @click="print({title:'最大需量饼图',selector:'#pie-warp'})">打印</el-button>
            </div>
          </div>
          <div id="pie-warp">
            <div class="pie-chart-box left" id="pie-chart-box" v-show="pieFlag" ref="pie"></div>
            <div class="empty-data-warp pie-data" v-show="!pieFlag">
              <empty-data></empty-data>
            </div>
            <div class="pie-chart-note">
              最大需量发生时间：<span>{{maxPowerTime}}</span>
              <br>
              最大需量发生数值：<span>{{maxPowerNum}} kW</span>
            </div>
          </div>

        </el-col>

        <el-col :xs="16" :md="16">

          <div class="table-box right" id="table-box">
            <!--<div class="box-title">需量分项</div>-->
            <el-table
              :data="tableData"
              max-height="350"
              style="width: 100%" v-if="tableData">
              <el-table-column prop="text" label="类型">
              </el-table-column>
              <el-table-column prop="max_power" label="分项最大需量（kW）">
              </el-table-column>
              <el-table-column prop="percent" label="占比（%）">
              </el-table-column>
              <el-table-column prop="rang_avg_power" label="平均需量（kW）">
              </el-table-column>
              <el-table-column prop="time" label="发生时间">
              </el-table-column>

              <div slot="empty">
                <empty-data></empty-data>
              </div>
            </el-table>
          </div>
        </el-col>
      </el-row>

      <div class="panel-bg">
        <div class="box-title">需量曲线</div>
        <div class="tool-box">
          <el-button type="reverse" @click="downLoad({title:'需量曲线',selector:'#line-chart'})">下载
          </el-button>
          <el-button type="reverse" @click="print({title:'需量曲线',selector:'#line-chart'})">打印</el-button>
        </div>
        <div class="line-chart-box" id="line-chart" v-show="chartFlag"></div>
        <div class="empty-data-warp bar-data" v-show="!chartFlag">
          <empty-data></empty-data>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
  import emptyData from '@/pages/common/empty'
  import {getFactoryList, getNowFormatDate, getLastDay} from '@/utils/tools'

  export default {
    name: 'energyDemand',
    components: {emptyData},
    data() {
      return {
        loadLock: false,
        formInline: {
          fid: '',
          date_type: 1,
        },
        factory_list: [],
        date_format: 'yyyy-MM-dd',
        date_des: 'date',
        date_tip: 'day_data',
        date_from: '',
        date_to: '',
        pickerOptions0: {
          disabledDate: (time) => {
            if (this.date_to) {
              return time.getTime() > new Date(this.date_to).getTime();
            } else {
              return time.getTime() > Date.now();
            }

          }
        },
        pickerOptions1: {
          disabledDate: (time) => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return time.getTime() < new Date(beginDateVal).getTime() - (1 * 24 * 60 * 60 * 1000) + 1 || time.getTime() > Date.now() - (1 * 24 * 60 * 60 * 1000);
            } else {
              return time.getTime() > Date.now() - (1 * 24 * 60 * 60 * 1000);
            }
          }
        },
        type_list: [
//          {
//            id: 'type',
//            name: '分项需量'
//          },
//          {
//            id: 2,
//            name: '区域需量'
//          },
//          {
//            id: 3,
//            name: '支路需量'
//          }
        ],
        typeId: 'type',
        date_list: [
          {
            id: 1,
            name: '日'
          },
          {
            id: 2,
            name: '月'
          },
          {
            id: 3,
            name: '年'
          }
        ],
        tableData: [],
        tableHeaderName: [],
        lineYUnit: 'kWh',
        lineChartData: [],
        maxPowerTime: 0,
        maxPowerNum: 0,
        pieData: [],
      }
    },
    computed: {
      pieFlag: function () {
        return this.pieData.length > 0;
      },
      chartFlag: function () {
        return this.lineChartData.length > 0;
      }
    },
    mounted() {
      this.getFactory().then((response) => {
        this.factory_list = response.data.data_list;
        this.formInline.fid = this.factory_list[0].id;

        this.initDate();
        this.query();
      });

      // 绑定监听事件
      window.addEventListener('resize', this.resizeHandler);
    },
    beforeDestroy(){

    },
    methods: {
      initDate() {
        if (this.formInline.date_type == 1) {//日
          this.date_from = getLastDay('',"month") + "-01";
          this.date_to = getLastDay();
        } else if (this.formInline.date_type == 2) {//月
          this.date_from = getLastDay('',"year") + "-01";
          this.date_to = getLastDay('',"month");
        }
        if (this.formInline.date_type == 3) {//年
          this.date_from = getLastDay('','year').toString();
          this.date_to = getLastDay('','year').toString();
        }
      },

      getFactory() {
        return this.$post('php', 'Common/get_factory_category_list', {})
      },

      changeDate(date_id) {
        if (date_id == 1) {   //日
          this.date_format = 'yyyy-MM-dd';
          this.date_des = 'date';
          this.date_tip = 'day_data';
        } else if (date_id == 2) {
          this.date_format = 'yyyy-MM';
          this.date_des = 'month';
          this.date_tip = 'month_data';
        } else if (date_id == 3) {
          this.date_format = 'yyyy';
          this.date_des = 'year';
          this.date_tip = 'year_data';
        }
        this.formInline.date_type = date_id;
        this.initDate();
      },

      query: function () {
        //this.loadLock = true;
        this.$post('php', 'Efficiency_demand/index', this.buildCondition())
          .then((response) => {
            if (response.status === 200) {
              let data = response.data;
              this.tableData = data.table;
              this.lineYUnit = data.unit;
              this.maxPowerTime = data.graph.total_max.time;
              this.maxPowerNum = data.graph.total_max.max_value;


              this.lineChartData = data.line;
              this.pieData = data.graph.list;
              this.$nextTick(() => {

                this.buildLineChart('line-chart', data);
                this.buildPieChart('pie-chart-box', data);
              })


            } else {
              let data = response.data;
              this.tableData = [];
              this.maxPowerTime = '';
              this.maxPowerNum = '';

              this.lineChartData = [];
              this.pieData = [];
              this.$nextTick(() => {

              })

            }
            this.loadLock = false;
          })
      },

      buildCondition: function () {
        let obj = {};
        obj.select_category_ids = 'all';
        obj.factory_category_id = this.formInline.fid;
        obj.category_type = this.typeId;
        obj.date_from = this.date_from;
        obj.date_to = this.date_to;
        obj.date_type = this.formInline.date_type;
        return obj;
      },

      buildLineChart: function (container, data) {
        let $this = this;
        let $chart = this.$echarts.init(document.getElementById(container));

        let lineSeriesData = [];
        data.line.forEach(function (item) {
          item['type'] = 'line';
          item['smooth'] = true;
          item['data']=item.power;
          lineSeriesData.push(item);
        })

        let option = {
          color: [
            "#7BF8FA",
            "#3567E7",
            "#FE8281",
            "#FFAB01",
            "#CC4B08",
            "#6EC759",
            "#ff9374",
            "#85d1c1"
          ],
          tooltip: {
            trigger: "axis",
            // axisPointer: {
            //   type: "none"
            // }
          },
          toolbox: {
            show: true
          },
          grid: {
            left: 30,
            top: 50,
            right: 30,
            bottom: 20,
            containLabel: true
          },
          legend: {
            icon: "circle",
            y: 10,
            textStyle: {
              color: "#fff"
            }
          },
          xAxis: [
            {
              type: "category",
              axisTick: {
                alignWithLabel: true
              },
              data: data.x_axis,
              axisLabel: {
                textStyle: {
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 300
                }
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
              name: "(" + $this.lineYUnit + ")",
              nameTextStyle: {
                color: '#fff',
              },
              position: "left",
              splitLine: {
                show: true,
                lineStyle: {
                  //设置刻度线粗度(粗的宽度)
                  width:1,
                  //颜色数组，数组数量要比刻度线数量大才能不循环使用
                  color: '#222A44'
                }
              },
              axisLabel: {
                textStyle: {
                  color: "#fff"
                },
                formatter: "{value}"
              }
            }
          ],
          dataZoom: [{
            startValue: '',
            textStyle:{
              color:"#fff"
            }
          }, {
            type: 'inside',
            textStyle:{
              color:"#fff"
            }
          }],
          series: lineSeriesData
        };
        $chart.setOption(option);
        $chart.resize();
      },

      buildPieChart: function (container, json) {
        let $this = this;
        let Chart = this.$echarts.init(document.getElementById(container));

        let lineSeriesData = [];
        json.graph.list.forEach(function (item) {
          let obj = {};
          obj['name'] = item.name;
          obj['value'] = item.power;
          lineSeriesData.push(obj);
        })

        // 绘制图表
        let option={
          title: {
            text: '',
            left: 'center'
          },
          color: ["#7BF8FA", "#3567E7", "#FE8281", "#FFAB01", "#CC4B08", "#6EC759", "#ff9374", "#85d1c1"],
          tooltip: {
            trigger: 'item',
            formatter: "{b} : {c} ({d}%)"
          },
          legend: {
            orient: 'vertical',
            right: 100,
            top: 30,
            icon: "circle",
            textStyle: {//图例文字的样式
              color: '#fff',
            },
            formatter: function (name) {

              let target = '0', sum = 0;
              for (var i = 0, lens = lineSeriesData.length; i < lens; i++) {
                sum += parseInt(lineSeriesData[i].value ? lineSeriesData[i].value : 0);
              }
              for (var $i = 0, $lens = lineSeriesData.length; $i < $lens; $i++) {
                if (sum !== 0 && name == lineSeriesData[$i].name) {
                  target = " (" + (Math.round(parseInt(lineSeriesData[$i].value ? lineSeriesData[$i].value : 0) / sum * 10000) / 100.00) + ""
                  break;
                }
              }
              var arr = [
                '' + name + ":(" + target + '%)',
              ]
              return arr.join('\n');
            }
          },
          grid: {
            x: 70,
            y: 70,
            x2: 320,
            y2: 50
          },
          series: [
            {
              name: '',
              type: 'pie',
              radius: ['50%', '70%'],
              center: ['30%', '50%'],
              avoidLabelOverlap: false,
              label: {
                normal: {
                  show: false,
                  position: 'center'
                },
                emphasis: {
                  show: true,
                  textStyle: {
                    fontSize: '30',
                    fontWeight: 'bold'
                  }
                }
              },
              labelLine: {
                normal: {
                  show: false
                }
              },
              data: lineSeriesData
            }
          ]
        };
        Chart.setOption(option);
        Chart.resize();
      },

      resizeHandler: function () {
        this.$echarts.init(document.getElementById('line-chart')).resize();
        this.$echarts.init(document.getElementById('pie-chart-box')).resize();
      },

      print: function (option) {
        this.printHtml({'htmlTitle': option.title, 'selector': option.selector, 'type': 'canvas',bgColor:'#000'});
      },

      downLoad: function (option) {
        this.getPdf({'htmlTitle': option.title, 'selector': option.selector,bgColor:'#000'});
      },
    }
  }
</script>
<style scoped lang="scss">
  .demand-analysis-wrap {
    width: 100%;
    .condition-warp {
      width: 100%;
      padding: $box-inner-gap;
      background-color: $stable;

      .title-height{
        margin-left:16px;
        margin-right:8px;
      }
      .default_btn {
        background: #0C1424;
        color: $light;
        border: none;
        padding: 10px 25px;


        &.selected {
          background: $positive;
        }
        &:hover {
          background: $positive;
        }
      }
    }

    .content-block {
      .mid-box {
        margin-top: $box-outer-gap;
        .el-col {
          position: relative;

          &.pie-warp {
            height: 350px;

            #pie-warp {
              overflow: hidden;
            }
          }
          .back_btn {
            position: absolute;
            right: 22px;
            top: 13px;
            color: $light;
            z-index: 999;
            cursor: pointer;
          }

          .pie-chart-note {
            position: absolute;
            left: 23px;
            bottom: 6px;
            color: #999;
            z-index: 999;
            span {
              color: $positive-fa;
            }
          }

          .tool-box {
            position: absolute;
            right: 17px;
            top: 6px;
            z-index: 999;
          }
          .pie-chart-box, .table-box {
            height: 350px;
            width: 100%;

          }
          .pie-chart-box {
            height: 320px;
          }
          &.pie-warp {
            background-color: $stable;
            .box-title {
              margin: 10px;
              .tool-box {
                right: 23px;
              }
            }
          }

          .table-box {
            background-color: $stable;
            overflow-y: auto;
            .el-table {
              table {
                border: none;
              }
            }
          }
        }
      }

      .panel-bg {
        background-color: $stable;
        margin-top: $box-outer-gap;
        padding: $box-inner-gap;
        position: relative;

        .tool-box {
          position: absolute;
          right: 25px;
          top: 25px;
          z-index: 999;
        }

        .line-chart-box {
          height: 370px;
          width: 100%;
        }

        .y-unit {
          position: absolute;
          top: 60px;
          left: 10px;
          color: #fff;
          z-index: 999;
        }
      }
    }
  }
</style>
