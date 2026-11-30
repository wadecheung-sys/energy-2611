<template>
  <div
    class="index_warp"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <div class="header">
      <div class="logo">
        <img :src="logo" alt="">
      </div>
      <div class="header-title">津唐国际集装箱码头有限公司 智慧能源综合管控平台</div>
      <div class="right-menu">
        <div>{{bdate}} {{bxqj}}</div>
        <div class="btn-nygk" @click="toHome">能源管控平台</div>
      </div>
    </div>
    <div class="homepage" @click="isalert = false">
      <div class="left y">
        <div>
          <div class="left1 e">
            <dv-border-box-1>
            <div class="titleimg"><dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
            <div class="title">各月吞吐量(TEU)</div></div>
            <div class="gyttl" style="width: 100%; height: 24vh" id="gyttl"></div>
          </dv-border-box-1>
          </div>
          <div class="left2 e">
            <dv-border-box-1>
            <div class="titleimg">
              <div class="title">吞吐量构成(TEU)</div>
            </div>
            <div
              class="ttlgc"
              style="width: 100%; height: 24vh; display: flex; position: relative"
            >
              <div id="ttl_l" style="width: 50%; height: 24vh"></div>
              <div id="ttl_r" style="width: 50%; height: 24vh"></div>
            </div>
          </dv-border-box-1>
          </div>
          <div class="left3 e">
            <dv-border-box-1>
            <div class="titleimg">
              <dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
              <div class="title">各月来港航次数</div>
            </div>
            <div class="lghcs" style="width: 100%; height: 24vh" id="lghcs"></div>
          </dv-border-box-1>
          </div>
        </div>
        <div style="display: flex;align-items: flex-end;padding-bottom: 9.5vh;margin-left: 0.5vw;">
          <div class="left4 e">
            <dv-border-box-1>
            <div class="titleimg">
              <div class="title">在港航次完成作业情况</div>
            </div>
            <div class="left4_table" style="height: 24vh">
              <el-table
                height="100%"
                :data="tableData"
                :header-cell-style="{
                  background: 'rgb(0,0,0,0)',
                  color: '#ffffff',
                }"
                :cell-style="{ bordercolor: '#ffffff', 'text-align': 'center' }"
              >
                <el-table-column
                  prop="VESSEL_NAME"
                  label="船名"
                  show-overflow-tooltip
                >
                </el-table-column>
                <el-table-column
                  prop="LINE_OPERATOR"
                  label="船公司"
                  show-overflow-tooltip
                >
                </el-table-column>
                <el-table-column prop="TRADE_TYPE" label="内外贸">
                </el-table-column>
                <el-table-column prop="CONTAINER_COUNT" label="装卸总箱量">
                </el-table-column>
                <el-table-column prop="CONTAINER_WORK_COUNT" label="进度">
                  <template slot-scope="scope">
                    <span v-if="scope.row.CONTAINER_COUNT == 0">0%</span>
                    <span v-else
                      >{{
                        (
                          (scope.row.CONTAINER_WORK_COUNT /
                            scope.row.CONTAINER_COUNT) *
                          100
                        ).toFixed(2)
                      }}%</span
                    >
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </dv-border-box-1>
          </div>
        </div>
      </div>
      <div class="right y">
        <div style="display: flex;align-items: flex-end;padding-bottom: 9.5vh;margin-right: 0.5vw;">
          <div class="right4 e">
            <dv-border-box-1>
              <div class="middletitleimg"><div class="title">每日数据概览</div></div>
              <div class="middlebox">
                <div class="middleitem">
                  <div class="title">当日在港船舶</div>
                  <div class="icon"><img :src="bottom1" alt="" /></div>
                  <div class="value">{{ mrsjgl.VSL_COUNT }} 艘次</div>
                </div>
                <div class="middleitem">
                  <div class="title">当日收提箱</div>
                  <div class="icon"><img :src="bottom2" alt="" /></div>
                  <div class="value">{{ mrsjgl.TRUCK_TRANS_COUNT }} 自然箱</div>
                </div>
                <div class="middleitem">
                  <div class="title">当日装卸船</div>
                  <div class="icon"><img :src="bottom3" alt="" /></div>
                  <div class="value">{{ mrsjgl.VSL_CTR_COUNT }} 自然箱</div>
                </div>
                <div class="middleitem">
                  <div class="title">在场箱量</div>
                  <div class="icon"><img :src="bottom4" alt="" /></div>
                  <div class="value">{{ mrsjgl.UFV_COUNT }} 自然箱</div>
                </div>
              </div>
            </dv-border-box-1>
          </div>
        </div>
        <div>
          <div class="right1 e">
            <dv-border-box-1>
            <div class="titleimg">
              <dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
              <div class="title">能耗概况</div>
            </div>
            <div class="main">
              <div class="rl">
                <dv-decoration-9></dv-decoration-9>
                <div class="val"></div>
              </div>
              <div class="rr">
                <div class="rr2 xian">年度总耗油量：</div>
                <div class="rr1">{{ yearData.nhoil }} T</div>
                <div class="rr2 xian">年度总耗电量：</div>
                <div class="rr1">{{ yearData.nhep }} kWh</div>
              </div>
            </div>
          </dv-border-box-1>
          </div>
          <div class="right2 e">
            <dv-border-box-1>
            <div class="titleimg">
              <dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
              <div class="title">设备平均能耗 (tce/万标箱)</div>
            </div>
            <div class="main">
              <div class="item" @click="energyComparison">
                <div class="icon"><img :src="r2_1" alt="" /></div>
                <div class="tit">场桥</div>
                <div class="value">{{ yearData.sbpjnh_cq }} / 目标值{{ yearData.sbpjnh_cq_mubiao }}</div>
              </div>
              <div class="item" @click="energyComparison">
                <div class="icon"><img :src="r2_2" alt="" /></div>
                <div class="tit">岸桥</div>
                <div class="value">{{ yearData.sbpjnh_aq }} / 目标值{{ yearData.sbpjnh_aq_mubiao }}</div>
              </div>
              <div class="item" @click="energyComparison">
                <div class="icon"><img :src="r2_3" alt="" /></div>
                <div class="tit">正面吊(油)</div>
                <div class="value">{{ yearData.sbpjnh_spysc }} / 目标值{{ yearData.sbpjnh_spysc_mubiao }}</div>
              </div>
              <div class="item" @click="energyComparison">
                <div class="icon"><img :src="r2_4" alt="" /></div>
                <div class="tit">堆高机(油)</div>
                <div class="value">{{ yearData.sbpjnh_kc }} / 目标值{{ yearData.sbpjnh_kc_mubiao }}</div>
              </div>
            </div>
          </dv-border-box-1>
          </div>
          <div class="right3 e">
            <dv-border-box-1>
            <div class="titleimg">
              <dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
              <div class="title">能源分析</div>
            </div>
            <div class="main">
              <div
                v-for="i in btnList"
                @click="changeBtn(i)"
                :class="i.selected == true ? 'r3b selected' : 'r3b'"
                :key="i.value"
              >
                <div class="heng"></div>
                <div>{{ i.name }}</div>
              </div>
            </div>
            <div class="sjfx" style="width: 100%; height: 28vh" id="sjfx"></div>
          </dv-border-box-1>
          </div>
        </div>
      </div>
    </div>
    <div class="position_boxs">
      <div class="CQ01" @click="infobox($event,'CQ01')"></div>
      <div class="CQ02" @click="infobox($event,'CQ02')"></div>
      <div class="CQ04" @click="infobox($event,'CQ04')"></div>
      
      <div class="CQ27" @click="infobox($event,'CQ27')"></div>
      <div class="CQ25" @click="infobox($event,'CQ25')"></div>
      <div class="CQ23" @click="infobox($event,'CQ23')"></div>
      <div class="CQ31" @click="infobox($event,'CQ31')"></div>
      <div class="CQ29" @click="infobox($event,'CQ29')"></div>
      <div class="CQ21" @click="infobox($event,'CQ21')"></div>

      <div class="CQ28" @click="infobox($event,'CQ28')"></div>
      <div class="CQ26" @click="infobox($event,'CQ26')"></div>
      <div class="CQ24" @click="infobox($event,'CQ24')"></div>
      <div class="CQ32" @click="infobox($event,'CQ32')"></div>
      <div class="CQ30" @click="infobox($event,'CQ30')"></div>
      <div class="CQ22" @click="infobox($event,'CQ22')"></div>

      <div class="Q02" @click="infobox($event,'Q02')"></div>
      <div class="Q03" @click="infobox($event,'Q03')"></div>
      <div class="Q04" @click="infobox($event,'Q04')"></div>
      <div class="Q05" @click="infobox($event,'Q05')"></div>
      <div class="Q06" @click="infobox($event,'Q06')"></div>
      <div class="Q13" @click="infobox($event,'Q13')"></div>
      <div class="Q14" @click="infobox($event,'Q14')"></div>
      <div class="Q15" @click="infobox($event,'Q15')"></div>
      <div class="Q16" @click="infobox($event,'Q16')"></div>
      <div class="Q17" @click="infobox($event,'Q17')"></div>

      <div class="Q23" @click="infobox($event,'Q23')"></div>
      <div class="Q18" @click="infobox($event,'Q18')"></div>
      <div class="Q19" @click="infobox($event,'Q19')"></div>
      <div class="Q20" @click="infobox($event,'Q20')"></div>
      <div class="Q21" @click="infobox($event,'Q21')"></div>
      <div class="Q22" @click="infobox($event,'Q22')"></div>
      <div class="Q07" @click="infobox($event,'Q07')"></div>
      <div class="Q08" @click="infobox($event,'Q08')"></div>
      <div class="Q09" @click="infobox($event,'Q09')"></div>
      <div class="Q10" @click="infobox($event,'Q10')"></div>
      <div class="Q11" @click="infobox($event,'Q11')"></div>
      <div class="Q12" @click="infobox($event,'Q12')"></div>

      <div class="CQ33" @click="infobox($event,'CQ33')"></div>
      <div class="CQ34" @click="infobox($event,'CQ34')"></div>
      <div class="CQ35" @click="infobox($event,'CQ35')"></div>
      <div class="CQ36" @click="infobox($event,'CQ36')"></div>
      <div class="CQ37" @click="infobox($event,'CQ37')"></div>
      <div class="CQ38" @click="infobox($event,'CQ38')"></div>
      <div class="CQ39" @click="infobox($event,'CQ39')"></div>
      <div class="CQ40" @click="infobox($event,'CQ40')"></div>
      <div class="CQ41" @click="infobox($event,'CQ41')"></div>

      <div class="CQ07" @click="infobox($event,'CQ07')"></div>
      <div class="CQ10" @click="infobox($event,'CQ10')"></div>
      <div class="CQ13" @click="infobox($event,'CQ13')"></div>
      <div class="CQ15" @click="infobox($event,'CQ15')"></div>
      <div class="CQ17" @click="infobox($event,'CQ17')"></div>
      <div class="CQ19" @click="infobox($event,'CQ19')"></div>
      
      <div class="CQ08" @click="infobox($event,'CQ08')"></div>
      <div class="CQ11" @click="infobox($event,'CQ11')"></div>
      <div class="CQ12" @click="infobox($event,'CQ12')"></div>
      <div class="CQ14" @click="infobox($event,'CQ14')"></div>
      <div class="CQ16" @click="infobox($event,'CQ16')"></div>
      <div class="CQ18" @click="infobox($event,'CQ18')"></div>
      <div class="CQ20" @click="infobox($event,'CQ20')"></div>
    </div>
    
    <div class="alert_info_box" v-if="isalert">
      <div class="box-card">
        <dv-border-box-1>
          <div  class="clearfix">
            <span style="font-size: 36px;float: left;">设备详情</span>
            <div style="float: right; padding: 3px 0;font-size: 28px;" type="text" @click="toElectricityAnalysis">更多>>></div>
          </div>
          <div class="main">
            <div class="row">
              <div class="label">设备名: </div>
              <div class="val">{{alertinfo.desc}}</div>
            </div>
            <div class="row">
              <div class="label">作业量(teu): </div>
              <div class="val">{{alertinfo.workSum}}</div>
            </div>
            <div class="row">
              <div class="label">能耗(kWh): </div>
              <div class="val">{{alertinfo.power}}</div>
            </div>
            <div class="row">
              <div class="label">平均能耗(kWh/teu): </div>
              <div class="val">{{ alertinfo.svg_workSum }}</div>
            </div>
          </div>
        </dv-border-box-1>
      </div>
      
    </div>
  </div>
