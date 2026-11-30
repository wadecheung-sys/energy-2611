<!-- 收缴费首页 -->
<template>
  <div class="sjf-index-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <!--<div class="condition-warp">-->
    <!--<el-form :inline="true" :model="formInline">-->
    <!--<el-form-item label="园区：">-->
    <!--<el-select v-model="formInline.factory_id" placeholder="请选择">-->
    <!--<el-option :label="item.factory_name" :value="item.factory_id"-->
    <!--v-for="item in formInline.factoryList"></el-option>-->
    <!--</el-select>-->
    <!--</el-form-item>-->
    <!--<el-form-item label="时间：">-->
    <!--<el-date-picker type="year" placeholder="选择日期"-->
    <!--v-model="formInline.year"-->
    <!--value-format="yyyy"-->
    <!--style="width: 100%;">-->

    <!--</el-date-picker>-->
    <!--</el-form-item>-->

    <!--<el-form-item>-->
    <!--<el-button type="primary" @click="search">查询</el-button>-->
    <!--</el-form-item>-->
    <!--</el-form>-->
    <!--</div>-->
    <el-row :gutter="10" class="box-item">
      <el-col :span="24">
        <div class="grid-content">
          <div class="box-title pay-title">缴费
            <div class="pay-total">缴费合计：{{amount}}</div>
          </div>
          <!--<div class="sub-bar">-->
          <!--缴费用户：<span class="value-box">{{houseCount}}</span>个-->
          <!--</div>-->
          <div class="charge-bar" id="charge-bar">

          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="5" class="box-item">
      <el-col :span="12">
        <div class="grid-content rank-box">
          <div class="box-title rank-title">用电排名
            <div class="total">
              <div class="fee-total">电度合计：{{total_power}}</div>
              <div class="power-total">电费合计：{{total_fees}}</div>
            </div>

          </div>
          <!--<el-radio-group v-model="sortType" class="sort-box" @change="onChangeSortType">-->
          <!--<el-radio label="asc">正序</el-radio>-->
          <!--<el-radio label="desc">倒序</el-radio>-->
          <!--</el-radio-group>-->
          <div class="rank-bar-box" id="rank-bar-box">
          </div>

          <div class="bar-unit power-unit">用电量</div>
          <div class="bar-unit fee-unit">电费</div>
        </div>
      </el-col>
      <el-col :span="12">
        <el-row>
          <el-col :span="24">
            <div class="grid-content">
              <div class="box-title">欠费用户</div>
              <div class="table-box arrears-table-box">
                <el-table
                  :data="arrearsTableData"
                  border
                  height="242"
                  style="width: 100%">
                  <el-table-column
                    type="index"
                    label="序号"
                    width="50">
                  </el-table-column>
                  <el-table-column
                    prop="house_name"
                    label="用户">
                  </el-table-column>
                  <el-table-column
                    prop="balance"
                    label="欠费金额">
                  </el-table-column>
                  <el-table-column
                    prop="userType"
                    label="状态">
                  </el-table-column>
                  <el-table-column
                    prop="phone"
                    label="联系方式">
                  </el-table-column>
                  <div slot="empty">
                    <empty-data></empty-data>
                  </div>
                </el-table>
              </div>
            </div>
          </el-col>
        </el-row>
        <el-row class="box-item">
          <el-col :span="24">
            <div class="grid-content time-data-box">
              <div class="sub-bar top0">
                <div class="box-title">分时用电详情
                  <span class="right">
                     <el-tooltip class="item" effect="dark" content="针对分时用户统计" placement="bottom-end">
                       <i class="iconfont">&#xe602;</i>
                     </el-tooltip>
                  </span>
                </div>
                <!--分户：-->

                <!--<el-select v-model="house_id" placeholder="请选择" @change="changeHouseType">-->
                <!--<el-option :label="item.house_name" :value="item.house_id"-->
                <!--v-for="item in houseList"></el-option>-->
                <!--</el-select>-->


              </div>
              <div class="pie-box" id="pie-box">

              </div>
              <el-radio-group v-model="timeType" class="time-type-box" @change="onChangeTimeType">
                <el-radio label="1">电费</el-radio>
                <el-radio label="2">电度</el-radio>
              </el-radio-group>
              <ul class="time-note-list">
                <li class="time-note-item">峰时段:{{peak}}</li>
                <li class="time-note-item">平时段:{{plain}}</li>
                <li class="time-note-item">谷时段:{{valley}}</li>
              </ul>
            </div>
          </el-col>
        </el-row>

      </el-col>
    </el-row>

    <!--<el-row :gutter="10" class="box-item">-->
    <!--<el-col :span="9">-->
    <!--<div class="grid-content time-data-box">-->
    <!--<div class="sub-bar top0">-->
    <!--&lt;!&ndash;分户：&ndash;&gt;-->

    <!--&lt;!&ndash;<el-select v-model="house_id" placeholder="请选择" @change="changeHouseType">&ndash;&gt;-->
    <!--&lt;!&ndash;<el-option :label="item.house_name" :value="item.house_id"&ndash;&gt;-->
    <!--&lt;!&ndash;v-for="item in houseList"></el-option>&ndash;&gt;-->
    <!--&lt;!&ndash;</el-select>&ndash;&gt;-->

    <!--<span class="right">-->
    <!--<el-tooltip class="item" effect="dark" content="针对分时用户统计" placement="bottom-end">-->
    <!--<i class="iconfont">&#xe602;</i>-->
    <!--</el-tooltip>-->
    <!--</span>-->
    <!--</div>-->
    <!--<div class="pie-box" id="pie-box">-->

    <!--</div>-->
    <!--<el-radio-group v-model="timeType" class="time-type-box" @change="onChangeTimeType">-->
    <!--<el-radio label="1">电费</el-radio>-->
    <!--<el-radio label="2">电度</el-radio>-->
    <!--</el-radio-group>-->
    <!--<ul class="time-note-list">-->
    <!--<li class="time-note-item">峰时段:{{peak}}</li>-->
    <!--<li class="time-note-item">平时段:{{plain}}</li>-->
    <!--<li class="time-note-item">谷时段:{{valley}}</li>-->
    <!--</ul>-->
    <!--</div>-->
    <!--</el-col>-->
    <!--<el-col :span="15">-->
    <!--<el-row>-->
    <!--<el-col :span="12">-->
    <!--<div class="grid-content ladder-data-box">-->
    <!--<div class="ladder-bar-box" id="ladder-bar-box">-->

    <!--</div>-->
    <!--<ul class="ladder-note-list">-->
    <!--<li class="ladder-note-item">第一阶梯区间：0~{{first_ladder}} kW·h</li>-->
    <!--<li class="ladder-note-item">第二阶梯区间：{{second}}~{{second_ladder}} kW·h</li>-->
    <!--<li class="ladder-note-item">第三阶梯区间：{{last}}以上 kW·h</li>-->
    <!--</ul>-->
    <!--</div>-->
    <!--</el-col>-->
    <!--<el-col :span="12">-->
    <!--<div class="grid-content">-->
    <!--<div class="sub-bar top0">-->
    <!--<el-select v-model="userType" placeholder="请选择" @change="changeUserType">-->
    <!--<el-option :label="item.name" :value="item.id"-->
    <!--v-for="item in userTypeList"></el-option>-->
    <!--</el-select>-->
    <!--<span class="right">-->
    <!--<el-tooltip class="item" effect="dark" content="针对阶梯用户统计" placement="bottom-end">-->
    <!--<i class="iconfont">&#xe602;</i>-->
    <!--</el-tooltip>-->
    <!--</span>-->
    <!--</div>-->
    <!--<div class="table-box">-->
    <!--<el-table-->
    <!--:data="ladderTableData"-->
    <!--height="220"-->
    <!--border-->
    <!--style="width: 100%">-->
    <!--<el-table-column-->
    <!--prop="house_name"-->
    <!--label="用户">-->
    <!--</el-table-column>-->
    <!--<el-table-column-->
    <!--prop="total_power"-->
    <!--sortable-->
    <!--label="用电量">-->
    <!--</el-table-column>-->
    <!--<el-table-column-->
    <!--prop="amount"-->
    <!--sortable-->
    <!--label="缴费金额">-->
    <!--</el-table-column>-->
    <!--<div slot="empty">-->
    <!--<empty-data></empty-data>-->
    <!--</div>-->
    <!--</el-table>-->
    <!--</div>-->
    <!--</div>-->
    <!--</el-col>-->
    <!--</el-row>-->

    <!--</el-col>-->
    <!--</el-row>-->

    <!--<el-row :gutter="20" class="box-item">-->
    <!--<el-col :span="24">-->
    <!--<div class="grid-content rank-box">-->
    <!--<div class="box-title">用电排名 Top 20</div>-->
    <!--<el-radio-group v-model="sortType" class="sort-box" @change="onChangeSortType">-->
    <!--<el-radio label="asc">正序</el-radio>-->
    <!--<el-radio label="desc">倒序</el-radio>-->
    <!--</el-radio-group>-->
    <!--<div class="rank-bar-box" id="rank-bar-box">-->
    <!--</div>-->
    <!--</div>-->
    <!--</el-col>-->
    <!--</el-row>-->

  </div>
