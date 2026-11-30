<template>
<div class="summary-situation-wrap" v-loading="loadLock" element-loading-text="拼命加载中" element-loading-spinner="el-icon-loading" element-loading-background="rgba(0, 0, 0, 0.8)">
    <!-- <div class="test"></div> -->
    <div class="line_draw" id="bezierLine"></div>
    <div class="column">
      <div class="">
        <div class="left_top item">
          <div class="title title1"></div>
          <div style="display: flex">
            <div class="qipao">
              <span class="num">{{Percent}}</span>
              <span class="beizhu">年完成吞吐量占比</span>
            </div>
            <div class="text_box">
<!--              <p class="text">年度完成可比综合能耗 <span> {{yearEnergy.year_compare_enery}}</span> tce/万吨</p>-->
<!--              <p class="text">可比综合能源目标值 <span> {{yearEnergy.target_enery}}</span> tce/万吨</p>-->
              <div class="ttl">
              </div>
              <div class="text_box2">
                <p class="text1">年度完成吞吐量（万吨）</p>
                <p class="text2">{{yearEnergy.year_throughput}}/3940</p>
              </div>
            </div>
          </div>
          <div style="display: flex;padding:5px 2px" >
            <el-table  height="150" :data="newdata.content" :header-cell-style="{background:'#0b3458',color:'#ffffff'}" :cell-style="{bordercolor:'#ffffff'}" border
                        >
              <el-table-column :prop="item.prop" :label="item.label" v-for="item in newdata.title"  :width="item.prop=='mark'?'178px':''">
              </el-table-column>
            </el-table>
          </div>
        </div>
        <div class="left_bottom item">
          <div class="title title2"></div>
          <div class="btn_groups">
            <div @click="changeBtn2(i)" :class="i.selected==true?'selected':'btn_item'" v-for="i in btnList2">{{i.name}}</div>
          </div>
           <div class="bottom">
             <div class="item">
               <img src="../../assets/images/ks/xc.png" alt="">
               <div class="text_box">
                 <p class="text1">卸船机</p>
                 <p class="text2">{{xcj}}</p>

               </div>
             </div>
             <div class="item">
               <img src="../../assets/images/ks/dlj.png" alt="">
               <div class="text_box">
                 <p class="text1">堆取料机</p>
                 <p class="text2">{{djlj}}</p>

               </div>
             </div>
             <div class="item">
               <img src="../../assets/images/ks/pd.png" alt="">
               <div class="text_box">
                 <p class="text1">皮带机</p>
                 <p class="text2">{{pdj}}</p>

               </div>
             </div>

           </div>

        </div>

      </div>
      <div class="middle">
        <div class="item">
          <img src="../../assets/images/ks/zy.png" alt="">
          <div class="text_box">
            <p class="text1">上月作业量</p>
            <p class="text2">{{workload}} <span>万吨</span></p>
          </div>
        </div>
<!--        <div class="item">
          <img src="../../assets/images/ks/zy.png" alt="">
          <div class="text_box">
            <p class="text1">重点能耗设备作业数量</p>
            <p class="text2">{{keynote_device }} <span>/件</span></p>
          </div>
        </div>-->
        <div class="item">
          <img src="../../assets/images/ks/nh.png" alt="">
          <div class="text_box">
            <p class="text1">上月总能耗</p>
            <p class="text2">{{day_tce}} <span>tce</span></p>
          </div>
        </div>
        <div class="item">
          <img src="../../assets/images/ks/nh.png" alt="">
          <div class="text_box">
            <p class="text1">上月万吨吞吐量综合能耗</p>
            <p class="text2">{{day_average_tce}} <span>tce/万吨</span></p>
          </div>
        </div>

      </div>
      <div>
        <div class="right_bottom item">
          <div class="title title3"></div>
          <div class="btn_groups">
            <div @click="changeBtn(i)" :class="i.selected==true?'selected':'btn_item'" v-for="i in btnList">{{i.name}}</div>
          </div>
          <div class="circlebar_chart" id="circlebarchart"></div>
        </div>
        <div class="right_top item">
          <div class="title title4"></div>
          <img class="bg_img" src="../../assets/images/homePage/pie_chart_bg.png" alt="">
          <pieChart3D :pieData="pieData" ref="piechartRef"></pieChart3D>
