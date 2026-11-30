<!-- 2出线负载 -->
<template>
  <div class="elec-outleLoad-warp">
    <!-- 汇流箱 -->
    <el-row class="outleLoad-box" :gutter="10">
      <el-col :xs="20" :md="20" class="outleLoad-warp">
        <div class="box-title">汇流箱</div>
        <div class="table-busbar-warp left">
          <el-table
            :data="tableData1"
            border
            class="header_none_table"
            :show-header="false"
            style="width: 98%;margin: 10px 13px;"
          >
            <el-table-column prop="name"></el-table-column>
            <el-table-column prop="name1" width="150">
              <template slot-scope="scope">
                <div :id="scope.row.name1" v-if="scope.$index>0" />
                <div v-else>{{scope.row.name1}}</div>
              </template>
            </el-table-column>
            <el-table-column prop="name2" width="150">
              <template slot-scope="scope">
                <div :id="scope.row.name2" v-if="scope.$index>0" />
                <div v-else>{{scope.row.name2}}</div>
              </template>
            </el-table-column>
            <el-table-column prop="name3" width="150">
              <template slot-scope="scope">
                <div :id="scope.row.name3" v-if="scope.$index>0" />
                <div v-else>{{scope.row.name3}}</div>
              </template>
            </el-table-column>
            <el-table-column prop="name4" width="150">
              <template slot-scope="scope">
                <div :id="scope.row.name4" v-if="scope.$index>0" />
                <div v-else>{{scope.row.name4}}</div>
              </template>
            </el-table-column>
            <el-table-column prop="name5" width="150">
              <template slot-scope="scope">
                <div :id="scope.row.name5" v-if="scope.$index>0" />
                <div v-else>{{scope.row.name5}}</div>
              </template>
            </el-table-column>
            <el-table-column prop="name6" width="150">
              <template slot-scope="scope">
                <div :id="scope.row.name6" v-if="scope.$index>0" />
                <div v-else>{{scope.row.name6}}</div>
              </template>
            </el-table-column>
            <el-table-column prop="name7" width="150">
              <template slot-scope="scope">
                <div :id="scope.row.name7" v-if="scope.$index>0" />
                <div v-else>{{scope.row.name7}}</div>
              </template>
            </el-table-column>
            <el-table-column prop="name8" width="150">
              <template slot-scope="scope">
                <div :id="scope.row.name8" v-if="scope.$index>0" />
                <div v-else>{{scope.row.name8}}</div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
      <el-col :xs="4" :md="4">
        <div class="table-chart-box right">
          <div class="box-title">单位:V</div>
          <div class="outle-chart-box">
            <div class="image-chart">
              <img src="../../assets/images/photovoltaic/ph_chart1.png" alt />
            </div>
            <div class="image-title">总电压</div>
            <div class="image-data" id="TG233:b6_b1_u"></div>
          </div>
        </div>
      </el-col>
    </el-row>
    <!-- 电网信息 -->
    <el-row class="table-powerLoad-box" :gutter="5">
      <el-col :xs="14" :md="14">
        <div class="outle-bg">
          <div class="box-title">电网信息</div>
          <div class="bar-table-box">
            <el-table
              :data="tableData2"
              class="header_none_table"
              border
              :show-header="false"
              style="width: 96.4%;margin: 10px 18px;"
            >
              <el-table-column prop="name"></el-table-column>
              <el-table-column prop="value" width="110">
                <template slot-scope="scope">
                  <div :id="scope.row.value" />
                </template>
              </el-table-column>
              <el-table-column prop="name2" width="200"></el-table-column>
              <el-table-column prop="value2" width="110">
                <template slot-scope="scope">
                  <div :id="scope.row.value2" />
                </template>
              </el-table-column>
              <el-table-column prop="name3" width="200"></el-table-column>
              <el-table-column prop="value3" width="110">
                <template slot-scope="scope">
                  <div :id="scope.row.value3" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-col>
      <!-- chart1 -->
      <el-col :xs="10" :md="10">
        <div class="outle-bg">
          <div class="box-title">单位:Kw</div>
          <div class="outle-chart-box" style="hight:200px;">
            <div class="image-chart-single">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart3.png" alt />
              </div>
              <div class="chart-title">总有功功率</div>
              <div class="chart-data" id="TG233:b5_b1-am_dw-p"></div>
            </div>
            <div class="image-chart-single1" style="margin-right:244px;">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart2.png" alt />
              </div>
              <div class="chart-title" style>总视在功率</div>
              <div class="chart-data" style id="TG233:b5_b1-am_dw-s"></div>
            </div>
            <div class="image-chart-single1" style="margin-right: 26px;">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart1.png" alt />
              </div>
              <div class="chart-title">总无功功率</div>
              <div class="chart-data" id="TG233:b5_b1-am_dw-q"></div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
    <!-- 负载信息 -->
    <el-row class="table-powerLoad-box" :gutter="5">
      <el-col :xs="14" :md="14">
        <div class="outle-bg">
          <div class="box-title">负载信息</div>
          <div class="bar-table-box">
            <el-table
              :data="tableData3"
              class="header_none_table"
              border
              :show-header="false"
              style="width: 96.4%;margin: 10px 18px;"
            >
              <el-table-column prop="name"></el-table-column>
              <el-table-column prop="value" width="110">
                <template slot-scope="scope">
                  <div :id="scope.row.value" />
                </template>
              </el-table-column>
              <el-table-column prop="name2" width="200"></el-table-column>
              <el-table-column prop="value2" width="110">
                <template slot-scope="scope">
                  <div :id="scope.row.value2" />
                </template>
              </el-table-column>
              <el-table-column prop="name3" width="200"></el-table-column>
              <el-table-column prop="value3" width="110">
                <template slot-scope="scope">
                  <div :id="scope.row.value3" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-col>
      <!-- chart2 -->
      <el-col :xs="10" :md="10">
        <div class="outle-bg">
          <div class="box-title">单位:Kw</div>
          <div class="outle-chart-box" style="hight:200px;">
            <div class="image-chart-single">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart3.png" alt />
              </div>
              <div class="chart-title">总有功功率</div>
              <div class="chart-data" id="TG233:b5_b1-am_fz-p"></div>
            </div>
            <div class="image-chart-single1" style="margin-right: 244px;">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart2.png" alt />
              </div>
              <div class="chart-title">总视在功率</div>
              <div class="chart-data" id="TG233:b5_b1-am_fz-s"></div>
            </div>
            <div class="image-chart-single1" style="margin-right: 26px;">
              <div class="image-chart">
                <img src="../../assets/images/photovoltaic/ph_chart1.png" alt />
              </div>
              <div class="chart-title">总无功功率</div>
              <div class="chart-data" id="TG233:b5_b1-am_fz-q"></div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
