<template>
  <div
    class="energy_comparison_wrap"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <div class="grid-content">
      <el-button
        v-for="item in category_list"
        :class="['default_btn', item.id == curCategoryId?'selected':'']"
        @click="changeCategory(item)"
      >{{item.name}}
      </el-button>
    </div>

    <el-row :gutter="5" class="left-bar">
      <el-col :sm="6" :md="4">
        <div class="grid-content">
          <el-select v-model="type_id" @change="getTab">
            <el-option
              v-for="item in type_list"
              :value="item.id"
              :label="item.name"
              :key="item.id"
            ></el-option>
          </el-select>
          <p class="title-height">能源分项</p>
          <el-select v-model="fid" @change="changeFactory">
            <el-option
              v-for="item in factory_list"
              :key="item.category_id"
              :value="item.category_id"
              :label="item.text"
            ></el-option>
          </el-select>
          <p class="title-height">能源类型</p>
          <el-select v-model="tab_id" @click="changeTab(item.id)">
            <el-option
              v-for="item in tab_list"
              :value="item.id"
              :label="item.category_name"
              :key="item.id"
            ></el-option>
          </el-select>
          <p class="title-height">单位</p>
          <el-select v-model="unitId">
            <el-option
              v-for="item in unitList[type_id]"
              :value="item.id"
              :label="item.name"
              :key="item.id"
            ></el-option>
          </el-select>

          <p class="title-height">单位区域筛选</p>
          <category-tree :treeData="treeData" ref="categroyTree"></category-tree>
        </div>
      </el-col>
      <el-col :sm="18" :md="20" class="right-bar">
        <div class="select-bar">
          <div class="grid-content">
            <div class="date_wrap">
              <el-button
                v-for="item in date_list"
                :class="['default_btn', item.id == date_type?'selected':'']"
                @click="changeDate(item.id)"
              >{{item.name}}
              </el-button>
              <span class="select_name">时间范围：</span>
              <el-date-picker
                v-model="date_from"
                type="date"
                placeholder="选择开始日期"
                align="right"
                :type="date_des"
                :format="date_format"
                :value-format="date_format"
                :picker-options="pickerOptions0"
              ></el-date-picker>
              <span class="split_line">—</span>
              <el-date-picker
                v-model="date_to"
                type="date"
                placeholder="选择结束日期"
                align="right"
                :type="date_des"
                :format="date_format"
                :value-format="date_format"
                :picker-options="pickerOptions1"
              ></el-date-picker>
              <el-button class="default_btn selected" @click="getData">查询</el-button>
            </div>
          </div>
        </div>

        <div class="table_wrap">
          <div class="panel-bg table-content">
            <el-table
              v-if="tableData.length>0"
              border
              :data="tableData"
              tooltip-effect="dark"
              style="width: 100%"
              :row-class-name="tableRowClassName"
            >
              <el-table-column
                :prop="$index"
                :label="item"
                v-for="(item,$index) in tableHeader"
              ></el-table-column>
            </el-table>
            <empty-data v-else></empty-data>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
  import emptyData from "@/pages/common/empty";
  import categoryTree from "@/components/categoryTree3";
  import {
    getFactoryList,
    getNowFormatDate,
    getLastDay,
    formatDate
  } from "@/utils/tools";

  export default {
    name: "energyComparison",
    data() {
      return {
        empty_token: false,
        loadLock: false,
        fid: "",
        factory_list: [],
        category_list: [
          {
            id: 1,
            name: "单位/部门"
          },
        ],
        curCategoryId: 1,
        date_type: 2,
        date_list: [
          // {
          //   id: 1,
          //   name: "日"
          // },
          {
            id: 2,
            name: "月"
          },
          {
            id: 3,
            name: "年"
          }
        ],
        date_format: "yyyy-MM-dd",
        date_des: "date",
        date_tip: "day_data",
        date_from: "",
        date_to: "",
        pickerOptions0: {
          disabledDate: time => {
            if (this.date_to) {
              return (
                time.getTime() > new Date(this.date_to).getTime()
              );
            } else {
              return time.getTime() > Date.now();
            }
          }
        },
        pickerOptions1: {
          disabledDate: time => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return (
                time.getTime() <
                new Date(beginDateVal).getTime() -
                1 * 24 * 60 * 60 * 1000 +
                1 ||
                time.getTime() >
                Date.now() - 1 * 24 * 60 * 60 * 1000
              );
            } else {
              return (
                time.getTime() >
                Date.now() - 1 * 24 * 60 * 60 * 1000
              );
            }
          }
        },

        // 分户能耗对比界面控制最高和最低能耗显示和隐藏
        energyIsShow: 0, // 默认是最高的显示
        tab_id: 0,
        tab_list: [],

        type_id: 1,
        type_list: [
          {
            id: 1,
            name: "电"
          },
          {
            id: 4,
            name: "油"
          }
        ],
        unitId: 2,
        unitList: {
          1: [
            
            {
              id: 2,
              name: "kWh"
            }
          ],
          2: [
            
            {
              id: 2,
              name: "t"
            }
          ],
          3: [
            
            {
              id: 2,
              name: "m³"
            }
          ],
          4: [
            
            {
              id: 2,
              name: "L"
            }
          ]
        },
        usage: 0,
        //lineYUnit: 'tce',
        energyTable: [
          {lx: "能耗总量", count: "", highNumber: "", lowNumber: ""},
          {lx: "人均能耗", count: "", highNumber: "", lowNumber: ""},
          {lx: "单位能耗", count: "", highNumber: "", lowNumber: ""}
        ],
        activeEnergy: 'highEnergy',
        tableData: ["1"],
        tableHeader: [],
        //tree
        //树结构数据
        treeData: [],
        defaultCheckedTreeKey: [],
        currentSelectedDis: '',
        obj:{},
        factory_id:0
      };
    },
    components: {
      emptyData,
      categoryTree
    },
    watch: {
    },
    computed: {
      lineYUnit: function () {
        let name = "tce";
        this.unitList[this.type_id].forEach(item => {
          if (item.id === this.unitId) {
            name = item.name;
          }
        });
        return name;
      }
    },
    created() {
      this.getTab();
      this.initDate();

    },
    methods: {
      tableRowClassName({row, rowIndex}) {
        if (row.per_square>row.mubiao) {
          return 'warning-row';
        }
        return '';
      },
      initDate() {
        if (this.date_type == 1) {
          //日
          this.date_from = getLastDay("", "month") + "-01";
          this.date_to = getLastDay();
        } else if (this.date_type == 2) {
          //月
          this.date_from = getLastDay("", "year") + "-01";
          this.date_to = getLastDay("", "month");
        }
        if (this.date_type == 3) {
          //年
          this.date_from = getLastDay("", "year").toString();
          this.date_to = getLastDay("", "year").toString();
        }
      },
      getTab(id) {
        let tab_id = "";
        if (id) {
          tab_id = id;
        } else {
          tab_id = this.type_id;
        }
        this.$post("php", "efficiency_data/get_tab_title", {
          data_type: tab_id
        }).then(response => {
          this.tab_list = response.data.data_list;
          this.tab_id = this.tab_list[0].id;
          this.getFactory()
        });
      },

      getTree(isRefreshChartFlag) {
        console.log('----------'+this.fid)
        this.$post("php", "common/get_category_tree2", {
          room_type: this.type_id,
          room_id : 0, 
          category_type: 63,
          parent_category_id: this.fid
        
        }).then(response => {
          this.treeData = response.data.data_list;
          if (isRefreshChartFlag) {
            setTimeout(() => {
              this.getData();
            });
          }
        });
      },
      getTreeChildId: function (data) {
        let result = [];
        let rr = function (arr) {
          arr.forEach(function (item, i) {
            result.push(item.id);
            if (item.nodes.length > 0) {
              rr(item.nodes);
            }
          });
        };
        rr(data);

        return result;
      },
      hanldEnergyClick(tab, event) {

        if (tab.name == "highEnergy") {

          this.energyIsShow = 0

        } else if (tab.name == "lowEnergy") {
          this.energyIsShow = 1
        } else if (tab.name == "avgEnergy") {
          this.energyIsShow = 2
        }
      },

      getData() {
        this.loadLock = true;
        this.$post(
          "php",
          "Efficiency_compare/index",
          this.buildCondition()
        ).then(response => {
          if (response.status === 200) {
            let data = response.data;

            this.tableHeader = data.data_list.table_title;
            this.tableData = data.data_list.table_content;
          }

          this.loadLock = false;
        });
      },
      buildCondition: function () {
        let obj = {};
        //特殊处理能耗分类为“全部”时，选择总用电/水/气量的useage均为0，能耗分类值对应电/水/气即data_type为1/2/3；
        let dataType = this.type_id,
          usage = this.tab_id;
        if (this.type_id === 0 && this.tab_id !== 0) {
          dataType = this.tab_id;
          usage = 0;
        }

        obj.factory_category_id = this.fid;
        obj.rank_type = '2';
        obj.data_type = this.type_id;
        obj.unit_type = this.unitId;
        obj.usage = usage;
        obj.select_category_ids = this.$refs.categroyTree.getTreeIdStr();
        obj.date_type = this.date_tip;
        obj.date_from = this.date_from;
        obj.date_to = this.date_to;
        return obj;
      },
      
      getFactory() {
        this.$post("php", "Common/get_category_tree2", {
          room_type: this.type_id,
          room_id : 0, 
          category_type: 63
        }).then(
          response => {
            // response.data.data_list.pop()//删除第二条
            this.factory_list = response.data.data_list;
            // this.factory_id = response.data.project_id;
            this.fid = this.factory_list[0].category_id;
            console.log('======'+this.fid)

            this.getTree(true);
          }
        );
      },
      getNameBytype(id) {
        let name = "";
        this.tab_list.forEach(function (item) {
          if (item.id === id) {
            name = item.category_name;
          }
        });

        return name;
      },
      changeFactory: function (id) {
        this.fid = id
        this.getTree();
      },
      changeDate(date_id) {
        if (date_id == 1) {
          //日
          this.date_format = "yyyy-MM-dd";
          this.date_des = "date";
          this.date_tip = "day_data";
        } else if (date_id == 2) {
          this.date_format = "yyyy-MM";
          this.date_des = "month";
          this.date_tip = "month_data";
        } else if (date_id == 3) {
          this.date_format = "yyyy";
          this.date_des = "year";
          this.date_tip = "year_data";
        }
        this.date_type = date_id;
        this.initDate();
      },
      changeCategory: function (curItem) {
        this.curCategoryId = curItem.id;
        this.getTree();
      },
      getIdsByTree: function (data) {
        this.checkTreeId = data;
      },
      changeTab(tab_id) {
        this.tab_id = tab_id;
      },
      getEnergyData(flag) {
        if (flag === 0) {
          this.energyIsShow = 0;
          console.log(0);
        } else if (flag === 1) {
          this.energyIsShow = 1;
          console.log(1);
        } else {
          this.energyIsShow = 2;
          console.log(2);
        }
      },
      print: function (option) {
        this.printHtml({
          htmlTitle: option.title,
          selector: option.selector,
          type: "canvas",bgColor:'#000'
        });
      },
      downLoad: function (option) {
        this.getPdf({htmlTitle: option.title, selector: option.selector,bgColor:'#000'});
      }
    }
  };
