<template>
  <div
    class="energy_rank_wrap"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <div class="grid-content type-bar">
      <el-button
        v-for="item in category_list"
        :class="['default_btn', item.id == curCategoryId?'selected':'']"
        @click="changeCategory(item)"
      >{{item.name}}</el-button>
    </div>

    <el-row :gutter="10">
      <el-col :sm="6" :md="4" class="left-bar">
        <div class="grid-content">
          <el-select v-model="factoryId" @change="changeFactory">
            <el-option
              v-for="item in factory_list"
              :key="item.id"
              :value="item.id"
              :label="item.category_name"
            ></el-option>
          </el-select>
          <p class="title-height">能源类型</p>
          <el-select v-model="type_id" @change="getTab">
            <el-option v-for="item in type_list" :value="item.id" :label="item.name" :key="item.id"></el-option>
          </el-select>
          <p class="title-height">单位区域筛选</p>
          <category-tree :treeData="treeData" ref="categroyTree"></category-tree>
        </div>
      </el-col>
      <el-col :sm="18" :md="20" class="right-bar">
        <div class="grid-content">
          <div class="date_wrap">
            <el-button
              v-for="item in date_list"
              :class="['default_btn', item.id == date_type?'selected':'']"
              @click="changeDate(item.id)"
            >{{item.name}}</el-button>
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
          <div class="tab_wrap">
            <el-button
              v-for="item in tab_list"
              :class="['default_btn', item.id == tab_id?'selected':'']"
              @click="changeTab(item.id)"
            >{{item.category_name}}</el-button>
          </div>
          <div class="table_wrap">
            <div class="box-title">{{date_from}}——{{date_to}} {{tableTitle}}排名
              <div class="box-bar">
                <el-button type='primary' class="right" @click="print">打印</el-button>
                <el-button type='primary' class="right" @click="downLoad">下载</el-button>
              </div>

            </div>
            <el-table
              v-if="tableData"
              border
              :data="tableData"
              tooltip-effect="dark"
              style="width: 100%"
            >

              <el-table-column
                :prop="$index"
                :label="item"
                :sortable="$index === 'amount'||$index === 'per_population'||$index === 'per_square'"
                v-for="(item,$index) in tableHeader"
              ></el-table-column>
              <div slot="empty">
                <empty-data></empty-data>
              </div>
            </el-table>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import emptyData from "@/pages/common/empty";
import categoryTree from "@/components/categoryTree";
import { getFactoryList, getNowFormatDate, getLastDay } from "@/utils/tools";

let that = this;

