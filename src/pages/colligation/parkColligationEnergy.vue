<template>
  <div class="park-colligation-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="bg-box">
      <img class="bg-img" :src="bgUrl" alt="">
      <div class="layer"></div>
    </div>

    <div class="top-bar">
      <ul class="left top-bar-left">
        <li class="font-large safe-day-num">
          <span class="name-po">安全运行：</span>
          <span class="val-po" :title="areaInfo.project_safe_run_day">{{areaInfo.project_safe_run_day}} 天</span>
        </li>
        <li class="font-large total-energy">
          <span class="name-po">总能耗：</span>
          <span class="val-po" :title="areaInfo.total_power">{{areaInfo.total_power}} tce</span>
        </li>
        <li class="font-nomal total-area">
          <span class="name">园区总建筑面积：</span>
          <span class="val" :title="areaInfo.build_area">{{areaInfo.build_area}} ㎡</span>
        </li>
        <li class="font-nomal total-per">
          <span class="name">园区总人数：</span>
          <span class="val" :title="areaInfo.person_number">{{areaInfo.person_number}} 人</span>
        </li>
        <!--<li>-->
        <!--<span class="name-po">历史总报警次数</span>-->
        <!--<div class="val-po val-block">{{areaInfo.total_alerm}} 次</div>-->
        <!--</li>-->
        <!--<li>-->
        <!--<span class="name-po">历史总处理次数</span>-->
        <!--<div class="val-po val-block">{{areaInfo.total_solve_alerm}} 次</div>-->
        <!--</li>-->
        <!--<li>-->
        <!--<span class="name-po">历史报警处理及时率-->
        <!--<el-tooltip class="helpTxt" effect="dark" content="在一定时间区间内，及时处理的故障次数与发生的总故障次数之比" placement="bottom-end">-->
        <!--<i class="iconfont">&#xe602;</i>-->
        <!--</el-tooltip></span>-->
        <!--<div class="val-po val-block">{{areaInfo.total_timely_solve_percentage}} %</div>-->
        <!--</li>-->
      </ul>

      <div class="left top-bar-mid">
        <div class="park-title">{{areaInfo.factory_name}}</div>
      </div>

      <ul class="left top-bar-right right">
        <li class="font-nomal month-area">
          <span class="name">本月单位面积能耗：</span>
          <span class="val" :title="areaInfo.month_area_power">{{areaInfo.month_area_power}} tce</span>
        </li>
        <li class="font-nomal per-energy">
          <span class="name">本月人均能耗：</span>
          <span class="val" :title="areaInfo.month_person_power">{{areaInfo.month_person_power}} tce</span>
        </li>
        <br>
        <!--<li>-->
        <!--<span class="name-po">本月处理次数</span>-->
        <!--<div class="val-po val-block">{{areaInfo.month_solve_alerm}} 次</div>-->
        <!--</li>-->
        <li class="font-nomal treatment">
            <span class="name">本月报警处理及时率
              <el-tooltip class="helpTxt" effect="dark" content="在一定时间区间内，及时处理的故障次数与发生的总故障次数之比" placement="bottom-end">
              <i class="iconfont">&#xe602;</i>
            </el-tooltip>：
            </span>
          <div class="val" :title="areaInfo.month_timely_solve_alerm">{{areaInfo.month_timely_solve_alerm}} %</div>
        </li>
        <li class="font-nomal alarm-num">
          <span class="name">本月报警次数：</span>
          <div class="val" :title="areaInfo.month_alerm">{{areaInfo.month_alerm}} 次 </div>
        </li>

      </ul>
    </div>

    <div class="left-bar drawer-warp" :class="animationObj['rank'].style  === 'hidden'?'left2hidden':'left2show'">
      <div class="title-bar">
        本月建筑能耗排名Top {{topNum}}
        <span class="drawer-bar" :class="animationObj['rank'].style === 'hidden'?'left2hidden':'left2show'"
              @click="drawerAnimation('rank')">{{animationObj['rank'].text}}</span>
      </div>
      <div class="drawer-box">
        <ul class="rank-btns">
          <li class="rank-btn" :class="{'active': rankCurActive ==='all'}" @click="rankClick('all')">总</li>
          <li class="rank-btn" :class="{'active': rankCurActive !=='all'&& rankCurActive === item.val}"
              v-for="item in energyType" @click="rankClick(item.val)">{{item.name}}
          </li>
        </ul>
        <table id="rank-table">
        </table>
      </div>
    </div>

    <div class="right-top-bar drawer-warp" :class="animationObj['bar'].style  === 'hidden'?'right2hidden':'right2show'">
      <div class="title-bar">
        <span class="drawer-bar" :class="animationObj['bar'].style === 'hidden'?'right2hidden':'right2show'"
              @click="drawerAnimation('bar')">{{animationObj['bar'].text}}</span>
        {{areaInfo.factory_name}}
        <ul>
          <li class="change-btn" v-for="item in energyType" :class="{'active':energyBarCurActive === item.val}"
              @click="energyClick(item.val)">{{item.name}}
          </li>
        </ul>
      </div>
      <div class="content-box drawer-box">
        <div id="bar-chart"></div>
      </div>
    </div>

    <div class="right-mid-bar drawer-warp" :class="animationObj['pie'].style  === 'hidden'?'right2hidden':'right2show'">
      <div class="title-bar">
        <span class="drawer-bar" :class="animationObj['pie'].style  === 'hidden'?'right2hidden':'right2show'"
              @click="drawerAnimation('pie')">{{animationObj['pie'].text}}</span>
        当年能耗(tce)
      </div>
      <div class="content-box drawer-box">
        <div id="pie-chart"></div>
      </div>
    </div>

    <!--切换3D首页-->
    <div class="right-bottom-bar" @click='clickIndex'>
      <img :src="indexBg" alt="">
      <ul class="area-list">
        <li class="area-item hb"><span class="blue"></span>华北工厂区</li>
        <li class="area-item bj"><span class="red"></span>北京工厂区</li>
      </ul>
    </div>

  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'
  import bgUrl from '@/assets/images/parkColligationEnergy/park_colli_bg.png'
  import indexBg from '@/assets/images/parkColligationEnergy/index_bg.png'

  export default {
    name: 'parkColligationEnergy',
    components: {},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        bgUrl: bgUrl,
        indexBg: indexBg,

        topNum:'',

        rankCurActive: 'all',
        energyBarCurActive: 'elec',

        areaInfo: {
          factory_name: '北京工业园区',//园区名称
          build_area: "0",//园区总建筑面积
          month_alerm: '0',//本月报警次数
          month_area_power: '0',//本月单位面积能耗
          month_person_power: '0',//本月人均能耗
          month_solve_alerm: '0',//本月处理次数
          month_timely_solve_alerm: '0',//本月报警处理及时率
          person_number: '0',//园区总人数
          project_safe_run_day: '0',//安全运行
          total_alerm: '0',//历史总报警次数
          total_power: '0',//总能耗
          total_solve_alerm: '0',//历史总处理次数
          total_timely_solve_percentage: '0',//历史报警处理及时率
        },
        animationObj: {
          rank: {
            style: "show",
            text: '收起 <<',
          },
          bar: {
            style: "show",
            text: '>> 收起',
          },
          pie: {
            style: "show",
            text: '>> 收起',
          }
        },
        rankTableHtml: '',
        energyType: [
          {name: '水', val: 'water'},
          {name: '电', val: 'elec'},
          {name: '气', val: 'gas'},
        ],
        rankTableHead: ['排名', '建筑名称', '总能耗(tce)', '人均能耗(tce)'],
        rankTableData: [
          {category_name: '2'},
          {category_name: '2'},
          {category_name: '2'},
          {category_name: '2'},
          {category_name: '2'},
          {category_name: '2'},
          {category_name: '2'},
          {category_name: '2'},
          {category_name: '2'},
          {category_name: '2'},
        ]
      }
    },


    mounted() {
      //this.loadLock = true;
      this.getData();
      this.getRankData();
      this.getEnergyBarData();

    },
    methods: {
      getRankData: function () {
        this.$post('php', 'Park_energy_loss/get_top_table', {factory_id: 0, type: this.rankCurActive}
        ).then((response) => {
          if (response.status === 200 || response.status === 205) {
            document.getElementById('rank-table').innerHTML = response.data.table?response.data.table:'';
            this.topNum=response.data.top_num?response.data.top_num:'';
          } else {
            this.$message.error(response.msg);
          }

        })
      },
      getEnergyBarData: function () {

        this.$post('php', 'Park_energy_loss/get_compare_power', {factory_id: 0, type: this.energyBarCurActive}
        ).then((response) => {
          this.loadLock = false;
          if (response.status === 200) {
            this.renderBarChart(response);
          } else {
            this.$message.error(response.msg);
          }

        })
      },
      getData: function () {
        this.$post('php', 'park_energy_loss/index', {factory_id: 0}
        ).then((response) => {
          if (response.status === 200) {
            this.areaInfo = response.data;
            this.renderPieChart(response.data);
          } else {
            this.$message.error(response.msg);
          }

        })
      },
      renderBarChart: function (json) {
        let $this = this;
        let Chart = this.$echarts.init(document.getElementById('bar-chart'));

        // 绘制图表
        Chart.setOption(
          {
            tooltip: {
              trigger: 'axis',
//              axisPointer: {
//                type: 'cross'
//              }
            },
            grid: {
              top: 40,
              right: '15%',
              left: '20%'
            },
//            toolbox: {
//              feature: {
//                dataView: {show: true, readOnly: false},
//                restore: {show: true},
//                saveAsImage: {show: true}
//              }
//            },
            legend: {
              icon: 'circle',
              bottom: 10,
              textStyle: {//图例文字的样式
                color: '#fff',
              },
              left: 'left',
              align: 'left',
              data: ['上年用电量', '当年用电量', '同比增长率']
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
                  "show": false
                },
                data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
              }
            ],
            yAxis: [
              {
                type: 'value',
                name: json.data.unit,
                min: 0,
                splitLine: {
                  show: false,
                  lineStyle: {
                    color: '#202A46',
                    width: 1
                  }
                },
                axisTick: {
                  show: false
                },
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
                yAxisIndex: 0
              },
              {
                type: 'value',
                name: '%',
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
              }
            ],
            series: [
              {
                name: '上年用电量',
                type: 'bar',
                itemStyle: {
                  normal: {
                    color: new $this.$echarts.graphic.LinearGradient(
                      0, 0, 0, 1,
                      [
                        {offset: 0, color: '#ff9275'},
                        {offset: 1, color: '#fd6d90'}
                      ]
                    ),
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
                data: json.data.last_year_power
              },
              {
                name: '当年用电量',
                type: 'bar',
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
                data: json.data.current_year_power
              },
              {
                name: '同比增长率',
                type: 'line',
                smooth: true,
                yAxisIndex: 1,
                itemStyle: {
                  normal: {color: '#fff'}
                },
                data: json.data.growth_rate
              }
            ]
          }
        );
      },
      renderPieChart: function (json) {
        let $this = this;
        let Chart = this.$echarts.init(document.getElementById('pie-chart'));

        // 绘制图表
        Chart.setOption({
          title: {
            text: '',
            left: 'center'
          },
          tooltip: {
            trigger: 'item',
            formatter: "{b} : {c} ({d}%)"
          },
          legend: {
            icon: 'circle',
            bottom: 10,
            textStyle: {//图例文字的样式
              color: '#fff',
            },
            left: 'center',
          },
          grid: {
            top: 40,
            left: 10,
            right: 10,
          },
          series: [
            {
              type: "pie",
              radius: ["35%", "50%"],
//              avoidLabelOverlap: false,
              label: {
                normal: {
                  formatter: '{title|{c}}\n{hr|}\n {per|{d}%}',
                  rich: {
                    title: {
                      color: '#fff',
                      lineHeight: 22,
                      align: 'center'
                    },
                    hr: {
                      borderColor: '#fff',
                      width: '100%',
                      borderWidth: 0.5,
                      height: 0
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
                {
                  value: json.year_water_power,
                  name: "水",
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
                  value: json.year_gas_power,
                  name: "气",
                  itemStyle: {
                    normal: {//颜色渐变
                      color: new $this.$echarts.graphic.LinearGradient(
                        0, 0, 0, 1,
                        [
                          {offset: 0, color: '#FF9374'},
                          {offset: 1, color: '#FD6C91'}
                        ]
                      )
                    }
                  }
                },
                {
                  value: json.year_elec_power,
                  name: "电",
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
        })
      },
      rankClick: function (type) {
        this.rankCurActive = type;
        this.getRankData();
      },
      //柱状图切换
      energyClick: function (type) {
        this.energyBarCurActive = type;
        this.getEnergyBarData();
      },
      //能耗排名切换
      clickIndex: function () {
        this.$router.push('/colligation');
      },
      drawerAnimation: function (type) {
        this.animationObj[type].style = this.animationObj[type].style === 'show' ? 'hidden' : 'show';
        if (type !== 'rank') {
          this.animationObj[type].text = this.animationObj[type].style === 'show' ? '>> 收起' : '<< 展开';
        } else {
          this.animationObj[type].text = this.animationObj[type].style === 'show' ? '收起 <<' : '展开 >>';
        }

      }
    }
  }
</script>
<style scoped lang="scss">
  .park-colligation-wrap {
    width: 100%;
    position: relative;
    overflow: hidden;

    ul {
      padding: 0;
    }

    .helpTxt {
      color: #ccc;
    }

    //定义收起/展开 混合器
    @mixin drawerSty {
      padding: 2px 8px;
      color: $positive-fa;
      display: inline-block;
      font-size: $font-size-mini;
      border-radius: 4px;
      background-color: $bg;
      border: 1px solid;
      cursor: pointer;
      border-image: -webkit-linear-gradient($positive-fa, $positive) 10 10;
      border-image: -moz-linear-gradient($positive-fa, $positive) 10 10;
      border-image: linear-gradient($positive-fa, $positive) 10 10;
    }

    //定义抽屉动画
    .drawer-bar {
      transition: transform .5s;

      &.left2show {
        transform: translateX(0px);
      }
      &.left2hidden {
        transform: translateX(79px);
      }
      &.right2show {
        transform: translateX(0px);
      }
      &.right2hidden {
        transform: translateX(-68px);
      }
    }
    .drawer-warp {
      transition: transform .5s;

      &.left2show {
        transform: translateX(0px);
      }
      &.left2hidden {
        transform: translateX(-298px);
      }
      &.right2show {
        transform: translateX(0px);
      }
      &.right2hidden {
        transform: translateX(299px);
      }
    }

    .bg-box {
      width: 100%;
      height: 100%;
      position: relative;

      .bg-img {
        width: 100%;
      }
      .layer {
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        z-index: 1;
        background: radial-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.9));
      }
    }

    .top-bar {
      width: 97%;
      height: 65px;
      left: 0;
      right: 0;
      position: absolute;
      top: 30px;
      background: url('../../assets/images/parkColligationEnergy/title_bg.png') center no-repeat;
      background-size: cover;
      z-index: 2;
      margin: 0 auto;
      color: $light;

      .left {
        text-align: center;

        &.top-bar-left, &.top-bar-right {
          width: 40%;
          position: relative;
          .font-nomal {
            position: absolute;

            &.total-area {
              top: 45px;
              left: 0;
            }
            &.total-per {
              left: 40%;
              top: 45px;
            }

            &.month-area{
              top:0;
              right: 39%;
            }
            &.per-energy{
              top: 0;
              right: -1%;
            }
            &.treatment{
              right: 39%;
              top: 45px;
              .val,.name{
                line-height: 22px;
              }
            }
            &.alarm-num{
              right: -1%;
              top: 45px;
            }
          }
        }
        &.top-bar-mid {
          margin: 0 auto;
          position: absolute;
          left: 0;
          right: 0;

          .park-title {
            font-size: 1.5vw;
            line-height: 68px;
            min-width: 200px;
            height: 68px;
          }

          /*.val {*/
          /*min-width: auto;*/
          /*}*/
        }

        li {
          display: inline-block;
          margin: 0.6% 1.2%;
          min-width: 280px;
          text-align: left;
          overflow: hidden;
        }

        .name, .val, .name-po {
          font-size: 0.8vw;
          float: left;
        }
        &.top-bar-left {
          .font-large {
            position: absolute;
            font-size: 1vw;
            line-height: 30px;
            .name-po {
              font-size: 1vw;
            }
            &.safe-day-num {
              left: 0;
              top: 0;
            }
            &.total-energy {
              left: 40%;
              top: 0;
            }
          }
        }

        &.top-bar-right{
          .font-nomal{
            .val{
              line-height: 20px;
            }
          }

        }

        .val-po {
          font-size: 1vw;
          color: $positive-fa;
          max-width: 175px;
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;

          &.val-block {
            text-align: center;
            margin: 5px;
          }
        }

        .val, .val-po {
          display: inline-block;
          min-width: 80px;
          text-align: left;
          float: left;
        }
        .val-block {
          display: block;
        }
      }
    }

    .left-bar {
      width: 300px;
      min-height: 350px;
      position: absolute;
      left: 0;
      bottom: 6%;
      z-index: 3;
      padding: 20px;
      text-align: center;

      .title-bar {
        color: $light;
        font-size: $font-size-base;
        text-align: left;
        width: 280px;
        padding: 0 10px;
        position: relative;

        .drawer-bar {
          @include drawerSty;
          position: absolute;
          right: 10px;

          &:hover {
            cursor: pointer;
          }
        }
      }

      .rank-btns {
        color: $light;
        margin: 10px 0;
        .rank-btn {
          display: inline-block;
          margin: 10px 0 10px 21px;
          background-color: $bg;
          padding: 6px 18px;
          border-radius: 4px;

          &:first-child {
            margin-left: 0;
          }
          &.active, &:hover {
            cursor: pointer;
            background-color: $vice-position;
          }
        }
      }

      #rank-table {
        color: $light;
        width: 260px;
        border-collapse: collapse;
        text-align: center;
        margin: 0 auto;
      }
    }

    .right-top-bar {
      z-index: 3;
      width: 300px;
      position: absolute;
      top: 160px;
      right: 0px;
      color: $light;
      .title-bar {
        color: $light;
        font-size: $font-size-small;
        .drawer-bar {
          @include drawerSty;
          margin-right: 6px;
        }
      }
      ul {
        display: inline-block;
        margin-left: 6px;
        .change-btn {
          display: inline-block;
          margin: 3px;
          background-color: #0C1424;
          padding: 3px 5px;
          border-radius: 4px;

          &.active, &:hover {
            cursor: pointer;
            background-color: $vice-position;
          }
        }
      }

      .content-box {
        #bar-chart {
          width: 300px;
          height: 220px;
        }
      }

    }

    .left-bar, .right-top-bar, .right-mid-bar {
      padding: 10px 10px 0;
      background-color: rgba(12, 20, 36, 0.5);
    }

    .right-mid-bar {
      z-index: 3;
      width: 300px;
      position: absolute;
      top: 433px;
      right: 0;
      color: $light;
      .title-bar {
        color: $light;
        font-size: $font-size-small;
        .drawer-bar {
          @include drawerSty;
          margin-right: 6px;
        }
      }

      .content-box {
        #pie-chart {
          width: 300px;
          height: 240px;
        }
      }
    }

    .right-bottom-bar {
      position: absolute;
      width: 300px;
      height: 176px;
      bottom: 33px;
      right: 0px;
      cursor: pointer;
      z-index: 3;
      img {
        width: 100%;
        height: 100%;
      }

      .area-list {
        /*position: relative;*/

        .area-item {
          position: absolute;
          color: $positive-fa;

          .red {
            display: inline-block;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-right: 3px;
            background-color: $alerm;
            box-shadow: 0 0 10px $alerm;
          }
          .blue {
            display: inline-block;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-right: 3px;
            background-color: $positive-fa;
            box-shadow: 0 0 10px $positive-fa;
          }

          &.hb {
            bottom: 122px;
            right: 10px;
          }
          &.bj {
            bottom: 95px;
            right: 31px;
          }
        }
      }
    }

  }
</style>
