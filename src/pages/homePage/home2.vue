<template>
  <div class="summary-situation-wrap" v-loading="loadLock" element-loading-text="拼命加载中" element-loading-spinner="el-icon-loading" element-loading-background="rgba(0, 0, 0, 0.8)">
    <!-- <div class="test"></div> -->
    <div class="line_draw" id="bezierLine"></div>
    <div class="column">
      <div class="left_top item">
        <div class="title">能源概况</div>
        <div class="subtitle_warp">
          <div class="subtitle">
            <div class="icon1"></div>
            <div class="desc">
              <div><span class="Num">{{yearEnergy.target_enery}}</span>(tce/万吨)</div>
              <div class="text2">可比综合能耗目标值</div>
            </div>
          </div>
          <div class="subtitle">
            <div class="icon2"></div>
            <div class="desc">
              <div><span class="Num">{{yearEnergy.year_compare_enery}}</span>(tce/万吨)</div>
              <div class="text2">年度完成可比综合能耗</div>
            </div>
          </div>
        </div>
        <div class="summary_num">
          <div class="sum_item">
            <div class="desc">
              <div class="text1"><span class="Num">{{yearEnergy.year_throughput}}</span>(万吨)</div>
              <div class="text2">年度完成吞吐量</div>
            </div>
          </div>
          <div class="sum_item">
            <div class="desc">
              <div class="text1"><span class="Num">{{yearEnergy.keynote_device}}</span>(台)</div>
              <div class="text2">设备台数</div>
            </div>
          </div>
        </div>
      </div>
      <div class="right_top item">
        <div class="title">耗电分解</div>
        <div class="table-content" style="margin-top:47px;">
          <el-table  height="250" :data="tableData" :header-cell-style="{background:'#135D82',color:'#ffffff'}" :cell-style="{bordercolor:'#ffffff'}" border>
            <el-table-column prop="name" label="公司/单位">
            </el-table-column>
            <el-table-column width="120" prop="value" label="累计能耗(kwh)">
            </el-table-column>
            <el-table-column prop="target" label="目标值(kwh)">
            </el-table-column>
            <el-table-column prop="percent" label="占比(%)">
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <div class="column">
      <div class="left_bottom item">
        <div class="title">能耗饼图</div>
        <div class="pie_chart_title">全年能源占比</div>
        <img class="bg_img" src="../../assets/images/homePage/pie_chart_bg.png" alt="">
        <pieChart3D :pieData="pieData" ref="piechartRef"></pieChart3D>
      </div>
      <div class="right_bottom item">
        <div class="title">用能曲线</div>
        <div class="btn_groups">
          <div @click="changeBtn(i)" :class="i.selected==true?'selected':'btn_item'" v-for="i in btnList">{{i.name}}</div>
        </div>
        <div class="circlebar_chart" id="circlebarchart"></div>
      </div>
    </div>
  </div>
</template>

