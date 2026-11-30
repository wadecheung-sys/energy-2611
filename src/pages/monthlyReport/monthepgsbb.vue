<template>
  <!-- 月报表 -->
  <div class="con_wrap" v-loading="loadLock" element-loading-text="拼命加载中" element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="select_wrap condition-warp">
      <el-form :inline="true">
        <el-form-item label="选择日期：">
          <el-date-picker v-model="date_from" type="year" placeholder="请选择" align="right" format='yyyy'
            value-format="yyyy" :picker-options="pickerOptions0">
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <!-- <el-button type="primary" class="btn left" @click="initTable()">查询</el-button> -->
        </el-form-item>

        <div class="tool-box right">
          <ul class="tool-list">
            <el-button class="tool-item download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">下载
            </el-button>
          </ul>
        </div>

      </el-form>
    </div>
    <div class="table_wrap" v-if="['2022', '2023', '2024', '2025'].includes(type)">
      <el-table :data="tableData1[type]" style="width: 100%" :cell-class-name="cellstyle">
        <el-table-column prop="" :label="type + '年用电消耗情况统计表'">
          <el-table-column prop="label" label="统计指标" width="180"></el-table-column>
          <el-table-column v-for="(month, index) in months" :key="index" :prop="'values[' + index + ']'" :label="month"
            ></el-table-column>
          <el-table-column prop="total" label="合计" width="180" ></el-table-column>
        </el-table-column>
      </el-table>

      <el-table :data="tableData2[type]" style="width: 100%" :cell-class-name="cellstyle">
        <el-table-column prop="" :label="type + '年用油消耗情况统计表'">
          <el-table-column prop="label" label="统计指标" width="180"></el-table-column>
          <el-table-column v-for="(month, index) in months" :key="index" :prop="'values[' + index + ']'" :label="month"
            ></el-table-column>
          <el-table-column prop="total" label="合计" width="180" ></el-table-column>
        </el-table-column>
      </el-table>

      <el-table :data="tableData3[type]" style="width: 100%" :cell-class-name="cellstyle">
        <el-table-column prop="" :label="type + '年用水消耗情况统计表'">
          <el-table-column prop="label" label="统计指标" width="180"></el-table-column>
          <el-table-column v-for="(month, index) in months" :key="index" :prop="'values[' + index + ']'" :label="month"
            ></el-table-column>
          <el-table-column prop="total" label="合计" width="180" ></el-table-column>
        </el-table-column>
      </el-table>

      <el-table :data="tableData4[type]" style="width: 100%" :cell-class-name="cellstyle">
        <el-table-column prop="" :label="type + '年能耗汇总统计表'">
          <el-table-column prop="label" label="统计指标" width="180"></el-table-column>
          <el-table-column v-for="(month, index) in months" :key="index" :prop="'values[' + index + ']'" :label="month"
            ></el-table-column>
          <el-table-column prop="total" label="合计" width="180" ></el-table-column>
        </el-table-column>
      </el-table>
    </div>
    <div class="table_wrap" v-else>
      <emptyData></emptyData>
    </div>
  </div>
