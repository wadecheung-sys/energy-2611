<template>
  <div class="elec-analysis-warp" element-loading-background="rgba(0, 0, 0, 0.8)">
    <!-- 第一行 -->
    <div class="top-bar">
      <!--厂区-->
      <div class="area-select-box">
        <span>区域:</span>
        <el-select v-model="factory_id" placeholder="请选择" @change="onChangeFactory">
          <el-option
            v-for="item in factory_list"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
      </div>
      <!-- 能源类型 -->
      <div class="area-select-box">
        <span class="title-height">能源类型：</span>
        <el-select v-model="energy_type_id" @change="onEnergyType">
          <el-option
            v-for="item in typeList"
            :value="item.id"
            :label="item.name"
            :key="item.id"
          ></el-option>
        </el-select>

      </div>
      <!--配电室-->
      <div class="area-select-box">
        <span class="title-height">配电室：</span>
        <el-select
          v-model="currentSelectedElecRoom"
          placeholder="请选择"
          @change="onChangeRoom"
        >
          <el-option
            v-for="item in selectedElecRoomOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
            track-by="index"
          ></el-option>
        </el-select>
      </div>
      <!-- 选择年月日-->
      <div class="time-choose-box">
        <span class="title-height">周期：</span>
        <el-button
          v-for="item in date_list"
          :class="['default_btn', item.id == date_type?'selected':'']"
          @click="changeDate(item.id)"
        >{{item.name}}
        </el-button>
      </div>
      <!-- 选择时间范围 -->
      <div class="time-choose-box">
        <span class="select_name">时间范围：</span>
        <el-date-picker
          v-model="date_from"
          placeholder="选择开始日期"
          align="right"
          :type="date_des"
          :format="date_format"
          :value-format="date_format"
          :picker-options="pickerOptions0"
        ></el-date-picker>
        <el-date-picker
          v-model="date_to"
          placeholder="选择结束日期"
          align="right"
          :type="date_des"
          :format="date_format"
          :value-format="date_format"
          :picker-options="pickerOptions1"
        ></el-date-picker>
        <el-button class="default_btn selected" @click="queryData">查询</el-button>
      </div>
    </div>
    <!-- 第二行 -->
    <el-row class="mid-box">
      <el-col :xs="6" :md="6">
        <div class="box-title">雷达图</div>
        <div class="radar-chart-box" id="radar-chart"></div>
        <div class="radar-legend">
          <span class="circular-span"></span>
          <!-- {{factory_name}} -->
          {{currentSelectedElecRoomName}}
        </div>
      </el-col>
      <el-col :xs="18" :md="18">
        <!-- 进度条上方的文字的信息 -->
        <div class="progress-info">
          <span class="rate-info">总评分</span>
          <span class="rate-number">{{categoryInfoRate}}</span>
          <span class="progress-name-info">{{categoryInfo.name}}</span>
        </div>
        <!-- 进度条  -->
        <div class="progress-box">
          <el-progress
            :percentage="percentageNumber"
            :show-text="false"
            color="rgba(123, 248, 250, 1)"
          ></el-progress>
        </div>
        <!-- 进度条下方的数据 -->
        <div class="detail-box">
          <ul class="detail-box-left">
            <li>
              <span class="detail-name">负载率分析:</span>
              <span class="detail-content">{{detail.fzl}}</span>
            </li>
            <li>
              <span class="detail-name">电能质量分析:</span>
              <span class="detail-content">{{detail.dnzl}}</span>
            </li>
            <li>
              <span class="detail-name">峰平谷用电分析:</span>
              <span class="detail-content">{{detail.fpgyd}}</span>
            </li>
          </ul>
          <ul class="detail-box-right">
            <li>
              <span class="detail-name">用电安全分析:</span>
              <span class="detail-content">{{detail.ydaq}}</span>
            </li>
            <li>
              <span class="detail-name">线路损耗分析:</span>
              <span class="detail-content">{{detail.loss}}</span>
            </li>
            <li>
              <span class="detail-name">自发能源分析:</span>
              <span class="detail-content">{{detail.zfny}}</span>
            </li>
          </ul>
        </div>
      </el-col>
    </el-row>
    <!-- 第三行 -->
    <el-row class="bottom-box">
      <div class="list-left-default">
        <div class="bg-box">
          <div class="box-title">
            {{energy_type_name}}

          </div>
          <div class="tce-box">(tce)</div>
          <div class="elec-chart-box" id="elec-chart"></div>
        </div>
      </div>
      <div class="list-right-default">
        <div class="box-title">各区域评分排名</div>
        <ul>
          <li v-for="(item,index) in rankList " :key="index">
            <div class="rank-box">
              <span class="split-rank-width">{{rankList[index].avg.toFixed(1)}}</span>
              {{rankList[index].name}}
            </div>
            <div class="progress-box">
              <el-progress
                :percentage="rankList[index].avg*10"
                :show-text="false"
                color="rgba(123, 248, 250, 1)"
              ></el-progress>
            </div>
          </li>
        </ul>
      </div>
    </el-row>
  </div>