</template>
<script>
  import { getSession, getNowFormatDate } from '@/utils/tools';
  import { getFactoryList, getBuildingList } from '@/utils/sjfTools';
  import emptyData from '@/pages/common/empty';

  export default {
    name: 'sjfIndex',
    components: {emptyData},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        formInline: {
          factoryList: [],
          factory_id: '',
          year: getNowFormatDate('year') + '',
        },
        arrearsCount: 0,//欠费用户数量
        houseCount: 0,    //缴费用户
        house_id: '',
        houseList: [],
        timeType: '1',
        userType: 1,
        userTypeList: [
          {id: 1, name: '第一阶梯用户'},
          {id: 2, name: '第二阶梯用户'},
          {id: 3, name: '第三阶梯用户'}
        ],
        sortType: 'desc',
        arrearsTableData: [],
        ladderTableData: [],
        peak: '',
        plain: '',
        valley: '',

        first_ladder: 0,
        second: 0,
        second_ladder: 0,
        last: 0,
        amount: 0,
        total_fees: 0,
        total_power: 0,

        pieData: {
          fee: [],//峰平谷
          ep: [],//峰平谷
        },

      };
    },
    created () {
      getFactoryList().then((res) => {
        this.loadLock = false;
        this.formInline.factoryList = res.data;
        this.formInline.factory_id = this.formInline.factoryList[0].factory_id;

        this.getData();
        this.getLadderTableData();
        this.getRankData();

      });
    },
    mounted () {
      this.loadLock = true;
      // 绑定监听事件
      window.addEventListener('resize', this.resizeHandler);
    },
    methods: {
      resizeHandler: function () {
        if (document.getElementById('charge-bar')) {
          this.$echarts.init(document.getElementById('charge-bar')).resize();
          this.$echarts.init(document.getElementById('ladder-bar-box')).resize();
          this.$echarts.init(document.getElementById('rank-bar-box')).resize();
          this.$echarts.init(document.getElementById('pie-box')).resize();
        }

      },
      getData () {
        return this.$post('java', 'webSjfReport/index', this.buildCondition()).then((response) => {
          this.loadLock = false;
          let json = response.data;

          //分户下拉
//          this.houseList = json.houses;
//          this.house_id = this.houseList[0] ? this.houseList[0].house_id : '';

          this.arrearsCount = json.arrearsCount;
          this.houseCount = json.houseCount;

          this.getPieData();

          this.arrearsTableData = json.arrearsHouses;
          this.peak = json.chargeFpgAndLadder.peak;
          this.plain = json.chargeFpgAndLadder.plain;
          this.valley = json.chargeFpgAndLadder.valley;

          this.first_ladder = parseFloat(json.chargeFpgAndLadder.X);
          this.first_ladder = this.first_ladder.toString() === 'NaN' ? '' : this.first_ladder;
          this.second = this.first_ladder === '' ? 0 : this.first_ladder;

          this.second_ladder = parseFloat(json.chargeFpgAndLadder.Y);
          this.second_ladder = this.second_ladder.toString() === 'NaN' ? '' : this.second_ladder;
          this.last = this.second_ladder === '' ? 0 : this.second_ladder;

          this.amount = json.statistics.amount,
            this.total_fees = json.statistics.total_fees,
            this.total_power = json.statistics.total_power,

            this.renderBarChart(json);
          //this.renderLadderBarChart(json);
        }, err => {
          this.loadLock = false;
        });
      },
      getLadderTableData () {
        let param = this.buildCondition() || {};
        param.ladder = this.userType;
        return this.$post('java', 'webSjfReport/getHouseByLadder', param).then((response) => {
          if (response.status === 200) {
            this.ladderTableData = response.data;
          }
        }, err => {
          this.loadLock = false;
        });
      },
      getPieData () {
        let param = this.buildCondition() || {};
        param.house_id = this.house_id;
        return this.$post('java', 'webSjfReport/getFpgData', param).then((response) => {
          if (response.status === 200) {
            this.pieData.ep = [];
            this.pieData.fee = [];
            let json = response.data || {};
            this.pieData.ep.push(json.plain_ep || 0);
            this.pieData.ep.push(json.peak_ep || 0);
            this.pieData.ep.push(json.valley_ep || 0);
            this.pieData.ep.push(json.valley_ep || 0);
            this.pieData.fee.push(json.plain_fees || 0);
            this.pieData.fee.push(json.peak_fees || 0);
            this.pieData.fee.push(json.valley_fees || 0);

            if (this.timeType === '1') {
              this.renderPieChart(this.pieData.ep, '(kW·h)');
            } else {
              this.renderPieChart(this.pieData.fee, '(元)');
            }

          }
        }, err => {
          this.loadLock = false;
        });
      },
      getRankData () {
        let param = this.buildCondition() || {};
        param.sort = this.sortType;
        return this.$post('java', 'webSjfReport/getPowerAndFeesOfHouse', param).then((response) => {
          if (response.status === 200) {
            this.renderRankBarChart(response.data);
          }
        }, err => {
        });
      },
      onChangeTimeType () {
        if (this.timeType === '1') {
          this.renderPieChart(this.pieData.ep, '(kW·h)');
        } else {
          this.renderPieChart(this.pieData.fee, '(元)');
        }
      },
      search () {
        this.getData();
        this.getLadderTableData();
        this.getRankData();
      },
      changeHouseType () {
        this.getPieData();
      },
      changeUserType () {
        this.getLadderTableData();
      },
      onChangeSortType () {
        this.getRankData();
      },
      buildCondition () {
        let obj = {};
//        obj.factory_id = this.formInline.factory_id;
//        obj.year = this.formInline.year;
        return obj;
      },
      renderBarChart: function (json) {
        let $this = this;
        let Chart = this.$echarts.init(document.getElementById('charge-bar'));

        // 绘制图表
        Chart.setOption(
          {
            tooltip: {
              trigger: 'axis',
            },
            grid: {
              top: 40,
              right: '3%',
              left: '3%'
            },
            legend: {
              orient: 'horizontal',
              icon: 'circle',
              textStyle: {//图例文字的样式
                color: '#fff',
              }
            },
            xAxis: [
              {
                type: 'category',
                axisTick: {
                  alignWithLabel: true
                },
                axisLabel: {
                  textStyle: {
                    color: '#ccc'
                  }
                },
                splitLine: {
                  'show': false
                },
                data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
              }
            ],
            yAxis: {

              type: 'value',
              name: '缴费金额（元）',
              splitLine: {
                show: true,
                lineStyle: {
                  color: '#202A46',
                  width: 1
                }
              },
              axisTick: {
                show: false
              },
              offset: 2,
              axisLabel: {
                formatter: '{value}',
                textStyle: {
                  color: '#fff',
                  align: 'center',
                }
              },
              axisLine: {
                show: false,
                lineStyle: {
                  color: '#fff',
                }
              },
              yAxisIndex: 1
            },
            series: [
              {
                name: '去年',
                type: 'line',
                barWidth: 8,
                smooth: true,
                itemStyle: {
                  normal: {
                    color: '#FFFF00',
                    barBorderRadius: [3, 3, 0, 0]
                  },
                  emphasis: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#ff9275'},
                        {offset: 1, color: '#fd6d90'}
                      ]
                    ),
                    barBorderRadius: [3, 3, 0, 0]
                  },
                },
                data: json.totalFees.lastYearFees
              },
              {
                name: '当年',
                type: 'bar',
                smooth: true,
                barWidth: 18,
                itemStyle: {
                  normal: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#3E7CEB'},
                        {offset: 1, color: '#60C7F8'}
                      ]
                    ),
                    barBorderRadius: [7, 7, 0, 0],
                    lineStyle: {
                      color: '#DB8A61' //改变折线颜色
                    },
                  },
                  // emphasis: {
                  //   color: new $this.$echarts.graphic.LinearGradient(
                  //     0, 0, 0, 1,
                  //     [
                  //       {offset: 0, color: '#39dcde'},
                  //       {offset: 1, color: '#49b4f0'}
                  //     ]
                  //   ),
                  //   barBorderRadius: [3, 3, 0, 0]
                  // },
                },
                areaStyle: {
                  color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                    offset: 0,
                    color: 'rgb(57,220,222)'
                  }, {
                    offset: 1,
                    color: 'rgb(73,180,240)'
                  }])
                },
                data: json.totalFees.thisYearFees
              }
            ]
          }
        );
      },
      renderLadderBarChart (json) {

        let $this = this;
        let Chart = this.$echarts.init(document.getElementById('ladder-bar-box'));

        // 绘制图表
        Chart.setOption(
          {
            tooltip: {
              trigger: 'axis',
            },
            grid: {
              top: 40,
//              right: '5%',
//              left: '5%'
            },
            legend: {
              show: false,
            },
            xAxis: [
              {
                type: 'category',
                axisTick: {
                  show: false,
                  alignWithLabel: false
                },
                axisLabel: {
                  textStyle: {
                    color: '#ccc'
                  }
                },
                splitLine: {
                  'show': false
                },
                data: ['第一阶梯', '第二阶梯', '第三阶梯']
              }
            ],
            yAxis: {

              type: 'value',
              name: '数量（个）',
              splitLine: {
                show: true,
                lineStyle: {
                  color: '#202A46',
                  width: 1
                }
              },
              axisTick: {
                show: false
              },
              offset: -5,
              axisLabel: {
                formatter: '{value}',
                textStyle: {
                  color: '#fff',
                  align: 'center',
                }
              },
              axisLine: {
                show: false,
                lineStyle: {
                  color: '#fff',
                }
              },
              yAxisIndex: 1
            },
            series: [
              {
                name: '总数',
                type: 'bar',
                barWidth: 8,
                itemStyle: {
                  normal: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#39dcde'},
                        {offset: 1, color: '#49b4f0'}
                      ]
                    ),
                    barBorderRadius: [3, 3, 0, 0]
                  },
                  emphasis: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#39dcde'},
                        {offset: 1, color: '#49b4f0'}
                      ]
                    ),
                    barBorderRadius: [3, 3, 0, 0]
                  },
                },
                data: json.ladderCount
              }
            ]
          }
        );
      },
      renderRankBarChart (json) {

        let $this = this;
        let Chart = this.$echarts.init(document.getElementById('rank-bar-box'));

        // 绘制图表
        Chart.setOption(
          {
            tooltip: {
              trigger: 'axis',
            },
            grid: {
              top: 60,
              right: '12%',
              left: '8%'
            },
            legend: {
              orient: 'horizontal',
              icon: 'circle',
              textStyle: {//图例文字的样式
                color: '#fff',
              }
            },
            yAxis: [
              {
                type: 'category',
                inverse: true,
                axisTick: {
                  alignWithLabel: true
                },
                axisLabel: {
                  textStyle: {
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 300
                  }
                },
                splitLine: {
                  'show': false
                },
                data: json.houses
              }
            ],

            xAxis: [
              {
                type: 'value',
                //name: '用电量（kWh)',
                min: 0,
                splitLine: {
                  show: false,
                  lineStyle: {
                    color: '#202A46',
                    width: 1
                  }
                },
                position: 'top',
                offset: 0,
                axisTick: {
                  show: false
                },
                axisLabel: {
                  formatter: '{value}',
                  textStyle: {
                    color: '#fff',
                    align: 'right',
                  }
                },
                axisLine: {
                  show: false,
                  lineStyle: {
                    color: '#fff',
                  }
                },
                xAxisIndex: 0
              },
              {

                type: 'value',
                //name: '电费（元）',
                splitLine: {
                  show: true,
                  lineStyle: {
                    color: '#202A46',
                    width: 1
                  }
                },
                position: 'bottom',
                axisTick: {
                  show: false
                },
                offset: 11,
                axisLabel: {
                  formatter: '{value}',
                  textStyle: {
                    color: '#fff',
                    align: 'right',
                  }
                },
                axisLine: {
                  show: false,
                  lineStyle: {
                    color: '#fff',
                  }
                },
                xAxisIndex: 1
              },
            ],
            series: [

              {
                name: '用电量',
                type: 'bar',
                barWidth: 8,
                xAxisIndex: 0,
                itemStyle: {
                  normal: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#39dcde'},
                        {offset: 1, color: '#49b4f0'}
                      ]
                    ),
                    barBorderRadius: [3, 3, 3, 3]
                  },
                  emphasis: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#39dcde'},
                        {offset: 1, color: '#49b4f0'}
                      ]
                    ),
                    barBorderRadius: [3, 3, 3, 3]
                  },
                },
                data: json.powers
              },
              {
                name: '电费',
                type: 'bar',
                barWidth: 8,
                xAxisIndex: 1,
                itemStyle: {
                  normal: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#ff9275'},
                        {offset: 1, color: '#fd6d90'}
                      ]
                    ),
                    barBorderRadius: [3, 3, 3, 3]
                  },
                  emphasis: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#ff9275'},
                        {offset: 1, color: '#fd6d90'}
                      ]
                    ),
                    barBorderRadius: [3, 3, 3, 3]
                  },
                },
                data: json.fees
              },
            ]
          }
        );
      },
      renderPieChart: function (json, unit) {
        let $this = this;
        let Chart = this.$echarts.init(document.getElementById('pie-box'));

        let option = {
          title: {
            text: '',
            left: 'center'
          },
          tooltip: {
            trigger: 'item',
            formatter: '{b} : {c}' + unit + ' ({d}%)'
          },
          legend: {
            icon: 'circle',
            orient: 'vertical',
            top: 30,
            right: '27%',
            textStyle: {//图例文字的样式
              color: '#fff',
            },
          },
          grid: {
            x: 70,
            y: 70,
            x2: 360,
            y2: 50
          },
          series: [
            {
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
                    fontSize: '24',
                    color: '#fff',
                    // fontWeight: 'bold'
                  }
                }
              },
              labelLine: {
                normal: {
                  show: false
                }
              },
              data: [
                {
                  value: json[0],
                  name: '峰时段',
                  itemStyle: {
                    normal: {//颜色渐变
                      color: new $this.$echarts.graphic.LinearGradient(
                        0, 0, 0, 1,
                        [
                          {offset: 0, color: '#FF8B0D'},
                          {offset: 1, color: '#F9BE18'}
                        ]
                      )
                    }
                  }
                },
                {
                  value: json[1],
                  name: '平时段',
                  itemStyle: {
                    normal: {//颜色渐变
                      color: new $this.$echarts.graphic.LinearGradient(
                        0, 0, 0, 1,
                        [
                          {offset: 0, color: '#3373F5'},
                          {offset: 1, color: '#5F19C9'}
                        ]
                      )
                    }
                  }
                },
                {
                  value: json[2],
                  name: '谷时段',
                  itemStyle: {
                    normal: {//颜色渐变
                      color: new $this.$echarts.graphic.LinearGradient(
                        0, 0, 0, 1,
                        [
                          {offset: 0, color: '#0483F9'},

                          {offset: 1, color: '#39DCDE'}
                        ]
                      )
                    }
                  }
                }
              ]

            }
          ]
        };

        // 绘制图表
        Chart.setOption(option);
      },
    }
  };
