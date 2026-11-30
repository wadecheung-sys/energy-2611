<template>
  <div class="total-situation-wrap" v-loading="loadLock" element-loading-text="拼命加载中" element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="left left-warp">
      <div class="content-box">
        <div class="imgWrap">
          <el-row>
            <el-col :span="24">
              <img :src="require('@/assets/images/imgs3.png')" alt="">
            </el-col>
          </el-row>
        </div>
        <div class="fontModel">
          <el-row>
            <el-col :span="12">
              <div class="bigFont" style="padding-left: 10px;">{{dataStatistics.safe_run_day}}天</div>
              <div class="smallFont" style="padding-left: 20px;">安全运行</div>
            </el-col>
            <el-col :span="12">
              <div class="bigFont">{{dataStatistics.all_energy}}tce</div>
              <div class="smallFont" style="padding-left: 30;">总能耗（tce）</div>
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
        <div class="imgWrap">
          <el-row>
            <el-col :span="24">
              <img :src="require('@/assets/images/imgs6.png')" alt="">
            </el-col>
          </el-row>
        </div>
        <div class="fontModel tecenter">
          <el-row>
            <el-col :span="8">
              <div class="bigFont">{{dataStatistics.year_throughput}}</div>
              <div class="smallFont">年吞吐量（万t）</div>
            </el-col>
            <el-col :span="8">
              <div class="bigFont">{{dataStatistics.keynote_device}}</div>
              <div class="smallFont">重点能耗设备（个）</div>
            </el-col>
            <el-col :span="8">
              <div class="bigFont">{{dataStatistics.all_month_energy}}</div>
              <div class="smallFont">本月总能耗( tce )</div>
            </el-col>
          </el-row>
        </div>
        <div class="fontModel tecenter">
          <el-row>
            <el-col :span="8">
              <div class="bigFont">{{dataStatistics.average_enery}}</div>
              <div class="smallFont">平均能耗（tce/万t）</div>
            </el-col>
            <el-col :span="8">
              <div class="bigFont">{{dataStatistics.industry_standard}}</div>
              <div class="smallFont">同行业标准（t/tce）</div>
            </el-col>
            <el-col :span="8">
              <div class="bigFont">{{dataStatistics.all_alerm}}</div>
              <div class="smallFont">报警总数（次）</div>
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
        <div class="imgWrap">
          <el-row>
            <el-col :span="24">
              <img :src="require('@/assets/images/imgs5.png')" alt="">
            </el-col>
          </el-row>
        </div>
        <div class="munsModel">
          <template v-for="item in munslist">
            <span :class="item.id==munsid?'select':''" @click="munsClick(item.id)">{{item.title}}</span>
          </template>

        </div>
        <div class="gdtjTableWrap">
          <el-table :header-cell-style="{backgroundColor:'#0F6087',color:'#ffffff',textAlign:'center'}" :cell-style="{color: '#fff',backgroundColor:'transparent',textAlign:'center'}"
            :row-style="{color: '#fff',backgroundColor:'transparent',textAlign:'center'}" :data="tableData" border
            style="width: 100%">
            <el-table-column  :label="tableKing.rank" prop="rank" show-overflow-tooltip width="60">
            </el-table-column>
            <el-table-column prop="text" :label="tableKing.area" show-overflow-tooltip>
            </el-table-column>
            <el-table-column prop="amount" :label="tableKing.amount" show-overflow-tooltip>
            </el-table-column>
            <el-table-column prop="per_population" :label="tableKing.per_population" show-overflow-tooltip>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <div class="topModel">
      <el-row :gutter="5">
        <el-col :span="5">
          <div class="grid-content">
            <p>当月用电量：{{consumePower.ep_month_total_sum}}万Kwh</p>
            <p>同比：<span class="regular">{{consumePower.ep_year_on_year}}%</span></p>
            <p>环比：<span class="red">{{consumePower.ep_chain_ratio}}%</span></p>
          </div>
        </el-col>
        <el-col :span="5">
          <div class="grid-content">
            <p>当月用水量：{{consumePower.qf_month_total_sum}}t </p>
            <p>同比：<span class="red">0%</span></p>
            <p>环比：<span class="red">0%</span></p>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="grid-content">
            <p>当月用气量：{{consumePower.gqf_month_total_sum}}m³ </p>
            <p>同比：<span class="red">{{consumePower.gqf_year_on_year}}%</span></p>
            <p>环比：<span class="red">{{consumePower.gqf_chain_ratio}}%</span></p>
          </div>
        </el-col>
        <el-col :span="5">
          <div class="grid-content">
            <p>当月用柴油量：{{consumePower.derv_month_total_sum}}L</p>
            <p>同比：<span class="regular">{{consumePower.derv_year_on_year}}%</span></p>
            <p>环比：<span class="red">{{consumePower.derv_chain_ratio}}%</span></p>
          </div>
        </el-col>
        <el-col :span="5">
          <div class="grid-content">
            <p>当月用汽油量：{{consumePower.gasoline_month_total_sum}}L</p>
            <p>同比：<span class="regular">{{consumePower.gasoline_year_on_year}}%</span></p>
            <p>环比：<span class="red">{{consumePower.gasoline_chain_ratio}}%</span></p>
          </div>
        </el-col>
      </el-row>
    </div>
    <div class="right right-warp">
      <div class="top-warp"></div>
      <div class="right">
        <div class="content-box">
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
          <div class="imgWrap">
            <el-row>
              <el-col :span="24">
                <img :src="require('@/assets/images/slices.png')" alt="">
              </el-col>
            </el-row>
          </div>
          <div class="munsModel">
            <template v-for="items in munslist2">
              <span :class="items.id == munsid2?'select':''" @click="munsClick2(items.id)">{{items.title}}</span>
            </template>
          </div>
          <div class="nhfxLineBox">
            <el-row>
              <el-col :span="24">
                <linegraph :id="'linegraph'" :data="option" style="width: 100%;height:230px;"></linegraph>
                <!-- <div id="main" ref="main" style="width: 100%;height:230px;"></div> -->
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
          <div class="imgWrap">
            <el-row>
              <el-col :span="24">
                <img :src="require('@/assets/images/imgs7.png')" alt="">
              </el-col>
            </el-row>
          </div>
          <div class="nhfxLineBox">
            <el-row>
              <el-col :span="24">
                <linegraph :id="'ring'" ref="ringChart" :data="option1" style="width: 100%;height:300px;"></linegraph>
                <!-- <div id="ring" style="width: 100%;height:300px;"></div> -->
              </el-col>
            </el-row>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import {getSession} from '@/utils/tools';
  import rowLine from '@/components/situationRowLine.vue'
  import angleBox from '@/components/angleBox.vue';
  import linegraph from '@/components/linegraph.vue';

  export default {
    name: 'totalSituation',
    components: {
      angleBox,
      rowLine,
      linegraph
    },
    data() {
      return {
        consumePower: '',
        bjglCakeText: '20',
        tableKing: '',
        myChart: null,
        ringCharts: null,
        loadLock: false,
        dataStatistics: '',
        pid: getSession('projectId'),
        tableData: [],
        munslist: [{
            id: 0,
            title: '总'
          },
          {
            id: 1,
            title: '电'
          },
          {
            id: 2,
            title: '水'
          },
          {
            id: 4,
            title: '油'
          },
          {
            id: 3,
            title: '气'
          },
        ],
        munsid: 0,
        munslist2: [
          {
            id: 0,
            title: '总体'
          },{
            id: 1,
            title: '电'
          },
          {
            id: 2,
            title: '水'
          },
          {
            id: 4,
            title: '油'
          },
          {
            id: 3,
            title: '气'
          },
          
        ],
        munsid2: 0,
        option: {
          title: [{
            text: '(万kW·h)',
            top: '2%',
            left: '4%',
            textStyle: {
              color: '#FFFFFF',
              fontWeight: 'normal',
              fontSize: 14,
            }
          }, ],
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'cross',
              label:{
                color:'#FFF',
                backgroundColor:'#000',
                opacity  :0.6
              },
              crossStyle: {
                color: '#fff',
              }
            }
          },
          legend: {
            x: 'center',
            y: '86%',
            data: ['上年用电量', '当年用电量', '同比增长率'],
            textStyle: { //图例文字的样式
              color: '#fff',
              fontSize: 14
            },
            icon: 'circle', //设置形状
            itemWidth: 6, // 设置宽度
            itemHeight: 6, // 设置高度
          },
          xAxis: [{
            type: 'category',
            data: ['1月','2月', '3月','4月', '5月','6月', '7月','8月', '9月','10月', '11月','12月'],
            axisPointer: {
              type: 'shadow'
            },
            axisLabel: {
              interval: 1
            },
            axisLine: {
              show: false,
              lineStyle: {
                color: "#fff",
              }
            },
            splitLine: { //  去掉背景的网格线
              show: false
            },
            axisTick: {
              show: false
            }
          }],
          yAxis: [{
              type: 'value',
              name: '',
              // min: 0,
              // max: 1600,
              // interval: 200,
              axisLabel: {
                formatter: '{value}'
              },
              axisLine: {
                show: false,
                lineStyle: {
                  color: "#fff0fb",
                },
              },
              splitLine: { //  去掉背景的网格线
                show: false
              },
              axisTick: {
                show: false
              }
            },
            {
              type: 'value',
              name: '%',
              // min: 0,
              // max: 100,
              // interval: 25,
              axisLabel: {
                formatter: '{value} '
              },
              axisLine: {
                show: false,
                lineStyle: {
                  color: "#fff",
                  fontSize: 10,
                }
              }
            }
          ],
          grid: {
            x: 30,
            y: 36,
            left:'2%',
            right:'2%',
            bottom:'15%',
            containLabel:true
          },
          series: [
            {
              name: '上年用电量',
              type: 'bar',
              barWidth: 10,
              // data: [200.0, 140.9, 70.0, 203.2, 25.6, 76.7],
              data: [0, 0, 0, 0, 0, 0,0, 0, 0, 0, 0, 0],
              itemStyle: {
                emphasis: {
                  barBorderRadius: 30
                },
                normal: {
                  barBorderRadius: [10, 10, 10, 10],
                  label: {
                    show: false, //是否展示
                  },
                  color: '#49B3F0'
                },
              }
            },
            {
              name: '当年用电量',
              type: 'bar',
              // data: [128.6, 50.9, 190.0, 26.4, 280.7, 70.7],
              data: [0, 0, 0, 0, 0, 0,0, 0, 0, 0, 0, 0],
              barWidth: 10,
              itemStyle: {
                emphasis: {
                  barBorderRadius: 30
                },
                normal: {
                  barBorderRadius: [10, 10, 10, 10],
                  label: {
                    show: false, //是否展示
                  },
                  color: '#FD6C91'
                },
              }
            },
            {
              name: '同比增长率',
              type: 'line',
              yAxisIndex: 1,
              // data: [2.0, 2.2, 3.3, 4.5, 6.3, 10.2],
              data: [0, 0, 0, 0, 0, 0,0, 0, 0, 0, 0, 0],
              itemStyle: {
                color: '#fff',
              }
            },
          ]
        },
        option1: {
          tooltip: {
            trigger: 'item'
          },
          legend: {
            x: 'center',
            y: '94%',
            data: ['电', '水', '气', '油'],
            textStyle: { //图例文字的样式
              color: '#fff',
              fontSize: 14
            },
            icon: 'circle', //设置形状
            itemWidth: 6, // 设置宽度
            itemHeight: 6, // 设置高度
          },
          grid: {
            x: 50,
            y: 0,
          },
          series: [{
            name: '',
            type: 'pie',
            radius: ['42%', '66%'],
            avoidLabelOverlap: false,
            label: {
              formatter: '{c}\n{per|{d}%}',
              rich: {},
              show: true
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '10',
                fontWeight: 'bold',
                color: '#fff'
              }
            },
            data: [{
                value: 23,
                name: '电',
                itemStyle: {
                  color: '#49B3F0'
                },
                labelLine: {
                  show: true
                },
                label: {
                  formatter: '0tce\n{per|{d}%}'
                }
              },
              {
                value:2,
                name: '水',
                itemStyle: {
                  color: '#FF8B0D'
                },
                labelLine: {
                  show: true
                },
                label: {
                  formatter: '0tce\n{per|{d}%}'
                }
              },
              {
                value: 2,
                name: '气',
                itemStyle: {
                  color: '#fd6581'
                },
                labelLine: {
                  show: true
                },
                label: {
                  formatter: '0tce\n{per|{d}%}'
                }
              },
              {
                value: 4,
                name: '油',
                itemStyle: {
                  color: '#1FBC2A'
                },
                label: {
                  formatter: '0tce\n{per|{d}%}',
                  show: true
                },
                labelLine: {
                  show: true
                }
              }
            ]
          }]
        }
      };
    },

    mounted() {
      this.init();
      this.ranking();

        this.bjglCakeCharts();
    },
    methods: {
      init() {
          let $this = this, param = {};
          $this.$post('php', 'Tsg_overall_trend/overall_data', param)
          .then((response) => {
            this.yearData = response.data;
            $this.consumePower = response.data;
            $this.$emit('increment', $this.option);
			      $this.$forceUpdate();
            this.munsClick2(0)
          })
          $this.$post('php', 'Tsg_overall_trend/overall_rate', param)
          .then((response) => {
             $this.dataStatistics = response.data;//安全运行，，天  等
            let cakevalue = response.data.data;
            let _data=$this.option1.series[0].data
            
            _data[0].value = cakevalue.elec? cakevalue.elec: 0;
            _data[0].label.formatter = ''+ cakevalue.elec +'kwh\n{per|{d}%}';
            _data[1].value = cakevalue.water? cakevalue.water: 0;
            _data[1].label.formatter = ''+ cakevalue.water+'t\n{per|{d}%}';
            _data[2].value = cakevalue.gas? cakevalue.gas: 0;
            _data[2].label.formatter = ''+ cakevalue.gas+'m³\n{per|{d}%}';
            _data[3].value = cakevalue.oil? cakevalue.oil: 0;
            _data[3].label.formatter = ''+ cakevalue.oil +'L\n{per|{d}%}';
            console.log('_data==>',_data)
            $this.$refs.ringChart.drawLingGraph('ring',$this.option1)
            $this.$emit('data', $this.option1);

          })
      },
      //本月能耗排名Top10
      ranking() {
        let $this = this, param = {};
        param.format_type = 1;
        param.data_type = $this.munsid;
        if($this.munsid==2){
          //水  给factory_category_id赋值203
          param.factory_category_id = 203;
        }
        
        $this.$post('php', 'Tsg_overall_trend/index', param)
        .then((response) => {
          console.log(response);
          $this.tableKing = response.data.data_top_list.table_title;//表头
          $this.tableData = response.data.data_top_list.table_content;
        })
      },
      munsClick(e) {
        this.munsid = e;
        this.ranking();
      },
      munsClick2(e) {
        this.munsid2 = e;
        if(e==1){
         //电
         this.option.title[0].text ='(万kW·h)'
         this.option.legend.data=['上年用电量', '当年用电量', '同比增长率']
         this.option.series[0].name = '上年用电量'
         this.option.series[1].name = '当年用电量'
         
          var datas = this.yearData.ep_year_echart;
        }else if(e==2){
           //水
            this.option.legend.data=['上年用水量', '当年用水量', '同比增长率']
           this.option.title[0].text ='(t)'
          this.option.series[0].name = '上年用水量'
         this.option.series[1].name = '当年用水量'
          var datas = this.yearData.qf_year_echart;
        }
        else if(e==4){
           //油
           this.option.title[0].text ='(L)'
           this.option.legend.data=['上年用油量', '当年用油量', '同比增长率']
           this.option.series[0].name = '上年用油量'
         this.option.series[1].name = '当年用油量'
          var datas = this.yearData.oil_year_echart;
        }else if(e==3){
           //气
           this.option.title[0].text ='(m³)'
           this.option.legend.data=['上年用气量', '当年用气量', '同比增长率']
           this.option.series[0].name = '上年用气量'
         this.option.series[1].name = '当年用气量'
          var datas = this.yearData.gqf_year_echart;
        }else if(e==0){
           //总体
           this.option.legend.data=['上年总能耗', '当年总能耗', '同比增长率']
           this.option.series[0].name = '上年总能耗'
         this.option.series[1].name = '当年总能耗'
           this.option.title[0].text ='(tce)'
          var datas = this.yearData.tce_year_echart;
        }
            if(datas.prev_year) {
              this.option.series[0].data = datas.prev_year
            }
            if(datas.current_year) {
              this.option.series[1].data = datas.current_year
            }
            if(datas.rate_year) {
              this.option.series[2].data = datas.rate_year
            }
            this.$emit('increment', this.option);
			      this.$forceUpdate();
      },
      
      bjglCakeCharts() {
        console.log('-------------------------');
        let myChart = this.$echarts.init(document.getElementById('bjtjTop'));
        myChart.setOption({
    tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    series: [
        {
            name: '考核情況',
            type: 'pie',
            radius: ['50%', '70%'],
            avoidLabelOverlap: false,
            label: {
                show: false,
                position: 'center'
            },
            emphasis: {
                label: {
                    show: true,
                    fontSize: '30',
                    fontWeight: 'bold'
                }
            },
            labelLine: {
                show: false
            },
            data: [
                {value: 80, name: '合格'},
                {value: 20, name: '不合格'}
            ]
        }
    ]
});
      }
    }
  };
