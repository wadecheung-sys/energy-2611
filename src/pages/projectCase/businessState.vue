<template>
  <div
    class="business-state-wrap"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <!-- 大标题 -->
    <div class="top-box">
      <span class="line-left"></span>
      <span class="line-right"></span>
      <span class="top-name">全国业务态势</span>
      <span class="top-time">统计数据截至时间</span>
      {{statisticTime}}
    </div>
    <!-- 左上角的盒子 -->
    <div class="left-top">
      <div class="box-title title-color">
        <span>各省份项目数量排名TOP5（个）</span>
      </div>
      <ul class="item-wrap">
        <li v-for="(item,index) in rankList " :key="index" class="item-li">
          <div class="rank-box">
            <span class="split-rank-width">NO.{{index+1}}</span>
            {{rankList[index].name}}:
            <span
              class="rank-number"
            >{{rankList[index].avg.toFixed(0)}}</span>
          </div>
          <div class="progress-box">
            <el-progress :percentage="rankList[index].avg" :show-text="false" color="#7BF8FA"></el-progress>
          </div>
        </li>
      </ul>
    </div>
    <!-- 中间上边的盒子 -->
    <div class="middle-top">
      <div class="card-wrap-one card-wrap">
        <reactBox>
          <div class="card-one card-item">
            <div class="card-title">
              <div>项目总数（个）</div>
            </div>
            <div class="card-number">121</div>
          </div>
        </reactBox>
      </div>
      <div class="card-wrap-two card-wrap">
        <reactBox>
          <div class="card-two card-item">
            <div class="card-title">
              <div>配电室数量（个）</div>
            </div>
            <div class="card-number">183</div>
          </div>
        </reactBox>
      </div>
      <div class="card-wrap-three card-wrap">
        <reactBox>
          <div class="card-three card-item">
            <div class="card-title">
              <div>总装机容量（kW）</div>
            </div>
            <div class="card-number">456,180</div>
          </div>
        </reactBox>
      </div>
      <div class="card-wrap-four card-wrap">
        <reactBox>
          <div class="card-four card-item">
            <div class="card-title">
              <div>总有功电度</div>
            </div>
            <div class="card-number">166,508</div>
          </div>
        </reactBox>
      </div>
    </div>
    <!-- 右边上面的盒子 -->
    <div class="right-top">
      <div class="box-title title-color">在线用户数量（近6个月）</div>
      <div class="user-id user-info-box">
        iDrip:
        <span class="number">17</span>
      </div>
      <div class="user-io user-info-box">
        iOVE2000:
        <span class="number">86</span>
      </div>
      <div class="user-mobile user-info-box">
        移动端：
        <span class="number">155</span>
      </div>
      <div class="user-active user-info-box">
        用户活跃度（近6个月）
        <div class="progress-box">
          <el-progress
            :percentage="percentage"
            background="linear-gradient(to right,rgba(75,155,255,0.2),rgba(172,244,253,0.3))"
          ></el-progress>
        </div>
      </div>
    </div>

    <!-- 左边中间的盒子 -->
    <div class="left-middle">
      <div class="top-wrap">
        <span class="title-left">
          本月平均负载率
          <span class="under-line"></span>
        </span>
        <span class="title-right">总有功电度</span>
      </div>
      <div class="middle-wrap">
        <div class="pie-left" id="pie-left"></div>
        <div class="pie-middle" id="pie-middle"></div>
        <div class="pie-right" id="pie-right"></div>
      </div>
      <div class="title-wrap">
        <span class="left-title">iDrip</span>
        <span class="middle-title">iOVE2000</span>
        <span class="right-title">移动端</span>
      </div>
      <div class="table-wrap">
        <table class="table-items">
          <tr>
            <th>负载率</th>
            <th>项目数量（个）</th>
          </tr>
          <tr>
            <td>低于60%</td>
            <td>8</td>
          </tr>
          <tr>
            <td>60%~80%</td>
            <td>96</td>
          </tr>
          <tr>
            <td>高于80%</td>
            <td>17</td>
          </tr>
        </table>
      </div>
    </div>
    <!-- 左边下面的盒子 -->
    <div class="left-bottom">
      <div class="top left-bottom-item">
        <span class="item-left">故障报警0-19次</span>
        <span class="item-middle"></span>
        <span class="item-bottom">项目102个</span>
      </div>
      <div class="middle left-bottom-item">
        <span class="item-left">故障报警20~60次以上</span>
        <span class="item-middle"></span>
        <span class="item-bottom">项目8个</span>
      </div>
      <div class="bottom left-bottom-item">
        <span class="item-left">故障报警60次以上</span>
        <span class="item-middle"></span>
        <span class="item-bottom">项目11个</span>
      </div>
    </div>
    <!-- 右边下边所有的小盒子 -->
    <div class="right-bottom">
      <div class="right-bottom-item">
        <div class="item-title">高压柜-KYN28-24</div>
        <div class="item-info">
          <span class="info-left">
            在线：
            <span class="split-width">164个</span>
          </span>

          <span class="info-right">
            离线
            <span class="split-width">7个</span>
          </span>
        </div>
      </div>
      <div class="right-bottom-item">
        <div class="item-title">高压柜-KYN28-12</div>
        <div class="item-info">
          <span class="info-left">
            在线：
            <span class="split-width">117个</span>
          </span>

          <span class="info-right">
            离线：
            <span class="split-width">12个</span>
          </span>
        </div>
      </div>
      <div class="right-bottom-item">
        <div class="item-title">高压柜-iPanel-M</div>
        <div class="item-info">
          <span class="info-left">
            在线：
            <span class="split-width">264个</span>
          </span>

          <span class="info-right">
            离线：
            <span class="split-width">3个</span>
          </span>
        </div>
      </div>
      <div class="right-bottom-item">
        <div class="item-title">三相干式配电变压器</div>
        <div class="item-info">
          <span class="info-left">
            在线：
            <span class="split-width">126个</span>
          </span>

          <span class="info-right">
            离线：
            <span class="split-width">15个</span>
          </span>
        </div>
      </div>
      <div class="right-bottom-item">
        <div class="item-title">三相油浸式配电变压器</div>
        <div class="item-info">
          <span class="info-left">
            在线：
            <span class="split-width">207个</span>
          </span>

          <span class="info-right">
            离线：
            <span class="split-width">37个</span>
          </span>
        </div>
      </div>
      <div class="right-bottom-item">
        <div class="item-title">低压柜-Ipanel2</div>
        <div class="item-info">
          <span class="info-left">
            在线：
            <span class="split-width">988个</span>
          </span>

          <span class="info-right">
            离线：
            <span class="split-width">81个</span>
          </span>
        </div>
      </div>
      <div class="right-bottom-item">
        <div class="item-title">低压柜-Ipanel3</div>
        <div class="item-info">
          <span class="info-left">
            在线：
            <span class="split-width">1422个</span>
          </span>

          <span class="info-right">
            离线：
            <span class="split-width">147个</span>
          </span>
        </div>
      </div>
    </div>
    <!-- 中间的地图 -->
    <div class="middle-box">
      <div class="map-box" id="china-box" v-show="showChinaMap"></div>
      <div class="map-box" id="beijing-box" v-show="showBeijingMap"></div>
      <div class="map-box" id="wuhan-box" v-show="showWuhanMap"></div>
      <div class="map-title">项目数量</div>
      <div class="btn-wrap">
        <ul class="type-choose-options">
          <li
            class="type-choose-option"
            v-for="item in categoryType"
            :key="item.name"
            @click="clickCategoryType(item)"
            :class="{'active':item.checked}"
          >
            <span class="btn-title">{{item.name}}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>


