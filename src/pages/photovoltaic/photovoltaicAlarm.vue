<!-- 3能耗管理 -->
<template>
  <div class="elec-photovoltaicAlarm-warp">
    <el-row class="photovoltaicAlarm-box" :gutter="10">
      <!-- 折线图 -->
      <el-col :xs="14" :md="14" class="photovoltaicAlarm-warp">
        <div class="box-title">功率曲线</div>
        <div class="alarm-line-box left">
          <div id="rate_line"></div>
          <div id="soc"></div>
        </div>
      </el-col>
      <!-- 右上 chart -->
      <el-col :xs="10" :md="10" class="el-chart-alarm">
        <div class="chart-alarm-box right">
          <!-- chart1 -->
          <div class="chart-top-box">
            <div class="images-chart-single">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart10.png" alt />
              </div>
              <div class="chart-title">PCS总有功功率</div>
              <div class="chart-data" id="TG233:b5_b1-pcs_p"></div>
            </div>
            <div class="image-chart-single1">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart11.png" alt />
              </div>
              <div class="chart-title">PCS总视在功率</div>
              <div class="chart-data" id="TG233:b5_b1-pcs_s"></div>
            </div>
            <div class="image-chart-single2">
              <!-- <div class="image-chart">
                <img src="../assets/images/photovoltaic/ph_chart9.png" alt />
              </div>
              <div class="chart-title">BMS SOC</div>-->
              <div id="myChart" :style="{width: '200px', height: '88px'}"></div>
              <div class="chart-title">BMS SOC</div>
              <div class="chart-data" id="TG233:b5_b1-bms_socl"></div>
            </div>
          </div>
          <!-- chart2 -->
          <div class="chart-bottom-box1">
            <div class="images-chart-single">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart10.png" alt />
              </div>
              <div class="chart-title">PCS光伏发电总量kWh</div>
              <div class="chart-data" id="TG233:b5_b1-pcs_gffddl2"></div>
            </div>
            <div class="image-chart-single1">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart11.png" alt />
              </div>
              <div class="chart-title1">BMS总充电kWh</div>
              <div class="chart-data" id="TG233:b5_b1-bms_dcdcdljl2"></div>
            </div>
            <div class="image-chart-single2">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart12.png" alt />
              </div>
              <div class="chart-title2">BMS总放电kWh</div>
              <div class="chart-data" id="TG233:b5_b1-bms_dcdfdljl2"></div>
            </div>
          </div>
          <!-- chart3 -->
          <div class="chart-bottom-box2">
            <div class="images-chart-single">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart7.png" alt />
              </div>
              <div class="chart-title">PCS光伏日发电量kWh</div>
              <div class="chart-data1" id="TG233:b5_b1-pcs_gffddl5"></div>
            </div>
            <div class="image-chart-single1">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart8.png" alt />
              </div>
              <div class="chart-title1">BMS日充电kWh</div>
              <div class="chart-data" id="TG233:b5_b1-bms_dcdcdljl1"></div>
            </div>
            <div class="image-chart-single2">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart9.png" alt />
              </div>
              <div class="chart-title2">BMS日放电kWh</div>
              <div class="chart-data" id="TG233:b5_b1-bms_dcdfdljl1"></div>
            </div>
          </div>
        </div>
      </el-col>
      <!-- 右中ovar -->
      <el-col :xs="10" :md="10">
        <div class="alarm-bg">
          <div class="temperature-box">
            <div class="temperature-warp">
              <!-- 左 -->
              <div class="temperature-left-warp">
                <div class="temperature-small-warp">
                  <div class="temperature-ovar">
                    <div class="temperature-ovar-data" id="TG233:b5_b1-pcs_srqwd">&nbsp;</div>
                  </div>
                  <div class="temperature-ovar-left">
                    <div class="temperature-ovar-dataleft">PCS散热器温度</div>
                  </div>
                </div>
                <div class="temperature-small-warp">
                  <div class="temperature-ovar" style="background-color:#01EDEE;">
                    <div class="temperature-ovar-data" id="TG233:b5_b1-pcs_hjwd">&nbsp;</div>
                  </div>
                  <div class="temperature-ovar-left">
                    <div class="temperature-ovar-dataleft">PCS环境温度</div>
                  </div>
                </div>
                <div class="temperature-small-warp">
                  <div class="temperature-ovar" style="background-color:#82BB4F;">
                    <div class="temperature-ovar-data" id="TG233:b5_b1-bms_tzddc">&nbsp;</div>
                  </div>
                  <div class="temperature-ovar-left">
                    <div class="temperature-ovar-dataleft">电池最低温</div>
                  </div>
                </div>
              </div>
              <!-- 右 -->
              <div class="temperature-left-warp" style="float: right;">
                <div class="temperature-small-warp">
                  <div class="temperature-ovar" style="background-color:#01EDEE;">
                    <div class="temperature-ovar-data" id="TG233:b5_b1-pcs_jgwd">&nbsp;</div>
                  </div>
                  <div class="temperature-ovar-left">
                    <div class="temperature-ovar-dataleft">PCS机柜温度</div>
                  </div>
                </div>
                <div class="temperature-small-warp">
                  <div class="temperature-ovar" style="background-color:#FE9EF4">
                    <div class="temperature-ovar-data" id="TG233:b5_b1-bms_tzgdc">&nbsp;</div>
                  </div>
                  <div class="temperature-ovar-left">
                    <div class="temperature-ovar-dataleft">电池最高温</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 参数数值 -->
    <el-row class="table-parameter-box" :gutter="10">
      <!-- 表格1 -->
      <el-col :xs="14" :md="14" class="el-alarm" style>
        <div class="alarm-bg">
          <div class="box-title">参数数值</div>
          <div class="table-num-box" style="height: 180px;">
            <el-table :data="tableData1" border style="width: 93.8%;margin: 10px 32px;">
              <el-table-column prop="name" label="AC" width="132"></el-table-column>
              <el-table-column prop="name1" label="有功(kW)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name1" />
                </template>
              </el-table-column>
              <el-table-column prop="name2" label="无功(kVA)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name2" />
                </template>
              </el-table-column>
              <el-table-column prop="name3" label="视在(kVA)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name3" />
                </template>
              </el-table-column>
              <el-table-column prop="name4" label="功率因数" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name4" />
                </template>
              </el-table-column>
              <el-table-column prop="name5" label="电流(A)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name5" />
                </template>
              </el-table-column>
              <el-table-column prop="name6" label="相电压(V)">
                <template slot-scope="scope">
                  <div :id="scope.row.name6" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-col>
      <!-- 表格2 -->
      <el-col :xs="14" :md="14" class="el-alarm1">
        <div class="alarm-bg">
          <div class="table-num-box" style="height: 86px;">
            <el-table :data="tableData2" border style="width: 93.8%;margin: 10px 32px;">
              <el-table-column type="index" label="Battery" width="132">
                <template slot-scope="scope">
                  <div>{{"#"+(scope.$index+1)}}</div>
                </template>
              </el-table-column>
              <el-table-column prop="name1" label="工作状态">
                <template slot-scope="scope">
                  <div :id="scope.row.name1+4" />
                </template>
              </el-table-column>
              <el-table-column prop="name2" label="SOC(%)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name2" />
                </template>
              </el-table-column>
              <el-table-column prop="name3" label="总电压(V)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name3" />
                </template>
              </el-table-column>
              <el-table-column prop="name4" label="总电流(A)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name4" />
                </template>
              </el-table-column>
              <el-table-column prop="name5" label="单休最高电压(V)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name5" />
                </template>
              </el-table-column>
              <el-table-column prop="name6" label="单休最低电压(V)" width="132">
                <template slot-scope="scope">
                  <div :id="scope.row.name6" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-col>
      <!-- 状态 -->
      <el-col :xs="10" :md="10" class="temperature-status-box">
        <div class="alarm-bg">
          <div class="temperature-box">
            <div class="temperature-status-warp">
              <!-- 左 -->
              <div class="left-status-warp" style="margin-left: -4px;">
                <div class="temperature-small-status">
                  <div class="title-status">交流调度</div>
                  <div class="status-bg" id="TG233:b5_b1-pcs_jlddzt2"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">直流调度</div>
                  <div class="status-bg" id="TG233:b5_b1-pcs_zlddzt2"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">PCS通讯状态</div>
                  <div class="status-bg" id="TG233:b5_b1-pcs_txyc2"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">BMS通讯状态</div>
                  <div class="status-bg" id="TG233:b5_b1-bms_txzt2"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">并网</div>
                  <div class="status-bg" id="TG233:b5_b1-pcs_xtbw2"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">离网</div>
                  <div class="status-bg" id="TG233:b5_b1-pcs_xtlw2"></div>
                </div>
              </div>
              <!-- 右 -->
              <div class="left-status-warp" style="float:right;margin-right: 25px;">
                <div class="temperature-small-status">
                  <div class="title-status">系统告警</div>
                  <div class="status-bg" id="TG233:b5_b1-pcs_xtgj2"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">系统故障</div>
                  <div class="status-bg" id="TG233:b5_b1-pcs_xtgz2"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">远程控制</div>
                  <div class="status-bg" id="TG233:b5_b1-pcs_yckz2"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">BMS一级告警</div>
                  <div class="status-bg" id="TG233:b5_b1-bms_jbzt5"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">BMS二级告警</div>
                  <div class="status-bg" id="TG233:b5_b1-bms_jbzt6"></div>
                </div>
                <div class="temperature-small-status">
                  <div class="title-status">BMS三级告警</div>
                  <div class="status-bg" id="TG233:b5_b1-bms_jbzt7"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
