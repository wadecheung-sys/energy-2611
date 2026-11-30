<template>
  <div
    class="summary-situation-wrap"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <div class="toprow" v-if="!isshow">
      <div class="leftbox boxbgc">
        <div class="boxtitle">能源概况</div>
        <!-- 边框 -->
        <div class="border_left"></div>
        <div class="border_bottom" style="width: 80%"></div>
        <div class="top_rect1"></div>
        <div class="top_rect2"></div>
        <div class="border_top" style="width: 62%"></div>
        <div class="border_right"></div>
        <div class="tottom_rect1"></div>
        <div class="tottom_rect2"></div>
        <div class="tottom_rect3"></div>
        <!-- 边框 -->
        <div class="total_ep">
          <div class="order_num ep_item">
            <div class="icon"></div>
            <div class="content">
              <div class="num">{{ dataStatistics.target_enery }}<span class="unit">&nbsp;&nbsp;(tce/万吨)</span></div>
              <div class="text">可比综合能耗目标值</div>
            </div>
          </div>
          <div class="real_num ep_item">
            <div class="icon"></div>
            <div class="content">
              <div class="num">{{ dataStatistics.year_compare_enery }}<span class="unit">&nbsp;&nbsp;(tce/万吨)</span></div>
              <div class="text">年度完成可比综合能耗</div>
            </div>
          </div>
        </div>
        <div class="sub_ep">
          <div class="content2">
            <div class="num">{{ dataStatistics.year_throughput }}<span class="unit">&nbsp;&nbsp;(万吨)</span></div>
            <div class="text">年度完成吞吐量</div>
          </div>
          <div class="content2">
            <div class="num">{{ dataStatistics.all_energy }}<span class="unit">&nbsp;&nbsp;(tce)</span></div>
            <div class="text">
              集团能耗总量<br />
              (不含协力单位)
            </div>
          </div>
          <div class="content2">
            <div class="num">{{ dataStatistics.month_compare_enery }}<span class="unit">&nbsp;&nbsp;(tce/万吨)</span></div>
            <div class="text">当月可比综合能耗</div>
          </div>
          <div class="content2" style="margin-top:10px">
            <div class="num">{{ dataStatistics.average_enery }}<span class="unit">&nbsp;&nbsp;(tce/万吨)</span></div>
            <div class="text">
              年度完成万吨吞吐量<br />
              综合能耗
            </div>
          </div>
          <div class="content2" style="margin-top:10px">
            <div class="num">{{ dataStatistics.month_average_enery }}<span class="unit">&nbsp;&nbsp;(tce/万吨)</span></div>
            <div class="text">
              单月万吨吞吐量<br />
              综合能耗
            </div>
          </div>
          <div class="content2" style="margin-top:10px">
            <div class="num">{{ dataStatistics.keynote_device }}<span class="unit">&nbsp;&nbsp;(台)</span></div>
            <div class="text">设备数量</div>
          </div>
        </div>
        <div class="year_ep">
          <div class="item">
            <div class="lefttext">
              全年用电量： <span class="num">{{ epdata.elec }}kwh</span>
            </div>
            <div class="righttext">
              同比:&nbsp;&nbsp;<span class="num">{{ consumePower.ep_year_on_year }}%</span>
            </div>
          </div>
          <div class="item">
            <div class="lefttext">
              全年用水量： <span class="num">{{ epdata.water }}t</span>
            </div>
            <div class="righttext">
              同比:&nbsp;&nbsp;<span class="num">{{ consumePower.qf_year_on_year }}%</span>
            </div>
          </div>
          <div class="item">
            <div class="lefttext">
              全年用气量： <span class="num">{{ epdata.gas }}m³</span>
            </div>
            <div class="righttext">
              同比:&nbsp;&nbsp;<span class="num">{{ consumePower.gqf_year_on_year }}%</span>
            </div>
          </div>
          <div class="item">
            <div class="lefttext">
              全年用柴油量： <span class="num">{{ epdata.derv_oil }}L</span>
            </div>
            <div class="righttext">
              同比:&nbsp;&nbsp;<span class="num">{{ consumePower.derv_year_on_year }}%</span>
            </div>
          </div>
          <div class="item">
            <div class="lefttext">
              全年用汽油量： <span class="num">{{ epdata.gas_oil }}L</span>
            </div>
            <div class="righttext">
              同比:&nbsp;&nbsp;<span class="num">{{ consumePower.gasoline_year_on_year }}%</span>
            </div>
          </div>
        </div>
      </div>
      <div class="centerbox boxbgc">
        <div class="boxtitle">能耗饼图</div>
        <!-- 边框 -->
        <div class="border_left"></div>
        <div class="border_bottom"></div>
        <div class="top_rect1"></div>
        <div class="top_rect2"></div>
        <div class="border_top"></div>
        <div class="border_right"></div>
        <div class="tottom_rect1"></div>
        <div class="tottom_rect2"></div>
        <div class="tottom_rect3"></div>
        <!-- 边框 -->
        <div class="text1">当月能耗占比</div>
        <div class="text2">全年能耗占比</div>
        <div class="piechart1">
          <linegraph
            :id="'ring'"
            ref="ringChart"
            :data="option1"
            style="width: 100%; height: 300px;margin-top: 8%;"
          ></linegraph>
        </div>
        <div class="piechart2">
          <linegraph
            :id="'ring2'"
            ref="ringChart2"
            :data="option2"
            style="width: 100%; height: 300px;margin-top: 8%;"
          ></linegraph>
        </div>

        2
      </div>
      <div class="rightbox boxbgc">
        <div class="boxtitle">考核情况</div>
        <!-- 边框 -->
        <div class="border_left"></div>
        <div class="border_bottom" style="width: 80%"></div>
        <div class="top_rect1"></div>
        <div class="top_rect2"></div>
        <div class="border_top" style="width: 62%"></div>
        <div class="border_right"></div>
        <div class="tottom_rect1"></div>
        <div class="tottom_rect2"></div>
        <div class="tottom_rect3"></div>
        <!-- 边框 -->
        <div class="waterchart">
          <div class="box-item">
             <div class="text"><span>达标公司占比</span></div>
            <!-- <div class="outer"> -->
              <div class="chart" id="chart"></div>
              <div class="wrapper">
                <div class="inner">
                  <div class="btm">
                    <p>平均能耗月计划值：<span>{{examData.target}}(kwh/万吨)</span></p>
                    <!-- <p>实际值：<span>13200Kwh</span></p> -->
                  </div>
                </div>
              </div>
            <!-- </div> -->
            
          </div>
        </div>
        <div class="table">
          <div class="title">
            <div class="item" style="width:10%">排名</div>
            <div class="item">公司/部门</div>
            <div class="item">当月用电量(kwh)</div>
            <div class="item">平均能耗(kwh/万吨)</div>
          </div>
          <div class="content">
            <div class="row" v-for="item in tableData">
              <!-- amount: 0
