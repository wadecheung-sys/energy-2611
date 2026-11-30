<!-- 运维态势 -->
<template>
  <div class="operationSituationWrap" v-loading="loadLock" element-loading-text="拼命加载中" element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="topModel">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="grid-content">
            <p>当月用电量：{{consumePower.ep_month_total_sum}}万Kwh <i class="el-icon-success regular"></i>合格</p>
            <p>同比：<span class="regular">{{consumePower.ep_year_on_year}}%</span>环比：<span class="red">{{consumePower.ep_chain_ratio}}%</span></p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="grid-content">
            <p>当月用水量：{{consumePower.qf_month_total_sum}}t </p>
            <p>同比：<span class="red">{{consumePower.qf_year_on_year}}%</span>环比：<span class="red">{{consumePower.qf_chain_ratio}}%</span></p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="grid-content">
            <p>当月用气量：0m³ </p>
            <p>同比：<span class="red">0%</span>环比：<span class="red">0%</span></p>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="grid-content">
            <p>当月用油量：柴油：0L 汽油：0L</p>
            <p>同比：<span class="regular">0%</span>环比：<span class="red">0%</span></p>
          </div>
        </el-col>
      </el-row>
    </div>
    <div class="mainWrap">
      <el-row>
        <el-col :span="6" class="leftCol">
          <div class="imgWrap prow pt pb">
            <el-row>
              <el-col :span="24">
                <img :src="require('@/assets/images/imgages.png')" alt="">
              </el-col>
            </el-row>
          </div>
          <div class="bjtjClass">
            <el-row>
              <el-col :span="12">
                <div id="bjtjTop"></div>
              </el-col>
              <el-col class="bjtjRight prow" :span="12">
                <div class="bjSort pt">tce考核情况</div>
                <div class="pt_bj">
                  <div class="bjSortText">合格</div>
                  <el-progress class="bjprogress" :percentage="80" color="#3FC1C0"></el-progress>
                </div>
                <div class="pt_bj">
                  <div class="bjSortText">不合格</div>
                  <el-progress class="bjprogress" :percentage="20" color="#3FC1C0"></el-progress>
                </div>

              </el-col>
            </el-row>
          </div>
          <div class="bjTrend">
            <el-row>
              <el-col :span="24">
                <div id="bjtjLineChart"></div>
              </el-col>
            </el-row>
          </div>
          <div class="rowlineBox">
            <el-row>
              <el-col :span="24">
                <rowLine></rowLine>
              </el-col>
            </el-row>
          </div>
          <div class="imgWrap prow pt pb">
            <el-row>
              <el-col :span="24">
                <img :src="require('@/assets/images/summarySituation/nhfxTitle.png')" alt="">
              </el-col>
            </el-row>
          </div>
          <div class="ovempoyModel">
            <div class="nhfxTopModel">
              <div class="nhfxTop prow pt">
                <swiPers :swiperlists="consumePower"></swiPers>
              </div>
            </div>
          </div>

          <div class="nhfxLineBox">
            <el-row>
              <el-col :span="24">
                <linegraph :id="'nhfxLineChart'" class="nhfxLineChart" :data="option"></linegraph>
              </el-col>
            </el-row>
          </div>
        </el-col>
        <el-col :offset="12" :span="6" class="rightCol">
          <div class="imgWrap prow pt pb">
            <el-row>
              <el-col :span="24">
                <img :src="require('@/assets/images/summarySituation/nhzbTitle.png')" alt="">
              </el-col>
            </el-row>
          </div>
          <div class="gdtjBox">
            <el-row>
              <el-col :span="24">
                <linegraph :id="'gdtjLeftChart'" class="gdtjLeftChart" :data="option1"></linegraph>
              </el-col>
            </el-row>
          </div>
          <div class="gdtjTableTop prow">
            <el-row>
              <el-col class="gdtjTitle" :span="7">能耗排名</el-col>
              <el-col :offset="10" :span="7">
                <div @click="gdtjTabClick('当日')" :class="gdtjTabName === '当日'?'gdtjTabsBlue':''" class="gdtjTabs">当月</div>
                <div @click="gdtjTabClick('昨日')" :class="gdtjTabName === '昨日'?'gdtjTabsBlue':''" class="gdtjTabs">年累计</div>
              </el-col>
            </el-row>
          </div>
          <div class="gdtjTableWrap prow pt">
            <el-table :header-cell-style="{backgroundColor:'#0F6087',color:'#ffffff',textAlign:'center'}" :cell-style="{color: '#fff',backgroundColor:'transparent',textAlign:'center'}"
              :row-style="{color: '#fff',backgroundColor:'transparent',textAlign:'center'}" :data="tableData" border
              style="width: 100%">
              <el-table-column label="公司/单位" show-overflow-tooltip>
                <template slot-scope="tabItem">
                  <div class="tableItem" style="text-align: left;">
                    <div class="tableIcon">
                      <img :src="require('@/assets/images/summarySituation/cup.png')" alt="">
                      <div class="tabItemIndex">{{tabItem.row.rank}}</div>
                    </div>
                    {{tabItem.row.text}}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="elec_amount" class="opcel" :label="'用电量 \n (kwh)'" width="60px" :sortable="true"
                :sort-method="sortByDate" show-overflow-tooltip>
              </el-table-column>
              <el-table-column prop="water_amount" class="opcel" :label="'用水量 \n (t)'" width="60px" :sortable="true"
                :sort-method="sortByDate" show-overflow-tooltip>
              </el-table-column>
              <el-table-column prop="oil_amount" class="opcel" :label="'用油量 \n (L)'" width="60px" :sortable="true"
                :sort-method="sortByDate" show-overflow-tooltip>
              </el-table-column>
              <el-table-column prop="gas_amount" class="opcel" :label="'用气量 \n (m³)'" width="60px" :sortable="true"
                :sort-method="sortByDate" show-overflow-tooltip>
              </el-table-column>
              <el-table-column prop="amount" class="opcel" :label="'标准煤 \n (tce)'" width="60px" :sortable="true"
                :sort-method="sortByDate" show-overflow-tooltip>
              </el-table-column>
            </el-table>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script>
  import {
    getSession
  } from '@/utils/tools';
  import angleBox from '@/components/angleBox.vue';
  import rowLine from '@/components/situationRowLine.vue';
  import swiPers from '@/components/swipers.vue';
  import linegraph from '@/components/linegraph.vue';
  import {
    curDate,
    yesterDate
  } from '@/utils/validate';
  export default {
    name: 'operationSituation',
    components: {
      angleBox,
      rowLine,
      swiPers,
      linegraph
    },
    data() {
      return {
        loadLock: false,
        bjglCakeImg: 'goDown',
        bjglCakeText: '20',
        gdtjTabName: '当日',
        consumePower: '',
        mtimes: '',
        tableData: [{
          date: '-',
          name: '二公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333,
        }, {
          date: '-',
          name: '集装箱',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, {
          date: '-',
          name: '煤炭公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, {
          date: '-',
          name: '一公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, {
          date: '-',
          name: '三公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, {
          date: '-',
          name: '二公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333,
        }, {
          date: '-',
          name: '集装箱',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, {
          date: '-',
          name: '煤炭公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, {
          date: '-',
          name: '一公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, {
          date: '-',
          name: '三公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, {
          date: '-',
          name: '二公司',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333,
        }, {
          date: '-',
          name: '集装箱',
          province: '上海',
          city: '普陀区',
          address: '上海市普陀区金沙江路 1518 弄',
          zip: 200333
        }, ],
        option: {
          title: [{
              text: '月度对比',
              top: '3%',
              left: '2%',
              textStyle: {
                color: '#FFFFFF',
                fontWeight: 'normal',
                fontSize: 14,
              }
            },
            {
              text: '(数量)',
              top: '16%',
              left: '12%',
              textStyle: {
                color: '#FFFFFF',
                fontWeight: 'normal',
                fontSize: 12,
              }
            },
          ],
          tooltip: {
            formatter: '{b}\n{c}'
          },
          grid: {
            x: 60,
            x2: 20,
            y: 40,
            y2: 50,
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            axisLabel: {
              interval: 1,
              show: true,
              textStyle: {
                color: '#ffffff',
              }
            },
            axisTick: {
              show: false
            },
            axisLine: { //x轴
              show: false
            },
            data: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
              '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
              '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31'
            ]
          },
          yAxis: {
            type: 'value',
            splitLine: { //  去掉背景的网格线
              show: false
            },
            axisLabel: {
              show: true,
              textStyle: {
                color: '#ffffff',
              }
            },
            axisTick: {
              show: false
            },
            axisLine: { //x轴
              show: false
            },
          },
          legend: {
            x: 'center',
            y: '90%',
            data: ['本月', '上月', '去年同期'],
            textStyle: { //图例文字的样式
              color: '#fff',
              fontSize: 14
            },
            icon: 'roundRect', //设置形状
            itemWidth: 13, // 设置宽度
            itemHeight: 6, // 设置高度
          },
          series: [{
            name: '本月',
            data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
              0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
              0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
            ],
            type: 'line',
            smooth: true,
            barWidth: 8,
            areaStyle: {
              normal: {
                //颜色渐变函数 前四个参数分别表示四个位置依次为左、下、右、上
                color: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                  offset: 0,
                  color: '#E69261'
                }, {
                  offset: 1,
                  color: '#0C1424'
                }]),
                label: {
                  show: true
                }
              }
            },
            itemStyle: {
              normal: {
                color: '#DB8A61',
                barBorderRadius: [3, 3, 0, 0],
                lineStyle: {
                  color: '#DB8A61' //改变折线颜色
                },
              },
            }
          }, {
            name: '上月',
            // data: [100, 832, 181, 134, 100, 832, 181, 134],
            data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
              0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
              0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
            ],
            type: 'line',
            smooth: true,
            areaStyle: {
              normal: {
                //颜色渐变函数 前四个参数分别表示四个位置依次为左、下、右、上
                color: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                  offset: 0,
                  color: '#52cefe'
                }, {
                  offset: 1,
                  color: '#0C1424'
                }]),
              }
            },
            itemStyle: {
              normal: {
                color: '#55C5EF',
                lineStyle: {
                  color: '#55C5EF' //改变折线颜色
                }
              }
            }
          }, {
            name: '去年同期',
            // data: [100, 832, 181, 134, 100, 832, 181, 134],
            data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
              0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
              0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
            ],
            type: 'line',
            smooth: true,
            areaStyle: {
              normal: {
                //颜色渐变函数 前四个参数分别表示四个位置依次为左、下、右、上
                color: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                  offset: 0,
                  color: '#00DE1F'
                }, {
                  offset: 1,
                  color: '#00DE1F'
                }]),
              }
            },
            itemStyle: {
              normal: {
                color: '#00DE1F',
                lineStyle: {
                  color: '#00DE1F' //改变折线颜色
                }
              }
            }
          }]
        },
        option1: {
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
          },
          grid: {
            x: 30,
            y: 40,
          },
          title: [{
            text: '能源类型占比',
            top: '15%',
            left: '55%',
            textStyle: {
              color: '#FFFFFF',
              fontWeight: 'normal',
              fontSize: 14,
            }
          }, ],
          legend: {
            top: '30%',
            left: '55%',
            data: ['电', '水', '油', '气'],
            itemWidth: 6, // 设置宽度
            itemHeight: 6, // 设置高度
            orient: 'vertical',
            textStyle: { //图例文字的样式
              color: '#fff',
              fontSize: 12,

            },
          },
          series: [{
            name: '访问来源',
            type: 'pie',
            radius: ['30%', '90%'],
            center: ['30%', '50%'],
            avoidLabelOverlap: false,
            roseType: 'area',
            label: {
              normal: {
                show: false,
              }
            },
            emphasis: {
              label: {
                show: false,
                fontSize: '30',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: [{
                value: 335,
                name: '电',
                itemStyle: {
                  color: '#1941FA'
                }
              },
              {
                value: 310,
                name: '水',
                itemStyle: {
                  color: '#5C08DB'
                }
              },
              {
                value: 234,
                name: '油',
                itemStyle: {
                  color: '#06B5B6'
                }
              },
              {
                value: 135,
                name: '气',
                itemStyle: {
                  color: '#EAA640'
                }
              },
            ]
          }]
        }
      }
    },
    mounted() {
      let that = this;
      that.mtimes = curDate();
      that.init(); //初始化
      that.ranking();
      window.addEventListener('resize', that.resizeHandler);
      that.$nextTick(() => {
        that.bjglCakeCharts();
        that.bjglLineCharts();
      })
    },
    methods: {
      init() {
        let $this = this,
          param = {};
        $this.$post('php', 'Tsg_overall_trend/overall_data', param)
          .then((response) => {
            let datas = response.data.ep_month_echart;
            $this.consumePower = response.data;
            if (datas.current_month) {
              let length = 31 - datas.current_month.length
              if (length > 0) {
                for (var i = 0; i++; i < length) {
                  datas.current_month.push(0)
                }
              }
              $this.option.series[0].data = datas.current_month
            }
            if (datas.prev_month) {
              let length = 31 - datas.prev_month.length
              if (length > 0) {
                for (var i = 0; i++; i < length) {
                  datas.prev_month.push(0)
                }
              }
              $this.option.series[1].data = datas.prev_month
            }
            // if (datas.prev_month) {
            //   let length = 31 - datas.prev_month.length
            //   if (length > 0) {
            //     for (var i = 0; i++; i < length) {
            //       datas.prev_month.push(0)
            //     }
            //   }
            //   $this.option.series[1].data = datas.current_month
            // }

            $this.$emit('data', $this.option);
			$this.$forceUpdate();
          })
        $this.$post('php', 'Tsg_overall_trend/overall_rate', param)
          .then((response) => {
            let cakeData = response.data.data;
            // $this.option1.series[0].data[0].value = cakeData.elec ? cakeData.elec : 0;
            // $this.option1.series[0].data[1].value = cakeData.water ? cakeData.water : 0;
            // $this.option1.series[0].data[2].value = cakeData.gas ? cakeData.gas : 0;
            // $this.option1.series[0].data[3].value = cakeData.oil ? cakeData.oil : 0;
            $this.option1.series[0].data[0].value = 75
            $this.option1.series[0].data[1].value = 15
            $this.option1.series[0].data[2].value = 5
            $this.option1.series[0].data[3].value = 5
            $this.$emit('data', $this.option1);
          })
      },
      //能耗排名
      ranking() {
        let $this = this,
          param = {};
        param.format_type = 2;
        param.data_type = 0;
        param.date_from = $this.mtimes;
        param.date_to = $this.mtimes;
        $this.$post('php', 'Tsg_overall_trend/index', param)
          .then((response) => {
            $this.tableData = response.data.data_top_list.table_content;
          })
      },
      sortByDate(obj1, obj2) {
        let val1 = obj1.deadline
        let val2 = obj2.deadline
        return val1 - val2
      },
      resizeHandler() {
        this.$nextTick(() => {
          this.$echarts.init(document.getElementById('bjtjTop')).resize();
          this.$echarts.init(document.getElementById('bjtjLineChart')).resize();
        })
      },
      gdtjTabClick(item) {
        console.log(item);
        this.gdtjTabName = item;
        if (item == '当日') {
          this.mtimes = curDate();
        } else if (item == '昨日') {
          this.mtimes = yesterDate()
        }
        this.ranking();
      },
      bjglLineCharts() {
        let myChart = this.$echarts.init(document.getElementById('bjtjLineChart'));
        myChart.setOption({
          title: [{
              text: '合格率趋势图',
              top: '0%',
              left: '2%',
              textStyle: {
                color: '#FFFFFF',
                fontWeight: 'normal',
                fontSize: 14,
              }
            },
            {
              text: '(%)',
              top: '14%',
              left: '6%',
              textStyle: {
                color: '#FFFFFF',
                fontWeight: 'normal',
                fontSize: 12,
              }
            },
          ],
          tooltip: {
            formatter: '{b}\n{c}'
          },
          grid: {
            x: 60,
            x2: 20,
            y: 50,
            y2: 20,
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            axisLabel: {
              show: true,
              textStyle: {
                color: '#ffffff',
              }
            },
            axisTick: {
              show: false
            },
            axisLine: { //x轴
              show: false
            },
            data: ['1月', '3月', '6月', '9月', '12月']
          },
          yAxis: {
            type: 'value',
            min: 0,
            max: 100,
            interval: 25,
            splitLine: { //  去掉背景的网格线
              show: false
            },
            axisLabel: {
              show: true,
              textStyle: {
                color: '#ffffff',
              }
            },
            axisTick: {
              show: false
            },
            axisLine: { //x轴
              show: false
            },
          },
          series: [{
            data: [10, 50, 20, 34, 50],
            type: 'line',
            smooth: true,
            areaStyle: {
              normal: {
                //颜色渐变函数 前四个参数分别表示四个位置依次为左、下、右、上
                color: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                  offset: 0,
                  color: '#52cefe'
                }, {
                  offset: 1,
                  color: '#0C1424'
                }])

              }
            },
            itemStyle: {
              normal: {
                color: '#275F82', //改变折线点的颜色
                lineStyle: {
                  color: '#55C5EF' //改变折线颜色
                },
                label: {
                  show: true
                }
              }
            }
          }],

        })
      },
      bjglCakeCharts() {
        let myChart = this.$echarts.init(document.getElementById('bjtjTop'));
        myChart.setOption({
          title: [{
              text: '合格率：80%',
              top: '35%',
              left: 'center',
              textStyle: {
                color: '#FFFFFF',
                fontWeight: 'normal',
                fontSize: 14,
              }
            },
            {
              text: '同比：+20%',
              top: '46%',
              left: 'center',
              textStyle: {
                color: '#FFFFFF',
                fontWeight: 'normal',
                fontSize: 14,
              }
            },
            {
              text: '考核合格数量：',
              top: '87%',
              left: 'center',
              textStyle: {
                color: '#FFFFFF',
                fontWeight: 'normal',
                fontSize: 16,
              }
            },
            {
              text: this.bjglCakeText,
              top: '87.5%',
              left: '72%',
              textStyle: {
                color: '#52CEFE',
                fontWeight: 'normal',
                fontSize: 16,
              }
            },
          ],
          angleAxis: {
            max: 100, // 满分
            clockwise: false, // 逆时针
            // 隐藏刻度线
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              show: false
            },
            splitLine: {
              show: false
            }
          },
          radiusAxis: {
            type: 'category',
            // 隐藏刻度线
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              show: false
            },
            splitLine: {
              show: false
            }
          },
          polar: {
            center: ['50%', '45%'],
            radius: '130%' //图形大小
          },
          series: [{
            type: 'bar',
            data: [{
              name: '作文得分',
              value: 80,
              itemStyle: {
                normal: {
                  color: new this.$echarts.graphic.LinearGradient(1, 0, 0, 0, [{
                    offset: 0,
                    color: '#39A0D6'
                  }, {
                    offset: 1,
                    color: '#6ECDE6'
                  }])
                }
              },
            }],
            coordinateSystem: 'polar',
            roundCap: true,
            barWidth: 20,
            barGap: '-100%', // 两环重叠
            z: 2,
          }, { // 黑色环
            type: 'bar',
            data: [{
              value: 100,
              itemStyle: {
                color: '#24324C',
                shadowColor: 'rgba(0, 0, 0, 0.2)',
                shadowBlur: 5,
                shadowOffsetY: 2
              }
            }],
            coordinateSystem: 'polar',
            roundCap: true,
            barWidth: 20,
            barGap: '-100%', // 两环重叠
            z: 1
          }],
          graphic: {
            elements: [{
              type: 'image',
              style: {
                image: require(`@/assets/images/summarySituation/${this.bjglCakeImg}.png`),
                width: 10,
                height: 16
              },
              left: '70%',
              top: '47%',
              z: 3
            }, ]
          }
        });
      }
    }
  };