</script>
<style scoped lang="scss">
  .sjf-index-wrap {
    width: 100%;
    margin-bottom: 26px;
    padding-bottom: 98px;

    ul {
      margin: 0;
      padding: 0;
    }
    .condition-warp {
      width: 100%;
      background-color: $stable;
      padding: 0 10px;
      .el-form {
        padding-top: 15px;
      }
    }

    .box-title {
      margin-left: 0;
    }

    .bar-unit {
      position: absolute;
      color: $light;
      &.power-unit {
        top: 10%;
        left: 3%;
      }
      &.fee-unit {
        bottom: 6.6%;
        left: 3%;
      }

    }

    .box-item {
      margin-top: $box-outer-gap;

      &:first-child {
        margin-top: 0;
      }
      .grid-content {
        background-color: $stable;
        padding: 10px;

        .sub-bar {
          color: $light;
          margin: 13px 0;

          .value-box {
            border: 1px solid $positive;
            border-radius: 2px;
            padding: 3px 10px;
            margin-right: 5px;
          }

          &.top0 {
            margin-top: 0;
          }

        }

        .charge-bar {
          height: 320px;
        }

        &.ladder-data-box {
          position: relative;

          .ladder-note-list {
            padding: 20px;
            position: absolute;
            right: 10px;
            top: 30%;
            background-color: #202838;
            color: $light;
            line-height: 2.5;
          }
        }

        &.time-data-box {
          position: relative;
          .time-note-list {
            padding: 20px;
            position: absolute;
            right: 21%;
            bottom: 30px;
            color: $light;
            line-height: 2.5;
          }

          .time-type-box {
            position: absolute;
            bottom: 20px;
            left: 23%;
          }
        }

        .pay-title {
          position: relative;

          .pay-total {
            position: absolute;
            top: 0;
            right: 0;
          }
        }

        &.rank-box {
          position: relative;
          .sort-box {
            position: absolute;
            right: 30px;
            top: 30px;
            z-index: 3;
          }
          .rank-title {
            position: relative;

            .total {
              position: absolute;
              right: 0;
              top: 0;

              .fee-total {
                display: inline-block;
              }
              .power-total {
                display: inline-block;
              }
            }
          }
        }

        .arrears-table-box {
          margin-top: 10px;
          height: 255px;
        }
        .ladder-bar-box {
          height: 266px;
          width: 300px;
        }
        .pie-box {
          height: 252px;
          width: 100%;
        }
        .rank-bar-box {
          height: 580px;
        }
      }
    }
  }
</style>