</template>

<script>
  import emptyData from '@/pages/common/empty';
  import {
    //getFactoryList,
    getNowFormatDate,
    getLastDay,
    getEnergyFactoryList
  } from '@/utils/tools';

  export default {
    name: 'energyBalance',
    data () {
      return {
        factory_id: '', //厂区ID
        factory_name: '', //厂区的name
        factory_list: [], //厂区

        energy_type_id: 1, // 当前选中的能源类型的Id 默认选中电
        energy_type_name: '',

        typeList: [
          {
            id: 1,
            name: '电'
          }

        ],
        is_all: 0,
        currentSelectedElecRoomName: '',
        selectedElecRoomOptions: [], //配电室选项
        currentSelectedElecRoom: '', //选中得配电室

        date_type: 1,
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
        date_format: 'yyyy-MM-dd',
        date_des: 'date',
        date_type_name: 'day_data',
        date_from: '',
        date_to: '',
        pickerOptions0: {
          disabledDate: time => {
            if (this.date_to) {
              return (
                time.getTime() > new Date(this.date_to).getTime()
              );
            } else {
              return time.getTime() > Date.now();
            }
          }
        },
        pickerOptions1: {
          disabledDate: time => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return (
                time.getTime() <
                new Date(beginDateVal).getTime() -
                1 * 24 * 60 * 60 * 1000 +
                1 ||
                time.getTime() >
                Date.now() - 1 * 24 * 60 * 60 * 1000
              );
            } else {
              return (
                time.getTime() >
                Date.now() - 1 * 24 * 60 * 60 * 1000
              );
            }
          }
        },
        percentageNumber: 0,
        categoryInfo: {}, //进度条上方的数据
        categoryInfoRate: '',
        detail: {},
        energyChart: {}, //左下角的能耗的数据
        energyChartData: [],
        rankList: [], // 评分排名的数组 rankColor: [],
        isNone: false, //默认右下角展示
        loadLock: false //整个页loading动画锁
      };
    },
    components: {
      emptyData
    },
    mounted () {
      // 获取厂商列表
      this.getFactoryList();
      // 初始话显示时间
      this.initDate();
      // this.initRadarChart();
      window.addEventListener('resize', () => {
        this.resizeFun();
      });
    },
    methods: {
      queryData () {
        this.initRadarChart();
      },
      // 初始化厂商
      getFactoryList () {
        this.$post('php', 'common/get_factory_by_project', {}).then(
          response => {
            this.factory_list = response.data.data_list;
            this.factory_id = response.data.data_list[0].id;
            this.factory_name = this.factory_list[0].name;
            this.getRoomByFactory();
          }
        );
      },
      // 厂商改变
      onChangeFactory (value) {
        this.factory_id = value;
        this.getRoomByFactory();
      },

      // 能源类型改变
      onEnergyType (value) {
        this.energy_type_id = '';
        if (value) {
          console.log(value);
          this.energy_type_id = value;
          this.room_type_id = value;
        }
      },
      // 获取配电室列表
      getRoomByFactory () {
        this.$post('php', 'common/get_room_by_factory', {
          room_type:1,
          is_all: 1,
        }).then(response => {
          if (response.status === 200) {
            this.selectedElecRoomOptions = response.data.data_list;
            this.currentSelectedElecRoom = this.selectedElecRoomOptions[0].id;
            this.currentSelectedElecRoomName = this.selectedElecRoomOptions[0].name;
            //  this.initRadarChart();
            this.initRadarChart();
          } else {
            console.log(response.msg);
          }
        }); //then  end
      },

      // 配电室列表改变
      onChangeRoom (value) {
        this.currentSelectedElecRoom = value;
      },
      resizeFun () {
        //图表的父容器撑开后再执行
        setTimeout(() => {
          this.$echarts
            .init(document.getElementById('elec-chart'))
            .resize();
        }, 10);
      },
      //收集发请求的数据
      getRadarChartData () {
        return this.$post('php', 'Efficiency_balance/index', {
          factory_id: this.factory_id,
          factory_name: this.factory_name,
          //room_id: this.room_type_id,
          room_id: this.currentSelectedElecRoom,
          data_type: this.energy_type_id,
          date_type: this.date_type_name,
          // date_from: "2019-12-16",
          // date_to: "2019-12-17"
          date_from: this.date_from,
          date_to: this.date_to,
          room_type: 1,
        });
      },

      // 初始显示雷达图
      initRadarChart () {
        this.loadLock = true;
        this.getRadarChartData().then(response => {
          this.loadLock = false;
          if (response.status === 200) {
            let radarObjInfo = response.data.data_list.value;
            this.categoryInfo = response.data.data_list.info; // 进度条上方的数据
            console.log(this.categoryInfo);
            this.detail = response.data.data_list.detail; //进度条下方的数据
            this.energyChart = response.data.data_list.chart; //左下角的能耗图数据
            this.energyChartData = response.data.data_list.chart.data;
            this.energyChartData = this.energyChart.data;

            this.rankList = response.data.data_list.list; /// 评分排名的数组
            this.percentageNumber = this.categoryInfo.avg * 10;
            this.categoryInfoRate = this.categoryInfo.avg.toFixed(1);
            this.elecChartF(this.energyChart);
            let seriesData = [];
            if (
              response.data.data_list.chart.title.indexOf(
                '电子配电室'
              ) !== -1
            ) {
              this.currentSelectedElecRoomName = '电子配电室';
            } else if (
              response.data.data_list.chart.title.indexOf(
                '总配电室'
              ) !== -1
            ) {
              this.currentSelectedElecRoomName = '总配电室';
            }
            // let i = 0;Chart
            for (let i in radarObjInfo) {
              seriesData.push(radarObjInfo[i]);
            }
            // 四舍五入保留一位小数

            for (let j = 0; j < seriesData.length; j++) {
              seriesData[j].toFixed(1);
            }
            let radarChart = this.$echarts.init(
              document.getElementById('radar-chart')
            );
            let radius = '80%';
            let startAngle = 120;
            let i = -1;
            let option = {
              radar: {
                name: {
                  formatter: (a, b) => {
                    i++;
                    return `{a|${a}}  {b|${seriesData[
                      i
                      ].toFixed(1)}}`;
                  },
                  rich: {
                    a: {
                      color: 'rgba(255,255,255,1)',
                      fontSize: 12,
                      fontWeight: 400,
                      opacity: 1
                    },
                    b: {
                      color: '#7bf8fa',
                      fontSize: 14,
                      opacity: 1
                    }
                  }
                },
                startAngle: startAngle,
                radius: radius,
                splitNumber: 5,
                indicator: [
                  {
                    name: '用电安全  ',
                    //axisLabel: {show: true},
                    max: 10
                  },
                  {
                    name: '负载率  ',
                    max: 10
                  },
                  {
                    name: '电能质量  ',
                    max: 10
                  },
                  {name: '峰平谷用电  ', max: 10},
                  {
                    name: '线路耗损  ',
                    max: 10
                  },
                  {
                    name: '自发能源  ',
                    max: 10
                  }
                ],
                splitLine: {
                  show: true,
                  lineStyle: {color: '#fff', opacity: 0.1}
                },
                //雷达图背景图颜色
                splitArea: {
                  areaStyle: {
                    color: ['rgba(255,255,255,0)']
                  }
                },
                // 雷达线  xy多个轴
                axisTick: {
                  inside: true
                },
                axisLabel: {
                  inside: true
                },
                axisLine: {
                  show: true,
                  lineStyle: {opacity: 0.8}
                } // 这个opacity和radar中的nameopacity是关联的
              },
              // 极坐标系
              polar: {
                radius: radius
              },
              // 相当于是yAxis
              angleAxis: {
                axisLine: {show: true, lineStyle: {opacity: 0}},
                startAngle: startAngle
              },
              // 相当于是xAxis
              radiusAxis: {
                type: 'value',
                opacity: 1,
                min: 0,
                max: 15,
                interval: 5,

                axisLabel: {
                  ///控制  刻度线上的数字
                  show: true,
                  interval: 3,
                  fontSize: 12,
                  color: '#fff',
                  inside: true,
                  showMaxLabel: false
                },

                axisTick: {show: true, inside: true},
                axisLine: {show: false},
                splitLine: {
                  show: false
                }

                // data: ["2", "4", "6", "8", "10"]
              }, //radiusAxis
              series: [
                {
                  type: 'radar',
                  radarIndex: 0,
                  opacity: 0.7,
                  areaStyle: {normal: {color: '#7bf8fa'}},
                  data: [
                    {
                      value: seriesData,
                      itemStyle: {
                        normal: {
                          borderColor: '#7bf8fa',
                          borderWidth: 2
                        }
                      },
                      lineStyle: {
                        color: '#ffffff',
                        normal: {
                          opacity: 0
                        }
                      }
                    }
                  ]
                }
              ]
            }; // option的配置项
            //debugger;
            radarChart.setOption(option);

            window.addEventListener('resize', () => {
              radarChart.resize();
            });

            // radarChart.resize();
          } else {
            console.log(response.msg);
          }
        }); //then 结束
      },
      elecChartF (data) {
        let elecChart = this.$echarts.init(
          document.getElementById('elec-chart')
        );
        this.energy_type_name = data.title;
        let seriesData = data.data;
        let legendData = data.title.slice(0, data.title.indexOf('能'));
        let option = {
          legend: {
            data: [
              {
                name: legendData,
                icon: 'circle',
                textStyle: {color: 'red'}
              }
            ]
          },
          tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(1,147,149,1)',
            opacity: 0.21
          },
          grid: {
            top: 20,
            bottom: 20,
            left: 60,
            right: 30
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            axisTick: {show: false},
            data: data.xAxis,
            axisLine: {
              lineStyle: {
                color: '#fff',
                width: 1
              }
            }
          },
          yAxis: {
            type: 'value',
            boundaryGap: false, //坐标轴两边留白策略
            axisTick: {show: false},
            splitLine: {show: false},
            axisLine: {
              show: false,
              lineStyle: {
                color: '#fff',
                width: 1
              }
            }
          },
          series: [
            {
              type: 'line',
              smooth: true,
              itemStyle: {
                normal: {
                  color: 'rgba(123, 248, 250, 1)'
                }
              },
              areaStyle: {
                normal: {
                  opacity: 0.21,
                  color: new this.$echarts.graphic.LinearGradient(
                    255,
                    0,
                    0,
                    1,
                    [
                      {
                        offset: 0,
                        color: 'rgba(123,248,250,1)'
                      },
                      {
                        offset: 1,
                        color: 'rgba(123,248,250,1)'
                      }
                    ]
                  )
                }
              },

              data: seriesData
            }
          ]
        }; //setOption  end
        elecChart.setOption(option);
        elecChart.resize();

        window.addEventListener('resize', () => {
          //执行
          elecChart.resize();
        });
      },

      // 格式时间
      initDate () {
        if (this.date_type == 1) {
          //日
          this.date_from = getLastDay('', 'month') + '-01';
          this.date_to = getLastDay();
        } else if (this.date_type == 2) {
          //月
          this.date_from = getLastDay('', 'year') + '-01';
          this.date_to = getLastDay('', 'month');
        }
        if (this.date_type == 3) {
          //年
          this.date_from = getLastDay('', 'year').toString();
          this.date_to = getLastDay('', 'year').toString();
        }
      },

      getNameBytype (id) {
        let name = '';
        this.tab_list.forEach(function (item) {
          if (item.id === id) {
            name = item.category_name;
          }
        });

        return name;
      },
      // 改变右边日期
      changeDate (date_id) {
        if (date_id == 1) {
          //日
          this.date_format = 'yyyy-MM-dd';
          this.date_des = 'date';
          this.date_type_name = 'day_data';
        } else if (date_id == 2) {
          this.date_format = 'yyyy-MM';
          this.date_des = 'month';
          this.date_type_name = 'month_data';
        } else if (date_id == 3) {
          this.date_format = 'yyyy';
          this.date_des = 'year';
          this.date_type_name = 'year_data';
        }
        this.date_type = date_id;
        this.initDate();
      }
    }
  };
