<template>
  <div
    class="con_wrap"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <el-row :gutter="10">
      <el-col :sm="6" :md="4" class="tree_wrap">
        <div class="grid-content">
          <el-select v-model="type_id" @change="getTab">
            <el-option v-for="item in type_list" :value="item.id" :label="item.name" :key="item.id"></el-option>
          </el-select>
          <p class="title-height">能源类型</p>
          <el-select v-model="fid" @change="changeFactory">
            <el-option
              v-for="item in factory_list"
              :key="item.category_id"
              :value="item.category_id"
              :label="item.text"
            ></el-option>
          </el-select>
          <p class="title-height">单位区域筛选</p>
          <category-tree :treeData="treeData" ref="categroyTree"></category-tree>
        </div>
      </el-col>
      <el-col :sm="18" :md="20" class="r_wrap">
        <div class="panel-bg">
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
            <el-button class="default_btn right" @click="print">打印</el-button>
            <el-button class="default_btn right" @click="downLoad">下载</el-button>
          </div>
          <div class="tab_wrap">
            <el-button
              v-for="item in tab_list"
              :class="['default_btn', item.id == tab_id?'selected':'']"
              @click="changeTab(item.id)"
            >{{item.category_name}}</el-button>
          </div>
          <div class="table_wrap">
            <el-table :data="tableData" min-height="650" border style="width: 100%">
              <el-table-column v-for="(item,index) in tableTitle" :key="'tit'+index" :prop="item.prop" :label="item.label" show-overflow-tooltip>
              </el-table-column>
            </el-table>
            <empty-data v-if="empty_token"></empty-data>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import emptyData from "@/pages/common/empty";
