<template>
  <div class="con_wrap">
    <!-- 下拉框/时间 -->
    <div class="top-bar">
      <div class="select_wrap clear">
        <span class="left select_name">设备：</span>
        <el-select
          v-model="device_id"
          value-key="name"
          placeholder="请选择"
          @change="photo_select"
          class="left"
        >
          <el-option v-for="item in data" :key="item.name" :value="item" :label="item.name"></el-option>
        </el-select>
        <span class="left select_name"> 时间范围：</span>
        <div class="left">
          <el-date-picker
            v-model="date_from"
            type="datetime"
            placeholder="选择日期时间"
            align="right"
            format="yyyy-MM-dd HH"
            value-format="yyyy-MM-dd HH"
            :picker-options="pickerOptions0"
            @change="setStartDate"
          ></el-date-picker>
          <span class="split_line">—</span>
          <el-date-picker
            v-model="date_to"
            type="datetime"
            placeholder="选择日期时间"
            align="right"
            format="yyyy-MM-dd HH"
            value-format="yyyy-MM-dd HH"
            :picker-options="pickerOptions1"
            @change="setRange"
          ></el-date-picker>
        </div>
        <el-button type="primary" class="left" @click="query" style="margin-left: 20px;">查询</el-button>
      </div>
    </div>
    <div class="line-warp">
      <photovoltaicCurveLine1
        :legend="data.legend"
        :uData="data.data"
        :titleHeader="device_id"
        :chartsId="'charts'+index"
        :key="index"
        v-for="(data,index) in xData"
      ></photovoltaicCurveLine1>
    </div>
  </div>
</template>

<script>
import gradientBox from "../../components/gradientBox";
import { getLastDay } from "../../utils/tools";
import { getNowFormatDate } from "../../utils/tools";
import photovoltaicCurveLine1 from "./photovoltaicCurveLine";