</template>

<script>
import { getNowFormatDate } from "@/utils/tools";
import bottom1 from "@/assets/images/newMenu/bottom1.png";
import bottom2 from "@/assets/images/newMenu/bottom2.png";
import bottom3 from "@/assets/images/newMenu/bottom3.png";
import bottom4 from "@/assets/images/newMenu/bottom4.png";
import r2_1 from "@/assets/images/newMenu/r2_1.png";
import r2_2 from "@/assets/images/newMenu/r2_2.png";
import r2_3 from "@/assets/images/newMenu/r2_3.png";
import r2_4 from "@/assets/images/newMenu/r2_4.png";

import logo from "@/assets/images/logo1.png";


export default {
  name: "newhome",
  data() {
    return {
      isalert:false,
      alertinfo:{},
      code:'',
      bdate:'',//实时时间
      bxqj:'',//星期几
      logo,
      bottom1,
      bottom2,
      bottom3,
      bottom4,
      r2_1,
      r2_2,
      r2_3,
      r2_4,
      loadLock: false,
      zttl: 0,
      tableData: [],
      btnList: [
        {
          selected: true,
          name: "总体",
          value: "total",
        },
        {
          selected: false,
          name: "电",
          value: "elec",
        },
        {
          selected: false,
          name: "水",
          value: "water",
        },
        {
          selected: false,
          name: "油",
          value: "oil",
        },
        {
          selected: false,
          name: "岸电",
          value: "andian",
        },
        // {
        //   selected: false,
        //   name: "光伏",
        //   value: "gf",
        // },
      ],
      linchartUint: "",
      yearData: [],
      mrsjgl: {},
      gis: [],
      timer: "",
      sjfxchart: "",
      gyttlchart: "",
      lghcschart: "",
      ttl_lchart: "",
      ttl_rchart: "",
      changebtndata:{
            selected: true,
            name: "总体",
            value: "total",
          }
    };
  },
  mounted() {
    this.timer = setInterval(() => {
      this.bdate = getNowFormatDate('hms')
      this.bxqj = "星期" + "日一二三四五六".charAt(new Date().getDay())
    }, 1000);
    this.loadLock = true;
    // 用能分析
    this.getOverallData();

    // this.getWeatherData()

    window.onresize = () => {
      this.sjfxchart.resize();
      this.gyttlchart.resize();
      this.lghcschart.resize();
      this.ttl_lchart.resize();
      this.ttl_rchart.resize();
    };

  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    toElectricityAnalysis(){
      this.$router.push({ path: '/electricityAnalysis', query: { code: this.code }})
    },
    toHome(){
      this.$router.push('/summarySituation')
    },
    // 查看作业量及能耗信息
    infobox(e,code){
      console.log('==============',e,document.querySelector('.dingwei'));
      let dingwei = document.querySelector('.dingwei')
      if(dingwei){
        dingwei.parentNode.removeChild(dingwei)
      }
      var element = document.createElement("img");
      element.setAttribute('class', 'dingwei');
      element.style.width = '60px'
      element.style.position = 'relative'
      element.style.top = '-80px'
      element.style.left = '-15px'
      element.src = './static/2.gif'
      e.target.appendChild(element)
      this.code = code
      this.$post("php", "Tsg_overall_trend/getInfoBox", {code}).then((response)=>{
        console.log(response);
        this.isalert = true
        this.alertinfo = response.data
      })
    },
    // 获取天气
    // getWeatherData() {
    //   this.$post("php", "Login/getWeather", "").then(
    //     (response) => {
    //       console.log(response);
          
    //     })
    // },
    energyComparison(){
      location.href = '/#/energyComparison'
    },
    // 用能分析
    getOverallData() {
      this.$post("php", "Tsg_overall_trend/overall_data", "").then(
        (response) => {
          this.yearData = response.data;
          this.zttl = Math.floor(this.yearData.zttl); //总吞吐量
          
          
       
          this.changeBtn(this.changebtndata);

          this.tableData = this.yearData.zghcwcqk;

          this.mrsjgl = this.yearData.mrsjgl;

          // 各月吞吐量
          this.gyttl();
          // 吞吐量构成
          this.ttlgc();
          // 各月来港航次数
          this.lghcs();

          this.loadLock = false;
        }
      );
    },
    changeBtn(data) {
      this.btnList.forEach((item) => {
        item.selected = false;
        if (data.value == item.value) {
          item.selected = true;
        }
      });
      this.changebtndata = data
      let _this = this;
      let option = {
        color: ["#16afe5", "#ffd633"],
        textStyle: {
          color: "#fff",
          fontSize:20
        },
        tooltip: {
          confine: true,
          trigger: "axis",
          axisPointer: {
            type: "cross",
            crossStyle: {
              color: "#999",
            },
          },
          formatter: function (params) {
            return (
              params[0].name +
              "<br/>" +
              '<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:rgba(255, 169, 44, 1);"></span>' +
              params[0].seriesName +
              ":" +
              params[0].value +
              _this.linchartUint +
              "<br/>" +
              '<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:rgba(0, 170, 254,  1);"></span>' +
              params[1].seriesName +
              ":" +
              params[1].value +
              _this.linchartUint +
              "<br/>"
            );
          },
        },
        legend: {
          data: [],
          top: "bottom",
          textStyle: {
            color: "#84b9d2",
          },
        },
        grid: {
          left: "4%",
          right: "0%",
          top: "15%",
          bottom: "0%",
          containLabel: true,
        },
        xAxis: {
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
          triggerEvent: true,
          boundaryGap: true,
          axisLabel: {
            showMaxLabel: true,
            interval: 0,
            fontSize:20
          },
          axisLine: {
            lineStyle: {
              color: "#384865",
            },
          },
          axisTick: {
            show: false,
          },
        },
        yAxis: [
          {
            name: "",
            type: "value",
            scale: true,
            axisLine: false,
            splitLine: false,
            axisLabel: {
              fontSize:20
            }
          },
          {
            name: "总量",
            show: false,
            axisLabel: {
              fontSize:20
            }
          },
        ],
        series: [
          {
            name: "上年总能耗",
            type: "line",
            yAxisIndex: 1,
            lineStyle: {
              color: "#ffd633",
            },
            data: [],
          },
          {
            name: "当年总能耗",
            type: "bar",
            barWidth: 10,
            data: [],
            itemStyle: {
              opacity: 0.8,
              color: new _this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: "#0ef0f0",
                },
                {
                  offset: 1,
                  color: "#b0f5f5",
                },
              ]),
              borderWidth: 1,
              borderRadius: 20,
            },
          },
        ],
      };
      if (data.value == "elec") {
        //电
        option.yAxis[0].name = "(万kW·h)";
        this.linchartUint = "(万kW·h)";
        option.series[0].name = "上年用电量";
        option.series[1].name = "当年用电量";

        var datas = this.yearData.ep_year_echart;
      } else if (data.value == "water") {
        //水
        option.yAxis[0].name = "(T)";
        this.linchartUint = "(T)";
        option.series[0].name = "上年用水量";
        option.series[1].name = "当年用水量";
        var datas = this.yearData.qf_year_echart;
      } else if (data.value == "oil") {
        //油
        option.yAxis[0].name = "(T)";
        this.linchartUint = "(T)";
        option.series[0].name = "上年用油量";
        option.series[1].name = "当年用油量";
        var datas = this.yearData.oil_year_echart;
      } else if (data.value == "total") {
        //总体
        option.series[0].name = "上年总能耗";
        option.series[1].name = "当年总能耗";
        option.yAxis[0].name = "(tce)";
        this.linchartUint = "(tce)";
        var datas = this.yearData.tce_year_echart;
      } else if (data.value == "andian") {
        //岸电
        option.yAxis[0].name = "(万kW·h)";
        this.linchartUint = "(万kW·h)";
        option.series[0].name = "上年用电量";
        option.series[1].name = "当年用电量";
        var datas = this.yearData.andian_year_echart;
      }
      if (datas.prev_year) {
        option.series[0].data = datas.prev_year;
        const maxNumindex = datas.prev_year.indexOf(
          Math.max(...datas.prev_year)
        );
        option.series[1].data = [
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          null,
        ];
        if (maxNumindex > 0)
          option.series[1].data[maxNumindex - 1] =
            datas.prev_year[maxNumindex - 1];
        option.series[1].data[maxNumindex] = datas.prev_year[maxNumindex];
        option.series[1].data[maxNumindex + 1] =
          datas.prev_year[maxNumindex + 1];
      }
      if (datas.current_year) {
        option.series[1].data = datas.current_year;
      }
      console.log("==========", option);
      this.sjfx(option);
    },
    // 用能分析
    sjfx(option) {
      this.sjfxchart = this.$echarts.init(document.getElementById("sjfx"));
      this.sjfxchart.setOption(option);
    },
    // 各月吞吐量
    gyttl() {
      let _this = this;
      let option = {
        color: ["#16afe5", "#ffd633"],
        textStyle: {
          color: "#fff",
          fontSize: 20
        },
        tooltip: {
          confine: true,
          trigger: "axis",
          axisPointer: {
            type: "cross",
            crossStyle: {
              color: "#999",
            },
          },
          formatter: function (params) {
            console.log("=====", params);
            let str = "";
            params.forEach((item, i) => {
              if (i == 1) {
                str += `<span>${item.seriesName} : ${item.value}%</span>`;
              } else {
                str += `<span>${item.seriesName} : ${item.value}</span><br>`;
              }
            });
            return str;
          },
        },
        legend: {
          // data: ["吞吐量", "去年同比"],
          data: ["吞吐量"],
          top: "bottom",
          textStyle: {
            color: "#84b9d2",
          },
        },
        grid: {
          left: "4%",
          right: "0%",
          top: "10%",
          bottom: "10%",
          containLabel: true,
        },
        xAxis: {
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
          triggerEvent: true,
          boundaryGap: true,
          axisLabel: {
            showMaxLabel: true,
            interval: 0,
            fontSize:20
          },
          axisLine: {
            lineStyle: {
              color: "#384865",
            },
          },
          axisTick: {
            show: false,
          },
        },
        yAxis: [
          {
            type: "value",
            scale: true,
            axisLine: false,
            splitLine: false,
            axisLabel: {
              formatter: (value) => {
                if (value >= 10000) {
                  value = value / 10000 + "W";
                }
                if (value >= 1000) {
                  value = value / 1000 + "K";
                }
                return value;
              },
              fontSize:20
            },
          },
          {
            type: "value",
            show: false,
          },
        ],
        series: [
          {
            name: "吞吐量",
            type: "bar",
            barWidth: 10,
            data: this.yearData.ttlarr,
            itemStyle: {
              opacity: 0.8,
              color: new _this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: "#006fff",
                },
                {
                  offset: 1,
                  color: "#86b7ff",
                },
              ]),
              borderWidth: 1,
              borderRadius: 20,
            },
          },
          // {
          //   name: "去年同比",
          //   type: "line",
          //   yAxisIndex: 1,
          //   lineStyle: {
          //     color: "#00ff00",
          //   },
          //   data: this.yearData.ttlarr1,
          // },
        ],
      };
      let is0 = true;
      this.yearData.ttlarr1.forEach((item) => {
        if (parseFloat(item) != 0) {
          is0 = false;
        }
      });
      if (is0) {
        option.series.splice(1, 1);
      }
      this.gyttlchart = this.$echarts.init(document.getElementById("gyttl"));
      this.gyttlchart.setOption(option);
    },
    // 各月来港航次数
    lghcs() {
      let _this = this;
      let option = {
        color: ["#16afe5", "#ffd633"],
        textStyle: {
          color: "#fff",
          fontSize:20
        },
        tooltip: {
          confine: true,
          trigger: "axis",
          axisPointer: {
            type: "cross",
            crossStyle: {
              color: "#999",
            },
          },
          formatter: function (params) {
            console.log("=====", params);
            let str = "";
            params.forEach((item, i) => {
              if (i == 1) {
                str += `<span>${item.seriesName} : ${item.value}%</span>`;
              } else {
                str += `<span>${item.seriesName} : ${item.value}</span><br>`;
              }
            });
            return str;
          },
        },
        legend: {
          // data: ["来港航次数", "去年同比"],
          data: ["来港航次数"],
          top: "bottom",
          textStyle: {
            color: "#84b9d2",
          },
        },
        grid: {
          left: "4%",
          right: "0%",
          top: "10%",
          bottom: "10%",
          containLabel: true,
        },
        xAxis: {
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
          triggerEvent: true,
          boundaryGap: true,
          axisLabel: {
            showMaxLabel: true,
            interval: 0,
            fontSize:20
          },
          axisLine: {
            lineStyle: {
              color: "#384865",
            },
          },
          axisTick: {
            show: false,
          },
        },
        yAxis: [
          {
            type: "value",
            scale: true,
            axisLine: false,
            splitLine: false,
            axisLabel: {
              fontSize:20
            },
          },
          {
            type: "value",
            show: false,
            axisLabel: {
              fontSize:20
            },
          },
        ],
        series: [
          {
            name: "来港航次数",
            type: "bar",
            barWidth: 10,
            data: this.yearData.gylgcs,
            itemStyle: {
              opacity: 0.8,
              color: new _this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: "#f75e00",
                },
                {
                  offset: 1,
                  color: "#f3ae84",
                },
              ]),
              borderWidth: 1,
              borderRadius: 20,
            },
          },
          // {
          //   name: "去年同比",
          //   type: "line",
          //   yAxisIndex: 1,
          //   lineStyle: {
          //     color: "#0064ff",
          //   },
          //   data: this.yearData.gylgcs1,
          // },
        ],
      };
      let is0 = true;
      this.yearData.gylgcs1.forEach((item) => {
        if (parseFloat(item) != 0) {
          is0 = false;
        }
      });
      if (is0) {
        option.series.splice(1, 1);
      }
      this.lghcschart = this.$echarts.init(document.getElementById("lghcs"));
      this.lghcschart.setOption(option);
    },
    // 吞吐量构成
    ttlgc() {
      let _this = this;
      let nwm = JSON.parse(JSON.stringify(this.yearData.nwm))
      nwm.forEach((item) => {
        if(!item.name.includes('%')){
          item.name += `\n${item.bfb}`;
        }
      })
      let jck = JSON.parse(JSON.stringify(this.yearData.jck))
      jck.forEach((item) => {
        if(!item.name.includes('%')){
          item.name += `\n${item.bfb}`;
        }
      })
      let option = {
        color: [
          new _this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: "#fcd84a",
            },
            {
              offset: 1,
              color: "#fb7199",
            },
          ]),
          new _this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: "#3bbef8",
            },
            {
              offset: 1,
              color: "#6bfceb",
            },
          ]),
        ],
        textStyle: {
          color: "#fff",
          fontSize:20
        },
        tooltip: {
          confine: true,
          trigger: "item",
        },
        legend: {
          itemWidth: 10,
          itemHeight: 10,
          align: "left",
          top: "middle",
          left: "right",
          right: 30,
          orient: "vertical",
          textStyle: {
            color: "#fff",
            lineHeight:20
          },
        },
        series: [
          {
            name: "外贸内贸",
            type: "pie",
            radius: ["50%", "70%"],
            center: ["40%", "60%"],
            avoidLabelOverlap: false,
            label: {
              show: false,
            },
            labelLine: {
              show: false,
            },
            data: nwm,
            itemStyle: {
              opacity: 0.8,
            },
          },
        ],
      };
      this.ttl_lchart = this.$echarts.init(document.getElementById("ttl_l"));
      this.ttl_lchart.setOption(option);
      let option1 = JSON.parse(JSON.stringify(option));
      option1.series[0].name = "进口出口";
      option1.series[0].data = jck;
      this.ttl_rchart = this.$echarts.init(document.getElementById("ttl_r"));
      this.ttl_rchart.setOption(option1);
    },
  },
};
</script>

