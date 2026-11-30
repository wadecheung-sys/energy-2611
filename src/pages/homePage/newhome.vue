<template>
  <div
    class="summary-situation-wrap"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <!-- <div
      :class="{
        homemap: globalval.isAllScreen == false,
        homemapallscreen: globalval.isAllScreen == true,
      }"
      id="map"
    ></div> -->
    <div class="centerimg" ></div>
    <div class="homepage">
      <div class="left y" style="width: 27%">
        <div class="left1 e">
          <div class="titleimg"><dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
          <div class="title">各月吞吐量(TEU)</div></div>
          <div class="gyttl" style="width: 100%; height: 17vh" id="gyttl"></div>
        </div>
        <div class="left2 e">
          <div class="titleimg">
            <div class="title">吞吐量构成(TEU)</div>
          </div>
          <dv-border-box-10>
          <div
            class="ttlgc"
            style="width: 100%; height: 17vh; display: flex; position: relative"
          >
            <!-- <div class="gc_ttlzl">吞吐量总量: 110010</div> -->
            <div id="ttl_l" style="width: 50%; height: 17vh"></div>
            <div id="ttl_r" style="width: 50%; height: 17vh"></div>
          </div>
          </dv-border-box-10>
        </div>
        <div class="left3 e">
          <div class="titleimg">
            <div class="title">水电气油用量及占比</div>
            <div class="period-switch">
              <span v-for="p in periods" :key="p.value" :class="{ on: ptype === p.value }" @click="switchPeriod(p.value)">{{ p.name }}</span>
            </div>
          </div>
          <div class="ny-wrap">
            <div id="ny_pie" style="width: 46%; height: 15vh"></div>
            <div class="ny-list">
              <div class="ny-item" v-for="it in energyItems" :key="it.key">
                <span class="nm">{{ it.name }}</span>
                <span class="vl">{{ it.value }}</span>
                <span class="un">{{ it.unit }}</span>
                <span class="rt">{{ it.ratio }}%</span>
              </div>
            </div>
          </div>
          <div class="ny-carbon">
            <span>本期碳排放 <b>{{ carbon.total }}</b> tCO₂</span>
            <span class="sep">|</span>
            <span>绿电 <b>{{ carbon.greenKwh }}</b> 万kWh</span>
            <span class="sep">|</span>
            <span>绿电节碳 <b>{{ carbon.greenCarbon }}</b> tCO₂</span>
          </div>
        </div>
        <div class="left4 e">
          <div class="titleimg">
            <div class="title">在港航次完成作业情况</div>
          </div>
          <div class="left4_table" style="height: 20vh">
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
        </div>
      </div>
      <div class="middletop">
        <span class="s1">总吞吐量:</span>
        <span class="s2"><fyNum :num="zttl" :normalNumSize="'24px'" :normalWidth="'24px'" ></fyNum> TEU</span>
      </div>
      <div
        :class="{
          middleleft: globalval.isAllScreen == false,
          middleleftallscreen: globalval.isAllScreen == true,
        }"
        class="middle y"
        style="width: 32%"
      >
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
      <div
        class="right y"
        style="width: 28%; margin-top: 10px; margin-right: 0"
      >
        <div class="right1 e">
          <div class="title">能耗概况</div>
          <div class="main">
            <div class="rl">
              <dv-decoration-9></dv-decoration-9>
              <div class="val"></div>
            </div>
            <div class="rr">
              <div class="rr2 xian">年度总耗油量：</div>
              <div class="rr1">{{ yearData.nhoil }} T</div>
              <div class="rr2 xian">年度总耗电量：</div>
              <div class="rr1">{{ (yearData.nhep/10000).toFixed(2) }} 万kWh</div>
            </div>
          </div>
        </div>
        <div class="right2 e">
          <div class="title">设备当年平均能耗 (tce/万标箱)</div>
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
        </div>
        <div class="right3 e">
          <div class="titleimg">
            <dv-decoration-3 style="width: 150px;height: 30px;position: absolute;right: 0;" />
            <div class="title">能源分析</div>
            <div class="period-switch r3ps">
              <span v-for="p in periods" :key="p.value" :class="{ on: ptype === p.value }" @click="switchPeriod(p.value)">{{ p.name }}</span>
            </div>
          </div>
          <div class="main">
            <div
              v-for="i in btnList"
              @click="changeBtn(i)"
              :class="i.selected == true ? 'r3b selected' : 'r3b'"
              :key="i.value"
            >
              <!-- <div class="heng"></div> -->
              <div>{{ i.name }}</div>
            </div>
          </div>
          <div class="sjfx" style="width: 100%; height: 28vh" id="sjfx"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getSession, setSession } from "@/utils/tools";
