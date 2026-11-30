<template>
  <div
    class="collection-warp"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <div class="top-box">
      <span class="line-left"></span>
      <span class="line-right"></span>
      <span class="top-name">智慧系统案例</span>
      <span class="top-time">统计数据截至时间</span>
      {{statisticTime}}
    </div>
    <div class="middle-box">
      <div class="middle-left">
        <div class="box-title title-color">
          <span>2019年常用功能TOP5</span>
        </div>
        <ul class="item-wrap">
          <li v-for="(item,index) in rankList " :key="index" class="item-li">
            <div class="rank-box">
              <span class="split-rank-width">NO.{{index + 1}}</span>
              {{rankList[index].name}}
              <div class="rank-number">{{rankList[index].avg.toFixed(0)}}个</div>
            </div>
            <div class="progress-box">
              <el-progress
                :percentage="rankList[index].avg"
                :show-text="false"
                color="rgba(123, 248, 250, 1)"
              ></el-progress>
            </div>
          </li>
        </ul>
      </div>
      <div class="middle-center">
        <div class="radar-chart-box" id="radar-chart"></div>
      </div>
      <div class="middle-right">
        <div class="card-wrap">
          <react-box>
            <div class="card-one">
              <div class="card-title">
                <div class>2019年项目合同额（万元）</div>
              </div>
              <div class="card-number">2585.21</div>
            </div>
          </react-box>
        </div>
        <div class="card-wrap-two">
          <react-box>
            <div class="card-two">
              <div class="card-title">
                <div>2019年项目数量（个）</div>
              </div>
              <div class="card-number">121</div>
            </div>
          </react-box>
        </div>
        <div class="card-wrap-three">
          <react-box>
            <div class="card-three">
              <div class="card-title">
                <div>累计服务用户数量（个）</div>
              </div>
              <div class="card-number">258</div>
            </div>
          </react-box>
        </div>
      </div>
    </div>
    <div class="bottom-box">
      <div class="title-wrap">
        <div class="box-title bottom-title">项目工期和执行人数统计</div>
      </div>
      <!--            <div class="legend-line">-->
      <!--                <div class="left-legned"><span>&#45;&#45;</span>平均执行工期 （天）</div>-->
      <!--                <div class="right-legend"><span>&#45;&#45;</span>平均执行工期 （人）</div>-->
      <!--            </div>-->
      <div class="bar-chart" id="bar-chart"></div>
    </div>
  </div>