<style lang="scss" scoped>


.alert_info_box{
  position: fixed;
  left: 44vw;
  top: 30vh;
  width: 12vw;
  height: 40vh;
  .box-card{
    width: 100%;
    height: 100%;
    background-color: #1b3759d4;
    color: #ffffff;
    .clearfix{
      background: rgba(0, 0, 0, 0.5);
      height: 8vh;
      padding: 2vh;
    }
    .main{
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      font-size: 28px;
      .row{
        display: flex;
        align-items: center;
        padding: 3vh 0 1vh 2vh;
        text-align: left;
        .label{
          width: 40%;
        }
        .val{
          white-space: nowrap;      /* 确保文本在一行内显示 */
          overflow: hidden;         /* 隐藏超出容器的内容 */
          text-overflow: ellipsis;  /* 使用省略号表示被截断的文本 */
          width: 55%;
        }
      }
    }
  }
}
.dv-decoration-9{
  .svg{
    transform: scale(3, 2.5);
  }
}
.index_warp {
    height: 100%;
    width: 100%;
    color:#fff;
    background: #426fe3;
    .header{
      width: 100%;
      height: 7.5vh;
      background: url('../assets/images/newMenu/header_bg.png') no-repeat;
      background-size: 100% 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .logo{
        height: 100%;
        margin-left: 0.5vw;
        width: 18vw;
        text-align: left;
        img{
          height: 100%;
        }
      }
      .header-title{
        font-size: 60px;
        font-family: "YouSheBiaoTiHei";
        letter-spacing: 3px;
      }
      .right-menu{
        display: flex;
        font-size: 32px;
        width: 18vw;
        height: 100%;
        align-items: center;
        justify-content: space-around;
        .btn-nygk{
          width: 5vw;
          height: 80%;
          background: #1682c8;
          display: flex;
          align-items: center;
          font-size: 36px;
          border-radius: 10px;
          justify-content: center;
        }
      }
    }
    .left,.left2-1{
      width: 14.0625vw;
      margin-left: 0.5vw;
    }
    .left2-1{

    }
    .right,.right2-1{
      margin-right: 0.5vw;
    }
    .left,.right{
      display: flex;
    }
  }