<!--          <div class="table-content" style="margin-top:47px;">-->
<!--            <el-table  height="250" :data="tableData" :header-cell-style="{background:'#135D82',color:'#ffffff'}" :cell-style="{bordercolor:'#ffffff'}" border>-->
<!--              <el-table-column prop="name" label="公司/单位">-->
<!--              </el-table-column>-->
<!--              <el-table-column width="120" prop="value" label="累计能耗(kwh)">-->
<!--              </el-table-column>-->
<!--              <el-table-column prop="target" label="目标值(kwh)">-->
<!--              </el-table-column>-->
<!--              <el-table-column prop="percent" label="占比(%)">-->
<!--              </el-table-column>-->
<!--            </el-table>-->
<!--          </div>-->

        </div>
      </div>

    </div>
    <div style="width: 100%; " class="table">
      <div class="title title1"></div>
      <div class="btn_groups">
        <div @click="changeBtn1(i)" :class="i.selected==true?'selected':'btn_item'" v-for="i in btnList1">{{i.name}}</div>
      </div>
      <el-table  height="176" :data="tableData" :header-cell-style="{background:'#0b3458',color:'#ffffff'}" :cell-style="{bordercolor:'#ffffff'}" border
                 :span-method="arraySpanMethod" >
        <el-table-column :prop="item.prop" :label="item.label" v-for="item in tableData_title">
        </el-table-column>
      </el-table>

    </div>

</div>
</template>