export default {
  name: "photovoltaic",
  components: {},
  data() {
    return {
      tableData1: [
        {
          name: "A",
          name1: "TG233:b5_b1-pcs_pa",
          name2: "TG233:b5_b1-pcs_qa",
          name3: "TG233:b5_b1-pcs_sa",
          name4: "TG233:b5_b1-pcs_pfa",
          name5: "TG233:b5_b1-pcs_ia",
          name6: "TG233:b5_b1-pcs_uab"
        },
        {
          name: "B",
          name1: "TG233:b5_b1-pcs_pb",
          name2: "TG233:b5_b1-pcs_qb",
          name3: "TG233:b5_b1-pcs_sb",
          name4: "TG233:b5_b1-pcs_pfb",
          name5: "TG233:b5_b1-pcs_ib",
          name6: "TG233:b5_b1-pcs_ubc"
        },
        {
          name: "C",
          name1: "TG233:b5_b1-pcs_pc",
          name2: "TG233:b5_b1-pcs_qc",
          name3: "TG233:b5_b1-pcs_sc",
          name4: "TG233:b5_b1-pcs_pfc",
          name5: "TG233:b5_b1-pcs_ic",
          name6: "TG233:b5_b1-pcs_uca"
        }
      ],
      tableData2: [
        {
          name1: "TG233:b5_b1-bms_jbzt",
          name2: "TG233:b5_b1-bms_soc",
          name3: "TG233:b5_b1-bms_u",
          name4: "TG233:b5_b1-bms_i",
          name5: "TG233:b5_b1-bms_uzgdt",
          name6: "TG233:b5_b1-bms_uzddt"
        }
      ],
      device_str:
        "TG233:b5_b1-pcs:p,TG233:b5_b1-pcs:s,TG233:b5_b1-bms:soc,TG233:b5_b1-pcs:gffddl,TG233:b5_b1-bms:dcdcdljl,TG233:b5_b1-bms:dcdfdljl,TG233:b5_b1-pcs:srqwd,TG233:b5_b1-pcs:jgwd,TG233:b5_b1-pcs:hjwd,TG233:b5_b1-bms:tzgdc,TG233:b5_b1-bms:tzddc,TG233:b5_b1-pcs:txyc,TG233:b5_b1-pcs:xtbw,TG233:b5_b1-pcs:xtlw,TG233:b5_b1-pcs:yckz,TG233:b5_b1-pcs:jlddzt,TG233:b5_b1-pcs:zlddzt,TG233:b5_b1-pcs:xtgj,TG233:b5_b1-pcs:xtgz,TG233:b5_b1-bms:txzt,TG233:b5_b1-bms:jbzt,TG233:b5_b1-pcs:pa,TG233:b5_b1-pcs:pb,TG233:b5_b1-pcs:pc,TG233:b5_b1-pcs:qa,TG233:b5_b1-pcs:qb,TG233:b5_b1-pcs:qc,TG233:b5_b1-pcs:sa,TG233:b5_b1-pcs:sb,TG233:b5_b1-pcs:sc,TG233:b5_b1-pcs:pfa,TG233:b5_b1-pcs:pfb,TG233:b5_b1-pcs:pfc,TG233:b5_b1-pcs:ia,TG233:b5_b1-pcs:ib,TG233:b5_b1-pcs:ic,TG233:b5_b1-pcs:uab,TG233:b5_b1-pcs:ubc,TG233:b5_b1-pcs:uca,TG233:b5_b1-bms:jbzt,TG233:b5_b1-bms:u,TG233:b5_b1-bms:i,TG233:b5_b1-bms:soc,TG233:b5_b1-bms:uzgdt,TG233:b5_b1-bms:uzddt",
      history_str: "TG233:b5_b1-pcs:gffddl,TG233:b5_b1-bms:dcdfdljl",
      history_curve_str: "TG233:b5_b1-pcs:p,TG233:b5_b1-bms:soc",
      history_str_since_eleven: "TG233:b5_b1-bms:dcdcdljl,",
      timer: "",
      rateXAxis: "",
      rateYAxis: "",
      socXAxis: "",
      socYAxis: "",
      //实时值
      device_str1:
        "TG233:b5_b1-pcs:p,TG233:b5_b1-pcs:q,TG233:b5_b1-pcs:s,TG233:b5_b1-pcs:srqwd,TG233:b5_b1-pcs:jgwd,TG233:b5_b1-pcs:hjwd,TG233:b5_b1-pcs:txyc,TG233:b5_b1-pcs:xtbw,TG233:b5_b1-pcs:xtlw,TG233:b5_b1-pcs:yckz,TG233:b5_b1-pcs:jlddzt,TG233:b5_b1-pcs:zlddzt,TG233:b5_b1-pcs:xtgj,TG233:b5_b1-pcs:xtgz,TG233:b5_b1-pcs:pa,TG233:b5_b1-pcs:pb,TG233:b5_b1-pcs:pc,TG233:b5_b1-pcs:qa,TG233:b5_b1-pcs:qb,TG233:b5_b1-pcs:qc,TG233:b5_b1-pcs:sa,TG233:b5_b1-pcs:sb,TG233:b5_b1-pcs:sc,TG233:b5_b1-pcs:pfa,TG233:b5_b1-pcs:pfb,TG233:b5_b1-pcs:pfc,TG233:b5_b1-pcs:ia,TG233:b5_b1-pcs:ib,TG233:b5_b1-pcs:ic,TG233:b5_b1-pcs:uab,TG233:b5_b1-pcs:ubc,TG233:b5_b1-pcs:uca,TG233:b5_b1-bms:tzgdc,TG233:b5_b1-bms:tzddc,TG233:b5_b1-bms:soc,TG233:b5_b1-bms:dcdkcdl,TG233:b5_b1-bms:dcdkfdl,TG233:b5_b1-bms:txzt,TG233:b5_b1-bms:jbzt,TG233:b5_b1-bms:u,TG233:b5_b1-bms:i,TG233:b5_b1-bms:soc,TG233:b5_b1-bms:uzgdt,TG233:b5_b1-bms:uzddt"
    };
  },
  mounted() {
    //this.timer = setInterval(this.getRealValue, 2000);
    this.getTableList();
  },
  beforeDestroy() {
    clearInterval(this.timer);
    this.timer = null;
  },
  methods: {
    //查询数据
    getTableList() {
      var params = {};
      params.device_str = this.device_str;
      params.history_str = this.history_str;
      params.history_curve_str = this.history_curve_str;
      params.history_str_since_eleven = this.history_str_since_eleven;
      this.$post(
        "php",
        "photovoltaic_manage/monitoringOfPhotovoltaicEnergyStorage",
        params
      ).then(response => {
        if (response.status == "200") {
          var data = response.data["realtime_data"];
          var obj = JSON.parse(JSON.stringify(data));
          for (var key in obj) {
            if (document.getElementById(key)) {
              document.getElementById(key).innerText = obj[key];
            }
          }
          if (obj["TG233:b5_b1-bms_soc"]) {
            document.getElementById("TG233:b5_b1-bms_socl").innerText =
              obj["TG233:b5_b1-bms_soc"];
          }
          if (obj["TG233:b5_b1-pcs_gffddl"]) {
            document.getElementById("TG233:b5_b1-pcs_gffddl2").innerText =
              obj["TG233:b5_b1-pcs_gffddl"];
          }
          if (obj["TG233:b5_b1-bms_dcdcdljl"]) {
            document.getElementById("TG233:b5_b1-bms_dcdcdljl2").innerText =
              obj["TG233:b5_b1-bms_dcdcdljl"];
          }
          if (obj["TG233:b5_b1-bms_dcdfdljl"]) {
            document.getElementById("TG233:b5_b1-bms_dcdfdljl2").innerText =
              obj["TG233:b5_b1-bms_dcdfdljl"];
          }
          //显示环形图百分比
          var socKey = "TG233:b5_b1-bms_soc";
          var soc = obj[socKey];
          var sob = 100 - soc;
          var chartData = [
            { value: (soc * 100).toFixed(2), name: "" },
            { value: (sob * 100).toFixed(2), name: "" }
          ];
          this.buildChart(chartData);

          //历史值
          var data1 = response.data["history_data"];
          var obj1 = JSON.parse(JSON.stringify(data1));
          for (var key in obj1) {
            if (document.getElementById(key)) {
              document.getElementById(key).innerText = obj1[key];
            }
          }
          if (obj1["TG233:b5_b1-pcs:gffddl"]) {
            document.getElementById("TG233:b5_b1-pcs_gffddl5").innerText =
              obj1["TG233:b5_b1-pcs:gffddl"];
          }
          if (obj1["TG233:b5_b1-bms:dcdfdljl"]) {
            document.getElementById("TG233:b5_b1-bms_dcdfdljl1").innerText =
              obj1["TG233:b5_b1-bms:dcdfdljl"];
          }
          //历史--BMS日充电
          var data2 = response.data["history_data_since_eleven"];
          var obj2 = JSON.parse(JSON.stringify(data2));
          for (var key in obj2) {
            if (document.getElementById(key)) {
              document.getElementById(key).innerText = obj2[key];
            }
          }
          if (obj2["TG233:b5_b1-bms:dcdcdljl"]) {
            document.getElementById("TG233:b5_b1-bms_dcdcdljl1").innerText =
              obj2["TG233:b5_b1-bms:dcdcdljl"];
          }

          //折线图
          var lineData = response.data["history_curve_data"];
          this.rateXAxis = lineData["TG233:b5_b1-pcs:p"].xAxis;
          this.rateYAxis = lineData["TG233:b5_b1-pcs:p"].data;
          this.socXAxis = lineData["TG233:b5_b1-bms:soc"].xAxis;
          this.socYAxis = lineData["TG233:b5_b1-bms:soc"].data;
          this.buildLine();
          //5、6、7 ：
          //一级告警：传52428，一级红，二三级绿；
          //二级告警：传21845，二级红，一三级绿；
          //三级告警：传43690，三级红，一二级为绿；
          //传48059、8738、4369，都为绿
          var statusKey = "TG233:b5_b1-bms_jbzt";
          var status = obj[statusKey];
          if (document.getElementById(statusKey + "4")) {
            if (status == "48059.0000") {
              document.getElementById(statusKey + "4").innerText = "正常";
              document.getElementById(statusKey + "5").className = "status-bg";
              document.getElementById(statusKey + "6").className = "status-bg";
              document.getElementById(statusKey + "7").className = "status-bg";
            } else if (status == "43690.0000") {
              document.getElementById(statusKey + "4").innerText = "故障";
              document.getElementById(statusKey + "5").className = "status-bg";
              document.getElementById(statusKey + "6").className = "status-bg";
              document.getElementById(statusKey + "7").className = "status-bg1";
            } else if (status == "21845.0000") {
              document.getElementById(statusKey + "4").innerText = "告警";
              document.getElementById(statusKey + "5").className = "status-bg";
              document.getElementById(statusKey + "6").className = "status-bg1";
              document.getElementById(statusKey + "7").className = "status-bg";
            } else if (status == "8738.0000") {
              document.getElementById(statusKey + "4").innerText = "放空";
              document.getElementById(statusKey + "5").className = "status-bg";
              document.getElementById(statusKey + "6").className = "status-bg";
              document.getElementById(statusKey + "7").className = "status-bg";
            } else if (status == "4369.0000") {
              document.getElementById(statusKey + "4").innerText = "充满";
              document.getElementById(statusKey + "5").className = "status-bg";
              document.getElementById(statusKey + "6").className = "status-bg";
              document.getElementById(statusKey + "7").className = "status-bg";
            } else if (status == "52428.0000") {
              document.getElementById(statusKey + "4").innerText = "预警";
              document.getElementById(statusKey + "5").className = "status-bg1";
              document.getElementById(statusKey + "6").className = "status-bg";
              document.getElementById(statusKey + "7").className = "status-bg";
            }
          }
          //剩余9中状态
          var keys = [
            "TG233:b5_b1-pcs_jlddzt",
            "TG233:b5_b1-pcs_zlddzt",
            "TG233:b5_b1-pcs_txyc",
            "TG233:b5_b1-bms_txzt",
            "TG233:b5_b1-pcs_xtbw",
            "TG233:b5_b1-pcs_xtlw",
            "TG233:b5_b1-pcs_xtgj",
            "TG233:b5_b1-pcs_xtgz",
            "TG233:b5_b1-pcs_yckz"
          ];
          for (var index in keys) {
            if (document.getElementById(keys[index] + "2")) {
              if (obj[keys[index]] == "0.0000") {
                document.getElementById(keys[index] + "2").className =
                  "status-bg";
              } else {
                document.getElementById(keys[index] + "2").className =
                  "status-bg1";
              }
            }
          }
        } else {
        }
      });
    },
    //实时值刷新
    getRealValue() {
      var params = {};
      params.device_str = this.device_str1;
      this.$post(
        "php",
        "photovoltaic_manage/getRealtimeDataByDeviceTag",
        params
      ).then(response => {
        if (response.status == "200") {
          var data = response.data;
          var obj = JSON.parse(JSON.stringify(data));
          for (var key in obj) {
            if (document.getElementById(key)) {
              document.getElementById(key).innerText = obj[key];
            }
          }
        } else {
        }
      });
    },
    buildLine() {
      let rateLine = this.$echarts.init(document.getElementById("rate_line"));
      let socLine = this.$echarts.init(document.getElementById("soc"));
      let option = {
        legend: {
          orient: "horizontal",
          right: "240",
          icon: "circle",
          textStyle: {
            //图例文字的样式
            color: "#fff"
          }
        },
        title: [
          {
            left: "",
            text: ""
          }
        ],
        tooltip: {
          trigger: "axis"
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          show: false,
          data: this.rateXAxis,
          axisLabel: {
            textStyle: {
              color: "#fff"
            }
          }
        },
        grid: {
          left: 60,
          top: 35,
          right: 40,
          bottom: 40
        },
        yAxis: {
          type: "value",
          name: "SOC单位(%)",
          nameTextStyle: {
            color: "#7BF8FA",
            fontSize: 12
          },
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            textStyle: {
              color: "#ccc"
            }
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: "#222A44",
              width: 1
            }
          }
        },
        series: [
          {
            name: "",
            type: "line",
            symbolSize: 8,
            symbol: "circle",
            itemStyle: {
              normal: {
                color: "#39DCDE"
              }
            },
            data: this.rateYAxis
          }
        ]
      };
      let option1 = {
        legend: {
          orient: "horizontal",
          right: "240",
          icon: "circle",
          textStyle: {
            //图例文字的样式
            color: "#fff"
          }
        },
        title: [
          {
            left: "",
            text: ""
          }
        ],
        tooltip: {
          trigger: "axis"
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: this.socXAxis,
          axisLabel: {
            textStyle: {
              color: "#fff"
            }
          }
        },
        grid: {
          left: 60,
          top: 35,
          right: 40,
          bottom: 40
        },
        yAxis: {
          type: "value",
          name: "SOC单位(%)",
          nameTextStyle: {
            color: "#7BF8FA",
            fontSize: 12
          },
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            textStyle: {
              color: "#ccc"
            }
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: "#222A44",
              width: 1
            }
          }
        },
        series: [
          {
            name: "",
            type: "line",
            symbolSize: 8,
            symbol: "circle",
            itemStyle: {
              normal: {
                color: "#39DCDE"
              }
            },
            data: this.socYAxis
          }
        ]
      };

      rateLine.setOption(option);
      socLine.setOption(option1);
    },
    //显示百分比环形图
    buildChart(chartData) {
      let myChart = this.$echarts.init(document.getElementById("myChart"));
      myChart.setOption({
        legend: {
          // data: ["", ""]
        },
        tooltip: {
          // trigger: "item",
          show: false,
          formatter: "{c}%"
        },
        color: ["#5554E9", "#000000"],
        // graphic: [
        //   {
        //     //设置饼状图内部文字
        //     type: "text",
        //     left: "center", //设置偏移量
        //     top: "42%",
        //     z: 2,
        //     zlevel: 100,
        //     style: {
        //       text: "82.98%",
        //       textAlign: "center",
        //       fill: "#89D4ED", //文字的颜色
        //       width: 50,
        //       height: 60,
        //       fontSize: 13,
        //       textFont: "bold 20px verdana"
        //     }
        //   }
        // ],
        series: [
          {
            name: "访问来源",
            type: "pie",
            radius: ["80%", "90%"],
            center: ["50%", "48%"],
            avoidLabelOverlap: false,
            hoverAnimation: false,
            label: {
              normal: {
                show: false,
                position: "center",
                textStyle: {
                  color: "#79A0FD",
                  fontSize: 10
                }
              },
              emphasis: {
                show: true,
                textStyle: {
                  fontSize: "30",
                  fontWeight: "bold"
                }
              }
            },
            labelLine: {
              normal: {
                show: false
              }
            },
            data: chartData
          }
        ]
      });
    }
  }
};
</script>
<style scoped lang="scss">
.elec-photovoltaicAlarm-warp {
  .photovoltaicAlarm-box {
    .el-col {
      position: relative;

      .chart-alarm-box {
        height: 366px;
        width: 100%;
        background-color: $stable;
      }
      .alarm-line-box {
        width: 100%;
        height: 480px;
        #rate_line {
          height: 300px;
          width: 100%;
        }
        #soc {
          height: 180px;
          width: 100%;
        }
      }
      &.photovoltaicAlarm-warp {
        background-color: $stable;
        .box-title {
          margin: 10px;
        }
      }

      .alarm-bg {
        .temperature-box {
          height: 134px;
          .temperature-warp {
            width: 681px;
            height: 134px;
            .temperature-left-warp {
              display: inline-block;
              width: 330px;
              height: 134px;
              .temperature-small-warp {
                padding: 8px 10px;
                .temperature-ovar {
                  display: inline-block;
                  position: relative;
                  width: 160px;
                  height: 25px;
                  border-radius: 40px;
                  text-align: center;
                  background-color: #ff92b6;
                  padding-top: 2px;
                  .temperature-ovar-data {
                    color: white;
                    padding: 4px;
                    font-size: 14px;
                  }
                }
                .temperature-ovar-left {
                  display: inline-block;
                  width: 165px;
                  height: 25px;
                  border-radius: 40px;
                  text-align: right;
                  background-color: #000000;
                  margin-left: -20px;
                  .temperature-ovar-dataleft {
                    color: white;
                    padding: 4px;
                    font-size: 14px;
                  }
                }
              }
            }
          }
        }
      }

      .chart-alarm-box {
        .el-table {
          background-color: $stable;
          table {
            border: none;
          }
        }
      }
    }
    .el-chart-alarm {
      margin-bottom: $box-outer-gap;
      .chart-alarm-box {
        .chart-top-box {
          height: 118px;
          margin-top: 7px;
          width: 600px;
          margin-left: 43px;
          .images-chart-single {
            width: 200px;
            height: 118px;
          }
          .image-chart-single1 {
            width: 200px;
            height: 118px;
            margin-top: -118px;
            margin-left: 200px;
          }
          .image-chart-single2 {
            width: 200px;
            height: 118px;
            float: right;
            margin-top: -118px;
            .chart-title {
              color: white;
              padding-left: 76px;
              margin-top: 8px;
            }
          }
          .image-chart {
            padding: 0 60px;
          }
          .chart-title {
            color: white;
            padding-left: 60px;
            margin-top: 8px;
          }
          .chart-data {
            color: white;
            // padding-left: 83px;
            text-align: center;
            margin-top: -74px;
          }
        }
        .chart-bottom-box1 {
          height: 118px;
          margin-top: 5px;
          width: 600px;
          margin-left: 43px;
          .images-chart-single {
            width: 200px;
            height: 118px;
            .chart-title {
              color: white;
              padding-left: 45px;
              margin-top: 8px;
            }
          }
          .image-chart-single1 {
            width: 200px;
            height: 118px;
            margin-top: -118px;
            margin-left: 200px;
            .chart-title1 {
              color: white;
              padding-left: 60px;
              margin-top: 8px;
            }
          }
          .image-chart-single2 {
            width: 200px;
            height: 118px;
            float: right;
            margin-top: -118px;
            .chart-title2 {
              color: white;
              padding-left: 65px;
              margin-top: 8px;
            }
          }
          .image-chart {
            padding: 0 60px;
          }
          .chart-data {
            color: white;
            // padding-left: 72px;
            text-align: center;
            margin-top: -74px;
          }
        }
        .chart-bottom-box2 {
          height: 118px;
          margin-top: 5px;
          width: 600px;
          margin-left: 43px;
          .images-chart-single {
            width: 200px;
            height: 118px;
            .chart-title {
              color: white;
              padding-left: 45px;
              margin-top: 8px;
            }
            .chart-data1 {
              color: white;
              // padding-left: 93px;
              text-align: center;
              margin-top: -74px;
            }
          }
          .image-chart-single1 {
            width: 200px;
            height: 118px;
            margin-top: -118px;
            margin-left: 200px;
            .chart-title1 {
              color: white;
              padding-left: 60px;
              margin-top: 8px;
            }
            .chart-data {
              color: white;
              // padding-left: 87px;
              text-align: center;
              margin-top: -74px;
            }
          }
          .image-chart-single2 {
            width: 200px;
            height: 118px;
            float: right;
            margin-top: -118px;
            .chart-title2 {
              color: white;
              padding-left: 65px;
              margin-top: 8px;
            }
            .chart-data {
              color: white;
              // padding-left: 87px;
              text-align: center;
              margin-top: -74px;
            }
          }
          .image-chart {
            padding: 0 60px;
          }
          .chart-data {
            color: white;
            // padding-left: 72px;
            text-align: center;
            margin-top: -74px;
          }
        }
      }
    }
  }

  .table-parameter-box {
    .el-alarm {
      margin-bottom: $box-outer-gap;
      margin-top: $box-outer-gap;
      padding-left: 0 !important;
      padding-right: 0 !important;

      .box-title{
        margin-left:20px;
      }
    }
    .el-alarm1 {
      padding-left: 0 !important;
      padding-right: 0 !important;
    }

    .alarm-bg{
      padding-bottom:20px;
    }
  }
  .temperature-status-box {
    margin-top: -249px;
    .alarm-bg {
      background-color: $stable;
      padding-top: 10px;
      position: relative;
      .temperature-box {
        height: 326px;
        .temperature-status-warp {
          width: 681px;
          height: 315px;
          .left-status-warp {
            display: inline-block;
            width: 300px;
            height: 314px;
            .temperature-small-status {
              padding: 7px 13px;
              margin-left: -8px;
              margin-top: 40px;
              margin-bottom: -35px;
              width: 284px;
              .title-status {
                display: inline-block;
                color: white;
                font-size: 16px;
                text-align: right;
                width: 135px;
              }
              .status-bg {
                display: inline-block;
                float: right;
                width: 70px;
                height: 24px;
                background-color: #4fc121;
                margin-left: 53px;
                border-radius: 40px;
              }
              .status-bg1 {
                display: inline-block;
                float: right;
                width: 70px;
                height: 24px;
                background-color: red;
                margin-left: 53px;
                border-radius: 40px;
              }
            }
          }
        }
      }
    }
  }
  .alarm-bg {
    background-color: $stable;
    padding-top: 10px;
    position: relative;
  }
  .chart-box {
    margin-top: 20px;
    .el-col {
      .table-num-box,
      .temperature-box,
      .load-chart-box {
        height: 180px;
        width: 100%;
        background-color: $stable;
      }
      .load-chart-box {
        width: 822px;
      }
    }
  }
}
</style>