export default {
  name: "photovoltaicCurve",
  components: {
    gradientBox,
    photovoltaicCurveLine1
  },
  created() {},
  mounted() {
    this.init_curve();
    this.get_select();
  },
  data() {
    return {
      data: [],
      now_day: getNowFormatDate(),
      last_day: getLastDay(),
      start_time: "",
      end_time: "",
      date_from: "",
      date_to: "",
      device_id: "",
      device_str: "",
      legend: [],
      legend1: [],
      xData0: [],
      xData: [],
      xData1: [],
      pickerOptions0: {
        disabledDate: time => {
          return time.getTime() > Date.now();
        }
      },
      pickerOptions1: {
        disabledDate: time => {
          if (this.date_from != "") {
            return (
              time.getTime() < this.start_time || time.getTime() > Date.now()
            );
          } else {
            return time.getTime() > Date.now();
          }
        }
      },
      query_token: true, //初始化的时候自动调用query
      query_start_token: true,
      query_end_token: true
    };
  },
  methods: {
    //初始化数据
    init_curve() {
      this.date_from = this.last_day + " 00";
      this.date_to = this.now_day + " 00";
    },
    queryData() {
      var history_curve_str = JSON.stringify(this.device_str);
      this.$post("php", "photovoltaic_manage/getPvCurve", {
        history_curve_str: history_curve_str,
        btime: this.date_from,
        etime: this.date_to
      })
        .then(response => {
          var history_curve_data = response.data.history_curve_data;
          var obj = JSON.parse(history_curve_str);
          var i = 0;
          var xData0 = [];
          this.xData = [];
          for (var key in obj) {
            var xData0 = [];
            var data = history_curve_data[key];
            for (var dataKey in data) {
              if (dataKey != "legend") {
                this.legend = data.legend;
                xData0.push(data[dataKey]);
              }
            }
            var object = new Object();
            object.data = xData0;
            object.legend = this.legend;
            this.xData.push(object);
          }
        })
        .catch(response => {});
    },
    //1.查询下拉框
    get_select() {
      this.$post("php", "photovoltaic_manage/getPvCurveTag", {})
        .then(response => {
          this.data = response.data;
          if (this.data.length > 0) {
            this.device_id = this.data[0].name;
            this.device_str = this.data[0].device_str;
            this.query();
          }
        })
        .catch(response => {});
    },
    photo_select(value) {
      this.device_str = value.device_str;
      this.device_id = value.name;
    },
    query() {
      this.legend = [];
      this.legend1 = [];
      this.xData0 = [];
      this.xData1 = [];
      this.setRange();
      this.setStartDate();
      if (this.query_end_token) {
        this.queryData();
      }
    },
    //设置时间间隔
    setRange() {
      let start_y = this.date_from.split(" ")[0].split("-")[0];
      let start_m = this.date_from.split(" ")[0].split("-")[1] - 1;
      let start_d = this.date_from.split(" ")[0].split("-")[2];
      let start_h = this.date_from.split(" ")[1];
      this.start_time = new Date(start_y, start_m, start_d, start_h, 0, 0);
      let end_y = this.date_to.split(" ")[0].split("-")[0];
      let end_m = this.date_to.split(" ")[0].split("-")[1] - 1;
      let end_d = this.date_to.split(" ")[0].split("-")[2];
      let end_h = this.date_to.split(" ")[1];
      this.end_time = new Date(end_y, end_m, end_d, end_h, 0, 0);
      let range = this.end_time.getTime() - this.start_time.getTime();
      let max_range = 24 * 60 * 60 * 1000;
      if (range > max_range) {
        /*let new_end_d = parseInt(start_d) + 1;
					new_end_d = new_end_d > 9 ? new_end_d : '0' + new_end_d;
					let new_end_m = parseInt(start_m) + 1;
					new_end_m = new_end_m > 9 ? new_end_m : '0'+new_end_m;
					this.date_to = start_y+'-'+ new_end_m +'-'+new_end_d +' '+start_h;*/
        this.query_end_token = false;
        this.$message({
          type: "error",
          message: "时间范围不能超过24小时！"
        });
      } else {
        this.query_end_token = true;
      }
    },
    setStartDate() {
      let start_y = this.date_from.split(" ")[0].split("-")[0];
      let start_m = this.date_from.split(" ")[0].split("-")[1] - 1;
      let start_d = this.date_from.split(" ")[0].split("-")[2];
      let start_h = this.date_from.split(" ")[1];
      this.start_time = new Date(start_y, start_m, start_d, start_h, 0, 0);
      let end_y = this.date_to.split(" ")[0].split("-")[0];
      let end_m = this.date_to.split(" ")[0].split("-")[1] - 1;
      let end_d = this.date_to.split(" ")[0].split("-")[2];
      let end_h = this.date_to.split(" ")[1];
      this.end_time = new Date(end_y, end_m, end_d, end_h, 0, 0);
      if (this.start_time > this.end_time) {
        this.query_start_token = false;
        this.$message({
          type: "error",
          message: "开始日期不能大于结束日期！"
        });
      } else {
        this.query_start_token = true;
      }
    }
  }
};
</script>

<style scoped lang="scss">
.con_wrap {
  position: relative;
  .top-bar {
    color: $light;
    background-color: $stable;
    padding: $box-inner-gap;
    .select_wrap {
      height: 32px;
      .select_name {
        color: $light;
        text-align: left;
        padding-left: 10px;
        height: 30px;
        line-height: 30px;
        margin-left: 10px;
      }
    }
  }
  .line-warp {
    .box-title {
      border-left: none;
      margin: 0;
      span {
        width: 4px;
        height: 16px;
        background: $positive-fa;
        border-radius: 4px;
        margin-right: 10px;
      }
      .el-button {
        margin-right: 10px;
      }
    }
    .chart_box {
      height: 300px;
      width: 100%;
    }
  }
}

// .el-radio-button--small .el-radio-button__inner {
//   background: $btn_default_bg;
//   color: $light;
//   border: none;
// }
</style>