<script>
import pieChart3D from "./pieChart3D_tsg.vue";
import { getSession } from '@/utils/tools';
import labelimg from "@/assets/images/homePage/label.png"
import {getLastDay,getFactoryList} from '../../utils/tools';
export default {
  name: "home",
  components: {
    pieChart3D,
  },
  data() {
    let _this = this;
    return {
      isTsg:getSession('company_name')=='集装箱'?false:true,
      loadLock: false,
      factory_id:3,
      labelimgsrc:labelimg,
      yearEnergy:{},
      tableData: [],
      btnList: [{
        selected: true,
        name: '总体',
        value: 'total',
      },
        {
          selected: false,
          name: '电',
          value: 'elec',
        },
        {
          selected: false,
          name: '水',
          value: 'water',
        },
        {
          selected: false,
          name: '气',
          value: 'gas',
        },
        {
          selected: false,
          name: '油',
          value: 'oil',
        },
      ],
      linchartUint:'',
      option :{
        title: [{
          text: "(万kWh)",
          top: "2%",
          left: "4%",
          textStyle: {
            color: "#FFFFFF",
            fontWeight: "normal",
            fontSize: 14,
          },
        }, ],
        color:['#FFA92C', '#00AAFE', '#FFC851','#5A5476','#1869A0','#FF9393'],
        // backgroundColor: "#05195D",
        grid: {
          top: "15%",
          left: "5%",
          bottom: "15%",
          right: "5%",
          containLabel: true,
        },
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
            label: {
              color: "#FFF",
              backgroundColor: "#000",
              opacity: 0.6,
            },
            crossStyle: {
              color: "#fff",
            },
          },
          formatter: function(params) {
            return  params[0].name+'<br/>'
              +'<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:rgba(255, 169, 44, 1);"></span>'+params[0].seriesName+':'+params[0].value+_this.linchartUint+'<br/>'
              +'<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:rgba(0, 170, 254,  1);"></span>'+params[1].seriesName+':'+params[1].value+_this.linchartUint+'<br/>'
          }
        },
        animation: true,
        legend: {
          x: "center",
          y: "90%",
          data: ["上年用电量", "当年用电量",],
          textStyle: {
            //图例文字的样式
            color: "#fff",
            fontSize: 14,
          },
          icon: "circle", //设置形状
          itemWidth: 6, // 设置宽度
          itemHeight: 6, // 设置高度
        },

        xAxis: [{
          type: "category",
          data: [
            "1月",
            "2月",
            "3月",
            "4月",
            "5月",
            "6月",
            "7月",
            "8月",
            "9月",
            "10月",
            "11月",
            "12月",
          ],
          axisPointer: {
            type: "shadow",
          },
          axisLabel: {
            interval: 0,
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: "#fff",
            },
          },
          splitLine: {
            //  去掉背景的网格线
            show: false,
          },
          axisTick: {
            show: false,
          },
        }, ],
        yAxis: [{
          type: "value",
          name: "",
          // min: 0,
          // max: 1600,
          // interval: 200,
          axisLabel: {
            formatter: "{value}",
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: "#fff0fb",
            },
          },
          splitLine: {
            //  去掉背景的网格线
            show: false,
          },
          axisTick: {
            show: false,
          },
        }, ],
        // visualMap: {
        //     type: 'piecewise',
        //     show: true,
        //     dimension: 0,
        //     seriesIndex: 0,
        //     splitNumber:120,
        //     pieces: [{
        //             min: 1,
        //             max: 5,
        //             color: 'rgba(255, 169, 44, 0.4)'
        //         },
        //     ],
        // },
        series: [{
          name: "上年用电量",
          type: 'line',
          smooth: 0.6,
          symbol: 'none',
          lineStyle: {
            color: '#FFA92C',
            width: 2
          },
          // areaStyle: {},
          data: [
            20,
            50,
            70,
            50,
            20,
            30,
            40,
            30,
            20,
            30,
            40,
            30,
            10
          ]
        },
          {
            name: "当年用电量",
            type: "bar",
            barWidth: 10,
            showBackground: false,
            z: 11,
            barGap: "-100%",
            itemStyle: {
              //lenged文本
              opacity: 0.7,
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 1,
                y2: 0,
                colorStops: [{
                  offset: 0,
                  color: "#00FCEE", // 0% 处的颜色
                },
                  {
                    offset: 1,
                    color: "#00AAFE", // 100% 处的颜色
                  },
                ],
                global: false, // 缺省为 false
              },
            },

            data: [20, 30, 40, 60, 70, 80, 20, 30, 40, 60, 70, 80],
          },
          {
            name: "当年用电量",
            type: "pictorialBar",
            silent: true,
            symbolSize: [10, 5],
            symbolOffset: [0, -2],
            symbolPosition: "end",
            z: 14,
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0,
                color: "#00AAFE", // 0% 处的颜色
              },
                {
                  offset: 1,
                  color: "#00FCEE", // 100% 处的颜色
                },
              ],
              global: false, // 缺省为 false
            },
            data: [20, 30, 40, 60, 70, 80, 20, 30, 40, 60, 70, 80],
          },
          {
            name: "当年用电量",
            type: "pictorialBar",
            silent: true,
            symbolSize: [10, 5],
            symbolOffset: [0, 2],
            z: 12,
            color: "#00AAFE",
            data: [20, 30, 40, 60, 70, 80, 20, 30, 40, 60, 70, 80],
          },
          {
            name: "上年用电量",
            type: 'line',
            smooth: 0.6,
            symbol: 'none',
            lineStyle: {
              color: '#FFA92C',
              width: 2
            },
            areaStyle: {
              opacity: 0.5,
              color: new _this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: 'rgba(255, 169, 44, 1)'
                },
                {
                  offset: 1,
                  color: 'rgba(255, 169, 44, 0)'
                }
              ])
            },

            data: [
              null,
              null,
              4866.69, 4702.54, 4676.33,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null
            ]
          },
        ],
      },
      pieData:[]
    };
  },
  created(){
    getFactoryList().then((res) => {
      if (res.status === 200) {
        this.factory_id = res.data.data_list[0].id;
      }

    });
    this.getYearTable()

    this.getOverallRate();
  },

  mounted() {
    let _this = this;
    window.onresize = function () {
      if(_this.isTsg)
        _this.drawline()
    }
    this.getOverallData();
    // this.drawline()
    if(_this.isTsg){
      _this.drawline()
    }

  },
  methods: {
    getYearTable(){
      let param={
        category_type: 1,
        date_type: 'year_data',
        date: getLastDay(),
        room_id: 0,
        room_type: 1,
        category_id: 0,
        factory_id: this.factory_id,
      }
      this.$post('php', 'elec_analysis/index', param).then((response) => {
        this.tableData=[]
        // let totalNum=0
        // response.data.pie.data.forEach(item=>{
        //     totalNum=totalNum+item.value
        // })
        // console.log('totalNum',totalNum)
        response.data.table.content.forEach(item=>{
          this.tableData.push({
            name: item.title,
            value: item.now,
            target:item.elec_power,
            percent: item.ratetoall
          })
        })
      })
    },
    getOverallRate(){
      this.$post("php", "Tsg_overall_trend/overall_rate", '')
        .then((response) => {
          this.yearEnergy=response.data;
          //     this.pieData=[{
          //         name: '全年用油量',
          //         value: response.data.data.oil_tce,
          //         increase:response.data.data.water_tce
          //     },
          //     {
          //         name: '全年用电量',
          //         value: response.data.data.elec_tce,
          //         increase:response.data.data.old_derv_oil
          //     },
          //     {
          //         name: '全年用气量',
          //         value: response.data.data.gas_tce,
          //         increase:response.data.data.old_gas
          //     },
          //     {
          //         name: '全年用水量',
          //         value: response.data.data.water_tce,
          //         increase:response.data.data.old_water
          //     }
          // ],
          this.pieData=[response.data.data.oil_tce,response.data.data.elec_tce,
            response.data.data.gas_tce,response.data.data.water_tce ,
            response.data.data.old_derv_oil,response.data.data.old_elec,
            response.data.data.old_gas,response.data.data.old_water

          ]
          //     this.$refs.piechartRef.optionData=[{
          //         name: '全年用油量',
          //         value: response.data.data.oil_tce
          //     },
          //     {
          //         name: '全年用电量',
          //         value: response.data.data.elec_tce
          //     },
          //     {
          //         name: '全年用气量',
          //         value: response.data.data.gas_tce
          //     },
          //     {
          //         name: '全年用水量',
          //         value: response.data.data.water_tce
          //     }
          // ]
          // this.$refs.piechartRef.initChart()
        })
    },
    getOverallData(){
      this.$post("php", "Tsg_overall_trend/overall_data", '')
        .then((response) => {
          this.yearData = response.data;
          this.changeBtn({
            selected: true,
            name: '总体',
            value: 'total',
          });
        });
    },
    changeBtn(data) {
      // console.log(data)
      this.btnList.forEach(item => {
        item.selected = false;
        if (data.value == item.value) {
          item.selected = true;
        }
      })
      if (data.value == 'elec') {
        //电
        this.option.title[0].text = "(万kW·h)";
        this.linchartUint="(万kW·h)";
        this.option.legend.data = ["上年用电量", "当年用电量", "同比增长率"];
        this.option.series[0].name = "上年用电量";
        this.option.series[4].name = "上年用电量";
        this.option.series[1].name = "当年用电量";
        this.option.series[2].name = "当年用电量";
        this.option.series[3].name = "当年用电量";

        var datas = this.yearData.ep_year_echart;
      } else if (data.value == 'water') {
        //水
        this.option.legend.data = ["上年用水量", "当年用水量", "同比增长率"];
        this.option.title[0].text = "(t)";
        this.linchartUint="(t)";
        this.option.series[0].name = "上年用水量";
        this.option.series[4].name = "上年用水量";
        this.option.series[1].name = "当年用水量";
        this.option.series[2].name = "当年用水量";
        this.option.series[3].name = "当年用水量";
        var datas = this.yearData.qf_year_echart;
      } else if (data.value == 'oil') {
        //油
        this.option.title[0].text = "(L)";
        this.linchartUint="(L)";
        this.option.legend.data = ["上年用油量", "当年用油量", "同比增长率"];
        this.option.series[0].name = "上年用油量";
        this.option.series[4].name = "上年用油量";
        this.option.series[1].name = "当年用油量";
        this.option.series[2].name = "当年用油量";
        this.option.series[3].name = "当年用油量";
        var datas = this.yearData.oil_year_echart;
      } else if (data.value == 'gas') {
        //气
        this.option.title[0].text = "(m³)";
        this.linchartUint="(m³)";
        this.option.legend.data = ["上年用气量", "当年用气量", "同比增长率"];
        this.option.series[0].name = "上年用气量";
        this.option.series[4].name = "上年用气量";
        this.option.series[1].name = "当年用气量";
        this.option.series[2].name = "当年用气量";
        this.option.series[3].name = "当年用气量";
        var datas = this.yearData.gqf_year_echart;
      } else if (data.value == 'total') {
        //总体
        this.option.legend.data = ["上年总能耗", "当年总能耗", "同比增长率"];
        this.option.series[0].name = "上年总能耗";
        this.option.series[4].name = "上年总能耗";
        this.option.series[1].name = "当年总能耗";
        this.option.series[2].name = "当年总能耗";
        this.option.series[3].name = "当年总能耗";
        this.option.title[0].text = "(tce)";
        this.linchartUint="(tce)";
        var datas = this.yearData.tce_year_echart;
      }
      if (datas.prev_year) {
        this.option.series[0].data = datas.prev_year;
        const maxNumindex = datas.prev_year.indexOf(Math.max(...datas.prev_year))
        this.option.series[4].data = [null,null,null,null,null,null,null,null,null,null,null,null];
        if(maxNumindex>0) this.option.series[4].data[maxNumindex-1] = datas.prev_year[maxNumindex-1];
        this.option.series[4].data[maxNumindex] = datas.prev_year[maxNumindex];
        this.option.series[4].data[maxNumindex+1] = datas.prev_year[maxNumindex+1];

      }
      if (datas.current_year) {
        this.option.series[1].data = datas.current_year;
        this.option.series[2].data = datas.current_year;
        this.option.series[3].data = datas.current_year;
      }

      this.circlebarRender()
      //   if (datas.rate_year) {
      //     this.option.series[2].data = datas.rate_year;
      //   }
    },
    drawline() {
      var width = document.getElementById('bezierLine').clientWidth;
      var height = document.getElementById('bezierLine').clientHeight;
      var fromPoint = {
        x: width * 0.435,
        y: height * 0.54,
        label:'集团总公司'
      }

      var quadList = [{
        control: {
          x: width * 0.3675,
          y: height * 0.4
        },
        end: {
          x: width * 0.3,
          y: height * 0.4
        },
        label:'第二分公司'
      },
        {
          control: {
            x: width * 0.3575,
            y: height * 0.54 - 50
          },
          end: {
            x: width * 0.28,
            y: height * 0.54
          },
        },
        {
          control: {
            x: width * 0.47,
            y: height * 0.42 - 50
          },
          end: {
            x: width * 0.505,
            y: height * 0.42
          },
          label:'第三分公司'
        },
        // toPoint3.x-(toPoint3.x-fromPoint.x)/2
        {
          control: {
            x: width * 0.51,
            y: height * 0.52 - 50
          },
          end: {
            x: width * 0.585,
            y: height * 0.52
          },
          label:'第一分公司'
        },
        {
          control: {
            x: width * 0.5625,
            y: height * 0.61 - 100
          },
          end: {
            x: width * 0.69,
            y: height * 0.61
          },
        },
        {
          control: {
            x: width * 0.5525,
            y: height * 0.72 - 150
          },
          end: {
            x: width * 0.67,
            y: height * 0.72
          },
        },
      ]
      this.stage = new Konva.Stage({
        container: "bezierLine",
        width: width,
        height: height,
        draggable: false,
      });

      //绘制线条
      this.lineLayer = new Konva.Layer();
      quadList.forEach(item => {
        let fromCircle = new Konva.Circle({
          x: fromPoint.x,
          y: fromPoint.y,
          radius: 6,
          stroke: '#7BF8FA',
          fill: '#7BF8FA',
          strokeWidth: 2,
          shadowColor: '#7BF8FA',
          shadowBlur: 10,
          draggable: false,
        });
        this.lineLayer.add(fromCircle);
        let endCircle = new Konva.Circle({
          x: item.end.x,
          y: item.end.y,
          radius: 6,
          stroke: '#7BF8FA',
          fill: '#7BF8FA',
          strokeWidth: 2,
          shadowColor: '#7BF8FA',
          shadowBlur: 10,
          draggable: false,
        });
        this.lineLayer.add(endCircle);

        let quadraticLine = new Konva.Shape({
          strokeWidth: 4,
          sceneFunc: (ctx, shape) => {
            ctx.beginPath();
            ctx.moveTo(fromPoint.x, fromPoint.y);
            ctx.quadraticCurveTo(
              item.control.x,
              item.control.y,
              item.end.x,
              item.end.y
            );
            ctx.lineCap = 'round';
            ctx.lineWidth = 2;
            ctx.strokeStyle = this.createGradient(ctx, fromPoint, item.end);
            ctx.shadowColor = '#7BF8FA';
            ctx.shadowBlur = 5;
            ctx.stroke();
          },
        });
        this.lineLayer.add(quadraticLine);
      })
      this.stage.add(this.lineLayer);
      //加载label背景图片
      let imgLayer=new Konva.Layer();
      var imageObj = new Image();
      imageObj.src = this.labelimgsrc;
      imageObj.onload = function () {
        quadList.forEach(ele=>{
          if(ele.label){
            let darthVaderImg = new Konva.Image({
              image: imageObj,
              x: ele.end.x-40,
              y: ele.end.y-52,
              width: 128,
              height: 40,
              draggable: false,
            });
            imgLayer.add(darthVaderImg)
            let simpleText = new Konva.Text({
              x: ele.end.x,
              y: ele.end.y-38,
              text:ele.label,
              fontSize: 14,
              fontFamily: 'Calibri',
              fill: 'white',
            });
            imgLayer.add(simpleText)
          }

        })

      };

      //绘制起点的label
      let fromPointImg = new Konva.Image({
        image: imageObj,
        x: fromPoint.x-40,
        y: fromPoint.y-52,
        width: 128,
        height: 40,
        draggable: false,
      });
      let fromPointText = new Konva.Text({
        x: fromPoint.x,
        y: fromPoint.y-38,
        text:fromPoint.label,
        fontSize: 14,
        fontFamily: 'Calibri',
        fill: 'white',
      });
      imgLayer.add(fromPointImg)
      imgLayer.add(fromPointText)

      this.stage.add(imgLayer);
    },
    createGradient(ctx, p0, p1) {
      var grd = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
      grd.addColorStop(0, 'rgba(123, 248, 250,0.4)');
      grd.addColorStop(1, 'rgba(123, 248, 250,1)');
      return grd;

    },
    circlebarRender() {
      let circlebarchart = this.$echarts.init(
        document.getElementById("circlebarchart")
      );
      circlebarchart.setOption(this.option);
    },

  },
};
</script>