</template>
<script>
  import vMap from '@/components/map';
  import reactBox from '@/components/reactBox';
  import indexBg from '@/assets/images/three/3d_index1x.png';

  export default {
    name: 'systemCases',
    components: {
      vMap,
      reactBox
    },
    data () {
      return {
        statisticTime: ' 2020 - 01 - 01',
        loadLock: false, //整个页loading动画锁
        rankList: [
          {
            name: '电力监测和报警',
            avg: 85
          },
          {
            name: '视频监控',
            avg: 70
          },
          {
            name: '三维可视化',
            avg: 14
          },
          {
            name: '智能楼控系统',
            avg: 13
          },
          {
            name: '水监测和报警',
            avg: 10
          }
        ]
      };
    },
    mounted () {
      this.initRadarChart();
      this.initBarChart();
    },
    methods: {
      // 初始化显示雷达图
      initRadarChart () {
        let radarChart = this.$echarts.init(
          document.getElementById('radar-chart')
        );
        let option = {
          legend: {
            icon: 'circle',
            x: 'center',
            y: 'bottom',
            textStyle: {
              color: '#ffffff'
            },
            itemGap: 30,
            //data:[{name:'所用工期（天）',icon:'circle'},{name:'执行人数(人)',icon:"circle"},{name:'平均执行工期（天）',icon:'rect'},{name:"平均执行人数(人)",icon:"rect"}]
          },

          color: ['#2464CE', '#DE31E3'],
          radar: {
            name: {
              rich: {
                a: {
                  color: '#ffffff',
                  fontSize: 16,
                }
              },
              formatter: value => {
                return `{a|${value}}`;
              }
            },
            center: ['50%', '50%'],
            splitNumber: 5,
            indicator: [
              {
                name: '能效分析与预测  ',
                max: 15
              },
              {
                name: `其他能源监测 ${'\n'}(水、气、光伏) `,
                max: 15
              },
              {name: '三维可视化  ', max: 15},
              {
                name: '电力监测与运维  ',
                max: 15
              },

              {
                name: '监控与运维  ',
                max: 15
              },

            ],
            axisLine: {
              lineStyle: {
                color: 'rgba(192,192,192,0.6)',
              }
            },
            splitLine: {
              show: true,
              lineStyle: {color: '#fff', opacity: 1}
            },
            //雷达图背景图颜色
            splitArea: {
              areaStyle: {
                color: ['rgba(23,34,110,0.3)', 'rgba(192,192,192,0.03)']
              }
            },
            splitLine: {
              show: true,
              lineStyle: {
                color: ['rgba(134,149,255,0.4)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)'],
                shadowBlur: 20,
              }
            }
          },
          series: [
            {
              type: 'radar',
              symbolSize: 8,
              data: [
                {
                  value: [8, 10, 13, 10, 9],
                  name: '现有产品',
                  areaStyle: {
                    opacity: 0.2
                  },
                  lineStyle: {
                    width: 1,
                  },
                },
                {
                  value: [9, 11, 9, 10, 11],
                  name: '市场需求',
                  areaStyle: {opacity: 0.3,},
                  lineStyle: {
                    width: 1,
                  },
                  shadowBlur: 20
                }
              ]
            }
          ]
        };
        radarChart.setOption(option);

        window.addEventListener('resize', () => {
          radarChart.resize();
        });
      },
      //初始化显示柱状图
      initBarChart () {
        let barChart = this.$echarts.init(document.getElementById('bar-chart'));
        let legendList = [{name: '所用工期（天)', icon: 'circle'}, {name: '执行人数（人)', icon: 'circle'}, {
          name: '平均执行工期（天）',
          icon: 'diamond'
        }, {name: '平均执行人数（人）', icon: 'line'}];
        let option = {
          tooltip: {
            trigger: 'axis'
          },
          name: {
            rich: {
              a: {
                color: '#ffffff'
              }
            },
            formatter: value => {
              return `{a|${value}}`;
            }
          },
          color: ['#6CA1F6', '#E9B605', '#6CA1F6', '#E9B605'],
          // legend: {
          //   show: true,
          //   icon: "circle",

          legend: {
            formatter: function (params) {
              return params;
              //
              //   if (params === "所用工期（天)" || params === "执行人数（人)") {
              //     icon:'circle';
              //   } else {
              //     icon:"line"
              //   }
              // },
              // //   if(params==="所用工期（天)" ||params==="执行人数（人)"){
              // //     return params
              // //   }else{
              // //     return params
              // //   }
              // // },
            },
            textStyle: {
              color: '#ffffff'
            },
            itemGap: 30,

          },

          toolbox: {
            show: true
          },
          // tooltip:{
          //   show:true
          //  },
          grid: {
            top: '50',
            left: '15',
            right: '15',
            bottom: '0',

            containLabel: true
          },
          calculable: true,
          xAxis: [
            {
              axisLabel: {
                interval: 0,
                rotate: 45, //倾斜度 -90 至 90 默认为0
                margin: 7,
                boundaryGap: false,
                axisLine: {onZero: true},
                textStyle: {
                  color: '#ffffff',
                  fontSize: 14
                }
              },
              type: 'category',
              data: [
                '电装天精密电子',
                '光谷未来科技',
                '索菲亚家具',
                '平高',
                '北京新机场',
                '鹿枭人民医院',
                '延锋安道拓',
                '天津三星电子',
                '唐山港',
                '武汉华培动力科技',
                '长江航务管理局',
                '镇江供电公司',
                '武汉音乐学院',
                '山西南丰',
                '中央党校',
                '天科合达',
                '忠良书院',
                '河北园博园',
                '园林博展会',
                '湖北经济学院',
                '高新3.0'
              ]
            }
          ],
          yAxis: [
            {
              type: 'value',
              axisLabel: {
                textStyle: {
                  color: '#ffffff',
                  fontSize: 14
                }
              },
              splitLine: {lineStyle: {opacity: 0.3}},
              axisLine: {
                //y轴
                show: false
              }
            }
          ],

          series: [
            {
              name: '所用工期（天)',
              type: 'bar',
              barWidth: 20, //柱图宽度
              // barGap: 20, //柱图间距
              barCategoryGap: 5,
              data: [
                11,
                9,
                30,
                18,
                40,
                12,
                21,
                11,
                37,
                12,
                9,
                11,
                27,
                19,
                5,
                11,
                21,
                8,
                32,
                9,
                20
              ],

              // markLine: {
              //   data: [{ type: "average", name: "平均值" }],
              //   symbol: "none",//去掉平均值两边的箭头
              //   label: { show: false }//去掉平均值左右的数值
              // }
            },
            {
              name: '执行人数（人)',
              type: 'bar',
              barWidth: 20, //柱图宽度
              barCategoryGap: 5, //柱图间距
              data: [
                5,
                5,
                10,
                8,
                5,
                5,
                10,
                4,
                18,
                5,
                4,
                5,
                13,
                7,
                3,
                5,
                10,
                4,
                15,
                3,
                10
              ],
              //
              // markLine: {
              //   data: [{ type: "average", name: "平均值" }],
              //   symbol: "none",
              //   label: { show: false }
              // }
            },
            {
              name: '平均执行工期（天）',
              symbol: 'none',
              smooth: false,
              type: 'line',
              lineStyle: {
                width: 2,
                type: 'dashed'

              },
              data: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]

            },
            {
              name: '平均执行人数（人）',
              symbol: 'none',
              type: 'line',
              lineStyle: {
                width: 2,
                type: 'dashed'
              },
              data: [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8]
            },
          ]
        };

        barChart.setOption(option);

        window.addEventListener('resize', () => {
          barChart.resize();
        });
      }
    }
  };
