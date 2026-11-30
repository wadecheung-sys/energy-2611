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
      <span class="top-name">整体项目案例展示</span>
      <span class="top-time">统计数据截至时间</span>
      {{statisticTime}}
    </div>
    <div class="left-box">
      <span></span>
      <span></span>
      <span></span>
      <span></span>
      <!-- <slot></slot> -->
      <!-- <div class="trapezoid"></div> -->
      <div class="top-line"></div>
      <div class="bottom-line"></div>
      <div class="left-line"></div>

      <div class="box-title title-color">
        <div>2019年重点项目top10</div>
      </div>
      <ul class="item-wrap">
        <li v-for="(item,index) in rankList " :key="index" class="item-li">
          <div class="rank-box">
            {{rankList[index].name}}
            <div class="rank-number">
              合同额 ：
              <div class="rank-number-color">{{rankList[index].avg}}</div>万元
            </div>
          </div>
          <div class="progress-box">
            <el-progress
              :percentage="rankList[index].avg/1000*100"
              :show-text="false"
              color="linear-gradient(to right,rgba(75,155,255,0.2),rgba(172,244,253,0.3))"
            ></el-progress>
          </div>
        </li>
      </ul>
      <div class="left-bottom-box">
        <div class="card-number">2,585.21</div>
        <div class="card-title">
          <div class>2019年累计项目总额（万元）</div>
        </div>
      </div>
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

    <div class="map-pie-box">
      <div class="map-box" id="map-box"></div>
      <div class="map-title">项目数量</div>
      <div class="pie-wrap">
        <div class="pie-box" id="pie-box"></div>
      </div>
    </div>
  </div>
</template>
<script>
import vMap from "@/components/map";
import reactBox from "@/components/reactBox";
import indexBg from "@/assets/images/three/3d_index1x.png";
import "echarts/map/js/china.js";