.middleleft {
  left: 37% !important;
}



.left4_table {
  width: 100%;
  height: 100%;
  .el-table--small{
    font-size: 20px;
  }
}

.right4 {
  position: relative;
  width: 100%;
  height: 20vh;
  .middletitleimg {
    height: 32px;
    .title {
      text-align: center;
      font-family: "YouSheBiaoTiHei";
      letter-spacing: 3px;
      font-size: 32px;
      line-height: 42px;
      font-weight: bold;
      @include gradual-text(bottom, #b3e4fe, #f3fafe);
    }
  }
  .middlebox {
    display: flex;
    justify-content: space-around;
    color: #aec3dc;
    text-align: center;
    font-size: 14px;
    margin-top: 2vh;
    .middleitem {
      font-size: 24px;
      .title {
        margin: 5px 0;
      }
      .value {
        height: 18px;
        line-height: 18px;
        color: #fff;
        font-weight: bold;
        width: 110%;
        background: url("../assets/images/newMenu/value.png") no-repeat;
        background-size: 100% 100%;
      }
      .icon{
        margin: 10px 0px;
      }
    }
  }
}

.homepage {
  display: flex;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  background: url(../../static/bg.jpg) no-repeat;
  background-size: 100% 93%;
  .y {
    .e {
      overflow: hidden;
      position: relative;
      background: #1b37598c;
      border-radius: 5px;
      margin-top: 1vh;
      width: 14.0625vw;
      .titleimg {
        background: url("../assets/images/newMenu/titleimg.png") no-repeat;
        background-size: 100% 100%;
        height: 5vh;
        padding-left: 35px;
        text-align:left;
        display: flex;
        align-items: center;
        .title {
          font-family: "YouSheBiaoTiHei";
          letter-spacing: 3px;
          font-size: 32px;
          @include gradual-text(bottom, #b3e4fe, #f3fafe);
        }
      }
    }
  }
}

.right1 {
  position: relative;
  width: 100%;
  height: 30vh;
  background: url("../assets/images/newMenu/r1bg.png") no-repeat;
  background-size: 100% 100%;
  .title {
    font-family: "YouSheBiaoTiHei";
    letter-spacing: 1px;
    font-size: 18px;
    color: #fff;
    display: flex;
    align-items: center;
  }
  .main {
    display: flex;
    margin-top: 10px;
    justify-content: space-around;
    .rl {
      position: relative;
      background: url("../assets/images/newMenu/rqiu.png") no-repeat;
      background-size: 100% 100%;
      width: 37%;
      height: 23vh;
      .val {
        position: absolute;
        font-size: 20px;
        color: #a2c6e5;
        left: 38%;
        bottom: 10px;
      }
    }
    .rr {
      color: #afb9c1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: 40%;
      div {
        margin: 5px 0;
      }
      .xian {
        border-bottom: 2px solid;
        border-image: linear-gradient(
            90deg,
            rgba(0, 216, 247, 0) 0%,
            #00afed 100%
          )
          2 2 2 2;
      }
      .rr_gl {
        font-size: 16px;
        color: #fff;
      }
      .rr1 {
        text-align: left;
        font-size: 26px;
        @include gradual-text(bottom, #fffae5, #ffc900);
        margin-bottom: 20px;
      }
      .rr2 {
        text-align: left;
        color: #fff;
        padding-bottom: 5px;
        font-size: 24px;
      }
      .rr4 {
        padding-bottom: 5px;
      }
    }
  }
}

.right2 {
  position: relative;
  width: 100%;
  height: 21vh;
  background: url("../assets/images/newMenu/r2bg.png") no-repeat;
  background-size: 100% 100%;
  margin-top: 10px;
  .title {
    font-family: "YouSheBiaoTiHei";
    letter-spacing: 1px;
    font-size: 18px;
    color: #fff;
    display: flex;
    align-items: center;
  }
  .main {
    display: flex;
    justify-content: space-evenly;
    height: 85%;
    align-items: center;
    .item {
      text-align: center;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      height: 60%;
      .icon {
        img {
          width: 70px;
          height: 70px;
        }
      }
      .tit {
        font-size: 14px;
        color: #bdd7e7;
      }
      .value {
        font-size: 14px;
        color: #bdd7e7;
      }
    }
  }
}

.right3 {
  position: relative;
  height: 36.5vh;
  .main {
    display: flex;
    position: absolute;
    color: #658d9e;
    left: 14%;
    z-index: 1;
    .r3b {
      border: 2px #17b99a solid;
      padding: 5px;
      width: 60px;
      border-radius: 3px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 5px;
      color: yellow;
      .heng {
        height: 3px;
        width: 10px;
        background: #17b99a;
        margin-right: 5px;
      }
    }
    .selected {
      background: #085570cc;
      color: #fff;
      border: 2px #158ae3 solid;
    }
  }
}

.middletop {
  position: fixed;
  left: 37%;
  background: url("../assets/images/newMenu/middletop.png") no-repeat;
  background-size: 100% 100%;
  width: 26%;
  height: 8%;
  text-align: center;
  display: flex;
  align-items: center;
  span {
    font-family: "YouSheBiaoTiHei";
    letter-spacing: 1px;
    font-size: 24px;
    font-weight: bold;
  }
  .s1 {
    color: #fff;
    width: 35%;
    letter-spacing: 1px;
    font-weight: normal;
    font-size: 28px;
    padding-left: 10px
  }
  .s2 {
    background-image: linear-gradient(to right, rgb(240, 207, 184), rgb(247, 174, 4));
    color: transparent;
    -webkit-background-clip: text;
    width: 65%;
    display: flex;
    font-size: 24px;
    padding-top: 4px;
    align-items: center;
  }
}

.position_boxs{
  div{
    width: 0.5vw;
    height: 3vh;
    // background: rgba(0,0,0,0.5);
  }
  .CQ01{
    position: fixed;
    left: 42.5vw;
    top: 9.5vh;
  }
  .CQ02{
    position: fixed;
    left: 43.6vw;
    top: 10.5vh;
  }
  .CQ04{
    position: fixed;
    left: 42.5vw;
    top: 12vh;
  }
  .CQ27{
    position: fixed;
    left: 42.5vw;
    top: 23.5vh;
  }
  .CQ25{
    position: fixed;
    left: 44.2vw;
    top: 25vh;
  }
  .CQ23{
    position: fixed;
    left: 42.7vw;
    top: 27vh;
  }
  .CQ31{
    position: fixed;
    left: 41.8vw;
    top: 29vh;
  }
  .CQ29{
    position: fixed;
    left: 42.2vw;
    top: 30vh;
  }
  .CQ21{
    position: fixed;
    left: 41.35vw;
    top: 31.7vh
  }
  .CQ28{
    position: fixed;
    left: 47.8vw;
    top: 23.5vh;
  }
  .CQ26{
    position: fixed;
    left: 48.3vw;
    top: 25vh;
  }
  .CQ24{
    position: fixed;
    left: 47.2vw;
    top: 27vh;
  }
  .CQ32{
    position: fixed;
    left: 48.3vw;
    top: 28.3vh;
  }
  .CQ30{
    position: fixed;
    left: 45.8vw;
    top: 30vh;
  }
  .CQ22{
    position: fixed;
    left: 47.6vw;
    top: 31.7vh;
  }
  
  .Q02{
    position: fixed;
    left: 41.7vw;
    top: 35vh;
    height: 6vh;
  }
  .Q03{
    position: fixed;
    left: 42.35vw;
    top: 35vh;
    height: 6vh;
  }
  .Q04{
    position: fixed;
    left: 43.12vw;
    top: 35vh;
    height: 6vh;
  }
  .Q05{
    position: fixed;
    left: 43.85vw;
    top: 35vh;
    height: 6vh;
  }
  .Q06{
    position: fixed;
    left: 44.48vw;
    top: 35vh;
    height: 6vh;
  }
  .Q13{
    position: fixed;
    left: 46.23vw;
    top: 35vh;
    height: 6vh;
  }
  .Q14{
    position: fixed;
    left: 46.84vw;
    top: 35vh;
    height: 6vh;
  }
  .Q15{
    position: fixed;
    left: 47.6vw;
    top: 35vh;
    height: 6vh;
  }
  .Q16{
    position: fixed;
    left: 48.3vw;
    top: 35vh;
    height: 6vh;
  }
  .Q17{
    position: fixed;
    left: 49vw;
    top: 35vh;
    height: 6vh;
  }
  .Q23{
    position: fixed;
    left: 49vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q18{
    position: fixed;
    left: 50.1vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q19{
    position: fixed;
    left: 50.6vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q20{
    position: fixed;
    left: 51vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q21{
    position: fixed;
    left: 51.5vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q22{
    position: fixed;
    left: 52.05vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q07{
    position: fixed;
    left: 54.55vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q08{
    position: fixed;
    left: 55.05vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q09{
    position: fixed;
    left: 55.53vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q10{
    position: fixed;
    left: 56vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q11{
    position: fixed;
    left: 56.5vw;
    top: 69.6vh;
    height: 6vh;
  }
  .Q12{
    position: fixed;
    left: 57vw;
    top: 69.6vh;
    height: 6vh;
  }
  .CQ33{
    position: fixed;
    left: 49.2vw;
    top: 77.5vh;
  }
  .CQ34{
    position: fixed;
    left: 51vw;
    top: 79vh;
  }
  .CQ35{
    position: fixed;
    left: 50.3vw;
    top: 81vh;
  }
  .CQ36{
    position: fixed;
    left: 49.7vw;
    top: 83vh;
  }
  .CQ37{
    position: fixed;
    left: 49vw;
    top: 85vh;
  }
  .CQ38{
    position: fixed;
    left: 51vw;
    top: 87vh;
  }
  .CQ39{
    position: fixed;
    left: 49.3vw;
    top: 89vh;
  }
  .CQ40{
    position: fixed;
    left: 50.3vw;
    top: 90vh;
  }
  .CQ41{
    position: fixed;
    left: 50vw;
    top: 94vh;
  }
  .CQ07{
    position: fixed;
    left: 52.9vw;
    top: 77.5vh;
  }
  .CQ10{
    position: fixed;
    left: 54.1vw;
    top: 79vh;
  }
  .CQ13{
    position: fixed;
    left: 52.6vw;
    top: 81vh;
  }
  .CQ15{
    position: fixed;
    left: 55vw;
    top: 83vh;
  }
  .CQ17{
    position: fixed;
    left: 54.1vw;
    top: 85vh;
  }
  .CQ19{
    position: fixed;
    left: 53.3vw;
    top: 87vh;
  }
  .CQ08{
    position: fixed;
    left: 58.5vw;
    top: 77.5vh;
  }
  .CQ11{
    position: fixed;
    left: 57.6vw;
    top: 79.3vh;
  }
  .CQ12{
    position: fixed;
    left: 59vw;
    top: 79.2vh;
  }
  .CQ14{
    position: fixed;
    left: 56.3vw;
    top: 81vh;
  }
  .CQ16{
    position: fixed;
    left: 58.54vw;
    top: 83vh;
  }
  .CQ18{
    position: fixed;
    left: 59.1vw;
    top: 85vh;
  }
  .CQ20{
    position: fixed;
    left: 57.55vw;
    top: 88vh;
  }
}
</style>