<style lang="scss" scoped>
.summary-situation-wrap {
  position: relative;
  color: #fff;
  width: 100%;
  overflow: auto;
  height: 100%;
  padding-top: 27px;
  display: -webkit-flex;
  /* Safari */
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;

  .test {
    z-index: 10;
    position: absolute;
    top: 50%;
    left: 50%;
    width: 10px;
    height: 10px;
    background-color: #00F9FF;
  }

  .line_draw {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .column {
    flex-basis: 100%;
    display: flex;
    justify-content: space-between;

    .item {
      padding: 14px;

      .title {
        text-align: center;
        width: 100%;
        font-size: 20px;
        font-family: PingFang SC;
        font-weight: 500;
        color: #00F9FF;
        line-height: 12px;
      }
    }
  }

  .left_top {
    width: 424px;
    height: 340px;
    background-image: url(../../assets/images/homePage/top_bg.png);
    background-size: cover;

    .subtitle_warp {
      margin-top: 45px;
      width: 100%;
      height: 80px;

      .subtitle {
        width: 50%;
        float: left;

        .icon1 {
          margin-top: 10px;
          float: left;
          width: 50px;
          height: 50px;
          background-image: url(../../assets/images/homePage/icon1.png);
          background-size: 83%;
          background-repeat: no-repeat;
        }

        .icon2 {
          margin-top: 10px;
          float: left;
          width: 50px;
          height: 50px;
          background-image: url(../../assets/images/homePage/icon2.png);
          background-size: 83%;
          background-repeat: no-repeat;
        }

        .desc {
          float: left;
          height: 50px;
          padding: 10px;

          .Num {
            font-size: 16px;
            font-family: PingFang SC;
            font-weight: 500;
            color: #00F9FF;
          }

          .text2 {
            margin-top: 10px;
          }
        }
      }
    }

    .summary_num {
      margin-top: 35px;
      padding: 0 40px;
      height: 80;
      display: flex;
      justify-content: space-between;

      .sum_item {
        height: 81px;
        width: 133px;

        background-image: url(../../assets/images/homePage/border_bg.png);
        background-size: 100%;
        background-repeat: no-repeat;

        .desc {
          width: 100%;
          height: 50px;
          text-align: center;

          .Num {
            font-size: 16px;
            font-family: PingFang SC;
            font-weight: 500;
            color: #00F9FF;
          }

          .text1 {
            margin-top: 10px;
          }

          .text2 {
            margin-top: 5px;
          }
        }
      }
    }
  }

  .right_top {
    width: 424px;
    height: 340px;
    background-image: url(../../assets/images/homePage/top_bg.png);
    background-size: cover;

    .table-content {
      height: 260px;

      >>>.el-table--border table {
        border-left: 1px solid #135D82;
        border-bottom: 1px solid #135D82;
        border-top: 1px solid #135D82;
      }
      >>>.el-table th.el-table__cell {
        overflow: hidden;
        -ms-user-select: none;
        -webkit-user-select: none;
        -moz-user-select: none;
        user-select: none;
        background-color: #135D82;
      }
      >>>.el-table td.el-table__cell,
      .el-table th.el-table__cell.is-leaf {
        border-bottom: 1px solid #135D82;
        text-align: center;
      }

      >>>.el-table--border .el-table__cell,
      .el-table__body-wrapper .el-table--border.is-scrolling-left~.el-table__fixed {
        border-right: 1px solid #135D82;
      }

      >>>.el-table--group::after,
      .el-table--border::after {
        background: #135D82;
      }

      >>>.el-table td.el-table__cell,
      .el-table th.el-table__cell.is-leaf {
        border-bottom: 1px solid #135D82;
      }
    }
  }

  .left_bottom {
    width: 424px;
    height: 440px;
    background-image: url(../../assets/images/homePage/bottom_bg.png);
    background-size: cover;
    position: relative;
    .bg_img{
      position: absolute;
      top: 202px;
      left: 106px;
    }
    .pie_chart_title{
      position: absolute;
      text-align: left;
      top: 50px;
      left: 40px;
      width: 60%;
      height: 30px;
      line-height: 30px;
      font-size: 16px;
      color: #fff;
    }
  }

  .right_bottom {
    width: 424px;
    height: 440px;
    background-image: url(../../assets/images/homePage/bottom_bg.png);
    background-size: cover;

    .btn_groups {
      margin-top: 37px;
      height: 30px;
      display: flex;
      justify-content: center;

      .selected {
        cursor: pointer;
        line-height: 30px;
        font-size: 14px;
        font-family: PingFang SC;
        font-weight: 400;
        color: #FFFFFF;
        text-align: center;
        margin: 0 5px;
        width: 58px;
        height: 30px;
        background: linear-gradient(0deg, rgba(14, 197, 129, 0.9), rgba(24, 144, 255, 0.9), rgba(0, 199, 255, 0.9));
        border-radius: 15px;
      }

      .btn_item {
        cursor: pointer;
        line-height: 30px;
        font-size: 14px;
        font-family: PingFang SC;
        font-weight: 400;
        color: #FFFFFF;
        text-align: center;
        margin: 0 5px;
        width: 58px;
        height: 30px;
        background: rgba(0, 65, 158, 1);
        opacity: 0.9;
        border-radius: 15px;
      }
    }

    .circlebar_chart {
      width: 100%;
      height: 340px;
    }
  }

}
</style>