export default {
  name: "overAllProject",
  components: {
    vMap,
    reactBox
  },
  data() {
    return {
      statisticTime: " 2020 - 01 - 01",
      loadLock: false, //整个页loading动画锁
      rankList: [
        {
          name: "延崇高速",
          avg: 843.63
        },
        {
          name: "美兰机场",
          avg: 205.0
        },
        {
          name: "国投金融大厦",
          avg: 190.89
        },
        {
          name: "北京市公安局",
          avg: 167.0
        },
        {
          name: "河北省园林博览会",
          avg: 128.0
        },
        {
          name: "延崇高速公路",
          avg: 68.88
        },
        {
          name: "唐山港集团",
          avg: 65.65
        },
        {
          name: "平高集团",
          avg: 60.44
        },
        {
          name: "北京电力自动化",
          avg: 52.79
        },
        {
          name: "中国科学院电工研究所",
          avg: 33.24
        }
      ]
    };
  },
  mounted() {
    this.initChinaMap();
    this.initPieChart();
  },
  methods: {
    // 初始化显示地图
    initChinaMap() {
      let mapChart = this.$echarts.init(document.getElementById("map-box"));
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

      // let SHData = [
      //   [{ name: "上海" }, { name: "包头", value: 95 }],
      //   [{ name: "上海" }, { name: "昆明", value: 90 }],
      //   [{ name: "上海" }, { name: "广州", value: 80 }],
      //   [{ name: "上海" }, { name: "郑州", value: 70 }],
      //   [{ name: "上海" }, { name: "长春", value: 60 }],
      //   [{ name: "上海" }, { name: "重庆", value: 50 }],
      //   [{ name: "上海" }, { name: "长沙", value: 40 }],
      //   [{ name: "上海" }, { name: "北京", value: 30 }],
      //   [{ name: "上海" }, { name: "丹东", value: 20 }],
      //   [{ name: "上海" }, { name: "大连", value: 10 }]
      // ];

      // let GZData = [
      //   [{ name: "广州" }, { name: "福州", value: 95 }],
      //   [{ name: "广州" }, { name: "太原", value: 90 }],
      //   [{ name: "广州" }, { name: "长春", value: 80 }],
      //   [{ name: "广州" }, { name: "重庆", value: 70 }],
      //   [{ name: "广州" }, { name: "西安", value: 60 }],
      //   [{ name: "广州" }, { name: "成都", value: 50 }],
      //   [{ name: "广州" }, { name: "常州", value: 40 }],
      //   [{ name: "广州" }, { name: "北京", value: 30 }],
      //   [{ name: "广州" }, { name: "北海", value: 20 }],
      //   [{ name: "广州" }, { name: "海口", value: 10 }]
      // ];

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

      let option = {
        tooltip: {
          trigger: "item"
        },
        //左侧小导航图标
        visualMap: {
          show: true,
          orient: "vertical",
          color: "#fff",
          left: "50",
          top: "500",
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
          aspectScale: 0.8,
          zoom: 1.25,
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
              borderWidth: 1, // 区域边框宽度
              borderColor: "#7DCCFA", // 区域边框颜色
              areaColor: "#ffefd5", // 区域颜色
              shadowColor: "#7DCCFA",
              shadowBlur: 6
            },
            emphasis: {
              borderWidth: 2,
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
    // 初始化显示饼图

    initPieChart() {
      let chart = this.$echarts.init(document.getElementById("pie-box"));
      let seriesData = [
        { value: 5.1, name: "公共管理，社会保障和社会组织" }, //63.5
        { value: 7.6, name: "房地产业" }, //23
        { value: 20.18, name: "电力，热力，燃气，水产，供应业" }, //13.5
        { value: 3.5, name: "其他" }, //63.5
        { value: 4.5, name: "制造业" }, //63.5
        { value: 3.3, name: "金融业" }, //23
        { value: 7.6, name: "教育" }, //13.5
        { value: 8.7, name: "信息传输，软件和信息服务业务" }, //63.5
        { value: 5.5, name: "文化，体育，娱乐业" }, //23
        { value: 6.4, name: "卫生和社会工作" }, //13.5
        { value: 15.12, name: "交通，运输，仓储" }, //63.5
        { value: 6.3, name: "科学研究和技术服务业" }, //23
        { value: 6.2, name: "水利,环境和公共设施管理业" } //13.5
      ];

      let option = {
        grid: {
          left: "30%"
        },
        tooltip: {
          trigger: "item",
          formatter: "{b} : {c} ({d}%)"
        },
        color: [
          "#FF9374",
          "#379C10",
          "#7BF8FA",
          "#E787FF",
          "#FF5656",
          "#25BF75",
          "#3920B0",
          "#BBABFE",
          "#7BF8FA",
          "#FCB58A",
          "#CA7217",
          "#0483F9",
          "#45BEEB"
        ],
        //color: ['#ef7184', '#db96fb', '#84cbfc', '#fac074', '#79a0fd', '#3374f6', '#ff9374', '#85d1c1',],
        series: [
          {
            type: "pie",
            radius: ["30%", "50%"], // 控制圆的是否空
            labelLine: {
              // 设置指示线的长度
              normal: {
                length: 50
              }
            },
            avoidLabelOverlap: false,
            label: {
              normal: {
                // formatter: '{b|{b}：}{per|{d}%}  ',
                formatter: e => {
                  let newStr = " ";
                  let start, end;
                  let name_len = e.name.length; //每个内容名称的长度
                  let max_name = 6; //每行最多显示的字数
                  let new_row = Math.ceil(name_len / max_name); // 最多能显示几行，向上取整比如2.1就是3行
                  if (name_len > max_name) {
                    //如果长度大于每行最多显示的字数
                    for (let i = 0; i < new_row; i++) {
                      //循环次数就是行数
                      let old = ""; //每次截取的字符
                      start = i * max_name; //截取的起点
                      end = start + max_name; //截取的终点
                      if (i == new_row - 1) {
                        //最后一行就不换行了
                        old = e.name.substring(start);
                      } else {
                        old = e.name.substring(start, end) + "\n";
                      }
                      newStr += old; //拼接字符串
                    }
                  } else {
                    //如果小于每行最多显示的字数就返回原来的字符串
                    newStr = e.name;
                  }
                  return `{b|${newStr}: }{per|${e.percent}%}`;
                },
                rich: {
                  a: {
                    color: "#999",
                    lineHeight: 22,
                    align: "center"
                  },
                  hr: {
                    borderColor: "#aaa",
                    width: "100%",
                    borderWidth: 0.1,
                    height: 0
                  },
                  b: {
                    fontSize: 14,
                    lineHeight: 20
                  },
                  per: {
                    color: [
                      "#FF9374",
                      "#379C10",
                      "#7BF8FA",
                      "#E787FF",
                      "#FF5656",
                      "#25BF75",
                      "#3920B0",
                      "#BBABFE",
                      "#7BF8FA",
                      "#FCB58A",
                      "#CA7217",
                      "#0483F9",
                      "#45BEEB"
                    ],
                    padding: [2, 4],
                    borderRadius: 2
                  }
                }
              }
            },
            data: seriesData,
            itemStyle: {
              emphasis: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: "rgba(0, 0, 0, 0.5)"
              }
            }
          }
        ]
      };
      chart.setOption(option, true);
    }
  }
};
</script>
<style scoped lang="scss">
.collection-warp {
  background-image: url("../../assets/images/projectCase/bg.png");
  background-position: 35% 10%;
  position: relative;
  overflow: hidden;
  top: 0px;
  color: $light;
  .top-box {
    font-size: 14px;
    height: 30px;
    margin: 0 auto;
    text-align: center;
    .line-left{
      position: absolute;
      width: 575px;
      height:1px;
      border:1px solid #7bf8fa;
      border-radius: 30%;
      left:0;
    }
    .line-right{
      position: absolute;
      width: 501px;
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
  .left-box {
    background-color: rgba(28, 39, 59, 0.3);
    position: relative;
    width: 400px;
    height: 800px; // 宽高可以随意调整
    border: 1px solid rgba(55, 108, 242, 0.3);
    border-radius: 3px;
    margin-left: 25px;
    margin-bottom: 50px;
    top: 40px;
    span {
      position: absolute;
      padding: 8px;
      border-style: solid;
      border-color: #7bf8fa;
      &:nth-child(1) {
        left: -2px;
        top: -2px;
        border-width: 4px 0 0 4px;
        border-top-left-radius: 8px;
      }
      &:nth-child(2) {
        right: -2px;
        top: -2px;
        border-width: 4px 4px 0 0;
        border-top-right-radius: 8px;
      }
      &:nth-child(3) {
        right: -2px;
        bottom: -2px;
        border-width: 0 4px 4px 0;
        border-bottom-right-radius: 8px;
      }
      &:nth-child(4) {
        left: -2px;
        bottom: -2px;
        border-width: 0 0 4px 4px;
        border-bottom-left-radius: 8px;
      }
    }
    .top-line,
    .bottom-line,
    .left-line {
      background-color: #7bf8fa;
      position: absolute;
      top: 96px;
      left: 100px;
    }
    .left-line {
      width: 2px;
      height: 35px;
      left: -18px;
      top: 76px;
      border-right: 3px;
    }
    .bottom-line {
      transform: rotate(45deg);
      left: -10px;
      top: 60px;
      width: 2px;
      height: 20px;
    }
    .top-line {
      transform: rotate(135deg);
      left: -10px;
      top: 107px;
      width: 2px;
      height: 19px;
    }
    .title-color {
      color: #7bf8fa;
      margin-top: 15px;
      font-size: 16px;
    }
    .item-wrap {
      margin-left: -20px;
      .item-li {
        margin-bottom: 38px;
        .rank-box {
          margin: 20px 7.5px 3px 7.5px;
          color: #fff;
          font-size: 14px;
          position: relative;
          .rank-number {
            position: absolute;
            left: 210px;
            right: 10px;
            display: inline-block;
            .rank-number-color {
              display: inline-block;
              color: #7bf8fa;
            }
          }
        }
        /deep/ .progress-box .el-progress-bar__outer {
          background-color: rgba(28, 39, 59, 0.6);
        }
        /deep/ .progress-box .el-progress-bar__inner {
          background-color: unset;
          background-image: linear-gradient(to right, #4b9bff, #acf4fd);
        }
        .progress-box {
          padding-right: 8px;
        }
      }
    }
    .left-bottom-box {
      text-align: center;
      border: 1px solid rgba(55, 108, 242, 0.3);
      margin: 0px 10px;
      height: 70px;
      padding: 10px 0;
      .card-title {
        font-size: 14px;
        margin-top: 6px;
      }
      .card-number {
        font-size: 26px;
        color: #7bf8fa;
      }
    }
  }
  .middle-top {
    position: relative;
    left: 120px;
    top: -834px;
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
      left: 370px;
    }
    .card-wrap-two {
      left: 630px;
    }
    .card-wrap-three {
      left: 890px;
    }
    .card-wrap-four {
      left: 1150px;
    }
  }
  .map-pie-box {
    height: 700px;
    // background-color: pink;
    position: absolute;
    left: 430px;
    top: 200px;
  }
  .map-box {
    height: 100%;
    width: 600px;
    display: inline-block;
  }
  .map-title {
    position: absolute;
    top: 480px;
    left: 54px;
    font-size: 14px;
  }
  .pie-wrap {
    height: 100%;

    display: inline-block;

    .pie-box {
      padding: 10px auto;
      height: 100%;
      width: 600px;
      display: inline-block;
      z-index: 999;
      canvas {
        z-index: 999;
      }
    }
  }
}
</style>