</script>
<style scoped>
>>>.el-table .warning-row{
  background: rgb(207, 172, 140) !important;
  color: red !important;
}
</style>
<style scoped lang="scss">
  .energy_comparison_wrap {
    color: $light;
    ul {
      margin: 0;
      padding: 0;
    }

    .y-unit {
      position: absolute;
      top: 60px;
      left: 26px;
      color: #fff;
      z-index: 999;
    }

    //按钮
    .default_btn {
      background: #0c1424;
      color: $light;
      border: none;
      padding: 10px 25px;
      margin-left: 10px;

      &.selected {
        background: $positive;
      }
    }

    // 能耗
    .default_energy {
      color: $light;
      border: none;
      margin: 0 auto;
      padding: 10px 70px;
      border-right: 1px solid #0c1424;
      border-left: 1px solid #0c1424;
      border-bottom: 1px solid #0c1424;

      &.selected {
        background: $positive;
        width: 200px;
        height: 40px;
      }
    }

    .grid-content {
      background-color: $stable;

      padding: 10px;
      //padding-left: 10px;
      .title-wrap {
        text-align: center;

        .el-tabs__nav-wrap {
          /deep/ .el-tabs__nav-scroll {
            /*border:5px solid red !important;*/
          }

        }

        // line-height: 100%;
        .color-default {
          background-color: red;
          display: inline-block;
          /*width: 200px;*/
          /*height:40px;*/
        }

        /deep/ .el-tabs__nav {
          width: 669px;
          border: 2px solid $stable !important;

          .el-tabs__active-bar {
            width: 0 !important;

          }

        }

        /deep/ .el-tabs__item {
          height: 40px;
          padding: 0 0px;
          color: #fff;
          border-bottom-color: transparent;

        }

        .is-top {
          width: 0 !important;
        }


        margin-left: 0;

        .title {
          display: inline-block;
          width: 32.9%;
          min-height: 40px;
          margin-bottom: 3px;
          cursor: pointer;
        }

        .title-left,
        .title-middle {
          border-right: 1px solid #0c1424;
        }

        .title-right {
          margin-right: 0;
        }
      }

      .wrap-title {
        background-color: $positive;
      }

      .select-wrap {
        background-color: #0c1424;
        padding-right: 2px;
      }

      .title-wrap-right {
        text-align: center;
        min-height: 49px;
        line-height: 49px;
        margin-bottom: 3px;

        .title-right {
          display: inline-block;
          width: 20%;
          height: 30px;
          line-height: 30px;
        }
      }

      .select_name {
        margin-left: 8px;
      }

      .title-height {
        margin-top: 16px;
        margin-bottom: 8px;
      }
    }

    .left-bar {
      margin-top: $box-outer-gap;
    }

    .table_wrap,
    .tab_wrap {
      /*margin-top: 10px;*/
    }

    .table_wrap {
      overflow: hidden;

      .has-gutter {
        th {
          height: 50px;
        }
      }

      .grid-content {
        min-height: 205px;

        table {
          height: 100%;
        }

        .title {
          text-align: center;
          padding: 13px 0;
          border-bottom: 1px solid $bg;
        }

        .grid-block {
          overflow: hidden;
          margin-top: 10px;

          .block-item {
            overflow: hidden;
            margin: 8px 0;
            min-height: 37px;

            .left {
              &.param {
                margin-bottom: 3px;
                margin-left: 15px;
              }

              &.val {
                text-align: left;
                color: $positive-fa;
                display: inline-block;

                .val-left {
                  margin-left: 10px;
                  margin-right: 3px;
                  display: inline-block;
                  margin-top: 1px;
                }
              }
            }
          }
        }
      }

      .panel-bg {
        background-color: $stable;
        margin-top: $box-outer-gap;
        padding: $box-inner-gap;
        position: relative;

        .tool-box {
          position: absolute;
          right: 25px;
          top: 25px;
          z-index: 999;
        }

        .bar-chart-box {
          height: 360px;
          width: 100%;
        }

        &.table-content {
          padding: 10px;
          margin-bottom: 30px;
        }
      }
    }
  }
</style>