export default {
  name: "energyRank",
  data() {
    return {
      factoryId:'201',//
      empty_token: false,
      loadLock: false,
      fid: "",
      factory_list: [],
      treeData: {},

      category_list: [
        {
          id: 2,
          name: "单位/部门"
        },
        // {
        //   id: 2,
        //   name: "分户能耗排名"
        // }
      ],
      curCategoryId: 1,
      date_type: 1,
      date_list: [
        {
          id: 1,
          name: "日"
        },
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
            return time.getTime() > new Date(this.date_to).getTime();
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
                  1 || time.getTime() > Date.now() - 1 * 24 * 60 * 60 * 1000
            );
          } else {
            return time.getTime() > Date.now() - 1 * 24 * 60 * 60 * 1000;
          }
        }
      },
      tab_id: 1,
      tab_list: [],
      type_id: 1,

      type_list: [
        // {
        //   id: 0,
        //   name: "全部"
        // },
        {
          id: 1,
          name: "电"
        },
        {
          id: 2,
          name: "水"
        },
        // {
        //   id: 3,
        //   name: "气"
        // },
        // {
        //   id: 4,
        //   name: "油"
        // }
      ],
      usage: 0,
      tableData: [],
      tableHeader: [],
      page: {
        currentPage: 1,
        size: 10,
        total: 0
      },
      tableTitle: "总用电量"
    };
  },
  components: {
    emptyData,
    categoryTree
  },
  beforeCreate: function() {
    that = this;
  },
  watch: {
    tab_id: function() {
      that.tab_list.forEach(function(item) {
        if (parseInt(item.id) === parseInt(that.tab_id)) {
          that.tableTitle = item.category_name;
          return;
        }
      });
    }
  },
  mounted() {
    this.getFactory();
    this.initDate();
    this.getTab(1);
  },
  methods: {
    initDate() {
      if (this.date_type == 1) {//日
        this.date_from = getLastDay('',"month") + "-01";
        this.date_to = getLastDay();
      } else if (this.date_type == 2) {//月
        this.date_from = getLastDay('',"year") + "-01";
        this.date_to = getLastDay('',"month");
      }
      if (this.date_type == 3) {//年
        this.date_from = getLastDay('','year').toString();
        this.date_to = getLastDay('','year').toString();
      }
    },
    getTab(id) {
      console.log("id==>",id)
      if(id){
        //下拉框的change事件
        if(id==0){
          this.tab_list = [{
            'category_name': "总能耗",
            'id': 0
          },]
          this.tab_id = this.tab_list[0].id
        }else if(id==1){
          this.tab_list = [{
            'category_name': "总用电量",
            'id': 1
          },{
            'category_name': "总能耗(电)",
            'id': 0
          },]
          this.fid='201'
          this.tab_id = this.tab_list[0].id
        }else if(id==2){
          this.tab_list = [{
            'category_name': "总用水量",
            'id': 2
          },]
          this.fid='203'
          this.tab_id = this.tab_list[0].id
          
        }
        // else if(id==3){
        //   this.tab_list = [{
        //     'category_name': "总用气量",
        //     'id': 3
        //   },]
        //   this.tab_id = this.tab_list[0].id
        // }else if(id==4){
        //   this.tab_list = [{
        //     'category_name': "总用油量",
        //     'id': 4
        //   },]
        //   this.tab_id = this.tab_list[0].id
        // }
        console.log('this.tab_id==>',this.tab_id)
         this.getTree(true);
      }else{
        //初始化的按钮的数据
        this.tab_list = [{
          'category_name': "总能耗",
          'id': 0
        },
        {
          'category_name': "总用电量",
          'id': 1
        },
        {
          'category_name': "总用水量",
          'id': 2
        }
        // {
        //   'category_name': "总用气量",
        //   'id': 3
        // },
        // {
        //   'category_name': "总用油量",
        //   'id':4
        // }
        ]
        // this.tab_id = this.tab_list[0].id;
      }


      // let tabId = "";
      // if (id) {
      //   tabId = id;
      // } else {
      //   tabId = this.type_id;
      // }
      // this.$post("php", "efficiency_data/get_tab_title", {
      //   data_type: tabId
      // }).then(response => {
      //   this.tab_list = response.data.data_list;
      //   this.tab_id = this.tab_list[0].id;
      // });
    },
    getTree(isRefreshChartFlag) {
      this.$post("php", "efficiency_data/get_area_tree", {
        factory_category_id: this.fid,
        is_merchant: this.curCategoryId === 1 ? 0 : 1,
        count: 5
      }).then(response => {
        this.treeData = response.data;
        if (isRefreshChartFlag) {
          setTimeout(() => {
            this.getData();
          });
        }
      });
    },
    getData() {
      let $this = this;
      this.loadLock = true;
      this.$post("php", "Efficiency_ranking/index", this.buildCondition()).then(
        response => {
          this.loadLock = false;
          let data = response.data;

          $this.tableHeader = response.data.data_list.table_title;
          $this.tableData = response.data.data_list.table_content;

          $this.page.currentPage = parseInt(response.data.page);
          $this.page.total = parseInt(response.data.total_rows);


        }
      );
    },
    buildCondition: function() {
      let obj = {};

      // //特殊处理能耗分类为“全部”时，选择总用电/水/气量的useage均为0，能耗分类值对应电/水/气即data_type为1/2/3；
      // let dataType = this.type_id
      //   usage = this.tab_id;
      // if (this.type_id === 0 && this.tab_id !== 0) {
      //   dataType = this.tab_id;
      //   usage = 0;
      // }
     let dataType = this.tab_id;
      obj.factory_category_id = this.fid;
      obj.rank_type = this.curCategoryId;
      obj.data_type = dataType;
      obj.usage = 0;
      obj.select_category_ids = this.$refs.categroyTree.getTreeIdStr();
      obj.date_type = this.date_tip;
      obj.date_from = this.date_from;
      obj.date_to = this.date_to;
      return obj;
    },
    getFactory() {
      this.$post("php", "Common/get_factory_category_list", {}).then(
        response => {
          // 去掉最后一项
            // let popdata = response.data.data_list.pop();
          this.factory_list = response.data.data_list;

          this.fid = this.factory_list[0].id;
          this.getTree(true);
        }
      );
    },
    getNameBytype(id) {
      let name = "";
      this.tab_list.forEach(function(item) {
        if (item.id === id) {
          name = item.category_name;
        }
      });

      return name;
    },
    changeFactory: function(val) {
      // this.fid=val
      // this.getTree();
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
    changeCategory: function(curItem) {
      this.curCategoryId = curItem.id;
      this.getTree(true);
    },
    changeTab(tab_id) {
      this.tab_id = tab_id;
      this.getData();
    },
    handleCurrentChange: function() {
      this.page.currentPage = 1;
      this.getData();
    },
    downLoad() {
      let data_type = "";
      let usage = "";
      if (this.type_id == 0 && this.tab_id != 0) {
        data_type = this.tab_id;
        usage = 0;
      } else {
        data_type = this.type_id;
        usage = this.tab_id;
      }
      let url =
        "Efficiency_ranking/index?factory_category_id=" +
        this.fid +
        "&rank_type=" +
        this.curCategoryId +
        "&data_type=" +
        data_type +
        "&usage=" +
        usage +
        "&select_category_ids=" +
        this.$refs.categroyTree.getTreeIdStr() +
        "&date_type=" +
        this.date_tip +
        "&date_from=" +
        this.date_from +
        "&date_to=" +
        this.date_to;
      let a = document.createElement("a");
      a.setAttribute("href", this.phpRootUrl + url);
      a.setAttribute("download", "");
      //以下代码为下载此图片功能
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    print() {
      let $this = this;

      let content = "";
      content = document.querySelector(".table_wrap").cloneNode(true);
      let mywindow = window.open("", "_blank");
      mywindow.document.write(
        "<html><head><title>" +
          this.getNameBytype(this.tab_id) +
          "报表" +
          "</title></head>"
      );
      mywindow.document.write(
        "<style> body{zoom: 0.3;}.el-table__fixed{display: none} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;}" +
          "</style>"
      );
      mywindow.document.write("<body></body></html>");
      content.style.width = "100%";
      mywindow.document.body.appendChild(content);
      mywindow.document.close(); // necessary for IE >= 10
      mywindow.focus(); // necessary for IE >= 10*/

      mywindow.print();
      mywindow.close();
    }
  }
};
</script>

<style scoped lang="scss">
.energy_rank_wrap {
  color: $light;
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
  .box-title{
    .box-bar{
      float: right;
      margin-left: 10px;
      .el-button{
        margin-left: 10px;
      }
    }
  }

  .grid-content {


    &.type-bar{
      padding: 10px;
      background-color: $stable;
    }

    .title-height {
      margin-top: 16px;
      margin-bottom: 8px;
    }
  }

  .left-bar {
    background-color: $stable;
    margin-top: $box-outer-gap;
    .grid-content{
      padding: $box-inner-gap;
    }

  }

  .right-bar {
    .table_wrap,
    .tab_wrap,
    .date_wrap {
      padding: 10px;
      background-color: $stable;
      margin-top: $box-outer-gap;
    }
    .date_wrap {
      .select_name {
        margin-left: 8px;
      }
    }
    .table_wrap {
      .el-table {
        margin-top: 20px;
      }
    }
  }
}
</style>