export default {
  name: "outleLoad",
  components: {},
  data() {
    return {
      tableData1: [
        {
          name: "",
          name1: "1路",
          name2: "2路",
          name3: "3路",
          name4: "4路",
          name5: "5路",
          name6: "6路",
          name7: "7路",
          name8: "8路"
        },
        {
          name: "电流(mA)",
          name1: "TG233:b6_b1_i1",
          name2: "TG233:b6_b1_i2",
          name3: "TG233:b6_b1_i3",
          name4: "TG233:b6_b1_i4",
          name5: "TG233:b6_b1_i5",
          name6: "TG233:b6_b1_i6",
          name7: "TG233:b6_b1_i7",
          name8: "TG233:b6_b1_i8"
        },
        {
          name: "电度(kWh)",
          name1: "TG233:b6_b1_ep1",
          name2: "TG233:b6_b1_ep2",
          name3: "TG233:b6_b1_ep3",
          name4: "TG233:b6_b1_ep4",
          name5: "TG233:b6_b1_ep5",
          name6: "TG233:b6_b1_ep6",
          name7: "TG233:b6_b1_ep7",
          name8: "TG233:b6_b1_ep8"
        }
      ],
      tableData2: [
        {
          name: "电网侧AB线电压(V)",
          value: "TG233:b5_b1-am_dw-uab",
          name2: "电网侧BC线电压(V)",
          value2: "TG233:b5_b1-am_dw-ubc",
          name3: "电网侧CA线电压(V)",
          value3: "TG233:b5_b1-am_dw-uca"
        },
        {
          name: "电网侧A相电流(A)",
          value: "TG233:b5_b1-am_dw-ia",
          name2: "电网侧B相电流(A)",
          value2: "TG233:b5_b1-am_dw-ib",
          name3: "电网侧C相电流(A)",
          value3: "TG233:b5_b1-am_dw-ic"
        },
        {
          name: "电网侧A相有功(kW)",
          value: "TG233:b5_b1-am_dw-pa",
          name2: "电网侧B相有功(kW)",
          value2: "TG233:b5_b1-am_dw-pb",
          name3: "电网侧C相有功(kW)",
          value3: "TG233:b5_b1-am_dw-pc"
        },
        {
          name: "电网侧A相无功(kVar)",
          value: "TG233:b5_b1-am_dw-qa",
          name2: "电网侧B相无功(kVar)",
          value2: "TG233:b5_b1-am_dw-qb",
          name3: "电网侧C相无功(kVar)",
          value3: "TG233:b5_b1-am_dw-qc"
        },
        {
          name: "电网侧A相视在(kVA)",
          value: "TG233:b5_b1-am_dw-sa",
          name2: "电网侧B相视在(kVA)",
          value2: "TG233:b5_b1-am_dw-sb",
          name3: "电网侧C相视在(kVA)",
          value3: "TG233:b5_b1-am_dw-sc"
        },
        {
          name: "电网侧A相功率因数",
          value: "TG233:b5_b1-am_dw-pfa",
          name2: "电网侧B相功率因数",
          value2: "TG233:b5_b1-am_dw-pfb",
          name3: "电网侧C相功率因数",
          value3: "TG233:b5_b1-am_dw-pfc"
        }
      ],
      tableData3: [
        {
          name: "负载侧AB线电压(V)",
          value: "TG233:b5_b1-am_fz-uab",
          name2: "负载侧BC线电压(V)",
          value2: "TG233:b5_b1-am_fz-ubc",
          name3: "负载侧CA线电压(V)",
          value3: "TG233:b5_b1-am_fz-uca"
        },
        {
          name: "负载侧A相电流(A)",
          value: "TG233:b5_b1-am_fz-ia",
          name2: "负载侧B相电流(A)",
          value2: "TG233:b5_b1-am_fz-ib",
          name3: "负载侧C相电流(A)",
          value3: "TG233:b5_b1-am_fz-ic"
        },
        {
          name: "负载侧A相有功(kW)",
          value: "TG233:b5_b1-am_fz-pa",
          name2: "负载侧B相有功(kW)",
          value2: "TG233:b5_b1-am_fz-pb",
          name3: "负载侧C相有功(kW)",
          value3: "TG233:b5_b1-am_fz-pc"
        },
        {
          name: "负载侧A相无功(kVar)",
          value: "TG233:b5_b1-am_fz-qa",
          name2: "负载侧B相无功(kVar)",
          value2: "TG233:b5_b1-am_fz-qb",
          name3: "负载侧C相无功(kVar)",
          value3: "TG233:b5_b1-am_fz-qc"
        },
        {
          name: "负载侧A相视在(kVA)",
          value: "TG233:b5_b1-am_fz-sa",
          name2: "负载侧B相视在(kVA)",
          value2: "TG233:b5_b1-am_fz-sb",
          name3: "负载侧C相视在(kVA)",
          value3: "TG233:b5_b1-am_fz-sc"
        },
        {
          name: "负载侧A相功率因数",
          value: "TG233:b5_b1-am_fz-pfa",
          name2: "负载侧B相功率因数",
          value2: "TG233:b5_b1-am_fz-pfb",
          name3: "负载侧C相功率因数",
          value3: "TG233:b5_b1-am_fz-pfc"
        }
      ],
      timer: "",
      device_str: "TG233:b5_b1-am,TG233:b6_b1"
    };
  },
  mounted() {
    //获取表格列表
    this.getTableList();
    this.timer = setInterval(this.getTableList, 2000);
  },
  beforeDestroy() {
    clearInterval(this.timer);
    this.timer = null;
  },
  methods: {
    //查询列表
    getTableList() {
      var params = {};
      params.device_str = this.device_str;
      this.$post("php", "photovoltaic_manage/getRealtimeData", params).then(
        response => {
          if (response.status == "200") {
            var data = response.data["TG233:b6_b1"];
            var data1 = response.data["TG233:b5_b1-am"];
            var obj = JSON.parse(JSON.stringify(data));
            var obj1 = JSON.parse(JSON.stringify(data1));
            for (var key in obj) {
              if (document.getElementById(key)) {
                document.getElementById(key).innerText = obj[key];
              }
            }
            for (var key in obj1) {
              if (document.getElementById(key)) {
                document.getElementById(key).innerText = obj1[key];
              }
            }
          } else {
          }
        }
      );
    }
  }
};
</script>
<style scoped lang="scss">
.elec-outleLoad-warp {
  padding: 0px 0 0px;
  .outleLoad-box {

    .el-col {
      position: relative;
      .table-busbar-warp,
      .table-chart-box {
        height: 190px;
        width: 100%;
        padding: $box-inner-gap;
      }
      .table-busbar-warp {
        height: 150px;
      }
      &.outleLoad-warp {
        background-color: $stable;
        padding: $box-inner-gap;

        .box-title{
          padding:0 10px;
        }
      }

      .table-chart-box {
        background-color: $stable;
        .el-table {
          background-color: $stable;
          table {
            border: none;
          }
        }
      }
      .table-chart-box {
        .outle-chart-box {
          width: 262px;
          height: 173px;
          .image-chart {
            width: 120px;
            margin-left: 72px;
            margin-top: 10px;
          }
          .image-title {
            color: white;
            padding-left: 109px;
            margin-top: 10px;
          }
          .image-data {
            color: white;
            // padding-left: 106px;
            text-align: center;
            margin-top: -90px;
          }
        }
      }
    }
  }
  .table-powerLoad-box {
    .outle-chart-box {
      width: 680px;
      height: 250px;
      .image-chart-single {
        width: 225px;
        height: 173px;
        margin-top: $box-outer-gap;
        .image-chart {
          width: 120px;
          margin-left: 72px;
          margin-top: 10px;
        }
        .chart-title {
          color: white;
          padding-left: 97px;
          margin-top: 43px;
        }
        .chart-data {
          color: white;
          padding-left: 120px;
          margin-top: -124px;
        }
      }
      .image-chart-single1 {
        width: 225px;
        height: 173px;
        float: right;
        margin-top: -183px;
        .image-chart {
          width: 120px;
          margin-left: 72px;
          margin-top: 10px;
        }
        .chart-title {
          color: white;
          padding-left: 97px;
          margin-top: 43px;
        }
        .chart-data {
          color: white;
          padding-left: 120px;
          margin-top: -124px;
        }
      }
    }
  }
  .outle-bg {
    background-color: $stable;
    padding: $box-inner-gap;
    position: relative;
  }
  .table-powerLoad-box {
    margin-top: $box-outer-gap;
    .el-col {
      .bar-table-box,
      .load-chart-box {
        height: 250px;
        width: 100%;

      }
      .load-chart-box {
        width: 822px;
        background-color: $stable;
      }
    }
  }
}
</style>