<script>
import { getSession } from "@/utils/tools";
import reactBox from "../../components/reactBox";
import "echarts/map/js/china.js";
import "echarts/map/js/province/beijing.js";
import "../../../static/geo/city/wuhan.json";

export default {
  name: "businessState",
  components: {
    reactBox
  },

  data() {
    return {
      loadLock: false,
      pid: getSession("projectId"),
      statisticTime: " 2020 - 01 - 01",
      rankList: [
        {
          name: "北京",
          avg: 34
        },
        {
          name: "湖北",
          avg: 29
        },
        {
          name: "天津/河北",
          avg: 8
        },
        {
          name: "广州/重庆/缅甸",
          avg: 3
        },
        {
          name: "广西/海南/陕西/四川",
          avg: 2
        }
      ],
      percentage: 92,
      categoryType: [
        { name: "全国", value: "china", checked: true },
        { name: "北京", value: "beijing", checked: false },
        { name: "武汉", value: "wuhan", checked: false }
      ],
      showChinaMap: true,
      showBeijingMap: false,
      showWuhanMap: false
    };
  },

  mounted() {
    this.initPie();

    this.initMap();
  },
  methods: {
    // 初始化饼图
    initPie() {
      let leftPieChart = this.$echarts.init(
        document.getElementById("pie-left")
      );
      let middlePieChart = this.$echarts.init(
        document.getElementById("pie-middle")
      );
      let rightPieChart = this.$echarts.init(
        document.getElementById("pie-right")
      );
      let leftOption = {
        color: ["#9617FB", "#1C273B"],
        graphic: {
          type: "text",
          left: "center",
          top: "center",
          style: {
            text: "65.0%",
            textAlign: "center",
            fontSize: 16,
            fill: "rgb(149,162,255)",
            width: 30,
            height: 30
          }
        },

        series: [
          {
            type: "pie",
            radius: ["50%", "70%"],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: "center"
            },

            labelLine: {
              show: false
            },
            data: [
              { value: 100, name: "使用中" },
              { value: 65, name: "未使用" }
            ]
          }
        ]
      };
      leftPieChart.setOption(leftOption);
      let middleOption = {
        color: ["#7DF1FB", "#1C273B"],
        graphic: {
          type: "text",
          left: "center",
          top: "center",
          style: {
            text: "55.0%",
            textAlign: "center",
            fontSize: 16,
            fill: "rgb(149,162,255)",
            width: 30,
            height: 30
          }
        },

        series: [
          {
            type: "pie",
            radius: ["50%", "70%"],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: "center"
            },

            labelLine: {
              show: false
            },
            data: [
              { value: 55, name: "未使用" },
              { value: 45, name: "使用中" }
            ]
          }
        ]
      };
      middlePieChart.setOption(middleOption);
      let rightOption = {
        color: ["#EBA72F", "#1C273B"],
        graphic: {
          type: "text",
          left: "center",
          top: "center",
          style: {
            text: "46.0%",
            textAlign: "center",
            fontSize: 16,
            fill: "rgb(149,162,255)",
            width: 30,
            height: 30
          }
        },

        series: [
          {
            type: "pie",
            radius: ["50%", "70%"],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: "center"
            },

            labelLine: {
              show: false
            },
            data: [
              { value: 54, name: "未使用" },
              { value: 46, name: "使用中" }
            ]
          }
        ]
      };
      rightPieChart.setOption(rightOption);
    },

    initMap() {
      //this.$echarts.registerMap('china', china)
      if (this.showChinaMap) {
        this.initChinaMap();
      } else if (this.showBeijingMap) {
        this.initBeijingMap();
      } else {
        this.initWuhanMap();
      }
    },
    initChinaMap() {
      let mapChart = this.$echarts.init(document.getElementById("china-box"));
      let planePath =
        "path://M1705.06,1318.313v-89.254l-319.9-221.799l0.073-208.063c0.521-84.662-26.629-121.796-63.961-121.491c-37.332-0.305-64.482,36.829-63.961,121.491l0.073,208.063l-319.9,221.799v89.254l330.343-157.288l12.238,241.308l-134.449,92.931l0.531,42.034l175.125-42.917l175.125,42.917l0.531-42.034l-134.449-92.931l12.238-241.308L1705.06,1318.313z";
      let geoCoordMap = {
        上海: [121.4648, 31.2891],
        东莞: [113.8953, 22.901],
        东营: [118.7073, 37.5513],
        中山: [113.4229, 22.478],
        临汾: [111.4783, 36.1615],
        临沂: [118.3118, 35.2936],
        丹东: [124.541, 40.4242],
        丽水: [119.5642, 28.1854],
        乌鲁木齐: [87.9236, 43.5883],
        佛山: [112.8955, 23.1097],
        保定: [115.0488, 39.0948],
        兰州: [103.5901, 36.3043],
        包头: [110.3467, 41.4899],
        北京: [116.4551, 40.2539],
        北海: [109.314, 21.6211],
        南京: [118.8062, 31.9208],
        南宁: [108.479, 23.1152],
        南昌: [116.0046, 28.6633],
        南通: [121.1023, 32.1625],
        厦门: [118.1689, 24.6478],
        台州: [121.1353, 28.6688],
        合肥: [117.29, 32.0581],
        呼和浩特: [111.4124, 40.4901],
        咸阳: [108.4131, 34.8706],
        哈尔滨: [127.9688, 45.368],
        唐山: [118.4766, 39.6826],
        嘉兴: [120.9155, 30.6354],
        大同: [113.7854, 39.8035],
        大连: [122.2229, 39.4409],
        天津: [117.4219, 39.4189],
        太原: [112.3352, 37.9413],
        威海: [121.9482, 37.1393],
        宁波: [121.5967, 29.6466],
        宝鸡: [107.1826, 34.3433],
        宿迁: [118.5535, 33.7775],
        常州: [119.4543, 31.5582],
        广州: [113.5107, 23.2196],
        廊坊: [116.521, 39.0509],
        延安: [109.1052, 36.4252],
        张家口: [115.1477, 40.8527],
        徐州: [117.5208, 34.3268],
        德州: [116.6858, 37.2107],
        惠州: [114.6204, 23.1647],
        成都: [103.9526, 30.7617],
        扬州: [119.4653, 32.8162],
        承德: [117.5757, 41.4075],
        拉萨: [91.1865, 30.1465],
        无锡: [120.3442, 31.5527],
        日照: [119.2786, 35.5023],
        昆明: [102.9199, 25.4663],
        杭州: [119.5313, 29.8773],
        枣庄: [117.323, 34.8926],
        柳州: [109.3799, 24.9774],
        株洲: [113.5327, 27.0319],
        武汉: [114.3896, 30.6628],
        汕头: [117.1692, 23.3405],
        江门: [112.6318, 22.1484],
        沈阳: [123.1238, 42.1216],
        沧州: [116.8286, 38.2104],
        河源: [114.917, 23.9722],
        泉州: [118.3228, 25.1147],
        泰安: [117.0264, 36.0516],
        泰州: [120.0586, 32.5525],
        济南: [117.1582, 36.8701],
        济宁: [116.8286, 35.3375],
        海口: [110.3893, 19.8516],
        淄博: [118.0371, 36.6064],
        淮安: [118.927, 33.4039],
        深圳: [114.5435, 22.5439],
        清远: [112.9175, 24.3292],
        温州: [120.498, 27.8119],
        渭南: [109.7864, 35.0299],
        湖州: [119.8608, 30.7782],
        湘潭: [112.5439, 27.7075],
        滨州: [117.8174, 37.4963],
        潍坊: [119.0918, 36.524],
        烟台: [120.7397, 37.5128],
        玉溪: [101.9312, 23.8898],
        珠海: [113.7305, 22.1155],
        盐城: [120.2234, 33.5577],
        盘锦: [121.9482, 41.0449],
        石家庄: [114.4995, 38.1006],
        福州: [119.4543, 25.9222],
        秦皇岛: [119.2126, 40.0232],
        绍兴: [120.564, 29.7565],
        聊城: [115.9167, 36.4032],
        肇庆: [112.1265, 23.5822],
        舟山: [122.2559, 30.2234],
        苏州: [120.6519, 31.3989],
        莱芜: [117.6526, 36.2714],
        菏泽: [115.6201, 35.2057],
        营口: [122.4316, 40.4297],
        葫芦岛: [120.1575, 40.578],
        衡水: [115.8838, 37.7161],
        衢州: [118.6853, 28.8666],
        西宁: [101.4038, 36.8207],
        西安: [109.1162, 34.2004],
        贵阳: [106.6992, 26.7682],
        连云港: [119.1248, 34.552],
        邢台: [114.8071, 37.2821],
        邯郸: [114.4775, 36.535],
        郑州: [113.4668, 34.6234],
        鄂尔多斯: [108.9734, 39.2487],
        重庆: [107.7539, 30.1904],
        金华: [120.0037, 29.1028],
        铜川: [109.0393, 35.1947],
        银川: [106.3586, 38.1775],
        镇江: [119.4763, 31.9702],
        长春: [125.8154, 44.2584],
        长沙: [113.0823, 28.2568],
        长治: [112.8625, 36.4746],
        阳泉: [113.4778, 38.0951],
        青岛: [120.4651, 36.3373],
        韶关: [113.7964, 24.7028],
        西宁市: [94.767921, 36.640739],
        呼和浩特: [111.65, 40.82],
        兰州: [103.73, 37.03],
        成都: [104.06667, 30.66667],
        重庆: [106.54, 29.59]
      };

      let BJData = [
        [{ name: "北京" }, { name: "呼和浩特", value: 95 }],
        [{ name: "北京" }, { name: "兰州", value: 90 }],
        [{ name: "北京" }, { name: "成都", value: 80 }],
        [{ name: "北京" }, { name: "重庆", value: 70 }],
        [{ name: "北京" }, { name: "郑州", value: 60 }],

        [{ name: "北京" }, { name: "西宁市", value: 50 }],
        [{ name: "北京" }, { name: "济南", value: 40 }]
      ];

      let convertData = function(data) {
        let res = [];
        for (let i = 0; i < data.length; i++) {
          let dataItem = data[i];
          let fromCoord = geoCoordMap[dataItem[0].name];
          let toCoord = geoCoordMap[dataItem[1].name];
          if (fromCoord && toCoord) {
            res.push({
              fromName: dataItem[0].name,
              toName: dataItem[1].name,
              coords: [fromCoord, toCoord]
            });
          }
        }
        return res;
      };
      //  let color = ["#7BF8FA", "#ffa022", "#46bee9"];
      let color = "#7BF8FA";
      let series = [];
      [["北京", BJData]].forEach(function(item, i) {
        series.push(
          {
            name: item[0],
            type: "lines",
            zlevel: 1,
            // effect: {
            //   show: true,
            //   period: 6,
            //   trailLength: 0.7,
            //   color: "#fff",
            //   symbolSize: 3
            // },
            lineStyle: {
              normal: {
                color: color,
                width: 0,
                curveness: 0.2,
                shadowBlur: 6,
                shadowColor: "#7BF8FA"
              }
            },
            data: convertData(item[1])
          },
          {
            name: item[0],
            type: "lines",
            zlevel: 2,
            symbol: ["circle", "circle"],
            symbolSize: 2,
            color: "#fff",
            // effect: {
            //   show: true,
            //   period: 6,
            //   trailLength: 0,
            //   symbol: planePath,
            //   symbolSize: 15
            // },
            lineStyle: {
              color: "#7BF8FA",
              width: 2,
              opacity: 1,
              curveness: 0.3,
              shadowBlur: 6,
              shadowColor: "#7BF8FA"
            },
            data: convertData(item[1])
          },
          {
            name: item[0],
            type: "scatter",
            coordinateSystem: "geo",
            zlevel: 2,
            // rippleEffect: {
            //   brushType: "stroke"
            // },
            // label: {
            //   show: true,
            //   position: "right",
            //   formatter: "{b}"
            // },
            symbolSize: function(val) {
              return val[2] / 8;
            },
            itemStyle: {
              color: "#7BF8FA",
              shadowColor: "#7BF8FA",
              shadowBlur: 6
            },
            data: item[1].map(function(dataItem) {
              return {
                name: dataItem[1].name,
                value: geoCoordMap[dataItem[1].name].concat([dataItem[1].value])
              };
            })
          },
          {
            type: "scatter", // series图标类型
            coordinateSystem: "geo", // 对应上方配置   series坐标系类型
            name: "", // 显示的名字
            type: "map",
            mapType: "china",
            geoIndex: 0,
            zlevel: -1,
            roam: true,
            label: {
              normal: {
                show: true, // 显示省份标签
                position: "inside",
                offset: [0, 0],
                textStyle: {
                  color: "blue"
                } // 省份标签字体颜色
              },
              emphasis: {
                // 对应的鼠标悬浮效果
                show: false,
                textStyle: {
                  color: "#800080"
                }
              }
            },

            data: [
              { name: "北京", value: 50 },
              { name: "天津", value: 34 },
              { name: "上海", value: 40 },
              { name: "重庆", value: 28 },
              { name: "河北", value: 40 },
              { name: "河南", value: 40 },
              { name: "云南", value: 0 },
              { name: "辽宁", value: 9 },
              { name: "黑龙江", value: 14 },
              { name: "湖南", value: 28 },
              { name: "安徽", value: 27 },
              { name: "山东", value: 40 },
              { name: "新疆", value: 0 },
              { name: "江苏", value: 25 },
              { name: "浙江", value: 20 },
              { name: "江西", value: 28 },
              { name: "湖北", value: 25 },
              { name: "广西", value: 27 },
              { name: "甘肃", value: 0 },
              { name: "山西", value: 39 },
              { name: "内蒙古", value: 0 },
              { name: "陕西", value: 21 },
              { name: "吉林", value: 0 },
              { name: "福建", value: 23 },
              { name: "贵州", value: 23 },
              { name: "广东", value: 20 },
              { name: "青海", value: 0 },
              { name: "西藏", value: 0 },
              { name: "四川", value: 3 },
              { name: "宁夏", value: 0 },
              { name: "海南", value: 10 },
              { name: "台湾", value: 10 },
              { name: "香港", value: 0 },
              { name: "澳门", value: 0 }
            ]
            //数据
          }
        );
      });
      ///// 这里是写的Option的配置
      let option = {
        tooltip: {
          trigger: "item"
        },

        //左侧小导航图标
        visualMap: {
          show: true,
          orient: "vertical",
          color: "#fff",
          right: "50",
          top: "400",
          align: "left", // 拯救文字和图例的位置的重要设置
          textStyle: {
            color: "#fff",
            fontSize: 14
          },
          splitList: [
            { start: 30 },
            { start: 20, end: 30 },
            { start: 10, end: 19 },
            { start: 1, end: 9 },
            { start: 0, end: 0 }
          ],
          color: [
            "#5475f5",
            "#320792",
            "#022B56",
            "#281C07",
            "#403161",
            "#1D1B3E"
          ]
        },

        geo: {
          // 新建一个地理坐标系，地图类型是中国地图    当引用省市自治区为简体中文   beijing.js map值是‘北京’
          //  各个省份名字颜色和各个省份边界的颜色在geo中设置，不要再serise中设置，这样会产生覆盖且不生效
          map: "china",
          roam: false,
          aspectScale: 1.0,

          label: {
            normal: {
              show: true,
              textStyle: {
                color: "#7bf8fa",
                fontSize: 14
              }
            }
          },
          itemStyle: {
            // 定义样式
            normal: {
              borderWidth: 0.5, // 区域边框宽度
              borderColor: "#7DCCFA", // 区域边框颜色
              areaColor: "#ffefd5", // 区域颜色
              shadowColor: "#7DCCFA",
              shadowBlur: 6
            },
            emphasis: {
              borderWidth: 0.5,
              borderColor: "#4b0082",
              areaColor: "#ffdead"
            }
          },
          regions: [
            {
              // 隐藏南海诸岛
              name: "南海诸岛",
              itemStyle: {
                opacity: 0
              }
            }
          ]
        },

        //配置属性
        series: series
      };
      //// 最后进行渲染界面
      mapChart.setOption(option);
    },
    initBeijingMap() {
      //beijing-box
      let mapChart = this.$echarts.init(document.getElementById("beijing-box"));
      let planePath =
        "path://M1705.06,1318.313v-89.254l-319.9-221.799l0.073-208.063c0.521-84.662-26.629-121.796-63.961-121.491c-37.332-0.305-64.482,36.829-63.961,121.491l0.073,208.063l-319.9,221.799v89.254l330.343-157.288l12.238,241.308l-134.449,92.931l0.531,42.034l175.125-42.917l175.125,42.917l0.531-42.034l-134.449-92.931l12.238-241.308L1705.06,1318.313z";
      let HDData = [
        [{ name: "海淀区" }, { name: "平谷区", value: 13 }],
        [{ name: "海淀区" }, { name: "昌平区", value: 3 }],
        // [{ name: "北京" }, { name: "房山区", value: 30 }],
        [{ name: "海淀区" }, { name: "大兴区", value: 20 }]
      ];
      let geoCoordMap = {
        海淀区: [116.3, 39.95],
        平谷区: [117.12, 40.13],
        昌平区: [116.23, 40.22],
        大兴区: [116.33, 39.73]
      };
      let convertData = function(data) {
        let res = [];
        for (let i = 0; i < data.length; i++) {
          let dataItem = data[i];
          let fromCoord = geoCoordMap[dataItem[0].name];
          let toCoord = geoCoordMap[dataItem[1].name];
          if (fromCoord && toCoord) {
            res.push({
              fromName: dataItem[0].name,
              toName: dataItem[1].name,
              coords: [fromCoord, toCoord]
            });
          }
        }
        return res;
      };
      let color = "#7BF8FA";
      let series = [];
      [["海淀区", HDData]].forEach(function(item, i) {
        series.push(
          {
            name: item[0],
            type: "lines",
            zlevel: 1,
            effect: {
              // show: true,
              // period: 6,
              // trailLength: 0.7,
              // color: "#fff",
              symbolSize: 3
            },
            lineStyle: {
              normal: {
                color: color,
                width: 0,
                curveness: 0.2,
                shadowBlur: 6,
                shadowColor: "#7BF8FA"
              }
            },
            data: convertData(item[1])
          },
          {
            name: item[0],
            type: "lines",
            zlevel: 2,
            symbol: ["circle", "circle"],
            symbolSize: 2,
            color: "#fff",
            // effect: {
            //   show: true,
            //   period: 6,
            //   trailLength: 0,
            //   symbol: planePath,
            //   symbolSize: 15
            // },
            lineStyle: {
              color: "#7BF8FA",
              width: 2,
              opacity: 1,
              curveness: 0.3,
              shadowBlur: 6,
              shadowColor: "#7BF8FA"
            },
            data: convertData(item[1])
          },
          {
            name: item[0],
            type: "scatter",
            coordinateSystem: "geo",
            zlevel: 2,
            rippleEffect: {
              brushType: "stroke"
            },
            // label: {
            //   show: true,
            //   position: "right",
            //   formatter: "{b}"
            // },
            symbolSize: function(val) {
             // debugger;
              return val[2] / 8;
            },
            itemStyle: {
              color: "#7BF8FA",
              shadowBlur: 6,
              shadowColor: "#7BF8FA"
            },
            data: item[1].map(function(dataItem) {
              return {
                name: dataItem[1].name,
                value: geoCoordMap[dataItem[1].name].concat([dataItem[1].value])
              };
            })
          },
          {
            name: "", // 显示的名字
            type: "map",
            mapType: "北京",
            geoIndex: 0,
            roam: true,
            label: {
              normal: {
                show: true, // 显示省份标签
                textStyle: {
                  color: "blue"
                } // 省份标签字体颜色
              },
              emphasis: {
                // 对应的鼠标悬浮效果
                show: false,
                textStyle: {
                  color: "#800080"
                }
              }
            },

            data: [
              { name: "海淀区", value: 50 },
              { name: "顺义区", value: 34 },
              { name: "朝阳区", value: 40 },
              { name: "延庆区", value: 28 },
              { name: "丰台区", value: 40 },
              { name: "昌平区", value: 40 },
              { name: "房山区", value: 0 },
              { name: "通州区", value: 9 },
              { name: "平谷区", value: 14 },
              { name: "密云区", value: 28 },
              { name: "石景山区", value: 27 },
              { name: "大兴区", value: 40 },
              { name: "门头沟区", value: 0 },
              { name: "西城区", value: 35 },
              { name: "怀柔区", value: 5 },
              { name: "东城区", value: 15 }
            ] //数据
            // 绘制线
          }
        );
      });
      ///// 这里是写的Option的配置
      let option = {
        tooltip: {
          trigger: "item"
        },

        //左侧小导航图标
        visualMap: {
          show: true,
          orient: "vertical",
          color: "#fff",
          right: "50",
          top: "400",
          align: "left", // 拯救文字和图例的位置的重要设置
          textStyle: {
            color: "#fff",
            fontSize: 14
          },
          splitList: [
            { start: 30 },
            { start: 20, end: 30 },
            { start: 10, end: 19 },
            { start: 1, end: 9 },
            { start: 0, end: 0 }
          ],
          color: [
            "#5475f5",
            "#320792",
            "#022B56",
            "#281C07",
            "#403161",
            "#1D1B3E"
          ]
        },
        geo: {
          // 新建一个地理坐标系，地图类型是中国地图    当引用省市自治区为简体中文   beijing.js map值是‘北京’
          //  各个省份名字颜色和各个省份边界的颜色在geo中设置，不要再serise中设置，这样会产生覆盖且不生效
          map: "北京",
          aspectScale: 1.3,
          roam: false,
          label: {
            normal: {
              show: true,
              textStyle: {
                color: "#7bf8fa",
                fontSize: 14
              }
            }
          },
          itemStyle: {
            // 定义样式
            normal: {
              borderWidth: 0.5, // 区域边框宽度
              borderColor: "#7DCCFA", // 区域边框颜色
              areaColor: "#ffefd5", // 区域颜色
              shadowColor: "#7DCCFA",
              shadowBlur: 6
            },
            emphasis: {
              borderWidth: 0.5,
              borderColor: "#4b0082",
              areaColor: "#ffdead"
            }
          },
          regions: [
            {
              // 隐藏南海诸岛
              name: "南海诸岛",
              itemStyle: {
                opacity: 0
              }
            }
          ]
        },
        //配置属性
        series: series
      };
      //// 最后进行渲染界面
      mapChart.setOption(option);
    },

    initWuhanMap() {
      let url = "../../../static/geo/city/wuhan.json";
      let request = new XMLHttpRequest();
      request.open("get", url);
      request.send(null);
      request.onload = () => {
        if (request.status === 200) {
          let wuhanJson = JSON.parse(request.responseText);
          console.log(wuhanJson);
          /////
          this.$echarts.registerMap("武汉", wuhanJson);
          let mapChart = this.$echarts.init(
            document.getElementById("wuhan-box")
          );

          let planePath =
            "path://M1705.06,1318.313v-89.254l-319.9-221.799l0.073-208.063c0.521-84.662-26.629-121.796-63.961-121.491c-37.332-0.305-64.482,36.829-63.961,121.491l0.073,208.063l-319.9,221.799v89.254l330.343-157.288l12.238,241.308l-134.449,92.931l0.531,42.034l175.125-42.917l175.125,42.917l0.531-42.034l-134.449-92.931l12.238-241.308L1705.06,1318.313z";

          let WHData = [
            [{ name: "武昌区" }, { name: "江岸区", value: 10 }],
            [{ name: "武昌区" }, { name: "东西湖区", value: 34 }],
            [{ name: "武昌区" }, { name: "江夏区", value: 23 }],
            [{ name: "武昌区" }, { name: "汉南区", value: 5 }],
            [{ name: "武昌区" }, { name: "洪山区", value: 18 }]
          ];
          let geoCoordMap = {
            武昌区: [114.3, 30.57],
            江岸区: [114.3, 30.6],
            东西湖区: [114.13, 30.62],
            江夏区: [114.32, 30.35],
            汉南区: [114.08, 30.32],
            洪山区: [114.33, 30.5]
          };
          let convertData = function(data) {
            let res = [];
            for (let i = 0; i < data.length; i++) {
              let dataItem = data[i];
              let fromCoord = geoCoordMap[dataItem[0].name];
              let toCoord = geoCoordMap[dataItem[1].name];
              if (fromCoord && toCoord) {
                res.push({
                  fromName: dataItem[0].name,
                  toName: dataItem[1].name,
                  coords: [fromCoord, toCoord]
                });
              }
            }
            return res;
          };
          //  let color = ["#7BF8FA", "#ffa022", "#46bee9"];
          let color = "#7BF8FA";
          let series = [];
          [["武昌区", WHData]].forEach(function(item, i) {
            series.push(
              {
                name: item[0],
                type: "lines",
                zlevel: 1,

                lineStyle: {
                  normal: {
                    color: color,
                    // todo
                    shadowBlur: 6,
                    shadowColor: "#7BF8FA",
                    width: 0,
                    curveness: 0.2
                  }
                },
                data: convertData(item[1])
              },
              {
                name: item[0],
                type: "lines",
                zlevel: 2,
                symbol: ["circle", "circle"],
                symbolSize: 2,
                color: "#fff",
                lineStyle: {
                  color: "#7BF8FA",
                  width: 2,
                  opacity: 1,
                  curveness: 0.3,
                  // todo
                  shadowColor: "#7BF8FA",
                  shadowBlur: 6
                },
                data: convertData(item[1])
              },
              {
                name: item[0],
                type: "scatter",
                coordinateSystem: "geo",
                zlevel: 2,
                symbolSize: function(val) {
                  return val[2] / 8;
                },
                itemStyle: {
                  color: "#7BF8FA",
                  // todo
                  shadowColor: "#7BF8FA",
                  shadowBlur: 6
                },
                data: item[1].map(function(dataItem) {
                  return {
                    name: dataItem[1].name,
                    value: geoCoordMap[dataItem[1].name].concat([
                      dataItem[1].value
                    ])
                  };
                })
              },
              {
                type: "scatter", // series图标类型
                coordinateSystem: "geo", // 对应上方配置   series坐标系类型
                name: "", // 显示的名字
                type: "map",
                mapType: "wuhan",
                geoIndex: 0,
                zlevel: -1,
                roam: true,
                label: {
                  normal: {
                    show: true, // 显示省份标签
                    position: "inside",
                    offset: [0, 0],
                    textStyle: {
                      color: "blue"
                    } // 省份标签字体颜色
                  },
                  emphasis: {
                    // 对应的鼠标悬浮效果
                    show: false,
                    textStyle: {
                      color: "#800080"
                    }
                  }
                },

                data: [
                  { name: "武昌区", value: 50 },
                  { name: "汉阳区", value: 34 },
                  { name: "硚口区", value: 40 },
                  { name: "江岸区", value: 28 },
                  { name: "江汉区", value: 40 },
                  { name: "青山区", value: 40 },
                  { name: "洪山区", value: 0 },
                  { name: "蔡甸区", value: 9 },
                  { name: "江夏区", value: 14 },
                  { name: "黄陂区", value: 28 },
                  { name: "新洲区", value: 27 },
                  { name: "东西湖区", value: 40 },
                  { name: "汉南区", value: 0 }
                ]
                //数据
              }
            );
          });
          let option = {
            tooltip: {
              trigger: "item"
            },

            //左侧小导航图标
            visualMap: {
              show: true,
              orient: "vertical",
              color: "#fff",
              right: "50",
              top: "400",
              align: "left", // 拯救文字和图例的位置的重要设置
              textStyle: {
                color: "#fff",
                fontSize: 14
              },
              splitList: [
                { start: 30 },
                { start: 20, end: 30 },
                { start: 10, end: 19 },
                { start: 1, end: 9 },
                { start: 0, end: 0 }
              ],
              color: [
                "#5475f5",
                "#320792",
                "#022B56",
                "#281C07",
                "#403161",
                "#1D1B3E"
              ]
            },
            geo: {
              // 新建一个地理坐标系，地图类型是中国地图    当引用省市自治区为简体中文   beijing.js map值是‘北京’
              //  各个省份名字颜色和各个省份边界的颜色在geo中设置，不要再serise中设置，这样会产生覆盖且不生效
              map: "武汉",
              roam: false,
              aspectScale: 1.7,

              label: {
                normal: {
                  show: true,
                  textStyle: {
                    color: "#7bf8fa",
                    fontSize: 14
                  }
                }
              },
              itemStyle: {
                // 定义样式
                normal: {
                  borderWidth: 0.5, // 区域边框宽度
                  borderColor: "#7DCCFA", // 区域边框颜色
                  areaColor: "#ffefd5", // 区域颜色
                  shadowColor: "#7DCCFA",
                  shadowBlur: 6
                },
                emphasis: {
                  borderWidth: 0.5,
                  borderColor: "#4b0082",
                  areaColor: "#ffdead"
                }
              }
            },
            //配置属性
            series: series
          };
          //// 最后进行渲染界面
          mapChart.setOption(option);
        }
      };
    },
    // 按钮点击切换显示地图
    clickCategoryType(item) {
      this.categoryType.forEach((i, index) => {
        i.checked = false;
      });
      item.checked = !item.checked;

      let curCateType = "";
      this.categoryType.forEach(item => {
        if (item.checked) {
          curCateType = item.value;
        }
      });
      if (curCateType === "china") {
        // todo
        this.showChinaMap = true;
        this.showBeijingMap = false;
        this.showWuhanMap = false;
      } else if (curCateType === "beijing") {
        this.showChinaMap = false;
        this.showBeijingMap = true;
        this.showWuhanMap = false;
      } else if (curCateType === "wuhan") {
        this.showChinaMap = false;
        this.showBeijingMap = false;
        this.showWuhanMap = true;
      }
      this.initMap();
    }
  }
};
</script>