</template>
<script>
import emptyData from '@/pages/common/empty';
export default {
  name: 'monthepkb',
  components: { emptyData },
  data: function () {
    return {
      loadLock: false,
      dianData: [],
      youData: [],
      shuiData: [],
      huizong: [],
      pickerOptions0: {
        disabledDate: (time) => {
          return time.getTime() > Date.now();
        }
      },
      date_from: '2025',
      loadingBtnFlag: '1', 	//'1':没有loading，'2'下载loading '3'打印loading
      type: '2025',
      months: [
        '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'
      ],
      // 用电
      tableData1: {},
      // 用油
      tableData2: {},
      // 用水
      tableData3: {},
      // 综合
      tableData4: {},
    };
  },
  mounted() {
    this.initTable()
  },
  watch: {
    'date_from': function (n) {
      this.loadLock = true;
      setTimeout(() => {
        this.loadLock = false;
        this.type = n
      }, 1000);
    }
  },
  methods: {
    arraySpanMethod() {

    },
    cellstyle(obj) {
      let arr = ['岸桥（万kWh）', '场桥（万kWh）', '现场照明（万kWh）', '公司电车（万kWh）', '协力电车（万kWh）', '生产办公楼（万kWh）', '候工楼及给排水（万kWh）', '路灯等设施（万kWh）', '装卸生产（tce）', '辅助生产（tce）', '堆高机（升）', '正面吊（升）', '其他（升）']
      let arr1 = ['人工轨道吊（万kWh）', '自动化轨道吊（万kWh）', '电动轮胎吊（万kWh）', '人工轨道吊', '自动轨道吊', '轮胎吊', '堆高机', '正面吊', '其他']
      if (arr.includes(obj.row.label) && obj.columnIndex == 0) {
        return 'bbb'
      } else if (arr1.includes(obj.row.label) && obj.columnIndex == 0) {
        return 'ccc'
      } else if (obj.columnIndex != 0) {
        return 'ddd'
      } else {
        return ''
      }
    },
    formatNumber(row, column, cellValue) {
      return cellValue.toFixed(2); // 格式化数字为两位小数
    },
    //初始化表数据
    initTable() {
      this.loadLock = true;
      let btime = this.date_from == undefined ? '' : this.date_from;
      this.$post('php', 'Tsg_report_js_gs/index', {
        company_id: 32,
        date_from: btime
      })
        .then((response) => {
          console.log(response);
          this.loadLock = false;
          this.tableData1 = response.data.elec;
          this.tableData2 = response.data.oil;
          this.tableData3 = response.data.water;
          this.tableData4 = response.data.zonghe;
        }).catch((response) => {
          console.log(response);
        });
    },
    download() {
      let a = document.createElement('a');
      a.setAttribute('href', this.phpRootUrl + 'Tsg_report_js_gs/index?date_from=' + this.date_from + '&company_id=32');
      a.setAttribute('download', '');
      //以下代码为下载此图片功能
      document.body.appendChild(a);
      a.click();
      a.remove();
      this.loadingBtnFlag = '1';
    },
  }
}
</script>

<style scoped lang="scss">
.timeModel {
  span {
    width: 52px;
    height: 32px;
    line-height: 32px;
    color: #FFFFFF;
    border-radius: 2px;
    display: inline-block;
    text-align: center;
  }

  .seled {
    background: #3374F6;
  }
}

.numwaper {
  padding: 0 10px;
}

.numwapers1 {
  width: 30%;
  display: inline-block;
}

.warning-row {
  background: #1B294F !important;
}

.con_wrap {
  height: 85vh;
  overflow: hidden;

  .select_wrap {
    padding: $box-inner-gap;
    background: $stable;

    .select_name {
      color: $light;
      font-size: 14px;
      width: 71px;
      text-align: right;
      margin-left: 5px;
    }

    .area-select-box {
      margin-left: 10px;
      background: none;
      max-width: 150px;
    }

  }

  /*按钮样式*/
  .btn {
    width: 81px;
    background: #3374F6;
  }

  .is_deal,
  .is_register {
    background: #121E33;
    border-color: #494646;
  }

  .table_wrap {
    height: 100%;
    background: $stable;
    margin-top: $box-outer-gap;
    padding: 1vh 1vh 8vh;

    /deep/ .el-table__body-wrapper::-webkit-scrollbar {
      width: 6px; // 横向滚动条
      height: 10px; // 纵向滚动条 必写
    }

    .top-bar {
      padding: 0 10px;
      color: #FFFFFF;
      font-size: 15px;
    }

    .el-table__body-wrapper {
      background: $stable;
    }

    .connect_line {
      color: #ddd;
    }

    .el-link.el-link--primary {
      margin: 0 7.5px;
    }
  }

  .detail_name,
  .detail_con {
    color: $light;
  }

  // .el-table--striped .el-table__body tr.el-table__row--striped td, .el-table {
  //   background: none;
  // }
  // .el-table--striped .el-table__body tr.el-table__row--striped td{background: #212D53!important;}
}

.el-table--striped .el-table__body tr.el-table__row--striped.el-table__row--striped.el-table__row--striped td {
  background-color: #212D53 !important;
  /*替换为你需要的颜色，觉得优先级不够就加!important*/
}

/deep/.table_wrap .el-table .el-table__body-wrapper .el-table__body .el-table__row td.bbb {
  padding-left: 10px !important;
}

/deep/.table_wrap .el-table .el-table__body-wrapper .el-table__body .el-table__row td.ccc {
  padding-left: 20px !important;
}

/deep/.table_wrap .el-table .el-table__body-wrapper .el-table__body .el-table__row td.ddd {
  text-align: center;
}

/deep/.table_wrap .el-table {
  margin-bottom: 3vh !important;
}
</style>