</script>
<style scoped lang="scss">
  .total-situation-wrap {
    width: 100%;
    height: 100%;
    .topModel {
      width: 50%;
      float: left;
      margin: 16px 0px 0px 34px;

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
          padding: 0 10px;

          i {
            margin: 0 5px 0 10px;
          }

          span {
            margin-right: 10px;
          }
        }

      }
    }
    
    .left-warp {
      width: 400px;
      margin-top: 20px;

      .content-box {
        background-image: url('../../assets/images/newMenu/situation/bar_bg_left.png');
        background-size: cover;
        background-position: center;
        // height: 850px;
        padding: 14px;

        .fontModel {
          padding: 10px 0 10px 10px;

          .bigFont {
            color: #52CEFE;
            font-size: 24px;
          }

          .smallFont {
            font-size: 12px;
            color: #FFFFFF;
          }
        }
      }
    }

    .imgWrap {
      width: 100%;
      height: 4.1%;
      padding: 10px 0;

      img {
        width: 100%;
        height: 100%;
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

    }

    .rowlineBox {
      width: 100%;
      height: 3%;
      padding: 10px 0;

      .el-col {
        height: 100%;
      }
    }

    .pd_left {
      padding-left: 30px;
    }

    .tecenter {
      text-align: center;
    }

    .munsModel {
      padding: 10px 0 15px 0;

      span {
        display: inline-block;
        width: 14.5%;
        height: 32px;
        text-align: center;
        color: #FFFFFF;
        font-size: 14px;
        line-height: 32px;
        background: #1D3C4B;
        border-radius: 2px;
        margin-left: 17px;
      }

      .select {
        background: #0F6087;
      }
    }

    .right-warp {
      width: 400px;
          height: 100%;

      
      .right {
        width: 406px;
        margin-top: 22px;
      }

      .content-box {
        width: 100%;
        // height: 700px;
        padding: 14px;
        background-image: url('../../assets/images/bjModel.png');
        background-size: cover;
        background-position: center;
.bjtjClass {
            width: 100%;
            height: 25%;

            .el-col {
              height: 100%;

              #bjtjTop {
                width: 100%;
                height: 200px;
              }
            }

            .bjtjRight {
              .bjSort {
                width: 100%;
                font-size: $font-size-small;
                color: #52CEFE;
                margin-top: 40px;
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
                  color: #fff;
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
        .nhfxLineBox {
          width: 100%;
        }
      }
    }
  }
</style>