<script>
import pieChart3D from "./pieChart3D.vue";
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
          newdata:{},
          obj:{},
          Percent:"",
            xcj:"",
            djlj:"",
            pdj:"",
          day_average_tce:"",
          day_tce:"",
          keynote_device:"",
          workload:"",

            isTsg:getSession('company_name')=='集装箱'?false:true,
            loadLock: false,
            factory_id:3,
            labelimgsrc:labelimg,
            yearEnergy:{},
            tableData: [],
            tableData_title:[],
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
                // {
                //     selected: false,
                //     name: '气',
                //     value: 'gas',
                // },
              {
                selected: false,
                name: '柴油',
                value: 'oil1',
                oil_type:1
              },
              {
                selected: false,
                name: '汽油',
                value: 'oil2',
                oil_type:2
              },
            ],
          btnList1: [
            {
              selected: true,
              name: '电',
              value: 'elec',
              id:1,
            },
            {
              selected: false,
              name: '水',
              value: 'water',
              id:2,
            },
            {
              selected: false,
              name: '柴油',
              value: 'oil1',
              id:4,
              oil_type:1
            },
            {
              selected: false,
              name: '汽油',
              value: 'oil2',
              id:4,
              oil_type:2
            },
          ],
          btnList2: [{
            selected: true,
            name: '年',
            value: 'total',
          },
            {
              selected: false,
              name: '月',
              value: 'elec',
            },
          ],
            linchartUint:'',
            option :{
                title: [{
                    text: "(万kWh)",
                    top: "2%",
                    left: "4%",
                    textStyle: {
                        color: "#7291AC",
                        fontWeight: "normal",
                        fontSize: 14,
                    },
                }, ],
                color:['#0060D4', '#BBE4FD', '#FFC851','#5A5476','#1869A0','#FF9393'],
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
                        +'<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:#0060D4;"></span>'+params[0].seriesName+':'+params[0].value+_this.linchartUint+'<br/>'
                        +'<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:#7BF8FA;"></span>'+params[1].seriesName+':'+params[1].value+_this.linchartUint+'<br/>'
                  }
                },
                animation: true,
                legend: {
                    x: "center",
                    y: "90%",
                    data: ["上年同期用电量", "当年本月用电量",],
                    textStyle: {
                        //图例文字的样式
                        color: "#7291AC",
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
                            color: "#C4E1FF",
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
                            color: "#C4E1FF",
                            opacity: 0.6,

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
              series: [
                {
                name: "上年同期用电量",
                type: 'line',
                smooth: 0.6,
                symbol: 'none',
                lineStyle: {
                  color: '#0060D4',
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
                  name: "当年本月用电量",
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
                  name: "当年本月用电量",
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
                  name: "当年本月用电量",
                  type: "pictorialBar",
                  silent: true,
                  symbolSize: [10, 5],
                  symbolOffset: [0, 2],
                  z: 12,
                  color: "#00AAFE",
                  data: [20, 30, 40, 60, 70, 80, 20, 30, 40, 60, 70, 80],
                },
                {
                  name: "上年同期用电量",
                  type: 'line',
                  smooth: 0.6,
                  symbol: 'none',
                  lineStyle: {
                    color: '#0060D4',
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
                  data:[],

                  // data: [
                  //   null,
                  //   null,
                  //   4866.69, 4702.54, 4676.33,
                  //   null,
                  //   null,
                  //   null,
                  //   null,
                  //   null,
                  //   null,
                  //   null,
                  //   null
                  // ]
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
      this.getYearTable(1,)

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
      //此函数为合并单元格
      arraySpanMethod({ row, column, rowIndex, columnIndex }) {
        const arr = this.getSpan(this.tableData);
        // console.log(arr);
        if (columnIndex < 1) {
          const row = arr[rowIndex].row;
          const col = arr[rowIndex].col;
          return {
            rowspan: row,
            colspan: col
          };
        }
      },
      getSpan(list) {
        const newArr = [];
        const obj = {};
        for (let i = 0; i < list.length; i++) {
          if (i === 0) {
            obj.row = 1;
            obj.col = 1;
            newArr.push(obj);
          } else {
            if (list[i].mark=== list[i - 1].mark) {
              newArr.push({ row: 0, col: 0 });
              const index = list.findIndex(item => {
                return item.mark === list[i - 1].mark;
              });
              newArr[index].row++;
            } else {
              newArr.push({ row: 1, col: 1 });
            }
          }
        }
        return newArr;
      },

        getYearTable(type,oil_type){
            let param={
                category_type: 1,
                date_type: 'year_data',
                date: getLastDay(),
                room_id: 0,
                room_type: type,
                category_id: 0,
                factory_id: this.factory_id,
                oil_type:oil_type
            }
            this.$post('php', 'elec_analysis/index', param).then((response) => {
              this.tableData_title=response.data.month_table.title
              this.tableData=response.data.month_table.content
              this.obj=response.data
              this.xcj=response.data.average_meter_consumption[3780].average
              this.djlj=response.data.average_meter_consumption[4434].average
              this.pdj=response.data.average_meter_consumption[4445].average
            })
        },
        getOverallRate(){
            this.$post("php", "Tsg_overall_trend/overall_rate", '')
            .then((response) => {
                this.yearEnergy=response.data;
                this.Percent=Number(  this.yearEnergy.year_throughput)/(4200)
              this.Percent=(this.Percent*100).toFixed(0)+"%"


              this.day_average_tce=response.data.day_data.day_average_tce
              this.day_tce=response.data.day_data.day_tce
              this.keynote_device=response.data.day_data.keynote_device
              this.workload=response.data.day_data.workload
              this.newdata=response.data.new_list_statistics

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
                this.pieData=[
                  290,response.data.data.elec_tce,
                  response.data.data.gas_tce,100 ,
                response.data.data.old_derv_oil,response.data.data.old_elec,
                response.data.data.old_gas,response.data.data.old_water
                ]
              // this.pieData=[
              //   response.data.data.oil_tce,response.data.data.elec_tce,
              //   response.data.data.gas_tce,response.data.data.water_tce ,
              //   response.data.data.old_derv_oil,response.data.data.old_elec,
              //   response.data.data.old_gas,response.data.data.old_water
              // ]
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
       changeBtn2(data){
        this.btnList2.forEach(item => {
          item.selected = false;
          if (data.value == item.value) {
            item.selected = true;
          }
        })
         if(data.name=='月'){
           this.xcj=this.obj.average_meter_consumption[3780].month_average
           this.djlj=this.obj.average_meter_consumption[4434].month_average
           this.pdj=this.obj.average_meter_consumption[4445].month_average
         }else {
           this.xcj=this.obj.average_meter_consumption[3780].average
           this.djlj=this.obj.average_meter_consumption[4434].average
           this.pdj=this.obj.average_meter_consumption[4445].average
         }
      },
       changeBtn1(data){
        this.btnList1.forEach(item => {
          item.selected = false;
          if (data.value == item.value) {
            item.selected = true;
          }
        })
        this.getYearTable(data.id,data.oil_type)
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
                this.option.legend.data = ["上年同期用电量", "当年本月用电量", "同比增长率"];
                this.option.series[0].name = "上年同期用电量";
                this.option.series[4].name = "上年同期用电量";
                this.option.series[1].name = "当年本月用电量";
                this.option.series[2].name = "当年本月用电量";
                this.option.series[3].name = "当年本月用电量";

                var datas = this.yearData.ep_year_echart;
            } else if (data.value == 'water') {
                //水
                this.option.legend.data = ["上年同期用水量", "当年本月用水量", "同比增长率"];
                this.option.title[0].text = "(t)";
                this.linchartUint="(t)";
                this.option.series[0].name = "上年同期用水量";
                this.option.series[4].name = "上年同期用水量";
                this.option.series[1].name = "当年本月用水量";
                this.option.series[2].name = "当年本月用水量";
                this.option.series[3].name = "当年本月用水量";
                var datas = this.yearData.qf_year_echart;
            } else if (data.value == 'oil1') {
                //油
                this.option.title[0].text = "(L)";
                this.linchartUint="(L)";
                this.option.legend.data = ["上年同期用油量", "当年本月用油量", "同比增长率"];
                this.option.series[0].name = "上年同期用油量";
                this.option.series[4].name = "上年同期用油量";
                this.option.series[1].name = "当年本月用油量";
                this.option.series[2].name = "当年本月用油量";
                this.option.series[3].name = "当年本月用油量";
                var datas = this.yearData.derv_year_echart;
            }else if (data.value == 'oil2') {
              //油
              this.option.title[0].text = "(L)";
              this.linchartUint="(L)";
              this.option.legend.data = ["上年同期用油量", "当年本月用油量", "同比增长率"];
              this.option.series[0].name = "上年同期用油量";
              this.option.series[4].name = "上年同期用油量";
              this.option.series[1].name = "当年本月用油量";
              this.option.series[2].name = "当年本月用油量";
              this.option.series[3].name = "当年本月用油量";
              var datas = this.yearData.gasoline_year_echart;
            }
            else if (data.value == 'gas') {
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
                this.option.legend.data = ["上年同期总能耗", "当年本月总能耗", "同比增长率"];
                this.option.series[0].name = "上年同期总能耗";
                this.option.series[4].name = "上年同期总能耗";
                this.option.series[1].name = "当年本月总能耗";
                this.option.series[2].name = "当年本月总能耗";
                this.option.series[3].name = "当年本月总能耗";
                this.option.title[0].text = "(tce)";
                this.linchartUint="(tce)";
                var datas = this.yearData.tce_year_echart;
            }
              if (datas.prev_year) {
                this.option.series[0].data = datas.prev_year;
                const maxNumindex = datas.prev_year.indexOf(Math.max(...datas.prev_year))
                this.option.series[4].data = [null,null,null,null,null,null,null,null,null,null,null,null];
                if(maxNumindex>0) this.option.series[4].data[maxNumindex-1] = datas.prev_year[maxNumindex-1];
                // this.option.series[4].data[maxNumindex] = datas.prev_year[maxNumindex];
                // this.option.series[4].data[maxNumindex+1] = datas.prev_year[maxNumindex+1];

              }
              if (datas.current_year) {
                this.option.series[1].data = datas.current_year;
                this.option.series[2].data = datas.current_year;
                this.option.series[3].data = datas.current_year;
              }
          if (!datas.current_year && !datas.prev_year ) {
            this.option.series[0].data = [];
            this.option.series[1].data = [];
            this.option.series[2].data = [];
            this.option.series[3].data= [];
            this.option.series[4].data = [null,null,null,null,null,null,null,null,null,null,null,null];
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
  p{
    margin: 0;
  }
    position: relative;
    color: #fff;
    width: 100%;
    overflow: auto;
    padding-top: 27px;
    display: -webkit-flex;
    /* Safari */
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
     .table{
       .btn_groups {
         position: absolute;
         margin-bottom: 20px;
         height: 30px;
         display: flex;
         justify-content: flex-end;
         left: 239px;
         top: 5px;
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
           height: 33px;

           background-image: url(../../assets/images/ks/xz.png);
           background-position: -4px -8px;
           background-repeat: no-repeat;
           //background: linear-gradient(0deg, rgba(14, 197, 129, 0.9), rgba(24, 144, 255, 0.9), rgba(0, 199, 255, 0.9));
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
           height: 32px;
           //background: rgba(0, 65, 158, 1);
           background-image: url(../../assets/images/ks/wxz.png);
           background-position: -4px -8px;
           background-repeat: no-repeat;
           opacity: 0.9;
           border-radius: 15px;
         }
        }
       background-image: url(../../assets/images/ks/bg2.png);
       position: relative;
       height: 220px;
       padding:1px;
       .title {
         height: 43px;
         text-align: center;
         width: 100%;
         font-size: 20px;
         font-family: PingFang SC;
         background-position: -9px -87px;
         background-repeat: no-repeat;
       }
       .title1{
         background-image: url(../../assets/images/ks/bottom1.png);
       }
     }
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
        margin-bottom: 20px;
        .middle{
          margin: 20px 20px;
          height: 100px;
          flex-basis: 100%;
          display: flex;
          justify-content: space-between;
          .item{
            height: 50px;
            display: flex;
            .text_box{
               margin-left: 5px;
              .text1{

                font-size: 14px;
                font-family: PingFang SC;
                font-weight: 400;
                color: #7EBBFF;
              }
              .text2{
                font-size: 28px;
                font-family: DIN;
                font-weight: 500;
                color: #FFFFFF;
                span{
                  font-size: 14px;
                  font-family: Kozuka Gothic Pr6N;
                  font-weight: normal;
                  color: #BED4EF;
                }
              }
            }

          }
       }

        .item {
          border-radius: 10px;
            .title {
                height: 50px;
                text-align: center;
                width: 100%;
                font-size: 20px;
                font-family: PingFang SC;
                background-position: -4px -74px;
                background-size: cover;
                background-repeat: no-repeat;
                color: #00F9FF;
            }
            .title1{
              background-image: url(../../assets/images/ks/left_top.png);
            }
            .title2{
              background-image: url(../../assets/images/ks/left_bottom3.png);
              background-position: -4px -85px;
            }
            .title3{
              background-image: url(../../assets/images/ks/right_top.png);
            }
            .title4{
              background-image: url(../../assets/images/ks/right_bottom.png);
            }
        }
    }

    .left_top {
        width: 500px;
        height: 390px;
        //background-image: url(../../assets/images/homePage/top_bg.png);
        background-image: url(../../assets/images/ks/bg1.png);
        background-size: cover;
        .qipao{
          width: 169px;
          height: 179px;
          font-size: 54px;
          font-family: DIN Alternate;
          font-weight: bold;
          background-image: url(../../assets/images/ks/qipao.png);
          position: relative;
          .beizhu{
            font-size: 14px;
            color: #ffffff;
            position: absolute;
            top: 161px;
            left: 31px;

          }
          .num{
            position: absolute;
            left: 23px;
            top: 47px;
          }

        }
      .ttl{
        background-image: url(../../assets/images/ks/ttl.png);
        width: 113px;
        height: 100px;
        background-repeat: no-repeat;
        background-position: 44% 2%;

      }
      .text_box2{

        .text1{
          margin: 5px;
          font-size: 18px;
          font-family: Adobe Heiti Std;
          font-weight: normal;
          color: #FFFFFF;
        }
        .text2{
          width: 100%;
          margin: 5px;
          font-size: 28px;
          font-family: YouSheBiaoTiHei;
          font-weight: 400;
          font-style: italic;
          color: rgba(222, 237, 255, 0);
          text-shadow: 0px -6px 11px rgba(255,153,32,0.18), 0px 2px 1px rgba(0,3,4,0.45);
          -webkit-text-stroke: 1px #0C2F45;
          text-stroke: 1px #0C2F45;

          background: linear-gradient(0deg, rgba(255,199,154,0.76) 0.146484375%, rgba(255,248,230,0.86) 43.45703125%, rgba(255,255,255,0.95) 79.98046875%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      }
      .text_box{
        margin-top: 38px;
        display: flex;
        padding-right: 5px;
        .text{
          padding: 0 20px;
          padding-right: 0;
          height: 44px;
          line-height: 44px;
          width: 284px;
          background-image: url(../../assets/images/ks/num.png);
          font-size: 14px;
          font-family: PingFang SC;
          font-weight: 400;
          color: #D0E7FF;
          span{
            font-size: 24px;
            font-family: YouSheBiaoTiHei;
            font-weight: 400;
            color: #FFFFFF;
            //opacity: 0.8;
          }
        }
      }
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
        position: relative;
        width: 500px;
        height: 291px;
        background-image: url(../../assets/images/ks/bg3.png);
        background-size: cover;
        .bg_img{
          position: absolute;
          top: 167px;
          left: 146px;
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
        width: 500px;
        height: 170px;
        background-image: url(../../assets/images/ks/bg2.png);
        background-size: cover;
        position: relative;
      .btn_groups {
        margin-bottom: 20px;
        height: 30px;
        display: flex;
        justify-content: flex-end;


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
          height: 33px;

          background-image: url(../../assets/images/ks/xz.png);
          background-position: -4px -8px;
          background-repeat: no-repeat;
          //background: linear-gradient(0deg, rgba(14, 197, 129, 0.9), rgba(24, 144, 255, 0.9), rgba(0, 199, 255, 0.9));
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
          height: 32px;
          background-image: url(../../assets/images/ks/wxz.png);
          background-position: -4px -8px;
          background-repeat: no-repeat;
          //background: rgba(0, 65, 158, 1);
          opacity: 0.9;
          border-radius: 15px;
        }
      }
        .bottom{
          display: flex;
          justify-content: space-around;
          .item{
           height: 50px;
           display: flex;

            .text_box{

              .text1{

                font-size: 14px;
                font-family: PingFang SC;
                font-weight: 400;
                color: #C4E1FF;
              }
              .text2{

                font-size: 21px;
                font-family: YouSheBiaoTiHei;
                font-weight: 400;
                color: #76B5FB;
                text-shadow: -1px 3px 2px rgba(0,0,0,0.77);
                -webkit-text-stroke: 1px #FFFFFF;
                text-stroke: 1px #FFFFFF;

                background: linear-gradient(0deg, rgba(137,162,172,0.94) 0%, rgba(229,245,255,0.94) 20.2880859375%, rgba(255,255,255,0.94) 79.4189453125%, rgba(255,255,255,0.94) 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
              }
            }

          }
        }

    }

    .right_bottom {
        width: 500px;
        height: 291px;
        background-image: url(../../assets/images/ks/bg3.png);
        background-size: cover;

        .btn_groups {
            margin-top: 10px;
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
                height: 33px;

              background-image: url(../../assets/images/ks/xz.png);
              background-position: -4px -8px;
              background-repeat: no-repeat;
                //background: linear-gradient(0deg, rgba(14, 197, 129, 0.9), rgba(24, 144, 255, 0.9), rgba(0, 199, 255, 0.9));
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
                height: 32px;
                background-image: url(../../assets/images/ks/wxz.png);
                background-position: -4px -8px;
                background-repeat: no-repeat;
                //background: rgba(0, 65, 158, 1);
                opacity: 0.9;
                border-radius: 15px;
            }
        }

        .circlebar_chart {
            width: 100%;
            height: 200px;
        }
    }

}
</style>