</script>
<style scoped lang="scss">
  .collection-warp {
    background-image: url("../../assets/images/projectCase/bg.png");
    background-position: 35% 15%;
    background-repeat: no-repeat;
    position: relative;
    // overflow: hidden;
    top: 0px;
    color: $light;
    .top-box {
      font-size: 14px;
      height: 30px;
      margin: 0 auto;
      text-align: center;

      .top-name {
        font-size: 18px;
        margin-right: 5px;
      }
      .line-left {
        position: absolute;
        width: 580px;
        height: 1px;
        border: 1px solid #7bf8fa;
        border-radius: 30%;
        left: 0;
      }
      .line-right {
        position: absolute;
        width: 510px;
        height: 1px;
        border: 1px solid #7bf8fa;
        border-radius: 30%;
        right: 0;
      }
    }

    .middle-box {
      width: 100%;
      height: 400px;
      margin-top: 8px;

      .middle-left {
        float: left;
        box-sizing: border-box;
        margin-top: 25px;
        overflow: auto;
        width: 20%;
        height: 100%;
        overflow-y: auto;
        padding-top: 8px;
        background-color: rgba(28, 39, 59, 0.2);

        .item-wrap {
          margin-left: -20px;

          .item-li {
            margin-bottom: 42px;
          }
        }

        .title-color {
          color: #7bf8fa;
        }

        .split-width {
          margin-top: 8px;
        }

        /deep/ .progress-box .el-progress-bar__outer {
          background-color: rgba(28, 39, 59, 0.6);
        }

        .progress-box {
          padding-right: 8px;
        }

        .rank-box {
          margin: 20px 7.5px 3px 7.5px;
          color: #7bf8fa;
          font-size: 14px;
          position: relative;

          .split-rank-width {
            margin-right: 15px;
          }

          .rank-number {
            position: absolute;
            right: 10px;
            display: inline-block;
          }
        }
      }

      .middle-center {
        float: left;
        box-sizing: border-box;
        width: 65%;
        padding-top: 8px;
        .radar-chart-box {
          width: 100%;
          height: 400px;
        }
      }

      .middle-right {
        float: left;
        position: absolute;
        width: 200px;
        height: 400px;
        margin-top: 25px;
        right: 20px;
        box-sizing: border-box;
        background-color: rgba(28, 39, 59, 0.2);

        .card-wrap {
          position: absolute;
          width: 100%;
          height: 100px;
          float: right;

          text-align: center;

          .card-one {
            padding: 28px 0;

            .card-title {
              font-size: 16px;
              margin-bottom: 10px;
            }

            .card-number {
              font-size: 26px;
              color: #7bf8fa;
            }
          }
        }

        .card-wrap-two {
          position: absolute;
          width: 100%;
          height: 100px;
          float: right;

          text-align: center;
          top: 120px;
        }

        .card-two {
          padding: 28px 0;

          .card-title {
            font-size: 16px;
            margin-bottom: 10px;
          }

          .card-number {
            font-size: 26px;
            color: #7bf8fa;
          }
        }

        .card-wrap-three {
          position: absolute;
          width: 100%;
          height: 100px;
          float: right;

          text-align: center;
          top: 240px;
        }

        .card-three {
          padding: 28px 0;

          .card-title {
            font-size: 16px;
            margin-bottom: 10px;
          }

          .card-number {
            font-size: 26px;
            color: #7bf8fa;
          }
        }
      }
    }

    .bottom-box {
      background-color: rgba(28, 39, 59, 0.2);
      background-color: $bg;
      width: 100%;
      margin-top: 40px;
      position: relative;
      .title-wrap {
        padding-top: 10px;
        .bottom-title {
          color: #7bf8fa;
        }
      }
      .legend-line {
        position: absolute;
        top: 20px;
        left: 40px;
      }
      .bar-chart {
        height: 400px;
      }
    }
  }
</style>
