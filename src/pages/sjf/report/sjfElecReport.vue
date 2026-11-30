<template>
  <div class="sjf-elec-report-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <el-row :gutter="20">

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

            <el-form-item>
              <el-button
                v-for="item,$index in dateArr"
                class="default_btn"
                :class="[item.id === curSelectedDate.id?'selected':'']"
                @click="changeDate(item)">{{item.name}}
              </el-button>
            </el-form-item>


            <el-form-item label="选择日期：">
              <div class="time-picker-box days-time-picker"
                   v-if="curSelectedDate.type === 'hour'">

                <el-date-picker
                  v-model="selectedDayDateFrom"
                  type="date"
                  value-format="yyyy-MM-dd"
                  :picker-options="pickerOptionsDay"
                  placeholder="开始日期"
                  @change="onPickTimeClick(selectedDayDateFrom,'selectedDayDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>

              <div class="time-picker-box days-time-picker"
                   v-if="curSelectedDate.type === 'day'">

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
                  :picker-options="pickerOptionsDayTo"
                  type="date"
                  placeholder="结束日期"
                  @change="onPickTimeClick(selectedDaysDateTo,'selectedDaysDateTo')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>

              <div class="time-picker-box month-time-picker"
                   v-if="curSelectedDate.type === 'month'">
                <el-date-picker
                  v-model="selectedMonthDateFrom"
                  type="month"
                  value-format="yyyy-MM"
                  :picker-options="pickerOptionsMonthFrom"
                  placeholder="开始日期"
                  @change="onPickTimeClick(selectedMonthDateFrom,'selectedMonthDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
                <el-date-picker
                  v-model="selectedMonthDateTo"
                  type="month"
                  value-format="yyyy-MM"
                  :picker-options="pickerOptionsMonthTo"
                  placeholder="结束日期"
                  @change="onPickTimeClick(selectedMonthDateTo,'selectedMonthDateTo')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>
              <div class="time-picker-box year-time-picker"
                   v-if="curSelectedDate.type === 'year'">
                <el-date-picker
                  v-model="selectedYearDateFrom"
                  type="year"
                  value-format="yyyy"
                  :picker-options="pickerOptionsYearTo"
                  placeholder="开始日期"
                  @change="onPickTimeClick(selectedYearDateFrom,'selectedYearDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
                <el-date-picker
                  v-model="selectedYearDateTo"
                  type="year"
                  value-format="yyyy"
                  :picker-options="pickerOptionsYearTo"
                  placeholder="结束日期"
                  @change="onPickTimeClick(selectedYearDateTo,'selectedYearDateTo')"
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
            <el-button class="right download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">下载
            </el-button>

          </div>
          <el-table
            border
            :data="tableData"
            tooltip-effect="dark"
            max-height="612"
            style="width: 100%"
          >
            <el-table-column
              prop="factory_name"
              label="园区名称"
              fixed="left"
              width="150px">
            </el-table-column>
            <el-table-column
              :prop="item.prop"
              :label="item.label"
              v-for="item in tableHeader"
              v-if="item.prop !== 'factory_name'"
              width="150px">
            </el-table-column>

            <div slot="empty">
              <empty-data></empty-data>
            </div>
          </el-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
  import { getSession,getLastYearDate, getLastDay, getNowFormatDate } from "@/utils/tools";
  import { getCategoryTree,getFactoryList, getBuildingList } from "@/utils/sjfTools";
  import categoryTree from "@/components/categoryTree";
  import emptyData from "@/pages/common/empty";

  export default {
    name: "sjfElecReport",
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
        dateArr: [
          {
            id: 0,
            name: "分时",
            value: "hour_data",
            type: "hour",//类型
            format: "yyyy-MM-dd",
          },
          {
            id: 1,
            name: "日",
            value: "day_data",
            type: "day",//类型
            format: "yyyy-MM-dd",//格式化prtten
          }, {
            id: 2,
            name: "月",
            value: "month_data",
            type: "month",
            format: "yyyy-MM",
          }, {
            id: 3,
            name: "年",
            value: "year_data",
            type: "year",
            format: "yyyy",
          }
        ],
        typeArr: "",
        curSelectedDate: {},//当前选中的周期及时间对象


        selectedDayDateFrom: getLastDay(),//分时报表日期
        pickerOptionsDay: {
          disabledDate: (time) => {
            if (this.selectedDayDateFrom != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedDaysDateFrom: "",//日报表开始时间
        pickerOptionsDaysFrom: {
          disabledDate: (time) => {
            if (this.selectedDaysDateFrom != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedDaysDateTo: getLastDay(),//日报表结束时间
        pickerOptionsDayTo: {
          disabledDate: (time) => {
            if (this.selectedDaysDateTo != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },

        selectedMonthDateFrom: "",//月报表开始时间
        pickerOptionsMonthFrom: {
          disabledDate: (time) => {
            if (this.selectedMonthDateFrom != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedMonthDateTo: getNowFormatDate("month"),//月报表结束时间
        pickerOptionsMonthTo: {
          disabledDate: (time) => {
            if (this.selectedMonthDateTo != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },

        selectedYearDateFrom: "",//年报表开始时间
        pickerOptionsYearFrom: {
          disabledDate: (time) => {
            if (this.selectedYearDateFrom != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedYearDateTo: getNowFormatDate("year") + "",//年报表结束时间
        pickerOptionsYearTo: {
          disabledDate: (time) => {
            if (this.selectedYearDateTo != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        tableData: [{
          date: "2016-05-03",
          name: "王小虎",
          province: "上海",
          city: "普陀区",
          address: "上海市普陀区金沙江路 1518 弄",
          zip: 200333
        }],
        tableHeader: [],
        loadingBtnFlag:1,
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


      //默认选中第一个日期类型
      this.curSelectedDate = this.dateArr[0];

      //时间初始化
      let lastMonth = getLastDay("month") + "",
        lastYearMonth = getLastYearDate("month") + "",
        lastYearYear = getLastDay("year", "year") + "";
      this.selectedDaysDateFrom = lastMonth;
      this.selectedMonthDateFrom = lastYearMonth;//月报表开始时间
      this.selectedYearDateFrom = lastYearYear;//年报表开始时间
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
        return this.$post("java", "webSjfReport/powerReport", this.buildCondition()).then((response) => {
          this.loadLock = false;
          if(response.status === 200) {
            let json = response.data;
            this.tableData = json.data;
            this.tableHeader = json.column;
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

      getHouseList(){
        if(this.formInline.building_id.length === 0){
          this.$message({
            message: '楼宇树必选哦',
            type: 'error'
          });
          return false;
        }
        return this.$post("java", "webSjfReport/getHousesByTree", {categoryIds : this.formInline.building_id.join(',')}).then((response) => {
          if(response.status === 200){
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

        switch (this.curSelectedDate.type) {
          case "hour":
            obj.startDate = this.selectedDayDateFrom;
            obj.endDate = '';
            break;
          case "day":
            obj.startDate = this.selectedDaysDateFrom;
            obj.endDate = this.selectedDaysDateTo;
            break;
          case "month":
            obj.startDate = this.selectedMonthDateFrom;
            obj.endDate = this.selectedMonthDateTo;
            break;
          case "year":
            obj.startDate = this.selectedYearDateFrom;
            obj.endDate = this.selectedYearDateTo;
            break;
        }

        obj.houseIds = this.formInline.houseIds;
        obj.reportType = this.curSelectedDate.type;
        return obj;
      },
      changeDate (item) {
        this.curSelectedDate = item;
      },
      onPickTimeClick: function (time, attrName) {

      },
      search () {
        this.getData();
      },
      download() {
        this.loadingBtnFlag = '2';
        if(this.formInline.building_id.length === 0){
          this.$message({
            message: '楼宇树必选哦',
            type: 'error'
          });
          this.loadingBtnFlag = "1";
          return false;
        }
        let conditionObj = this.buildCondition(), conditionStr = '';
        for (let index in conditionObj) {
          conditionStr += '&';
          conditionStr += index;
          conditionStr += '=';
          conditionStr += conditionObj[index];
        }

        let a = document.createElement('a');
        let url = 'webSjfReport/powerReportDownload';
        a.setAttribute('href', this.javaRootUrl + url+'?' + conditionStr);
        a.setAttribute('download', "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
      },
      print() {
        this.loadingBtnFlag = '3';
        let $this = this;

        let content = '';
        content = document.querySelector('.table-warp').cloneNode(true);
        let mywindow = window.open('', '_blank');
        mywindow.document.write('<html><head><title>用电报表' + '</title></head>');
        mywindow.document.write('<style> body{zoom: 0.3;}.el-table__fixed{display: none}table { border-collapse: collapse;}td,th{width:145px !important;color:#000; border: 1px solid #376cf2;}td div,th div{width: 145px !important;display:inline-block;word-break: break-all;}' +
          '</style>');
        mywindow.document.write('<body></body></html>');
        content.style.width = '100%';
        mywindow.document.body.appendChild(content);
        mywindow.document.close(); // necessary for IE >= 10
        mywindow.focus(); // necessary for IE >= 10*/

        mywindow.print();
        mywindow.close();

        this.loadingBtnFlag = '1';
      },
    }
  };
</script>
<style scoped lang="scss">
  .sjf-elec-report-wrap {
    width: 100%;

    //按钮
    .default_btn {
      background: #0c1424;
      color: $light;
      border: none;
      margin-left: 10px;
      display: inline-block;

      &:first-child{
        margin-left: 0;
      }
      &.selected {
        background: $positive;
      }
      &:hover {
        background: $positive;
      }
    }

    .el-date-editor.el-input, .el-date-editor.el-input__inner{
      width: 184px;
    }

    .left-warp {
      background-color: $stable;
      .title-bar{
        color: $light;
        font-size: $font-size-small;
        padding: 20px 20px 0;
      }

      .category-tree{
        width: 100%;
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