per_population: "-"
rank: 4
text: "二公司" -->
              <div class="item" style="width:10%">{{ item.rank }}</div>
              <div class="item">{{ item.text }}</div>
              <div class="item">{{ item.amount }}</div>
              <div class="item" :class="item.per_population<examData.target?'white':'red'">{{ item.per_population }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="bottomrow" v-if="!isshow">
      <div class="leftbox boxbgc">
        <div class="boxtitle">能流图</div>
        <!-- 边框 -->
        <div class="border_left"></div>
        <div class="border_bottom"></div>
        <div class="top_rect1"></div>
        <div class="top_rect2"></div>
        <div class="border_top"></div>
        <div class="border_right"></div>
        <div class="tottom_rect1"></div>
        <div class="tottom_rect2"></div>
        <div class="tottom_rect3"></div>
        <div class="btn" @click="openBig"></div>
        <!-- 边框 -->
        <!-- <div id="myDiagramDiv"
     style="width:800px; height:350px;"></div> -->
        <div class="myCanvasbox">
          <!-- <canvas style="width:800px;" id="myCanvas" width="1100" height="850"></canvas> -->
          <div id="container"></div>
        </div>

        <!-- <img  id="flow"  src="@/assets/images/summarySituation/energyflow.png"  alt=""> -->
      </div>
      <div class="rightbox boxbgc">
        <div class="boxtitle">累计用能曲线</div>
        <!-- 边框 -->
        <div class="border_left"></div>
        <div class="border_bottom"></div>
        <div class="top_rect1" style="left: 146px"></div>
        <div class="top_rect2" style="left: 170px"></div>
        <div class="border_top" style="width: 72%"></div>
        <div class="border_right"></div>
        <div class="tottom_rect1"></div>
        <div class="tottom_rect2"></div>
        <div class="tottom_rect3"></div>
        <!-- 边框 -->
        <div class="buttonGroup">
          <template v-for="items in munslist2">
            <span
              :class="items.id == munsid2 ? 'select' : ''"
              @click="munsClick2(items.id)"
              >{{ items.title }}</span
            >
          </template>
        </div>
        <linegraph
          :id="'linegraph'"
          :data="option"
          style="width: 100%; height: 330px"
        ></linegraph>
      </div>
    </div>
    <div class="fllscreenBox" v-if="isshow">
      <div class="rightbox boxbgc">
        <div class="boxtitle">能流图</div>
        <!-- 边框 -->
        <div class="border_left"></div>
        <div class="border_bottom" style="width: 93%"></div>
        <div class="top_rect1"></div>
        <div class="top_rect2"></div>
        <div class="border_top" style="width: 88%"></div>
        <div class="border_right"></div>
        <div class="tottom_rect1"></div>
        <div class="tottom_rect2"></div>
        <div class="tottom_rect3"></div>
        <div class="btn" @click="openBig"></div>
        <!-- 边框 -->
        <div class="button" @click="exitFn"></div>
        <!-- <div id="Diagramfullscreen"
     style="width:1400px; height:720px;"></div> -->
        <!-- <canvas id="myCanvas" width="1100" height="850"></canvas> -->
        <div id="container"></div>
      </div>
    </div>
  </div>
</template>

<script>
// 在export之前
// const MAKE = go.GraphObject.make; // 声明个全局的常量MAKE，用来“创造”所需图像配置
import linegraph from "@/components/linegraph.vue";
export default {
  name: "summarySituation",
  components: {
    linegraph,
  },
  data() {
    let _this = this;
    return {
      offSet: 0,
      isshow: false,
      loadLock: false,
      consumePower: "",
      epdata: "",
      bjglCakeText: "20",
      tableKing: "",
      unit:[],
      myChart: null,
      ringCharts: null,
      dataStatistics: "",
      examData:{
          qualified:'--',
          target:'--'
        },
      tableData: [],
      stage: null,
      munslist: [
        {
          id: 0,
          title: "总",
        },
        {
          id: 1,
          title: "电",
        },
        {
          id: 2,
          title: "水",
        },
        {
          id: 4,
          title: "油",
        },
        {
          id: 3,
          title: "气",
        },
      ],
      munsid: 1,
      munslist2: [
        {
          id: 0,
          title: "总体",
        },
        {
          id: 1,
          title: "电",
        },
        {
          id: 2,
          title: "水",
        },
        {
          id: 4,
          title: "油",
        },
        {
          id: 3,
          title: "气",
        },
      ],
      munsid2: 0,
      //46  26 26
      option: {
        title: [
          {
            text: "(万kWh)",
            top: "2%",
            left: "4%",
            textStyle: {
              color: "#FFFFFF",
              fontWeight: "normal",
              fontSize: 14,
            },
          },
        ],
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
        },
        legend: {
          x: "center",
          y: "86%",
          data: ["上年用电量", "当年用电量", "同比增长率"],
          textStyle: {
            //图例文字的样式
            color: "#fff",
            fontSize: 14,
          },
          icon: "circle", //设置形状
          itemWidth: 6, // 设置宽度
          itemHeight: 6, // 设置高度
        },
        xAxis: [
          {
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
              show: false,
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
          },
        ],
        yAxis: [
          {
            type: "value",
            name: "",
            // min: 0,
            // max: 1600,
            // interval: 200,
            axisLabel: {
              formatter: "{value}",
            },
            axisLine: {
              show: false,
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
          },
          {
            type: "value",
            name: "(%)",
            // min: 0,
            // max: 100,
            // interval: 25,
            axisLabel: {
              formatter: "{value} ",
            },
            axisLine: {
              show: false,
              lineStyle: {
                color: "#fff",
                fontSize: 10,
              },
            },
          },
        ],
        grid: {
          x: 30,
          y: 36,
          left: "2%",
          right: "2%",
          bottom: "15%",
          containLabel: true,
        },
        series: [
          {
            name: "上年用电量",
            type: "line",
            smooth: true,
            barWidth: 10,
            // data: [200.0, 140.9, 70.0, 203.2, 25.6, 76.7],
            data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            itemStyle: {
              emphasis: {
                barBorderRadius: 30,
              },
              normal: {
                barBorderRadius: [10, 10, 10, 10],
                label: {
                  show: false, //是否展示
                },
                color: "#49B3F0",
              },
            },
          },
          {
            name: "当年用电量",
            type: "bar",
            // data: [128.6, 50.9, 190.0, 26.4, 280.7, 70.7],
            data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            barWidth: 10,
            itemStyle: {
              emphasis: {
                barBorderRadius: 30,
              },
              normal: {
                barBorderRadius: [10, 10, 10, 10],
                label: {
                  show: false, //是否展示
                },
                color: "#FD6C91",
              },
            },
          },
          {
            name: "同比增长率",
            type: "line",
            yAxisIndex: 1,
            // data: [2.0, 2.2, 3.3, 4.5, 6.3, 10.2],
            data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            itemStyle: {
              color: "#fff",
            },
          },
        ],
      },
      pieDataArr1: [],
      pieDataArr2: [],
      option2: {
        tooltip: {
          trigger: "item",
          formatter: function (param) {
            return param.name + ":" + _this.pieDataArr2[param.dataIndex];
          },
        },
        legend: {
          x: "center",
          y: "94%",
          data: ["电", "水", "气", "油"],
          textStyle: {
            //图例文字的样式
            color: "#fff",
            fontSize: 14,
          },
          icon: "circle", //设置形状
          itemWidth: 6, // 设置宽度
          itemHeight: 6, // 设置高度
        },
        grid: {
          x: 50,
          y: 0,
        },
        series: [
          {
            name: "",
            type: "pie",
            radius: ["42%", "66%"],
            right:'1%',
            top:'10%',
            avoidLabelOverlap: true,
            label: {
              formatter: "{c}\n{per|{d}%}",
              rich: {},
              show: true,
            },
            emphasis: {
              label: {
                show: true,
                fontSize: "10",
                fontWeight: "bold",
                color: "#fff",
              },
            },
            data: [
              {
                value: 23,
                name: "电",
                itemStyle: {
                  color: "#49B3F0",
                },
                labelLine: {
                  show: true,
                },
                label: {
                  formatter: "0tce\n{per|{d}%}",
                },
              },
              {
                value: 2,
                name: "水",
                itemStyle: {
                  color: "#FF8B0D",
                },
                labelLine: {
                  show: true,
                },
                label: {
                  formatter: "0tce\n{per|{d}%}",
                },
              },
              {
                value: 2,
                name: "气",
                itemStyle: {
                  color: "#fd6581",
                },
                labelLine: {
                  show: true,
                },
                label: {
                  formatter: "0tce\n{per|{d}%}",
                },
              },
              {
                value: 4,
                name: "油",
                itemStyle: {
                  color: "#1FBC2A",
                },
                label: {
                  formatter: "0tce\n{per|{d}%}",
                  show: true,
                },
                labelLine: {
                  show: true,
                },
              },
            ],
          },
        ],
      },
      option1: {
        tooltip: {
          trigger: "item",
          formatter: function (param) {
            return param.name + ":" + _this.pieDataArr1[param.dataIndex];
          },
        },
        legend: {
          x: "center",
          y: "94%",
          data: ["电", "水", "气", "油"],
          textStyle: {
            //图例文字的样式
            color: "#fff",
            fontSize: 14,
          },
          icon: "circle", //设置形状
          itemWidth: 6, // 设置宽度
          itemHeight: 6, // 设置高度
        },
        grid: {
          x: 50,
          y: 0,
        },
        series: [
          {
            name: "",
            type: "pie",
            radius: ["42%", "66%"],
            
            left:'1%',
            top:'10%',
            avoidLabelOverlap: true,
            label: {
              formatter: "{c}\n{per|{d}%}",
              rich: {},
              show: true,
            },
            emphasis: {
              label: {
                show: true,
                fontSize: "10",
                fontWeight: "bold",
                color: "#fff",
              },
            },
            data: [
              {
                value: 23,
                name: "电",
                itemStyle: {
                  color: "#49B3F0",
                },
                labelLine: {
                  show: true,
                },
                label: {
                  formatter: "0tce\n{per|{d}%}",
                },
              },
              {
                value: 2,
                name: "水",
                itemStyle: {
                  color: "#FF8B0D",
                },
                labelLine: {
                  show: true,
                },
                label: {
                  formatter: "0tce\n{per|{d}%}",
                },
              },
              {
                value: 2,
                name: "气",
                itemStyle: {
                  color: "#fd6581",
                },
                labelLine: {
                  show: true,
                },
                label: {
                  formatter: "0tce\n{per|{d}%}",
                },
              },
              {
                value: 4,
                name: "油",
                itemStyle: {
                  color: "#1FBC2A",
                },
                label: {
                  formatter: "0tce\n{per|{d}%}",
                  show: true,
                },
                labelLine: {
                  show: true,
                },
              },
            ],
          },
        ],
      },
    };
  },

  mounted() {
    //  this.demo("myDiagramDiv")
    this.drawCanvas();
    this.init();
    this.ranking();
    
  },
  methods: {
    drawCanvas() {
      let ctx = "";
      this.rectList = [
        [
          ctx,
          50,
          50,
          80,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "电力",
          },
          15,
        ],
        [
          ctx,
          50,
          350,
          80,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "水",
          },
          15,
        ],
        [
          ctx,
          50,
          450,
          80,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "柴油",
          },
          15,
        ],
        [
          ctx,
          50,
          800,
          80,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "天然气",
          },
          15,
        ],

        [
          ctx,
          200,
          50,
          80,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "变电所",
          },
          15,
        ],
        [
          ctx,
          400,
          50,
          120,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "专业煤炭码头公司",
          },
          15,
        ],
        [
          ctx,
          400,
          100,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "集装箱码头公司",
          },
          15,
        ],
        [
          ctx,
          400,
          300,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "集装箱公司",
          },
          15,
        ],
        [
          ctx,
          400,
          350,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "煤炭公司",
          },
          15,
        ],
        [
          ctx,
          400,
          400,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "第一港皋公司",
          },
          15,
        ],
        [
          ctx,
          400,
          450,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "第二港皋公司",
          },
          15,
        ],
        [
          ctx,
          400,
          500,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "第三港皋公司",
          },
          15,
        ],
        [
          ctx,
          400,
          550,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "液化公司",
          },
          15,
        ],
        [
          ctx,
          400,
          600,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "铁路公司",
          },
          15,
        ],
        [
          ctx,
          400,
          650,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "拖轮公司",
          },
          15,
        ],
        [
          ctx,
          400,
          700,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "协力单位",
          },
          15,
        ],
        [
          ctx,
          400,
          750,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "综合办公楼",
          },
          15,
        ],
        [
          ctx,
          400,
          800,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "唐山港大厦",
          },
          15,
        ],

        [
          ctx,
          650,
          50,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "装卸生产",
          },
          15,
        ],
        [
          ctx,
          650,
          100,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "装卸生产",
          },
          15,
        ],
        [
          ctx,
          650,
          150,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "现场照明",
          },
          15,
        ],
        [
          ctx,
          650,
          200,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "堆场喷淋",
          },
          15,
        ],
        [
          ctx,
          650,
          250,
          120,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "办公生活及其他",
          },
          15,
        ],
        [
          ctx,
          650,
          300,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "装卸生产",
          },
          15,
        ],
        [
          ctx,
          650,
          350,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "装卸生产",
          },
          15,
        ],
        [
          ctx,
          650,
          400,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "现场照明",
          },
          15,
        ],
        [
          ctx,
          650,
          450,
          120,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "办公生活及其他",
          },
          15,
        ],
        [
          ctx,
          650,
          500,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "堆场喷淋",
          },
          15,
        ],
        [
          ctx,
          650,
          550,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "生产及办公",
          },
          15,
        ],
        [
          ctx,
          650,
          600,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "生产及办公",
          },
          15,
        ],
        [
          ctx,
          650,
          650,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "拖轮作业",
          },
          15,
        ],
        [
          ctx,
          650,
          700,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "装卸作业",
          },
          15,
        ],
        [
          ctx,
          650,
          750,
          120,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "办公生活及其他",
          },
          15,
        ],
        [
          ctx,
          650,
          800,
          100,
          30,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "中央空调",
          },
          15,
        ],
        [
          ctx,
          950,
          1,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "翻船机",
          },
          8,
        ],
        [
          ctx,
          950,
          30,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "装船机",
          },
          8,
        ],
        [
          ctx,
          950,
          60,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "卸船机",
          },
          8,
        ],
        [
          ctx,
          950,
          90,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "堆取料机",
          },
          8,
        ],
        [
          ctx,
          950,
          120,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "装车机",
          },
          8,
        ],
        [
          ctx,
          950,
          150,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "高杆灯",
          },
          8,
        ],
        [
          ctx,
          950,
          180,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "喷淋设备",
          },
          8,
        ],
        [
          ctx,
          950,
          210,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "其它设备",
          },
          8,
        ],
        [
          ctx,
          950,
          250,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "岸桥",
          },
          8,
        ],
        [
          ctx,
          950,
          305,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "场桥",
          },
          8,
        ],
        [
          ctx,
          950,
          355,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "门机",
          },
          8,
        ],
        [
          ctx,
          950,
          405,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "高杆灯",
          },
          8,
        ],
        [
          ctx,
          950,
          455,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "其他设备",
          },
          8,
        ],
        [
          ctx,
          950,
          505,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "喷淋设备",
          },
          8,
        ],
        [
          ctx,
          950,
          555,
          120,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "生产及办公设备",
          },
          8,
        ],
        [
          ctx,
          950,
          605,
          120,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "生产及办公设备",
          },
          8,
        ],
        [
          ctx,
          950,
          655,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "拖轮",
          },
          8,
        ],
        [
          ctx,
          950,
          705,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "装卸设备",
          },
          8,
        ],

        [
          ctx,
          950,
          755,
          100,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "其它设备",
          },
          8,
        ],
        [
          ctx,
          950,
          805,
          150,
          20,
          {
            color: {
              // bgColor:'#fff',
              borderColor: "#fff",
            },
            text: "直燃式溴化锂机组",
          },
          8,
        ],
      ];
      this.lineData = [
        // 电力到变电所
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 130, y: 65 },
          lineTo1: { x: 200, y: 65 },
          lineTo2: { x: 200, y: 65 },
          lineTo3: { x: 200, y: 65 },
        },
        // 变电所到专业煤炭公司
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 280, y: 65 },
          lineTo1: { x: 400, y: 65 },
          lineTo2: { x: 400, y: 65 },
          lineTo3: { x: 400, y: 65 },
        },
        // 变电所到矿石码头
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 115 },
          lineTo1: { x: 400, y:115 },
          lineTo2: { x: 400, y: 115 },
          lineTo3: { x: 400, y: 115 },
        },
        // 变电所到集装箱公司
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 315 },
          lineTo1: { x: 400, y:315 },
          lineTo2: { x: 400, y: 315 },
          lineTo3: { x: 400, y: 315 },
        },
        // 变电所到煤炭公司
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 365 },
          lineTo1: { x: 400, y:365 },
          lineTo2: { x: 400, y: 365 },
          lineTo3: { x: 400, y: 365 },
        },
        // 变电所到第一
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 415 },
          lineTo1: { x: 400, y:415 },
          lineTo2: { x: 400, y: 415 },
          lineTo3: { x: 400, y: 415 },
        },
        // 变电所到第二
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 465 },
          lineTo1: { x: 400, y:465 },
          lineTo2: { x: 400, y: 465 },
          lineTo3: { x: 400, y: 465 },
        },
        // 变电所到第三
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 515 },
          lineTo1: { x: 400, y:515 },
          lineTo2: { x: 400, y: 515 },
          lineTo3: { x: 400, y: 515 },
        },
        // 变电所到液化
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 565 },
          lineTo1: { x: 400, y:565 },
          lineTo2: { x: 400, y: 565 },
          lineTo3: { x: 400, y: 565 },
        },
        // 变电所到铁路
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 615 },
          lineTo1: { x: 400, y:615 },
          lineTo2: { x: 400, y: 615 },
          lineTo3: { x: 400, y: 615 },
        },
        // 变电所到拖轮
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 665 },
          lineTo1: { x: 400, y:665 },
          lineTo2: { x: 400, y: 665 },
          lineTo3: { x: 400, y: 665 },
        },
        // 变电所到协力
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 715 },
          lineTo1: { x: 400, y:715 },
          lineTo2: { x: 400, y: 715 },
          lineTo3: { x: 400, y: 715 },
        },
        // 变电所到综合办公楼
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 320, y: 765 },
          lineTo1: { x: 400, y:765 },
          lineTo2: { x: 400, y: 765 },
          lineTo3: { x: 400, y: 765 },
        },
        // 变电所到唐山港大厦
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 280, y: 65 },
          lineTo1: { x: 320, y: 65 },
          lineTo2: { x: 320, y: 815 },
          lineTo3: { x: 400, y: 815 },
        },

        // 水到专煤
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 130, y: 365 },
          lineTo1: { x: 300, y: 365 },
          lineTo2: { x: 300, y: 65 },
          lineTo3: { x: 400, y: 65 },
        },
        // 水到矿石码头
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 115 },
          lineTo1: { x: 400, y: 115 },
          lineTo2: { x: 400, y: 115 },
          lineTo3: { x: 400, y: 115 },
        },
        // 水到集装箱
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 315 },
          lineTo1: { x: 400, y: 315 },
          lineTo2: { x: 400, y: 315 },
          lineTo3: { x: 400, y: 315 },
        },
        // 水到煤炭
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 365 },
          lineTo1: { x: 400, y: 365 },
          lineTo2: { x: 400, y: 365 },
          lineTo3: { x: 400, y: 365 },
        },
        // 水到第一
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 415 },
          lineTo1: { x: 400, y: 415 },
          lineTo2: { x: 400, y: 415 },
          lineTo3: { x: 400, y: 415 },
        },
        // 水到第二
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 465 },
          lineTo1: { x: 400, y: 465 },
          lineTo2: { x: 400, y: 465 },
          lineTo3: { x: 400, y: 465 },
        },
        // 水到第三
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 515 },
          lineTo1: { x: 400, y: 515 },
          lineTo2: { x: 400, y: 515 },
          lineTo3: { x: 400, y: 515 },
        },
        // 水到液化
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 565 },
          lineTo1: { x: 400, y: 565 },
          lineTo2: { x: 400, y: 565 },
          lineTo3: { x: 400, y: 565 },
        },
        // 水到铁路
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 615 },
          lineTo1: { x: 400, y: 615 },
          lineTo2: { x: 400, y: 615 },
          lineTo3: { x: 400, y: 615 },
        },
        // 水到拖轮
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 665 },
          lineTo1: { x: 400, y: 665 },
          lineTo2: { x: 400, y: 665 },
          lineTo3: { x: 400, y: 665 },
        },
        // 水到协力
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 715 },
          lineTo1: { x: 400, y: 715 },
          lineTo2: { x: 400, y: 715 },
          lineTo3: { x: 400, y: 715 },
        },
        // 水到综合办公楼
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 765 },
          lineTo1: { x: 400, y: 765 },
          lineTo2: { x: 400, y: 765 },
          lineTo3: { x: 400, y: 765 },
        },
        // 水到唐山港大厦
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 300, y: 365 },
          lineTo1: { x: 300, y: 815 },
          lineTo2: { x: 400, y: 815 },
          lineTo3: { x: 400, y: 815 },
        },
        // 柴油到专煤
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 130, y: 465 },
          lineTo1: { x: 340, y: 465 },
          lineTo2: { x: 340, y: 65 },
          lineTo3: { x: 400, y: 65 },
        },
        // 柴油到矿石码头
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 115 },
          lineTo1: { x: 400, y: 115 },
          lineTo2: { x: 400, y: 115 },
          lineTo3: { x: 400, y: 115 },
        },
        // 柴油到煤炭
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 365 },
          lineTo1: { x: 400, y: 365 },
          lineTo2: { x: 400, y: 365 },
          lineTo3: { x: 400, y: 365 },
        },
        // 柴油到第一
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 415 },
          lineTo1: { x: 400, y: 415 },
          lineTo2: { x: 400, y: 415 },
          lineTo3: { x: 400, y: 415 },
        },
        // 柴油到第二
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 465 },
          lineTo1: { x: 400, y: 465 },
          lineTo2: { x: 400, y: 465 },
          lineTo3: { x: 400, y: 465 },
        },
        // 柴油到第三
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 515 },
          lineTo1: { x: 400, y: 515 },
          lineTo2: { x: 400, y: 515 },
          lineTo3: { x: 400, y: 515 },
        },
        // 柴油到液化
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 565 },
          lineTo1: { x: 400, y: 565 },
          lineTo2: { x: 400, y: 565 },
          lineTo3: { x: 400, y: 565 },
        },
        // 柴油到铁路
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 615 },
          lineTo1: { x: 400, y: 615 },
          lineTo2: { x: 400, y: 615 },
          lineTo3: { x: 400, y: 615 },
        },
        // 柴油到拖轮
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 665 },
          lineTo1: { x: 400, y: 665 },
          lineTo2: { x: 400, y: 665 },
          lineTo3: { x: 400, y: 665 },
        },
        // // 柴油到协力
        // {
        //   type: "oil",
        //   color: "rgba(255,255,0,0.6)",
        //   moveTo: { x: 340, y: 715 },
        //   lineTo1: { x: 400, y: 715 },
        //   lineTo2: { x: 400, y: 715 },
        //   lineTo3: { x: 400, y: 715 },
        // },

        // 柴油到协力
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 340, y: 465 },
          lineTo1: { x: 340, y: 715 },
          lineTo2: { x: 400, y: 715 },
          lineTo3: { x: 400, y: 715 },
        },

        // 天然气到唐山港
        {
          type: "gas",
          color: "rgba(0,255,0,0.6)",
          moveTo: { x: 130, y: 815 },
          lineTo1: { x: 400, y: 815 },
          lineTo2: { x: 400, y: 815 },
          lineTo3: { x: 400, y: 815 },
        },
        // 专煤到装卸生产1
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 520, y: 65 },
          lineTo1: { x: 650, y: 65 },
          lineTo2: { x: 650, y: 65 },
          lineTo3: { x: 650, y: 65 },
        },
        // 专煤到办公生活
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 620, y: 65 },
          lineTo1: { x: 620, y: 265 },
          lineTo2: { x: 650, y: 265 },
          lineTo3: { x: 650, y: 265 },
        },
        //矿石到装卸生产2
        {
          type: "elec",
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 115 },
          lineTo1: { x: 650, y: 115 },
          lineTo2: { x: 650, y: 115 },
          lineTo3: { x: 650, y: 115 },
        },
        //矿石到现场照明
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 550, y: 165 },
          lineTo1: { x: 650, y: 165 },
          lineTo2: { x: 650, y: 165 },
          lineTo3: { x: 650, y: 165 },
        },
        //矿石到现场照明
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 550, y: 115 },
          lineTo1: { x: 550, y: 265 },
          lineTo2: { x: 650, y: 265 },
          lineTo3: { x: 650, y: 265 },
        },
        //专煤到堆场喷淋
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 520, y: 65 },
          lineTo1: { x: 600, y: 65 },
          lineTo2: { x: 600, y: 215 },
          lineTo3: { x: 650, y: 215 },
        },
        //矿石到堆场喷淋
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 500, y: 115 },
          lineTo1: { x: 600, y: 115 },
          lineTo2: { x: 600, y: 115 },
          lineTo3: { x: 600, y: 115 },
        },
        //堆场喷淋到喷淋设备
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 750, y: 215 },
          lineTo1: { x: 800, y: 215 },
          lineTo2: { x: 800, y: 190 },
          lineTo3: { x: 950, y: 190 },
        },
        //集装箱到装卸生产
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 315 },
          lineTo1: { x: 650, y: 315 },
          lineTo2: { x: 650, y: 315 },
          lineTo3: { x: 650, y: 315 },
        },
        //煤炭公司到装卸生产
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 365 },
          lineTo1: { x: 650, y: 365 },
          lineTo2: { x: 650, y: 365 },
          lineTo3: { x: 650, y: 365 },
        },
        //煤炭公司到堆场喷淋
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 500, y: 365 },
          lineTo1: { x: 600, y: 365 },
          lineTo2: { x: 600, y: 515 },
          lineTo3: { x: 650, y: 515 },
        },
        //第一公司到堆场喷淋
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 500, y: 415 },
          lineTo1: { x: 600, y: 415 },
          lineTo2: { x: 600, y: 415 },
          lineTo3: { x: 600, y: 415 },
        },
        //第二公司到堆场喷淋
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 500, y: 465 },
          lineTo1: { x: 600, y: 465 },
          lineTo2: { x: 600, y: 465 },
          lineTo3: { x: 600, y: 465 },
        },
        //第二公司到堆场喷淋
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 500, y: 515 },
          lineTo1: { x: 600, y: 515 },
          lineTo2: { x: 600, y: 515 },
          lineTo3: { x: 600, y: 515 },
        },
        //第一港皋公司到现场照明
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 415 },
          lineTo1: { x: 650, y: 415 },
          lineTo2: { x: 650, y: 415 },
          lineTo3: { x: 650, y: 415 },
        },
        //第二港皋公司到办公生活
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 465 },
          lineTo1: { x: 650, y: 465 },
          lineTo2: { x: 650, y: 465 },
          lineTo3: { x: 650, y: 465 },
        },
        //第三港皋公司到装卸生产
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 515 },
          lineTo1: { x: 620, y: 515 },
          lineTo2: { x: 620, y: 315 },
          lineTo3: { x: 650, y: 315 },
        },
        //液化到生产办公
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 565 },
          lineTo1: { x: 650, y: 565 },
          lineTo2: { x: 650, y: 565 },
          lineTo3: { x: 650, y: 565 },
        },
        //铁路到生产办公
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 615 },
          lineTo1: { x: 650, y: 615 },
          lineTo2: { x: 650, y: 615 },
          lineTo3: { x: 650, y: 615 },
        },
        //托轮到拖轮作业
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 500, y: 665 },
          lineTo1: { x: 650, y: 665 },
          lineTo2: { x: 650, y: 665 },
          lineTo3: { x: 650, y: 665 },
        },
        //协力到装卸作业
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 715 },
          lineTo1: { x: 650, y: 715 },
          lineTo2: { x: 650, y: 715 },
          lineTo3: { x: 650, y: 715 },
        },
        //综合办公楼到办公生活
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 765 },
          lineTo1: { x: 650, y: 765 },
          lineTo2: { x: 650, y: 765 },
          lineTo3: { x: 650, y: 765 },
        },
        //唐山港大厦到办公生活
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 500, y: 815 },
          lineTo1: { x: 620, y: 815 },
          lineTo2: { x: 620, y: 765 },
          lineTo3: { x: 650, y: 765 },
        },
                //综合办公楼到办公生活
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 500, y: 765 },
          lineTo1: { x: 650, y: 765 },
          lineTo2: { x: 650, y: 765 },
          lineTo3: { x: 650, y: 765 },
        },
        //唐山港大厦到办公生活
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 500, y: 815 },
          lineTo1: { x: 620, y: 815 },
          lineTo2: { x: 620, y: 765 },
          lineTo3: { x: 650, y: 765 },
        },
        //唐山港大厦到中央空调
        {
          type: "gas",
          color: "rgba(0,255,0,0.6)",
          moveTo: { x: 500, y: 815 },
          lineTo1: { x: 650, y: 815 },
          lineTo2: { x: 650, y: 815 },
          lineTo3: { x: 650, y: 815 },
        },
        //装卸生产到翻船机
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 920, y: 65 },
          lineTo1: { x: 920, y: 16 },
          lineTo2: { x: 950, y: 16 },
          lineTo3: { x: 950, y: 16 },
        },
        //装卸生产到装船机
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 920, y: 46 },
          lineTo1: { x: 950, y: 46 },
          lineTo2: { x: 950, y: 46 },
          lineTo3: { x: 950, y: 46 },
        },
        //装卸生产到卸船机
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 65 },
          lineTo1: { x: 950, y: 65 },
          lineTo2: { x: 950, y: 65 },
          lineTo3: { x: 950, y: 65 },
        },
        //装卸生产到堆取料机
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 120 },
          lineTo1: { x: 920, y: 120 },
          lineTo2: { x: 920, y: 100 },
          lineTo3: { x: 950, y: 100 },
        },
        //装卸生产到装车机
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 920, y: 130 },
          lineTo1: { x: 950, y: 130 },
          lineTo2: { x: 950, y: 130 },
          lineTo3: { x: 950, y: 130 },
        },
        //装卸生产到场桥
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 920, y: 315 },
          lineTo1: { x: 950, y: 315 },
          lineTo2: { x: 950, y: 315 },
          lineTo3: { x: 950, y: 315 },
        },
        //装卸生产到门机
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 920, y: 115 },
          lineTo1: { x: 920, y: 365 },
          lineTo2: { x: 920, y: 365 },
          lineTo3: { x: 950, y: 365 },
        },
        //现场照明到高杆灯
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 165 },
          lineTo1: { x: 950, y: 165 },
          lineTo2: { x: 950, y: 160 },
          lineTo3: { x: 950, y: 160 },
        },
        //办公生活到其它设备
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 770, y: 265 },
          lineTo1: { x: 850, y: 265 },
          lineTo2: { x: 850, y: 220 },
          lineTo3: { x: 950, y: 220 },
        },
        //装卸生产到岸桥
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 920, y: 315 },
          lineTo1: { x: 920, y: 260 },
          lineTo2: { x: 950, y: 260 },
          lineTo3: { x: 950, y: 260 },
        },
        //装卸生产到场桥
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 315 },
          lineTo1: { x: 950, y: 315 },
          lineTo2: { x: 950, y: 315 },
          lineTo3: { x: 950, y: 315 },
        },
        //装卸生产到门机
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 365 },
          lineTo1: { x: 950, y: 365 },
          lineTo2: { x: 950, y: 365 },
          lineTo3: { x: 950, y: 365 },
        },
        //装卸生产到高杆灯??
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 415 },
          lineTo1: { x: 950, y: 415 },
          lineTo2: { x: 950, y: 415 },
          lineTo3: { x: 950, y: 415 },
        },
        //装卸生产到其他设备??
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 770, y: 465 },
          lineTo1: { x: 950, y: 465 },
          lineTo2: { x: 950, y: 465 },
          lineTo3: { x: 950, y: 465 },
        },
        //装卸生产到喷淋
        {
          type: "water",
          color: "rgba(0,0,255,0.6)",
          moveTo: { x: 750, y: 515 },
          lineTo1: { x: 950, y: 515 },
          lineTo2: { x: 950, y: 515 },
          lineTo3: { x: 950, y: 515 },
        },
        //装卸生产到生产办公
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 565 },
          lineTo1: { x: 950, y: 565 },
          lineTo2: { x: 950, y: 565 },
          lineTo3: { x: 950, y: 565 },
        },
        //装卸生产到生产办公
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 615 },
          lineTo1: { x: 950, y: 615 },
          lineTo2: { x: 950, y: 615 },
          lineTo3: { x: 950, y: 615 },
        },
        //装卸生产到拖轮
        {
          type: "oil",
          color: "rgba(255,255,0,0.6)",
          moveTo: { x: 750, y: 665 },
          lineTo1: { x: 950, y: 665 },
          lineTo2: { x: 950, y: 665 },
          lineTo3: { x: 950, y: 665 },
        },
        //装卸生产到装卸
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 750, y: 715 },
          lineTo1: { x: 950, y: 715 },
          lineTo2: { x: 950, y: 715 },
          lineTo3: { x: 950, y: 715 },
        },
        //装卸生产到其他
        {
          type: "elec",
          color: "rgba(255,0,0,0.6)",
          moveTo: { x: 770, y: 765 },
          lineTo1: { x: 950, y: 765 },
          lineTo2: { x: 950, y: 765 },
          lineTo3: { x: 950, y: 765 },
        },
        //装卸生产机组
        {
          type: "gas",
          color: "rgba(0,255,0,0.6)",
          moveTo: { x: 750, y: 815 },
          lineTo1: { x: 950, y: 815 },
          lineTo2: { x: 950, y: 815 },
          lineTo3: { x: 950, y: 815 },
        },
      ];

      var width = 1600;
      var height = 850;

      this.stage = new Konva.Stage({
        container: "container",
        width: width,
        height: height,
        draggable: true,
      });
      //绘制矩形
      let rectLayer = new Konva.Layer();
      this.rectList.forEach((Element) => {
        this.drawRect(
          rectLayer,
          Element[1],
          Element[2],
          Element[3],
          Element[4],
          Element[5],
          Element[6]
        );
      });
      this.stage.add(rectLayer);
      //绘制线条
      this.lineLayer = new Konva.Layer();
      this.lineData.forEach((item) => {
        this.drawLine(this.lineLayer, item, 1);
      });
      this.stage.add(this.lineLayer);
    },

    drawRect(layer, x, y, w, h, item, radius) {
      let _this = this;
      var rect2 = new Konva.Rect({
        x: x,
        y: y,
        width: w,
        height: h,
        opactity: 1,
        // fill: 'red',
        stroke: item.color
          ? item.color.borderColor
            ? item.color.borderColor
            : "#5B9BD5"
          : "#5B9BD5",
        // shadowBlur: 10,
        cornerRadius: radius,
        name: item.text,
      });
      rect2.on("mousemove", function (ele) {
        _this.stage.container().style.cursor = "pointer";
      });
      rect2.on("click", function (ele) {
        _this.stage.container().style.cursor = "pointer";
        let color=''
        let type=''
        if(ele.target.attrs.name=='电力'){
          color='rgba(255,0,0,0.6)'
          type='elec'
        }else if(ele.target.attrs.name=='水'){
          color='rgba(0,0,255,0.6)'
          type='water'
        }else if(ele.target.attrs.name=='柴油'){
          color='rgba(255,255,0,0.6)'
          type='oil'
        }else if(ele.target.attrs.name=='天然气'){
          color='rgba(0,255,0,0.6)'
          type='gas'
        }else{
          color='#fff'
          type='all'
        }
        rect2.to({
          stroke:color,
          opactity: 1,
          duration: 0.1,
          easing: Konva.Easings.ElasticEaseOut,
          onFinish: function () {},
        });
        _this.lineLayer.remove();
        _this.lineLayer = new Konva.Layer();
        _this.lineData.forEach((item) => {
          if(type=='all'){
            _this.drawLine(_this.lineLayer, item, 1);
          }else if (item.type == type) {
            _this.drawLine(_this.lineLayer, item, 1);
          } else {
            _this.drawLine(_this.lineLayer, item, 0);
          }
          _this.stage.add(_this.lineLayer);
        });
      });
      rect2.on("mouseout", function (ele) {
        //todo rec2上悬浮时显示对应节点的数据
        // var mousePos = this.stage.getPointerPosition();
        // var x = mousePos.x - 190;
        // var y = mousePos.y - 40;
        _this.stage.container().style.cursor = "default";
        rect2.to({
          stroke: item.color
            ? item.color.borderColor
              ? item.color.borderColor
              : "#5B9BD5"
            : "#5B9BD5",
          opactity: 1,
          easing: Konva.Easings.ElasticEaseOut,
          duration: 1,
          onFinish: function () {},
        });
      });
      var simpleText = new Konva.Text({
        x: x + 6,
        y: y + h / 3,
        text: item.text,
        fontSize: 14,
        fontFamily: "Calibri",
        fill: "#fff",
        align: "center",
      });
      layer.add(simpleText);
      layer.add(rect2);
    },
    drawLine(layer, linedata, _opacity) {
      let _this = this;
      var dashLine = new Konva.Line({
        points: [
          linedata.moveTo.x,
          linedata.moveTo.y,
          linedata.lineTo1.x,
          linedata.lineTo1.y,
          linedata.lineTo2.x,
          linedata.lineTo2.y,
          linedata.lineTo3.x,
          linedata.lineTo3.y,
        ],
        stroke: "#fff",
        strokeWidth: 2,
        lineCap: "butt",
        lineJoin: "butt",
        opacity: _opacity,
        dash: [10, 10],
      });
      layer.add(dashLine);
      //动画
      var tween = new Konva.Tween({
        node: dashLine,
        //  dash: [20, 10],           //要进行动画的属性
        points: this.getlineto(linedata, 1), //要进行动画的属性
        opacity: _opacity,
        duration: 2, //持续时间
        easing: Konva.Easings.Linear, //动画的动画效果
        yoyo: false, //是否进行循环播放的设置
        onFinish: function () {
          tween.reset(); //重置动画
          tween.play(); //重新播放动画
        },
      });
      tween.play(); //启动动画
      var redLine = new Konva.Line({
        points: [
          linedata.moveTo.x,
          linedata.moveTo.y,
          linedata.lineTo1.x,
          linedata.lineTo1.y,
          linedata.lineTo2.x,
          linedata.lineTo2.y,
          linedata.lineTo3.x,
          linedata.lineTo3.y,
        ],
        stroke: linedata.color,
        strokeWidth: 10,
        lineCap: "butt",
        opacity: _opacity,
        lineJoin: "butt",
        name: linedata.type,
      });
      redLine.on("mousemove", function (ele) {
        _this.stage.container().style.cursor = "pointer";
      });
      redLine.on("mouseout", function (ele) {
        _this.stage.container().style.cursor = "default";
      });
      redLine.on("click", function (ele) {
        _this.lineLayer.remove();
        _this.lineLayer = new Konva.Layer();
        _this.lineData.forEach((item) => {
          if (item.type == ele.target.attrs.name) {
            _this.drawLine(_this.lineLayer, item, 1);
          } else {
            _this.drawLine(_this.lineLayer, item,0);
          }
          _this.stage.add(_this.lineLayer);
        });
      });
      layer.add(redLine);
    },
    getlineto(linedata, index) {
      let offSet = 20 * index; //偏移量
      if (linedata.moveTo.y > linedata.lineTo1.y) {
        //该线条方向是从下往上的
        offSet = -offSet;
      }
      let to_x0 =
        linedata.moveTo.x +
        (linedata.moveTo.y == linedata.lineTo1.y ? offSet : 0);
      let to_y0 =
        linedata.moveTo.y +
        (linedata.moveTo.x == linedata.lineTo1.x ? offSet : 0);

      let to_x1 = linedata.lineTo1.x;
      let to_y1 = linedata.lineTo1.y;

      let to_x2 = linedata.lineTo2.x;
      let to_y2 = linedata.lineTo2.y;

      let to_x3 = linedata.lineTo3.x;
      let to_y3 = linedata.lineTo3.y;
      return [to_x0, to_y0, to_x1, to_y1, to_x2, to_y2, to_x3, to_y3];
    },

    openBig() {
      (this.offSet = 0), (this.isshow = true);
      this.$nextTick(() => {
        this.drawCanvas();
      });
    },

    exitFn() {
      (this.offSet = 0), (this.isshow = false);
      this.$nextTick(() => {
        this.drawCanvas();
        this.waterPolo();
      });
    },
    waterPolo() {
      let $this=this
      // alert(11)
      // 基于准备好的dom，初始化echarts实例
      let chart = this.$echarts.init(document.getElementById("chart"));
      // 监听屏幕变化自动缩放图表
      window.addEventListener("resize", function () {
        chart.resize();
      });
      // 绘制图表
      chart.setOption({
        // 提示框组件
        tooltip: {
          trigger: "item", // 触发类型, 数据项图形触发，主要在散点图，饼图等无类目轴的图表中使用。
          textStyle: {
            color: "#fff", // 文字颜色
          },
          // 提示框浮层内容格式器，支持字符串模板和回调函数两种形式
          // 水球图: {a}（系列名称），{b}（无），{c}（数值）
          // 使用函数模板   传入的数据值 -> value: number|Array,
          formatter: function (value) {
            return value.seriesName + ": " + value.data * 100 + "%";
          },
        },
        series: [
          {
            type: "liquidFill",
            name: "电能考核", // 系列名称，用于tooltip的显示，legend 的图例筛选
            radius: "75%", // 水球图的半径
            center: ["45%", "38%"], // 水球图的中心（圆心）坐标，数组的第一项是横坐标，第二项是纵坐标
            // 水填充图的形状 circle 默认圆形  rect 圆角矩形  triangle 三角形
            // diamond 菱形  pin 水滴状 arrow 箭头状  还可以是svg的path
            shape: "circle",
            phase: 0, // 波的相位弧度 不设置  默认自动
            direction: "right", // 波浪移动的速度  两个参数  left 从右往左 right 从左往右
            outline: {
              show: true,
              borderDistance: 0, // 边框线与图表的距离 数字
              itemStyle: {
                opacity: 1, // 边框的透明度   默认为 1
                borderWidth: 1, // 边框的宽度
                shadowBlur: 1, // 边框的阴影范围 一旦设置了内外都有阴影
                shadowColor: "#fff", // 边框的阴影颜色,
                borderColor: "#41dcd8", // 边框颜色
              },
            },
            // 图形样式
            itemStyle: {
              color: "#02BDE4", // 水球显示的背景颜色
              opacity: 0.8, // 波浪的透明度
              shadowBlur: 10, // 波浪的阴影范围
            },
            backgroundStyle: {
              color: "#20314F", // 水球未到的背景颜色
              opacity: 0.6,
            },
            // 图形的高亮样式
            emphasis: {
              itemStyle: {
                opacity: 0.8, // 鼠标经过波浪颜色的透明度
              },
            },
            // 图形上的文本标签
            label: {
              fontSize: 45,
              fontWeight: 400,
              color: "#fff",
            },
            data: [$this.examData.qualified], // 系列中的数据内容数组
          },
        ],
      });
    },
    ranking() {
      let $this = this,
        param = {};
      param.format_type = 1;
      param.data_type = $this.munsid;
      if ($this.munsid == 2) {
        //水  给factory_category_id赋值203
        param.factory_category_id = 203;
      }

      $this.$post("php", "Tsg_overall_trend/index", param).then((response) => {
        $this.tableKing = {
          rank: "排名",
          area: "公司/部门",
          amount: "当月用电量(kwh)",
          per_population: "平均能耗(kwh/万吨)",
        }
        $this.unit = {
          rank: "",
          area: "",
          amount: "(kwh)",
          per_population: "(kwh/万吨)",
        }
        $this.examData={
          qualified:response.data.data_top_list.qualified,
          target:response.data.data_top_list.target
        }
        $this.waterPolo();
        $this.tableData = response.data.data_top_list.table_content;
      });
    },
    init() {
      let $this = this,
        param = {};
      $this
        .$post("php", "Tsg_overall_trend/overall_data", param)
        .then((response) => {
          this.yearData = response.data;
          $this.consumePower = response.data;
          $this.$emit("increment", $this.option);
          $this.$forceUpdate();
          this.munsClick2(0);
        });
      $this
        .$post("php", "Tsg_overall_trend/overall_rate", param)
        .then((response) => {
          $this.epdata = response.data.data;
          $this.dataStatistics = response.data; //安全运行，，天  等
          let cakevalue = response.data.data;
          let _data1 = $this.option1.series[0].data;
          let _data = $this.option2.series[0].data;
          _data1[0].value = response.data.month_rate.month_elec;
          _data1[0].label.formatter =
            "" + response.data.month_rate.month_elec + "(tce)\n{per|{d}%}";
          _data1[1].value = response.data.month_rate.month_water;
          _data1[1].label.formatter =
            "" + response.data.month_rate.month_water + "(tce)\n{per|{d}%}";
          _data1[2].value = response.data.month_rate.month_gas;
          _data1[2].label.formatter =
            "" + response.data.month_rate.month_gas + "(tce)\n{per|{d}%}";
          _data1[3].value = response.data.month_rate.month_oil;
          _data1[3].label.formatter =
            "" + response.data.month_rate.month_oil + "(tce)\n{per|{d}%}";
          this.pieDataArr1 = [
            "" + response.data.month_rate.month_elec + "(tce)",
            "" + response.data.month_rate.month_water + "(tce)",
            "" + response.data.month_rate.month_gas + "(tce)",
            "" + response.data.month_rate.month_oil + "(tce)",
          ];
          $this.$refs.ringChart.drawLingGraph("ring", $this.option1);

          _data[0].value = cakevalue.elec_tce;
          _data[0].label.formatter = "" + cakevalue.elec_tce + "(tce)\n{per|{d}%}";
          _data[1].value = cakevalue.water_tce;
          _data[1].label.formatter = "" + cakevalue.water_tce + "(tce)\n{per|{d}%}";
          _data[2].value = cakevalue.gas_tce;
          _data[2].label.formatter = "" + cakevalue.gas_tce + "(tce)\n{per|{d}%}";
          _data[3].value = cakevalue.oil_tce;
          _data[3].label.formatter = "" + cakevalue.oil_tce + "(tce)\n{per|{d}%}";

          this.pieDataArr2 = [
            "" + cakevalue.elec_tce + "(tce)",
            "" + cakevalue.water_tce + "(tce)",
            "" + cakevalue.gas_tce + "(tce)",
            "" + cakevalue.oil_tce + "(tce)",
          ];

          $this.$refs.ringChart2.drawLingGraph("ring2", $this.option2);
          // $this.$emit('data', $this.option1);
        });
    },
    munsClick2(e) {
      this.munsid2 = e;
      if (e == 1) {
        //电
        this.option.title[0].text = "(万kW·h)";
        this.option.legend.data = ["上年用电量", "当年用电量", "同比增长率"];
        this.option.series[0].name = "上年用电量";
        this.option.series[1].name = "当年用电量";

        var datas = this.yearData.ep_year_echart;
      } else if (e == 2) {
        //水
        this.option.legend.data = ["上年用水量", "当年用水量", "同比增长率"];
        this.option.title[0].text = "(t)";
        this.option.series[0].name = "上年用水量";
        this.option.series[1].name = "当年用水量";
        var datas = this.yearData.qf_year_echart;
      } else if (e == 4) {
        //油
        this.option.title[0].text = "(L)";
        this.option.legend.data = ["上年用油量", "当年用油量", "同比增长率"];
        this.option.series[0].name = "上年用油量";
        this.option.series[1].name = "当年用油量";
        var datas = this.yearData.oil_year_echart;
      } else if (e == 3) {
        //气
        this.option.title[0].text = "(m³)";
        this.option.legend.data = ["上年用气量", "当年用气量", "同比增长率"];
        this.option.series[0].name = "上年用气量";
        this.option.series[1].name = "当年用气量";
        var datas = this.yearData.gqf_year_echart;
      } else if (e == 0) {
        //总体
        this.option.legend.data = ["上年总能耗", "当年总能耗", "同比增长率"];
        this.option.series[0].name = "上年总能耗";
        this.option.series[1].name = "当年总能耗";
        this.option.title[0].text = "(tce)";
        var datas = this.yearData.tce_year_echart;
      }
      if (datas.prev_year) {
        this.option.series[0].data = datas.prev_year;
      }
      if (datas.current_year) {
        this.option.series[1].data = datas.current_year;
      }
      if (datas.rate_year) {
        this.option.series[2].data = datas.rate_year;
      }
      
      this.$emit("increment", this.option);
      this.$forceUpdate();
    },
  },
};
</script>
<style scoped lang="scss">
.summary-situation-wrap {
  width: 100%;
  overflow: auto;
  height: 100%;
  .el-row {
    margin-bottom: 20px;
    &:last-child {
      margin-bottom: 0;
    }
  }
  .boxbgc {
    position: relative;
    background-color: rgba(9, 15, 35, 0.55);
    padding: 18px;
    .boxtitle {
      position: absolute;
      top: 0;
      left: 10px;
      color: #76f1fc;
      font-size: 16px;
      font-weight: bold;
    }
    // 边框样式
    .border_left {
      position: absolute;
      bottom: 8px;
      left: 8px;
      width: 1px;
      height: 90%;
      background-color: #00f4ff;
    }
    .border_bottom {
      position: absolute;
      bottom: 8px;
      left: 8px;
      height: 1px;
      width: 88%;
      background-color: #00f4ff;
    }
    .border_top {
      position: absolute;
      top: 8px;
      right: 8px;
      height: 1px;
      width: 78%;
      background-color: #00f4ff;
    }
    .border_right {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 1px;
      height: 88%;
      background-color: #00f4ff;
    }
    .top_rect1 {
      position: absolute;
      top: 8px;
      left: 88px;
      height: 6px;
      width: 20px;
      border: 1px solid #00f4ff;
      transform: skewX(-45deg);
      // background-color: #76F1FC;
    }
    .top_rect2 {
      position: absolute;
      top: 8px;
      left: 110px;
      height: 6px;
      width: 40px;
      border: 1px solid #00f4ff;
      transform: skewX(-45deg);
      // background-color: #76F1FC;
    }
    .tottom_rect1 {
      position: absolute;
      bottom: 8px;
      right: 8px;
      height: 6px;
      width: 40px;
      border: 1px solid #00f4ff;
      // background-color: #76F1FC;
    }
    .tottom_rect2 {
      position: absolute;
      bottom: 8px;
      right: 52px;
      height: 6px;
      width: 1px;
      border: 1px solid #00f4ff;
      // background-color: #76F1FC;
    }
    .tottom_rect3 {
      position: absolute;
      bottom: 8px;
      right: 60px;
      height: 6px;
      width: 10px;
      border: 2px solid #00f4ff;
      // background-color: #76F1FC;
    }
  }
  .toprow {
    width: 100%;
    min-width: 1628px;
    height: 400px;
    margin-top: 16px;
    // background-color: pink;

    .leftbox {
      float: left;
      width: 26%;
      height: 100%;

      .num {
        height: 40%;
        color: #52cefe;
        font-size: 16px;
        // font-weight: bold;
        // line-height: 20px;
      }
      .text {
        height: 60%;
        color: #fff;
        font-size: 12px;
        // font-weight: bold;
        // line-height: 20px;
      }
      .unit{
        font-size: 12px;
        color: #fff;
      }
      // background-image: url('../../assets/images/summarySituation/border1.png');
      // background: url('../../assets/images/summarySituation/border1.png');
      // background-color: rgba(9, 15, 35, 0.65);
      .total_ep {
        height: 70px;
        width: 100%;
        // background-color: #0C1B3B;
        margin: 12px 0 0 0;
        // padding: 12px;
        .ep_item {
          width: 48%;
          height: 100%;
          float: left;
          background-color: #0c1b3b;
          padding: 12px;

          .icon {
            width: 20px;
            height: 30px;
            // background-color: pink;
            margin-top: 10px;
            float: left;
            background-image: url("../../assets/images/summarySituation/icon2.png");
            background-size: 100%;
            background-repeat: no-repeat;
          }
          .content {
            width: 80%;
            height: 100%;
            margin-left: 10px;
            float: left;
            // background-color: pink;
          }
        }
        .order_num {
          float: left;
        }
        .real_num {
          float: right;
        }
      }
      .sub_ep {
        height: 120px;
        width: 100%;
        background-color: #0c1b3b;
        margin: 8px 0 0 0;
        padding-bottom: 10px;
        .content2 {
          text-align: center;
          width: 30%;
          height: 50%;
          margin: 0 0 0 10px;
          float: left;
          padding: 0 0 5px 0;
          font-size: 14px;

          // background-color: pink;
        }
      }
      .year_ep {
        height: 140px;
        width: 100%;
        background-color: #0c1b3b;
        margin: 8px 0 0 0;
        .item {
          height: 28px;
          // background-color: pink;
          line-height: 28px;
          color: white;
          font-size: 12px;
          padding: 0px 10px 10px 10px;
          .lefttext {
            width: 73%;
            float: left;
            .num {
              // float: left;
              color: #52cefe;
            }
          }
          .righttext {
            float: left;
          }
        }
      }
    }
    .centerbox {
      float: left;
      margin-left: 16px;
      width: 40%;
      height: 100%;
      // background-color: blue;
      .text1 {
        color: white;
        font-size: 14px;
        font-weight: bold;
        position: absolute;
        top: 51%;
        left: 21%;
      }
      .text2 {
        color: white;
        font-size: 14px;
        font-weight: bold;
        position: absolute;
        top: 51%;
        right: 20%;
      }
      .piechart1 {
        width: 50%;
        height: 100%;
        float: left;
      }
      .piechart2 {
        width: 50%;
        height: 100%;
        float: right;
      }
    }
    .rightbox {
      float: left;
      margin-left: 16px;
      width: 32%;
      height: 100%;
      // background-color: blue;
      .wrapper .inner {
        display: flex;
        color: #ffffff;

        .btm {
          float: left;
          padding: 40px 0;
          font-size: 14px;

          span {
            color: #0d9dc2;
          }
        }
      }
      .chart {
        float: left;
        width: 40%;
        // background-color: red;
        height: 150px;
        margin-top: 10px;
      }
      .waterchart {
        position: relative;
        height: 50%;
         .text{
              position: absolute;
            left: 12%;
            bottom: 20px;
            font-size: 14px;
            color: white;
          }
        .box-item {
          // background-color: $stable;
          padding: $box-inner-gap;
          .outer{
            
          }
         

          .box-title {
            div {
              float: right;
              width: 178px;
              padding-right: 10px;
              top: -7px;
            }
          }
          .box-ltitle {
            div {
              float: left;
              width: 178px;
              padding-right: 10px;
              top: -7px;
            }
          }

          .pie-chart-note {
            position: absolute;
            left: 23px;
            top: 45px;
            color: #999;
            z-index: 999;
            span {
              color: #fd6d90;
            }
          }

          .tool-box {
            z-index: 999;
          }
          .red {
            color: #ff2f00;
          }

          .blueclo {
            color: #52cefe;
          }
          .line_option_wrap {
            display: inline-block;
            li {
              display: inline-block;
              cursor: pointer;
              vertical-align: middle;
              & > .icon_wrap {
                width: 32px;
                height: 32px;
                border-radius: 5px;
                background: #091425;
                display: table;
                text-align: center;
                float: left;
                margin-right: 10px;
              }

              & > span {
                color: white;
                height: 32px;
                line-height: 32px;
                margin-right: 25px;
              }
              & > .active {
                background: #ff9374;
              }
            }
            .iconfont {
              color: white !important;
              display: table-cell;
              vertical-align: middle;
            }
          }

          .unit_des {
            color: white;
            line-height: 32px;
            margin-right: 25px;
            display: inline-block;
            margin-bottom: 0;
          }

          .base-info-list {
            padding-left: 0;
            padding-top: 34px;
            margin: 0;
            width: 100%;
            overflow: hidden;
            .base-info-item {
              height: 113px;
              display: inline-block;
              float: left;
              width: 25%;
              color: $light;
              font-size: 14px;

              .img-box {
                width: 35px;
                height: 35px;
                margin: 0 auto;
                img {
                  height: 100%;
                }
              }
              .name {
                margin: 5px 0;
                text-align: center;
              }

              h4 {
                margin: 0;
                font-weight: 300;
                text-align: center;
              }
            }
          }

          .table-content {
            height: 260px;
          }

          .category-pie-chart {
            height: 287px;
          }

          .line_switch_wrap {
            margin-top: 20px;
            text-align: center;
          }
          .line-chart-box {
            height: 350px;
          }
        }
      }
      .table {
        font-size: 14px;
        color: #fff;
        height: 50%;
        text-align: left;
        // padding-left: 10px;
        .title {
          height: 30px;
          width: 100%;
          line-height: 30px;
          background-color: #135d82;
          .item {
            padding-left: 10px;
            float: left;
            width: 30%;
            height: 30px;
          }
        }
        .content {
          height: 80%;
          width: 100%;
          // background-color: #135D82;
          overflow-y: scroll;
          .row {
            height: 20px;
            width: 100%;
          }
          .item {
            padding-left: 20px;
            float: left;
            height: 20px;
            line-height: 20px;
            width: 30%;
          }
            .white{
              color: #fff;
            }
            .red{
              color: red;
            }
        }
      }
    }
  }
  .bottomrow {
    width: 100%;
    min-width: 1628px;
    height: 400px;
    margin-top: 16px;

    // background-color: pink;
    .leftbox {
      float: left;
      width: 49%;
      height: 100%;
      position: relative;
      // background-color: blue;
      .myCanvasbox {
        width: 100%;
        height: 100%;
        overflow: scroll;
      }
      img {
        width: 100%;
        height: 100%;
      }
      .btn {
        cursor: pointer;
        z-index: 3;
        position: absolute;
        right: 15px;
        top: 10px;
        width: 20px;
        height: 30px;
        // background-color: pink;
        margin-top: 10px;
        // float: left;
        background-image: url("../../assets/images/summarySituation/icon1.png");
        background-size: 100%;
        background-repeat: no-repeat;
      }
    }
    .rightbox {
      float: left;
      margin-left: 16px;
      width: 49%;
      height: 100%;
      // background-color: blue;
      .buttonGroup {
        height: 60px;
        width: 100%;
        // background-color: red;;
        padding: 10px 0 15px 0;

        span {
          display: inline-block;
          width: 14.5%;
          height: 32px;
          text-align: center;
          color: #ffffff;
          font-size: 14px;
          line-height: 32px;
          background: #1d3c4b;
          border-radius: 2px;
          margin-left: 17px;
          cursor: pointer;
        }

        .select {
          background: #0f6087;
        }
      }
    }
  }
  .fllscreenBox {
    width: 100%;
    // height: 750px;
    position: relative;
    .rightbox {
      float: left;
      margin-top: 20px;
      margin-left: 16px;
      width: 98%;
      height: 100%;
      // background-color: blue;
      .buttonGroup {
        height: 60px;
        width: 100%;
        // background-color: red;;
        padding: 10px 0 15px 0;

        span {
          display: inline-block;
          width: 14.5%;
          height: 32px;
          text-align: center;
          color: #ffffff;
          font-size: 14px;
          line-height: 32px;
          background: #1d3c4b;
          border-radius: 2px;
          margin-left: 17px;
          cursor: pointer;
        }

        .select {
          background: #0f6087;
        }
      }
    }
    .button {
      cursor: pointer;
      position: absolute;
      z-index: 3;
      right: 25px;
      top: 15px;
      width: 20px;
      height: 20px;
      // background-color: pink;
      margin-top: 10px;
      // float: left;
      background-image: url("../../assets/images/summarySituation/icon3.png");
      background-size: 100%;
      background-repeat: no-repeat;
    }
  }
}
</style>