</script>

<style scoped lang="scss">
  .elec-analysis-warp {
    padding: 0 0 50px;

    .empty-data-warp {
      &.pie-data {
        .empty-warp {
          padding: 15.9%;
        }
      }
    }

    .top-bar {
      color: $light;
      text-align: left;
      background-color: $stable;
      padding: $box-inner-gap;

      .title-height {
        margin-left: 16px;
        margin-right: 0px;
      }

      .time-choose-box {
        position: relative;
        z-index: 99;

        .select_name {
          margin-left: 8px;
        }
      }

      .time-choose-box,
      .time-select-box,
      .area-select-box {
        font-size: $font-size-small;
        .default_btn {
          background: #0c1424;
          color: $light;
          border: none;
          // margin-left: 5px;
          &.selected {
            background: $positive;
          }
        }

        display: inline-block;
      }

      .time-choose-box {
        .time-choose-options {
          display: inline-block;
          line-style: none;
          padding-left: 0px;

          .time-choose-option {
            border-radius: 4px;
            cursor: pointer;
            list-style-type: none;
            display: inline-block;
            padding: 9px 15px;
            font-size: 12px;
            border-radius: 3px;
            margin-right: 8px;
            background-color: $bg;

            &.active,
            &:hover {
              background-color: $positive;
            }
          }
        }
      }

      .time-select-box {
        margin-left: 20px;

        .el-date-editor {
          // border: 1px solid $positive;
          border-radius: 4px;

          .input {
            background-color: $bg;
          }
        }
      }

      .area-select-box {
        //  margin-right: 20px;

        .el-select {
          //  border: 1px solid $positive;
          border-radius: 4px;
        }
      }

      .type-choose-box {
        .type-choose-options {
          display: inline-block;
          padding-left: 0px;

          .type-choose-option {
            display: inline-block;
            list-style-type: none;
            border-radius: 4px;
            cursor: pointer;
            padding: 9px 15px;
            font-size: 12px;
            border-radius: 3px;
            margin-right: 8px;
            background-color: $bg;

            &.active,
            &:hover {
              background-color: $positive;
            }
          }
        }
      }
    }

    .mid-box {
      background-color: $stable;
      margin-top: $box-outer-gap;
      padding: $box-inner-gap;

      .progress-info {
        color: $light;

        .rate-info {
          margin-right: 15px;
          font-size: 12px;
        }

        .rate-number {
          color: #7bf8fa;
          font-size: 14px;
        }

        .progress-name-info {
          margin-left: 15px;
          font-size: 12px;
        }
      }

      .progress-box {
        width: 533px;
        margin-top: 9px;
        padding-right: 8px;
      }

      /deep/ .progress-box .el-progress-bar__outer {
        background-color: rgba(123, 248, 250, 0.1);
        // background-color: rgba(12,20,36,0.3);
      }

      .radar-chart-box {
        width: 100%;
        height: 200px;
      }

      .radar-legend {
        margin-left: 150px;
        color: $light;
        font-size: 12px;
        margin-bottom: 8px;

        .circular-span {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 5px;
          background-color: #7bf8fa;
        }
      }

      .detail-box {
        color: $light;
        margin-top: 15px;
        margin-left: -35px;

        li {
          margin-top: 15px;
        }

        .detail-box-right {
          float: right;
        }

        .detail-box-left,
        .detail-box-right {
          height: 100%;
          width: 50%;
          display: inline-block;

          .detail-name {
            display: block;
            margin-bottom: 7px;
            color: #7bf8fa;
            font-size: 14px;
          }

          .detail-content {
            font-weight: 400;
            color: rgba(255, 255, 255, 1);
            font-size: 12px;
          }
        }
      }
    }

    .bottom-box {
      margin-top: $box-outer-gap;
      height: 350px;
      width: 100%;
      position: relative;
      .empty-box {
        background-color: $stable;
        width: 64.5%;
      }



      .unit-box {
        position: absolute;
        right: 15px;
        margin-right: 10px;

        .split {
          margin-left: 8px;
        }
      }

      .bg-box {
        background-color: $stable;
        height: 100%;
        padding: $box-inner-gap;

        .tce-box {
          color: #fff;
          margin-left: 28px;
          margin-top: 4px;
        }
      }

      .list-left-default {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: 65%;
        height: 100%;
        padding-right: $box-outer-gap;

        .elec-chart-box {
          height: 300px;
          width: 100%;
        }
      }

      .list-right-default {
        position: absolute;
        overflow: auto;
        top: 0;
        bottom: 0;
        right: 0;
        width: 35%;
        height: 100%;
        overflow-y: auto;
        padding: $box-inner-gap;
        background-color: $stable;

        .split-width {
          margin-top: 8px;
        }

        /deep/ .progress-box .el-progress-bar__outer {
          background-color: rgba(123, 248, 250, 0.1);
        }

        .progress-box {
          padding-right: 8px;
        }

        .rank-box {
          margin: 20px 7.5px 3px 7.5px;
          font-size: 14px;
          color: #7bf8fa;

          .split-rank-width {
            margin-right: 15px;
          }
        }
      }

      .listNone {
        width: 0;
      }

      .listFull {
        width: 100%;

        .elec-chart-box {
          height: 300px;
          width: 100%;
        }
      }
    }
  }
</style>
