<template>
  <div class="sjf-financial-report-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <el-row>
      <el-col :sm="24" :md="24" class="right-warp">
        <div class="condition-warp">

          <el-form :inline="true" :model="formInline" class="form-box">

            <el-form-item label="园区名称：">
              <el-select v-model="formInline.factory_id" placeholder="请选择">
                <el-option :label="item.factory_name" :value="item.factory_id"
                           v-for="item in formInline.factoryList"></el-option>
              </el-select>
            </el-form-item>


            <el-form-item label="楼宇名称：">
              <el-select
                v-model="formInline.building_id"
                multiple
                collapse-tags
                placeholder="请选择" @change="treeChange">
                <el-option :label="item.building_name" :value="item.building_id"
                           v-for="item in formInline.buildingList"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="选择分户：">
              <el-select v-model="formInline.houseIds" placeholder="请选择" clearable>
                <el-option :label="item.house_name" :value="item.house_id"
                           v-for="item in formInline.houseList"></el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="选择日期：">
              <div class="time-picker-box days-time-picker">
                <el-date-picker
                  v-model="selectedDaysDateFrom"
                  type="date"
                  value-format="yyyy-MM-dd"
                  :picker-options="pickerOptionsDaysFrom"
                  placeholder="开始日期"
                  @change="onPickTimeClick(selectedDaysDateFrom,'selectedDaysDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
                <el-date-picker
                  v-model="selectedDaysDateTo"
                  value-format="yyyy-MM-dd"
                  :picker-options="pickerOptionsDaysTo"
                  type="date"
                  placeholder="结束日期"
                  @change="onPickTimeClick(selectedDaysDateTo,'selectedDaysDateTo')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>
            </el-form-item>


            <el-form-item>
              <el-button type="primary" @click="search">查询</el-button>
            </el-form-item>
          </el-form>

        </div>

        <div class="table-warp">
          <div class="top-bar">
            <el-button class="right print" :loading="loadingBtnFlag === '3'" type="primary" @click="print">打印
            </el-button>
            <el-button class="right download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">
              下载
            </el-button>
          </div>
          <el-table
            border
            :data="tableData"
            tooltip-effect="dark"
            max-height="652"
            style="width: 100%"
          >
            <el-table-column
              prop="factory_name"
              label="园区名称"
              fixed="left"
              width="120">
            </el-table-column>
            <el-table-column
              prop="category_name"
              label="楼宇名称"
              width="120">
            </el-table-column>
            <el-table-column
              prop="house_name"
              label="分户名称"
              width="120">
            </el-table-column>
            <el-table-column
              prop="charge_type"
              label="收费方式"
              :formatter="formatChargeType"
              width="120">
            </el-table-column>
            <el-table-column
              prop="total_fees"
              label="电费总额"
              width="120">
            </el-table-column>
            <el-table-column
              prop="startDate"
              label="开始时间"
              width="120">
            </el-table-column>
            <el-table-column
              prop="endDate"
              label="结束时间"
              width="120">
            </el-table-column>
            <el-table-column
              prop="beginReadout"
              label="开始读数"
              width="120">
            </el-table-column>
            <el-table-column
              prop="endReadout"
              label="结束读数"
              width="120">
            </el-table-column>
            <el-table-column
              prop="total_power"
              label="用电总数"
              width="120">
            </el-table-column>
            <el-table-column
              prop="peak_ep"
              label="峰时段电度"
              width="120">
            </el-table-column>
            <el-table-column
              prop="plain_ep"
              label="平时段电度"
              width="120">
            </el-table-column>
            <el-table-column
              prop="valley_ep"
              label="谷时段电度"
              width="120">
            </el-table-column>
            <el-table-column
              prop="first_ep"
              label="第一阶段电度"
              width="120">
            </el-table-column>
            <el-table-column
              prop="second_ep"
              label="第二阶段电度"
              width="120">
            </el-table-column>
            <el-table-column
              prop="third_ep"
              label="第三阶段电度"
              width="120">
            </el-table-column>


            <div slot="empty">
              <empty-data></empty-data>
            </div>
          </el-table>

          <!--<div class="page-warp">-->
            <!--<el-pagination-->
              <!--background-->
              <!--:current-page.sync="page.currentPage"-->
              <!--:page-size="page.size"-->
              <!--@current-change="handleCurrentChange"-->
              <!--layout="prev, pager, next, jumper"-->
              <!--:total="page.total">-->
            <!--</el-pagination>-->
          <!--</div>-->
        </div>


      </el-col>
    </el-row>
  </div>