import categoryTree from "@/components/categoryTree3";
import { getFactoryList, formatDate, getLastDay,getNowFormatDate } from "@/utils/tools";
export default {
  name: "energyData",
  data() {
    return {
      empty_token: false,
      loadLock: false,
      fid: "",
      factory_list: [],
      treeData: [],
      date_type: 2,
      date_list: [
        //  {
        //   id: 0,
        //   name: "小时"
        // },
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
      date_format: "yyyy-MM",
      date_des: "month",
      date_tip: "month_data",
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
                new Date(beginDateVal).getTime()  || time.getTime() > Date.now()
            );
          } else {
            return time.getTime() > Date.now();
          }
        }
      },
      tab_id: 0,
      tab_list: [],
      type_id: 1,
      type_list: [
        {
          id: 1,
          name: "电"
        },
        // {
        //   id: 2,
        //   name: "水"
        // },
        // {
        //   id: 3,
        //   name: "气"
        // },
        {
          id: 4,
          name: "油"
        }
      ],
      usage: 0,
      tableData: [],
      tableTitle: [],
    };
  },
  components: {
    emptyData,
    categoryTree
  },
  mounted() {
    this.getTab();
    this.initDate();

  },
  methods: {
    getFactory() {
      this.$post("php", "Common/get_category_tree2", {
          room_type: this.type_id,
          room_id : 0, 
          category_type: 63
      }).then(
        response => {
          // response.data.data_list.pop()//删除第二条
          this.factory_list = response.data.data_list;
          // console.log(this.factory_list)
          this.fid = this.factory_list[0].category_id;
          this.getTree();
        }
      );
    },
    changeDate(date_id) {
      if (date_id == 0) {
        //小时
        
        this.date_des = "datetime";
        this.date_format = "yyyy-MM-dd HH:mm";
        this.date_tip = "hour_data";
      } else if (date_id == 1) {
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
    initDate() {
      if (this.date_type == 0) {//小时
      let now=new Date()
        this.date_from =formatDate(now,'hm')
        this.date_to =formatDate(now,'hm')
         console.log('shijian',this.date_from,this.date_to)
      }else if (this.date_type == 1) {//日
       this.date_from =getLastDay();
        this.date_to = getNowFormatDate();
      } else if (this.date_type == 2) {//月
        this.date_from = getLastDay('',"year") + "-01";
        this.date_to = getLastDay('',"month");
      }
      if (this.date_type == 3) {//年
        this.date_from = getLastDay('','year').toString();
        this.date_to = getLastDay('','year').toString();
      }
    },
    changeTab(tab_id) {
      this.tab_id = tab_id;
      this.getData();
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
        // this.tab_list = response.data.data_list;
        
        this.tab_list = response.data.data_list.splice(0,2);//去掉水气油
        this.tab_id = this.tab_list[0].id;
        this.getFactory()
      });
    },

    getTree(isRefreshChartFlag) {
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
    getData() {
      this.loadLock = true;
      console.log('laile');
      this.$post("php", "efficiency_data/index", this.buildCondition()).then(
        response => {
          let data = response.data;
          //this.usage = data.usage;
          // let con = data.table_content;
          // if (con) {
          //   document.getElementById("table_con").innerHTML = con;
          // }
          this.tableData = data.table_content;
          this.tableTitle = data.table_title;
          
          this.loadLock = false;
        }
      );
      
    },
    changeFactory: function(id) {
      this.fid = id
      this.getTree();
    },
    buildCondition: function() {
      let obj = {};

      //特殊处理能耗分类为“全部”时，选择总用电/水/气量的useage均为0，能耗分类值对应电/水/气即data_type为1/2/3；
      let dataType = this.type_id,
        usage = this.tab_id;
      if (this.type_id === 0 && this.tab_id !== 0) {
        dataType = this.tab_id;
      }
      if(dataType=='1'){
          //电
          usage = 10;
        }
      obj.data_type = dataType;
      obj.date_from = this.date_from;
      obj.date_to = this.date_to;
      obj.date_type = this.date_tip;
      obj.usage = usage;
      obj.select_category_ids = this.$refs.categroyTree.getTreeIdStr();
      obj.factory_category_id = this.fid;
      return obj;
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
      if(data_type=='1'){
        //电
        usage = 10;
      }
      let url =
        "Efficiency_data/index?factory_category_id=" +
        this.fid +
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
      console.log(url);
    },
    print() {
      // this.printHtml({'htmlTitle': '能耗数据', 'selector': '.table_wrap', 'type': 'canvas',bgColor:'#000'});
        let $this = this;

        let content = document.querySelector('.table_wrap').innerHTML;

        let mywindow = window.open('', '_blank');
        let postConditionStr = '能耗数据';
        mywindow.document.write('<html><head><title>' + postConditionStr + '</title>');
        mywindow.document.write('</head><style> body{zoom: 0.5;} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;}' +
          '</style><body>');
        mywindow.document.write('<table style="width: 100%">' + content + '</table>');
        mywindow.document.write('</body></html>');
        mywindow.document.close(); // necessary for IE >= 10
        mywindow.focus(); // necessary for IE >= 10*/

        mywindow.print();
    }
  }
};
</script>

<style scoped lang="scss">
.con_wrap {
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
  .tree_wrap {
    background: $stable;
    color: $light;
    // p{
    //   margin: 16px 0 8px;
    //   height: 30px;
    //   line-height: 30px;
    // }
    .title-height {
      margin-top: 16px;
      margin-bottom: 8px;
    }
    .tree_con {
      height: 550px;
      overflow: auto;
    }

    .grid-content {
      padding: 10px;
      .title-height {
        margin-top: 16px;
        margin-bottom: 8px;
      }
    }
  }
  .r_wrap {
    .panel-bg {
      .date_wrap,
      .tab_wrap,
      .table_wrap {
        background: $stable;
        width: 100%;
        padding: 10px 15px;
        color: $light;
        margin-bottom: $box-outer-gap;
        max-height: 702px;
      }
      .date_wrap {
        .select_name {
          height: 30px;
          line-height: 30px;
          margin-left: 8px;
        }
      }
      table_wrap {
        height: 600px;
      }
    }
  }
}
</style>