import bottom1 from "@/assets/images/newMenu/bottom1.png";
import bottom2 from "@/assets/images/newMenu/bottom2.png";
import bottom3 from "@/assets/images/newMenu/bottom3.png";
import bottom4 from "@/assets/images/newMenu/bottom4.png";
import r2_1 from "@/assets/images/newMenu/r2_1.png";
import r2_2 from "@/assets/images/newMenu/r2_2.png";
import r2_3 from "@/assets/images/newMenu/r2_3.png";
import r2_4 from "@/assets/images/newMenu/r2_4.png";
import globalval from "@/utils/globalval";

import fyNum from "./fyNum.vue";


export default {
  name: "newhome",
  components:{fyNum},
  data() {
    return {
      globalval,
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
      periods: [
        { name: '日', value: 'day' },
        { name: '月', value: 'month' },
        { name: '年', value: 'year' }
      ],
      ptype: 'year',
      energyItems: [],
      carbon: {},
      nyPie: null,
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
        {
          selected: false,
          name: "光伏",
          value: "gf",
        },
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
  created() {
    setSession("curActiveMenuId", "");
  },
  mounted() {
    // this.loadLock = true;

    // this.$post("php", "Tsg_overall_trend/get_gis_data", "").then((response) => {
    //   console.log("===========", response);
    //   this.gis = response.data;
    //   this.formgisdata(map);
    //   // 初始化地图
    //   // this.initMap(map)
    // });
    // setInterval(() => {
    //   this.zttl++
    // }, 3000);

    // 用能分析
    this.getOverallData();

    window.onresize = () => {
      this.sjfxchart.resize();
      if (this.nyPie) this.nyPie.resize();
      this.gyttlchart.resize();
      if (this.lghcschart) this.lghcschart.resize();
      this.ttlgc()
      // this.ttl_lchart.resize();
      // this.ttl_rchart.resize();
    };

    // let style = "";
    // // if(process.env.NODE_ENV=='production'){
    //    minemap.domainUrl = 'http://172.16.33.17:21180' /* MineMap根域名地址 */
    //    minemap.dataDomainUrl = 'http://172.16.33.17:21180' /* MineMap矢量数据服务根域名地址 */
    //    minemap.serverDomainUrl = 'http://172.16.33.17:21180' /* MineMap矢量数据服务新规范根域名地址 */
    //    minemap.spriteUrl = 'http://172.16.33.17:21180/minemapapi/v2.1.0/sprite/sprite' /* MineMap底图雪碧图地址 */
    //    minemap.serviceUrl = 'http://172.16.33.17:21180/service/' /* MineMap后台服务根地址 */
    //    style = 'http://172.16.33.17:21180/service/solu/style/id/12112'
    // // }else{
    // //minemap.domainUrl = "http://60.2.202.70:6706"; /* MineMap根域名地址 */
    // //minemap.dataDomainUrl ="http://60.2.202.70:6706"; /* MineMap矢量数据服务根域名地址 */
    // //minemap.serverDomainUrl ="http://60.2.202.70:6706"; /* MineMap矢量数据服务新规范根域名地址 */
    // //minemap.spriteUrl ="http://60.2.202.70:6706/minemapapi/v2.1.0/sprite/sprite"; /* MineMap底图雪碧图地址 */
    // //minemap.serviceUrl ="http://60.2.202.70:6706/service/"; /* MineMap后台服务根地址 */

    // //style = "https://mineservice.minedata.cn/service/solu/style/id/12112";
    // // }

    // minemap.key = "12a2e5186121493591ca3c58263e2017";
    // minemap.solution = 12877;
    // var map = new minemap.Map({
    //   container: "map", //把容器id填这里
    //   style:'./static/minemap_style.json' /* 底图样式 */,
    //   center: [119.003017249507, 39.20831393274999] /* 地图中心点 */,
    //   zoom: 11.9 /* 地图默认缩放等级 */,
    //   pitch: 0 /* 地图俯仰角度 */,
    //   maxZoom: 17 /* 地图最大缩放等级 */,
    //   minZoom: 5 /* 地图最小缩放等级 */,
    // });
    // map.loadImage("./static/truck2.png", function (error, image) {
    //   map.addImage("truck2", image); // 添加自定义图标，其中diyIconName是我们对图标起的名字
    // });
    // var popup = new minemap.Popup({
    //   closeButton: false,
    //   closeOnClick: false,
    // });
    
    // // 监听地图的 click 事件
    // map.on("click", function (e) {
    //   console.log("=====", e);
    //   var features = map.queryRenderedFeatures(e.point, {
    //     layers: [
    //       "unclustered-points",
    //       "point-outer-cluster-0",
    //       "point-outer-cluster-1",
    //       "point-outer-cluster-2",
    //       "point-inner-cluster-0",
    //       "point-inner-cluster-1",
    //       "point-inner-cluster-2",
    //       "cluster-count",
    //     ],
    //   });
    //   if (features.length!=1) {
    //     popup.remove();
    //     return;
    //   }
    //   console.log("features", features);
      
    //   var feature = features[0];
    //   var pro = feature.properties;
    //   var coord = feature.geometry.coordinates;
    //   console.log("coord", coord);

    //   let str = `<table class="mktable" style="color:#000">
    //                   <tr>
    //                     <td>设备名称</td>
    //                     <td>设备类型</td>
    //                   </tr>
    //                   <tr>
    //                     <td>${pro.deviceName}</td>
    //                     <td>${pro.deviceType}</td>
    //                   </tr>
    //                 </table>`;
    //   popup.setLngLat(coord).setHTML(str).addTo(map);
    //   let tds = document.querySelectorAll(".mktable tr td");
    //   tds.forEach((item) => {
    //     item.style.padding = "3px";
    //     item.style.textAlign = "center";
    //     item.style.border = "1px #ccc solid";
    //   });
    //   document.querySelector(".minemap-popup-content").style.maxWidth =
    //     "fit-content";
    //   // console.log('????',e);
    //   // if(e.originalEvent.target.localName!='img'){
    //   //   if(document.querySelector('.minemap-popup')){
    //   //     document.querySelector('.minemap-popup').remove()
    //   //   }
    //   // }
    // });

    // map.on("dragstart", function () {
    //   if (document.querySelector(".minemap-popup-content")) {
    //     document.querySelector(".minemap-popup-content").style.maxWidth =
    //       "fit-content";
    //   }
    // });
    // map.on("drag", function () {
    //   if (document.querySelector(".minemap-popup-content")) {
    //     document.querySelector(".minemap-popup-content").style.maxWidth =
    //       "fit-content";
    //   }
    // });
    // map.on("dragend", function () {
    //   if (document.querySelector(".minemap-popup-content")) {
    //     document.querySelector(".minemap-popup-content").style.maxWidth =
    //       "fit-content";
    //   }
    // });
    // map.on("zoom", function () {
    //   if (document.querySelector(".minemap-popup-content")) {
    //     document.querySelector(".minemap-popup-content").style.maxWidth =
    //       "fit-content";
    //   }
    // });

    // this.timer = setInterval(() => {
    //   this.$post("php", "Tsg_overall_trend/get_gis_data", "").then(
    //     (response) => {
    //       console.log("===========", response);
    //       this.gis = response.data;
    //       this.formgisdata(map);
    //       // 初始化地图
    //       // this.initMap(map)
    //     }
    //   );

    //   // 用能分析
    //   this.getOverallData();
    // }, 30000);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    energyComparison(){
      location.href = '/#/energyComparison'
    },
    formgisdata(map) {
      let obj = {
        type: "FeatureCollection",
        features: [],
      };
      this.gis.forEach((item) => {
        obj.features.push({
          type: "Feature",
          geometry: {
            id: 2,
            type: "Point",
            coordinates: [item.lng, item.lat],
          },
          properties: {
            deviceName: item.deviceName,
            deviceType: item.deviceType,
          },
        });
      });
      setTimeout(() => {
        this.addSources(map, obj);
      }, 500);
    },
    addSources(map, obj) {
      
      if (map.getSource("data-point")) {
        map.removeSource("data-point");
      }
      map.addSource("data-point", {
        type: "geojson",
        data: obj,
        cluster: true,
        clusterMaxZoom: 11 /* 最大聚合层级 */,
        clusterRadius: 25 /* 聚合半径 */,
      });
      this.addLayers(map);
    },
    addLayers(map) {
      //添加非聚合图层
      if (map.getLayer("unclustered-points")) {
        map.removeLayer("unclustered-points");
      }
      map.addLayer({
        id: "unclustered-points",
        type: "symbol",
        source: "data-point",
        filter: ["!has", "point_count"],
        layout: {
          "icon-size": 0.15,
          "icon-image": "truck2",
          "icon-allow-overlap": true,
        },
      });
      map.getLayer("unclustered-points").on("click", function (e) {
        console.log("hggggghhhh", e);
      });

      //添加聚合图层
      var outerColors = [
        [1000, "rgba(253, 156, 115, 0.6)"],
        [100, "rgba(241, 211, 87, 0.6)"],
        [0, "rgba(181, 226, 140, 0.6)"],
      ];

      outerColors.forEach(function (color, i) {
        if (map.getLayer("point-outer-cluster-" + i)) {
          map.removeLayer("point-outer-cluster-" + i);
        }
        map.addLayer({
          id: "point-outer-cluster-" + i,
          type: "circle",
          source: "data-point",
          paint: {
            "circle-color": color[1],
            "circle-radius": 20,
          },
          filter:
            i === 0
              ? [">=", "point_count", color[0]]
              : [
                  "all",
                  [">=", "point_count", color[0]],
                  ["<", "point_count", outerColors[i - 1][0]],
                ],
        });
      });
      var innerColors = [
        [1000, "rgba(241, 128, 23, 0.6)"],
        [100, "rgba(240, 194, 12, 0.6)"],
        [0, "rgba(110, 204, 57, 0.6)"],
      ];

      innerColors.forEach(function (color, i) {
        if (map.getLayer("point-inner-cluster-" + i)) {
          map.removeLayer("point-inner-cluster-" + i);
        }
        map.addLayer({
          id: "point-inner-cluster-" + i,
          type: "circle",
          source: "data-point",
          paint: {
            "circle-color": color[1],
            "circle-radius": 15,
          },
          filter:
            i === 0
              ? [">=", "point_count", color[0]]
              : [
                  "all",
                  [">=", "point_count", color[0]],
                  ["<", "point_count", innerColors[i - 1][0]],
                ],
        });
      });
      //添加数量图层
      if (map.getLayer("cluster-count")) {
        map.removeLayer("cluster-count");
      }
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "data-point",
        layout: {
          "text-field": "{point_count}",
          "text-size": 10,
        },
        paint: {
          "text-color": "rgba(0,0,0,.75)",
        },
        filter: ["has", "point_count"],
      });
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

          this.loadLock = false;
          this.getHomeEnergy();
        }
      );
    },
    /** 日 / 月 / 年切换：刷新水电气油占比与能源分析曲线 */
    switchPeriod(v) {
      if (this.ptype === v) return;
      this.ptype = v;
      this.getHomeEnergy();
      this.changeBtn(this.changebtndata);
    },
    /** 首页驾驶舱 · 水电气油用量及占比 + 碳排放 / 绿电（见 src/local/data/upgrade.js） */
    getHomeEnergy() {
      this.$post('php', 'upgrade/home_energy', { ptype: this.ptype }).then((res) => {
        if (res.status !== 200) return;
        this.energyItems = res.data.items;
        this.carbon = res.data.carbon;
        this.$nextTick(() => this.nyPieChart());
      });
    },
    nyPieChart() {
      const el = document.getElementById('ny_pie');
      if (!el) return;
      if (!this.nyPie) this.nyPie = this.$echarts.init(el);
      this.nyPie.setOption(
        {
          color: ['#16afe5', '#00d4c8', '#ffb14a', '#ff6b6b'],
          tooltip: { confine: true, trigger: 'item', formatter: '{b}<br/>{c}%（按折标煤）' },
          series: [
            {
              type: 'pie',
              radius: ['52%', '74%'],
              center: ['50%', '50%'],
              label: { show: false },
              itemStyle: { borderColor: '#061020', borderWidth: 2 },
              data: this.energyItems.map((i) => ({ name: i.name, value: i.ratio }))
            }
          ]
        },
        true
      );
    },
    changeBtn(data) {
      // console.log(data)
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
          right: "6%",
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
          },
          {
            name: "总量",
            show: false,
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
                  color: "#98ffff",
                },
                {
                  offset: 1,
                  color: "#032f43",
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
      } else if (data.value == "gf") {
        //光伏
        option.yAxis[0].name = "(万kW·h)";
        this.linchartUint = "(万kW·h)";
        option.series[0].name = "上年用电量";
        option.series[1].name = "当年用电量";
        var datas = this.yearData.gf_year_echart;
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
      // 日 / 月 / 年：以当年月序列（11 月）为基准折算
      if (this.ptype !== 'year' && datas.current_year && datas.prev_year) {
        const mi = 10;
        const days = 30;
        const shape = [0.55,0.5,0.48,0.5,0.55,0.65,0.8,0.95,1.05,1.1,1.12,1.05,0.95,1.0,1.1,1.15,1.1,1.0,0.9,0.85,0.8,0.75,0.68,0.6];
        const jit = (i, k) => 0.9 + ((Math.sin(i * 12.9898 + k) * 43758.5453) % 1 + 1) % 1 * 0.2;
        const curBase = datas.current_year[mi] || 0;
        const prevBase = datas.prev_year[mi] || 0;
        if (this.ptype === 'month') {
          option.xAxis.data = Array.from({ length: days }, (_, i) => i + 1 + '日');
          option.series[1].data = Array.from({ length: days }, (_, i) => +(curBase / days * jit(i, 1)).toFixed(2));
          option.series[0].data = Array.from({ length: days }, (_, i) => +(prevBase / days * jit(i, 7)).toFixed(2));
        } else {
          option.xAxis.data = shape.map((_, i) => (i + 1) + ':00');
          option.series[1].data = shape.map((w, i) => +(curBase / days / 24 * w).toFixed(3));
          option.series[0].data = shape.map((w, i) => +(prevBase / days / 24 * w * 0.97).toFixed(3));
        }
        option.series[0].name = option.series[0].name.replace('上年', '上期');
        option.series[1].name = option.series[1].name.replace('当年', '本期');
      }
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
          //data: ["吞吐量", "去年同比"],
          data: ["吞吐量"],
          top: "bottom",
          textStyle: {
            color: "#84b9d2",
          },
        },
        grid: {
          left: "4%",
          right: "6%",
          top: "10%",
          bottom: "14%",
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
                  color: "#98ffff",
                },
                {
                  offset: 1,
                  color: "#032f43",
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
          //     color: "#ffd633",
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
          right: "6%",
          top: "10%",
          bottom: "14%",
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
          },
          {
            type: "value",
            show: false,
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
                  color: "#98ffff",
                },
                {
                  offset: 1,
                  color: "#032f43",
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
          //     color: "#ffd633",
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
          right: 10,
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
            radius: ["40%", "60%"],
            center: ["25%", "50%"],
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
    // 初始化地图
    initMap(map) {
      if (document.querySelectorAll(".truckIconImgs")) {
        document.querySelectorAll(".truckIconImgs").forEach((item) => {
          item.remove();
        });
      }

      let that = this;
      // 循环所有gis车辆
      this.gis.forEach((item, i) => {
        // 给每辆车创建marker标点
        let truckIcon = document.createElement("img");
        truckIcon.src = "./static/truck2.png";
        truckIcon.width = "20";
        truckIcon.className = "truckIconImgs";
        // 根据gis经纬度定位
        let lnglat = [item.lng, item.lat];
        let truck1 = new minemap.Marker({
          element: truckIcon,
        })
          .setLngLat(lnglat)
          .addTo(map);
        truck1.setDraggable(false); //此方法可以设置marker的拖拽属性，true为可以拖拽，false为不可以拖拽
        // 当前标点的点击事件
        truckIcon.addEventListener("click", function (e) {
          // 获取当前设备的 类型  箱号  航次
          that
            .$post("php", "Tsg_overall_trend/get_gis_info", {
              deviceName: item.deviceName,
              deviceType: item.deviceType,
            })
            .then((response) => {
              console.log("===========", response.data);
              if (response.is) {
                // 如果已经存在其他提示 就先删掉
                if (document.querySelector(".minemap-popup")) {
                  document.querySelector(".minemap-popup").remove();
                }
                // 点击后创建内容展示
                let truckDiv = document.createElement("div");
                let lnglat1 = [item.lng, item.lat];
                let truck2 = new minemap.Marker({
                  element: truckDiv,
                })
                  .setLngLat(lnglat1)
                  .addTo(map);
                truck2.setDraggable(false);

                // let str = `<table class="mktable" style="color:#000">
                //   <tr>
                //     <td>设备名称</td>
                //     <td>设备类型</td>
                //     <td>类型</td>
                //     <td>箱号</td>
                //     <td>航次</td>
                //   </tr>`
                //   if(response.data.length>1){
                //     str += `
                //         <tr>
                //           <td rowspan="2">${item.deviceName}</td>
                //           <td rowspan="2">${item.deviceType}</td>
                //           <td rowspan="2">${response.data[0].MOVE_KIND?response.data[0].MOVE_KIND:''}</td>
                //           <td>${response.data[0].CNTR_NO?response.data[0].CNTR_NO:''}</td>
                //           <td rowspan="2">${response.data[0].CARRIER_VISIT?response.data[0].CARRIER_VISIT:''}</td>
                //         </tr>`
                //     str += `
                //         <tr>
                //           <td>${response.data[1].CNTR_NO?response.data[1].CNTR_NO:''}</td>
                //         </tr>`
                //   }else{
                //     str += `<tr>
                //       <td>${item.deviceName}</td>
                //       <td>${item.deviceType}</td>
                //       <td>${response.data[0].MOVE_KIND?response.data[0].MOVE_KIND:''}</td>
                //       <td>${response.data[0].CNTR_NO?response.data[0].CNTR_NO:''}</td>
                //       <td>${response.data[0].CARRIER_VISIT?response.data[0].CARRIER_VISIT:''}</td>
                //     </tr>`
                //   }
                let str = `<table class="mktable" style="color:#000">
                      <tr>
                        <td>设备名称</td>
                        <td>设备类型</td>
                      </tr>
                      <tr>
                        <td>${item.deviceName}</td>
                        <td>${item.deviceType}</td>
                      </tr>
                    </table>`;
                let popup = new minemap.Popup({
                  closeOnClick: false,
                  closeButton: false,
                  offset: [2, 0],
                }).setHTML(str);
                //提示窗绑定marker
                truck2.setPopup(popup).togglePopup();

                let tds = document.querySelectorAll(".mktable tr td");
                tds.forEach((item) => {
                  item.style.padding = "3px";
                  item.style.textAlign = "center";
                  item.style.border = "1px #ccc solid";
                });
                document.querySelector(
                  ".minemap-popup-content"
                ).style.maxWidth = "fit-content";
              }
            });
        });
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.centerimg {
  position: fixed;
  width: 40%;
  height: 56%;
  left: 33%;
  top: 16%;
  z-index: 0;
}
.centerimg::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('../../../static/homebg.png') no-repeat;
  background-size: 100% 100%;
  opacity: 0.6; /* 设置透明度 */
  z-index: -1;
}
.logo {
  position: fixed;
  top: 0px;
  left: 0px;
  img {
    width: 50px;
  }
}
.minemap-map .minemap-popup-anchor-bottom .minemap-popup-tip {
  border-top-color: #113161;
  border: 10px solid #0000;
}
.minemap-map .minemap-popup-anchor-bottom .minemap-popup-content {
  background: #113161;
}
.homemap {
  width: 100%;
  height: 100%;
  position: absolute;
  display: block;
  left: 100px;
  top: 60px;
  z-index: 0;
  // background: url('../../../static/homebg.png') no-repeat;
  // background-size: 100% 100%;
}

.homemapallscreen {
  width: 100%;
  height: 100%;
  position: absolute;
  display: block;
  // left: 145px;
  top: 60px;
  z-index: 0;
}

.middleleft {
  left: 37% !important;
}

.middleleftallscreen {
  left: 34% !important;
}

.gc_ttlzl {
  position: absolute;
  color: #24a1fe;
  font-size: 18px;
  font-weight: bold;
  font-family: "YouSheBiaoTiHei";
  top: 0;
  left: 23%;
}
.left4_table {
  width: 100%;
  height: 100%;
  background: url("../../assets/images/newMenu/table.png") no-repeat;
  background-size: 100% 100%;
}

.middle {
  position: fixed;
  bottom: 4vh;
  left: 39%;
  width: 100%;
  height: 24vh;
  .middletitleimg {
    // background: url("../../assets/images/newMenu/middle-title.png") no-repeat;
    // background-size: 100% 100%;
    height: 32px;
    .title {
      text-align: center;
      font-family: "YouSheBiaoTiHei";
      letter-spacing: 3px;
      font-size: 21px;
      line-height: 31px;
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
      .title {
        margin: 5px 0;
      }
      .value {
        height: 18px;
        line-height: 18px;
        color: #fff;
        font-weight: bold;
        width: 110%;
        background: url("../../assets/images/newMenu/value.png") no-repeat;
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
  .y {
    margin: 0px 10px;
    .e {
      overflow: hidden;
      position: relative;
      .titleimg {
        background: url("../../assets/images/newMenu/titleimg.png") no-repeat;
        background-size: 100% 100%;
        height: 35px;
        padding-left: 35px;
        .title {
          font-family: "YouSheBiaoTiHei";
          letter-spacing: 3px;
          font-size: 20px;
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
  background: url("../../assets/images/newMenu/r1bg.png") no-repeat;
  background-size: 100% 100%;
  .title {
    font-family: "YouSheBiaoTiHei";
    letter-spacing: 1px;
    font-size: 18px;
    padding-left: 7%;
    color: #fff;
    height: 15%;
    display: flex;
    align-items: center;
  }
  .main {
    display: flex;
    margin-top: 10px;
    .rl {
      position: relative;
      background: url("../../assets/images/newMenu/rqiu.png") no-repeat;
      background-size: 100% 100%;
      width: 50%;
      height: 23vh;
      left: 8px;
      top: -5px;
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
      margin-left: 40px;
      display: flex;
      flex-direction: column;
      justify-content: center;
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
        font-size: 16px;
        @include gradual-text(bottom, #fffae5, #ffc900);
        margin-bottom: 20px;
      }
      .rr2 {
        text-align: left;
        color: #fff;
        padding-bottom: 5px;
        font-size: 14px;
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
  height: 22vh;
  background: url("../../assets/images/newMenu/r2bg.png") no-repeat;
  background-size: 100% 100%;
  margin-top: 10px;
  .title {
    font-family: "YouSheBiaoTiHei";
    letter-spacing: 1px;
    font-size: 18px;
    padding-left: 13%;
    height: 25%;
    color: #fff;
    display: flex;
    align-items: center;
  }
  .main {
    display: flex;
    justify-content: space-evenly;
    height: 70%;
    align-items: center;
    .item {
      text-align: center;
      .icon {
        img {
          width: 70px;
          height: 70px;
        }
      }
      .tit {
        font-size: 12px;
        color: #bdd7e7;
      }
      .value {
        font-size: 12px;
        color: #bdd7e7;
      }
    }
  }
}

.right3 {
  position: relative;
  height: 33vh;
  .main {
    display: flex;
    position: absolute;
    color: #658d9e;
    left: 14%;
    z-index: 1;
    .r3b {
      border: 2px #17b99a solid;
      padding: 5px;
      width: 50px;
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
  background: url("../../assets/images/newMenu/middletop.png") no-repeat;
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
.titleimg { position: relative; }
/* 首页驾驶舱 · 水电气油用量及占比 / 周期切换 */
.period-switch {
  position: absolute;
  right: 6px;
  top: 4px;
  display: inline-flex;
  border: 1px solid rgba(46, 155, 255, 0.5);
  border-radius: 12px;
  overflow: hidden;
  z-index: 3;
  span {
    padding: 0 9px;
    font-size: 12px;
    line-height: 20px;
    color: #9fc3dd;
    cursor: pointer;
    &.on {
      background: #16afe5;
      color: #04121f;
      font-weight: 700;
    }
  }
  &.r3ps {
    right: 160px;
  }
}
.ny-wrap {
  display: flex;
  align-items: center;
  height: 17vh;
  .ny-list {
    flex: 1;
    padding-left: 6px;
    .ny-item {
      display: flex;
      align-items: baseline;
      font-size: 12px;
      line-height: 3.4vh;
      .nm {
        width: 18px;
        height: 18px;
        line-height: 18px;
        text-align: center;
        border-radius: 4px;
        margin-right: 6px;
        background: rgba(22, 175, 229, 0.25);
        color: #fff;
      }
      .vl {
        color: #ffffff;
        font-weight: 700;
        font-size: 14px;
        margin-right: 3px;
      }
      .un {
        color: #84b9d2;
        flex: 1;
      }
      .rt {
        color: #ffd633;
      }
    }
  }
}
.ny-carbon {
  margin-top: 4px;
  height: 3.6vh;
  line-height: 3.6vh;
  text-align: center;
  font-size: 12px;
  color: #9fc3dd;
  background: rgba(22, 175, 229, 0.1);
  border: 1px dashed rgba(46, 155, 255, 0.4);
  b {
    color: #ffffff;
    font-size: 14px;
    margin: 0 2px;
  }
  .sep {
    margin: 0 10px;
    color: #406080;
  }
}
</style>