</template>
<script>
  import { getSession, getLastDay, getNowFormatDate } from "@/utils/tools";
  import { filter_charge_Type } from "@/utils/sjfFilters";
  import { getCategoryTree,getFactoryList, getBuildingList } from "@/utils/sjfTools";
  import categoryTree from "@/components/categoryTree";
  import emptyData from "@/pages/common/empty";

  export default {
    name: "sjfFinancialReport",
    components: {categoryTree,emptyData},
    data () {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        formInline: {
          factoryList: [],
          factory_id: "",
          area: [],
          buildingList: [],
          building_id: [],
          houseList: [],
          houseIds: ""
        },
        treeData: [],

        typeArr: "",

        selectedDaysDateFrom: "",//日报表开始时间
        pickerOptionsDaysFrom: {
          disabledDate: (time) => {
            if (this.selectedDaysDateFrom != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedDaysDateTo: getLastDay(),//日报表结束时间
        pickerOptionsDaysTo: {
          disabledDate: (time) => {
            if (this.selectedDaysDateTo != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },

        tableData: [],
        tableHeader: [],
        loadingBtnFlag: 1,
        page: {
          currentPage: 1,
          size: 10,
          total: 0
        },
      };
    },
    created () {
      getFactoryList().then((res) => {
        this.formInline.factoryList = res.data;
        this.formInline.factory_id = this.formInline.factoryList[0].factory_id;
        getBuildingList(this.formInline.factory_id).then((res) => {
          this.formInline.buildingList = res.data;
          let buildIds=[];
          this.formInline.buildingList.forEach((item)=>{
            buildIds.push(item.building_id);
          })
          this.formInline.building_id = buildIds;
          setTimeout(() => {
            this.getHouseList();
            this.getData();
          });
        });
      });





      //时间初始化
      let lastMonth = getLastDay("month") + "";
      this.selectedDaysDateFrom = lastMonth;
    },

    mounted () {
      this.loadLock = true;
    },
    methods: {
      //调用子组件tree的change方法
      treeChange(){
        this.formInline.houseList =[];
        this.formInline.houseIds='';
        if(this.formInline.building_id.length === 0){
          this.$message({
            message: '楼宇树必选哦',
            type: 'error'
          });
          return false;
        }
        this.getHouseList();
      },
      getData (isFinished) {
        return this.$post("java", "webSjfReport/financeReport", this.buildCondition()).then((response) => {
          this.loadLock = false;
          if(response.status === 200) {
          let json = response.data;
          this.tableData = json.recordList;
          }else{
            this.$message({
              message: response.msg,
              type: 'error'
            });
          }
        }, err => {
          this.loadLock = false;
        });
      },

      getHouseList () {
        if(this.formInline.building_id.length === 0){
          this.$message({
            message: '楼宇树必选哦',
            type: 'error'
          });
          return false;
        }
        return this.$post("java", "webSjfReport/getHousesByTree", {categoryIds: this.formInline.building_id.join(',')}).then((response) => {
          if (response.status === 200) {
            let json = response.data;
            this.formInline.houseList = json;
          }else{
            this.formInline.houseList =[];
          }
          this.loadLock = false;

        }, err => {
        });
      },
      buildCondition () {
        let obj = {};
        obj.categoryIds = this.formInline.building_id.join(',');

        obj.startDate = this.selectedDaysDateFrom;
        obj.endDate = this.selectedDaysDateTo;

        obj.houseIds = this.formInline.houseIds;
        return obj;
      },
      handleCurrentChange: function () {
        this.getData();
      },
      search () {
        this.getData();
      },
      formatChargeType(val){
        return filter_charge_Type(val.charge_type);
      },
      download () {
        this.loadingBtnFlag = "2";
        if(this.formInline.building_id.length === 0){
          this.$message({
            message: '楼宇树必选哦',
            type: 'error'
          });
          this.loadingBtnFlag = "1";
          return false;
        }
        let conditionObj = this.buildCondition(), conditionStr = "";
        for (let index in conditionObj) {
          conditionStr += "&";
          conditionStr += index;
          conditionStr += "=";
          conditionStr += conditionObj[index];
        }

        let a = document.createElement("a");
        let url = "webSjfReport/financeReportDownload";
        a.setAttribute("href", this.javaRootUrl + url + "?" + conditionStr);
        a.setAttribute("download", "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = "1";
      },
      print () {
        this.loadingBtnFlag = "3";
        let $this = this;

        let content = "";
        content = document.querySelector(".table-warp").cloneNode(true);
        let mywindow = window.open("", "_blank");
        mywindow.document.write("<html><head><title>用电报表" + "</title></head>");
        mywindow.document.write("<style> body{zoom: 0.3;}.el-table__fixed{display: none} table { border-collapse: collapse;}td,th{width:145px !important;color:#000; border: 1px solid #376cf2;}td div,th div{width: 145px !important;display:inline-block;word-break: break-all;}" +
          "</style>");
        mywindow.document.write("<body></body></html>");
        content.style.width = "100%";
        mywindow.document.body.appendChild(content);
        mywindow.document.close(); // necessary for IE >= 10
        mywindow.focus(); // necessary for IE >= 10*/

        mywindow.print();
        mywindow.close();

        this.loadingBtnFlag = "1";
      },
    }
  };
</script>
<style scoped lang="scss">
  .sjf-financial-report-wrap {
    width: 100%;

    //按钮
    .default_btn {
      background: #0c1424;
      color: $light;
      border: none;
      margin-left: 10px;
      display: inline-block;
      &.selected {
        background: $positive;
      }
      &:hover {
        background: $positive;
      }
    }

    .left-warp {
      background-color: $stable;

      .title-bar{
        color: $light;
        font-size: $font-size-small;
        padding: 20px 20px 0;
      }
    }
    .right-warp {

      .condition-warp {
        background-color: $stable;
        width: 100%;
        padding: $box-inner-gap;
        .form-box {
          display: inline-block;
        }

      }

      .table-warp {
        margin-top: $box-outer-gap;
        padding:$box-inner-gap;
        background-color: $stable;
        .top-bar {
          margin: 0 0 10px;
          overflow: hidden;

          .el-button {
            margin: 0 5px;
          }
        }
      }
    }

  }
</style>