<style scoped lang="scss">
.business-state-wrap {
  background-image: url("../../assets/images/projectCase/bg.png");
  background-position: 35% 10%;
  position: relative;
  top: 0px;
  color: $light;
  .top-box {
    font-size: 14px;
    height: 30px;
    margin: 0 auto;
    text-align: center;
    .line-left{
      position: absolute;
      width: 576px;
      height:1px;
      border:1px solid #7bf8fa;
      border-radius: 30%;
      left:0;
    }
    .line-right{
      position: absolute;
      width: 505px;
      height:1px;
      border:1px solid #7bf8fa;
      border-radius: 30%;
      right:0;
    }
    .top-name {
      font-size: 18px;
      margin-right: 5px;
    }
  }
  .left-top {
    float: left;
    box-sizing: border-box;
    margin-top: 25px;
    overflow: auto;
    width: 300px;
    height: 330px;
    overflow-y: auto;
    padding-top: 8px;
    background-color: rgba(28, 39, 59, 0.2);
    .item-wrap {
      margin-left: -20px;
      .item-li {
        margin-bottom: 28px;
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
    /deep/
      .progress-box
      .el-progress-bar
      .el-progress-bar__outer
      .el-progress-bar__inner {
      background: linear-gradient(
        to right,
        rgba(121, 197, 233, 1),
        rgba(3, 130, 170, 1)
      );
    }
    .progress-box {
      padding-right: 8px;
      width: 100%;
      .el-progress__text {
        color: #7bf8fa;
      }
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
        margin-left: 5px;
      }
    }
  }
  .middle-top {
    position: relative;
    .card-wrap {
      // 整体设置公共的样式
      position: absolute;
      width: 230px;
      height: 100px;
      float: right;
      top: 35px;
      text-align: center;
      .card-item {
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
    .card-wrap-one {
      left: 330px;
    }
    .card-wrap-two {
      left: 590px;
    }
    .card-wrap-three {
      left: 850px;
    }
    .card-wrap-four {
      left: 1110px;
    }
  }
  .right-top {
    position: absolute;
    right: 10px;
    height: 200px;
    background-color: rgba(28, 39, 59, 0.2);
    width: 280px;
    top: 60px;
    color: #7bf8fa;
    font-size: 14px;
    .title-color {
      color: #7bf8fa;
    }
    .user-active {
      /deep/ .progress-box .el-progress-bar__outer {
        background-color: rgba(28, 39, 59, 0.6);
      }
      /deep/ .progress-box .el-progress__text {
        color: #7bf8fa;
      }
      .progress-box {
        padding-right: 8px;
      }
      /deep/
        .progress-box
        .el-progress-bar
        .el-progress-bar__outer
        .el-progress-bar__inner {
        background: linear-gradient(
          to right,
          rgba(121, 197, 233, 1),
          rgba(3, 130, 170, 1)
        );
      }
    }
    .user-info-box {
      margin: 13px 20px 6px;
      width: 100%;
      .number {
        margin-left: 5px;
        font-size: 24px;
      }
    }
  }
  .left-middle {
    margin-top: 370px;
    left: 0;
    background-color: rgba(28, 39, 59, 0.2);
    width: 350px;
    height: 330px;
    .top-wrap {
      width: 100%;
      height: 35px;
      padding-top: 5px;
      color: #7bf8fa;
      .title-left {
        left: 0;
        margin-right: 10px;
        font-size: 16px;
        .under-line {
          height: 2px;
          width: 112px;
          background-color: #7bf8fa;
          position: absolute;
          top: 430px;
          left: 0;
        }
      }
      .title-right {
        font-size: 14px;
        display: inline-block;
        margin-left: 20px;
      }
    }
    .middle-wrap {
      position: relative;
      .pie-left {
        height: 120px;
        width: 120px;
        display: inline-block;
      }
      .pie-middle {
        height: 120px;
        width: 120px;
        display: inline-block;
        position: absolute;
        left: 120px;
      }
      .pie-right {
        height: 120px;
        width: 120px;
        display: inline-block;
        position: absolute;
        left: 230px;
      }
    }
    .title-wrap {
      font-size: 16px;
      color: #7bf8fa;
      margin-top: -15px;
      .left-title {
        margin-left: 40px;
      }
      .middle-title {
        margin-left: 65px;
      }
      .right-title {
        margin-left: 45px;
      }
    }
    .table-wrap {
      margin-top: 15px;
      width: 100%;
      font-size: 14px;
      .table-items {
        border: 1px;
        border-collapse: 0;
        padding: 0;
        text-align: center;
        border: 1px solid rgba(120, 245, 248, 0.3);
      }
      th {
        border: 1px solid rgba(120, 245, 248, 0.3);
        color: #7bf8fa;
      }
      td {
        border: 1px solid rgba(120, 245, 248, 0.3);
        text-align: center;
        width: 170px;
        height: 40px;
      }
    }
  }
  .left-bottom {
    background-color: rgba(28, 39, 59, 0.2);
    margin-top: 10px;
    width: 350px;
    font-size: 14px;
    color: #7bf8fa;
    position: relative;
    .left-bottom-item {
      width: 100%;
      height: 30px;
      padding-left: 10px;
      margin-bottom: 10px;
      .item-top {
      }
      .item-middle {
        position: absolute;
        left: 200px;
        width: 1px;
        height: 15px;
        background-color: #7bf8fa;
      }
      .item-bottom {
        position: absolute;
        left: 250px;
      }
    }
  }
  .right-bottom {
    width: 280px;
    height: 565px;
    margin-top: 5px;
    position: absolute;
    right: 10px;
    top: 268px;
    font-size: 14px;
    .right-bottom-item {
      width: 100%;
      height: 73px;
      margin-bottom: 10px;
      background-color: rgba(28, 39, 59, 0.2);
      color: #7bf8fa;
      .item-title {
        font-size: 16px;
        text-align: center;
        padding-top: 8px;
      }
      .item-info {
        font-size: 14px;
        .info-left {
          display: inline-block;
          width: 50%;
          margin-left: 20px;
          margin-top: 5px;
        }
        .info-right {
          width: 50%;
          margin-right: 5px;
        }
      }
    }
  }
  .middle-box {
    width: 990px;
    height: 660px;
    // background-color: rgba(28, 39, 59, 0.2);
    position: absolute;
    left: 370px;
    top: 190px;
    text-align: center;
    .map-title {
      font-size: 14px;
      position: absolute;
      top: 375px;
      left: 855px;
    }
    .map-box {
      height: 610px;
      width: 990px;
    }
    .btn-wrap {
      margin: -30px auto;
      text-align: center;
      .type-choose-options {
        display: inline-block;
        padding-left: 0px;

        .type-choose-option {
          display: inline-block;
          list-style-type: none;
          border: 1px solid rgba(123, 248, 250, 0.2);
          border-radius: 4px;
          width: 90px;
          height: 40px;
          cursor: pointer;
          padding: 9px 15px;
          font-size: 16px;
          border-radius: 3px;
          margin-right: 15px;
          background-color: $bg;

          &.active,
          &:hover {
            // color:"#7BF8FA";
            // opacity: 0.4;
           box-shadow:0px 0px 10px 5px rgba(123,248,250,0.1) inset;
            background: linear-gradient(
              90deg,
              rgba(153, 162, 163, 0.16),
              rgba(36, 45, 83,0.01),
              rgba(153, 162, 163, 0.16)
            );
            // background: linear-gradient(45deg,rgba(153, 162, 163, 0.5),rgba(2, 36, 36, 1),rgba(153, 162, 163, 0.5))
            // background:  #7BF8FA
          }
        }
        .btn-title{
          color:#7bf8fa;
        }
      }
      // .item-btn {
      //   width: 90px;
      //   height: 40px;
      //   position: absolute;
      //   border: 1px solid black;
      //   padding: 10px 20px;
      //   font-size: 16px;
      // }
      // .item-btn-left {
      //   left: 380px;
      // }
      // .item-btn-middle {
      //   left: 490px;
      // }
      // .item-btn-right {
      //   left: 600px;
      // }
    }
  }
}
</style>