</script>
<style>
  .el-table .is-sortable .cell {
    white-space: pre-line !important;
  }
</style>
<style scoped lang="scss">
  .operationSituationWrap {
    width: 100%;
    height: 100%;
    color: $light;

    .topModel {
      width: 71%;
      margin: 10px auto;

      .grid-content {
        font-family: 'PingFang-SC-Regular';
        width: 100%;
        min-height: 68px;
        padding: 12px;
        font-size: 14px;
        color: #FFFFFF;
        background: url('../../assets/images/craap.png')no-repeat 100%;
        background-size: 100% 100%;

        &:nth-child(4) {
          background: url('../../assets/images/craap1.png')no-repeat 100%;
        }

        p {
          margin: 0;
          padding: 0 20px;

          i {
            margin: 0 5px 0 10px;
          }

          span {
            margin-right: 10px;
          }
        }

      }
    }

    .regular {
      color: #00FF48;
    }

    .red {
      color: #FF2F00;
    }

    .blueclo {
      color: #52CEFE;
    }

    .topRowWrap {
      width: 100%;
      height: 8%;

      /deep/ .el-row {
        width: 100%;
        height: 100%;

        .el-col {
          width: 14%;
          height: 100%;

          .topItem {
            width: 100% !important;
            height: 100% !important;
            text-align: center;
            background: $bg;
            padding-top: $box-inner-gap;

            .fontBig {
              font-size: $font-size-base;

              .fontImg {
                width: 18px;
                height: 18px;
                display: inline-block;

                img {
                  width: 100%;
                  height: 100%;
                }
              }
            }

            .fontSmall {
              font-size: $font-size-small;
              margin-top: 5px;
            }
          }
        }

        .el-col:not(:first-child) {
          margin-left: 2.6%;
        }
      }
    }

    .mainWrap {
      width: 100%;
      height: calc(92% - 11px);
      margin-top: 11px;

      /deep/ .el-row {
        width: 100%;
        height: 100%;

        .leftCol {
          width: 440px;
          height: 100%;
          background: url("../../assets/images/summarySituation/leftBg.png") no-repeat;
          background-size: 100% 100%;

          .bjtjClass {
            width: 100%;
            height: 25%;

            .el-col {
              height: 100%;

              #bjtjTop {
                width: 100%;
                height: 100%;
              }
            }

            .bjtjRight {
              .bjSort {
                width: 100%;
                font-size: $font-size-small;
                color: #52CEFE;
                text-align: center;
              }

              .bjSortText {
                display: inline-block;
                font-size: $font-size-base;
                color: #fff;
              }

              .bjprogress {
                width: 88%;
                display: inline-block;
                font-size: $font-size-base;
                margin-left: $box-inner-gap;

                .el-progress-bar__outer {
                  background-color: #192234;
                }

                .el-progress__text {
                  color: #52CEFE;
                }
              }

              .bjSortRemind {
                font-size: $font-size-mini;

                span {
                  color: red;
                }
              }
            }

          }

          .bjTrend {
            width: 100%;
            height: 20%;

            .el-col {
              height: 100%;

              #bjtjLineChart {
                width: 100%;
                height: 100%;
              }
            }
          }

          .ovempoyModel {
            width: 95%;
            margin: 0 auto;
            padding-bottom: 5px;

            .nhfxTopModel {
              width: 205%;
              overflow: hidden;

              .nhfxTop {
                float: left;
                width: 50%;
                height: 13%;

                .el-col {
                  height: 100%;

                }
              }
            }
          }

          .nhfxLineBox {
            width: 100%;
            height: 25.4%;

            .el-col {
              height: 100%;

              .nhfxLineChart {
                width: 100%;
                height: 100%;
              }
            }
          }
        }

        .rightCol {
          width: 420px;
          margin-left: 0;
          float: right;
          height: 100%;
          background: url("../../assets/images/summarySituation/right.png") no-repeat;
          background-size: 100% 100%;

          .wxbyItemWrap {
            width: 100%;
            height: 10%;

            .el-row {
              height: 100%;

              .wxbyItem {
                width: 31%;
                height: 100%;
                text-align: center;
                display: inline-block;
                margin-left: 5px;

                div {
                  height: 50%;
                }

                .wxbyItemBlueText {
                  font-size: $font-size-larger;
                  color: #52CEFE;
                  padding-top: 10px;
                }
              }
            }
          }

          .gdtjBox {
            width: 100%;
            height: 25%;

            .el-row {
              height: 100%;

              .el-col {
                height: 100%;

              }
            }

            .gdtjLeftChart {
              width: 100%;
              height: 100%;
            }

            #gdtjRightChart {
              width: 100%;
              height: 100%;
            }
          }

          .gdtjTableTop {
            width: 100%;
            height: 4%;
            margin-top: $box-inner-gap;

            .el-row {
              height: 100%;

              .el-col {
                height: 100%;
              }
            }

            .gdtjTitle {
              height: 100%;
              display: inline-block;
            }

            .gdtjTitle::before {
              display: inline-block;
              content: "";
              height: 100%;
              vertical-align: middle;
            }

            .gdtjTabs {
              width: 50px;
              height: 25px;
              text-align: center;
              display: inline-block;
              margin-left: 5px;
              cursor: pointer;
              line-height: 25px;
            }

            .gdtjTabs::before {
              display: inline-block;
              content: "";
              height: 100%;
              vertical-align: middle;
            }

            .gdtjTabsBlue {
              border-radius: 33px;
              background: #0F6087;
            }
          }

          .gdtjTableWrap {
            .el-table {
              background-color: transparent !important;
            }

            .el-table--border table {
              border-color: #10597C;
            }

            .el-table td,
            .el-table th.is-leaf,
            .el-table--border,
            .el-table--group {
              border-color: #10597C;
            }

            .el-table--border::after,
            .el-table--group::after,
            .el-table::before {
              background-color: #10597C;
            }

            .tableItem {
              .tableIcon {
                position: relative;
                width: 15px;
                height: 14px;
                display: inline-block;

                img {
                  width: 100%;
                  height: 100%;
                }

                .tabItemIndex {
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  transform: translate(-50%, -50%);
                  font-size: 12px;
                }
              }

            }

          }
        }
      }

    }

    .rowlineBox {
      width: 100%;
      height: 5%;
      padding: calc(#{$box-inner-gap} + 6px);
      padding-left: calc(#{$box-inner-gap} + 10px);

      .el-col {
        height: 100%;
      }
    }

    .prow {
      padding-left: $box-inner-gap;
      padding-right: $box-inner-gap;
    }

    .pr {
      padding-right: $box-inner-gap;
    }

    .pl {
      padding-left: $box-inner-gap;
    }

    .pt {
      padding-top: $box-inner-gap;
    }

    .pt_bj {
      padding-top: 5px;
    }

    .pb {
      padding-bottom: $box-inner-gap;
    }

    .imgWrap {
      width: 100%;
      height: 4.1%;

      img {
        width: 100%;
        height: 100%;
      }
    }
  }
</style>
