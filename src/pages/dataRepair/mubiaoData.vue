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
          <p class="title-height">能源类型</p>
          <el-select v-model="type_id" @change="getTab">
            <el-option v-for="item in type_list" :value="item.id" :label="item.name" :key="item.id"></el-option>
          </el-select>
          <p class="title-height">设备类型</p>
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
            <div style="font-size: 16px;text-align: center;">{{date_from}}年度重点设备能耗目标值（kWh/teu）</div>
            <el-table :data="tableData" min-height="650" border style="width: 100%">
              <el-table-column v-for="(item,index) in tableTitle" :key="'tit'+index" :prop="item.prop" :label="item.label" show-overflow-tooltip>
              </el-table-column>
              <el-table-column v-if="tableData.length>0" prop="" label="操作" show-overflow-tooltip width="120px" style="text-align: center;">
                <template slot-scope="scope">
                  <el-button class="handlebtn el-button  el-button--primary el-button--small"
                            @click="edit(scope.$index, scope.row)">设置目标值
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <empty-data v-if="empty_token"></empty-data>
          </div>
        </div>
      </el-col>
    </el-row>

    <div class="BoxWrap" v-show="dialogVisible">
      <div class="contentModel">
        <p class="title">目标值设置</p>
        <div style="padding-bottom: 15px;">
          <div class="contWarp spanwarp">
            <span>1月</span>
            <span>2月</span>
            <span>3月</span>
            <span>4月</span>
          </div>
          <div class="contWarp">
            <span><input type="text" v-model="newData['1月']"></span>
            <span><input type="text" v-model="newData['2月']"></span>
            <span><input type="text" v-model="newData['3月']"></span>
            <span><input type="text" v-model="newData['4月']"></span>
          </div>
          <div class="contWarp spanwarp">
            <span>5月</span>
            <span>6月</span>
            <span>7月</span>
            <span>8月</span>
          </div>
          <div class="contWarp">
            <span><input type="text" v-model="newData['5月']"></span>
            <span><input type="text" v-model="newData['6月']"></span>
            <span><input type="text" v-model="newData['7月']"></span>
            <span><input type="text" v-model="newData['8月']"></span>
          </div>
          <div class="contWarp spanwarp">
            <span>9月</span>
            <span>10月</span>
            <span>11月</span>
            <span>12月</span>
          </div>
          <div class="contWarp">
            <span><input type="text" v-model="newData['9月']"></span>
            <span><input type="text" v-model="newData['10月']"></span>
            <span><input type="text" v-model="newData['11月']"></span>
            <span><input type="text" v-model="newData['12月']"></span>
          </div>
          <div class="contWarp spanwarp">
            <span>年度</span>
          </div>
          <div class="contWarp">
            <span><input type="text" v-model="newData['年度']"></span>
          </div>
        </div>
        <p class="btnpad">
          <el-button type="text" class="quit" @click="dialogVisible = false">取消</el-button>
          <el-button type="info" class="quedin" @click="submit">保存</el-button>
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import emptyData from "@/pages/common/empty";
import categoryTree from "@/components/categoryTree3";
import { getFactoryList, formatDate, getLastDay } from "@/utils/tools";
export default {
  name: "energyData",
  data() {
    return {
      empty_token: false,
      loadLock: false,
      fid: "",
      factory_list: [],
      treeData: [],
      date_type: 3,
      date_list: [
        
      ],
      date_format: "yyyy",
      date_des: "date",
      date_tip: "year_data",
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
      isedit: '',
      index: '',
      dialogVisible:false,
      newData:''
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
    //修改按钮
    edit(index, data) {
      console.log(index);
      console.log(data);
      this.index = index;
      this.isedit = true;
      this.dialogVisible = true;
      this.newData = data;
    },
    submit() {
      console.log(this.newData);
      let clone = JSON.parse(JSON.stringify(this.newData))
      let newData = {};
      for (let i = 1; i <= 12; i++) {
        newData['month'+i] = clone[i+'月']
      }
      newData['year'] = clone['年度']
      newData.id = clone.id
      this.$post("php", "efficiency_data/setMubiao", {
          newData,
          room_type: this.type_id,
      }).then(
        response => {
          if (response.status == 200) {
            this.dialogVisible = false;
            this.tableData[this.index] = this.newData
            this.newData = {};
            this.$message({
              message: '修改成功',
              type: 'success'
            });
          } else {
            this.$message.error(response.msg);
          }
        }
      );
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
          // console.log(this.factory_list)
          this.fid = this.factory_list[0].category_id;
          this.getTree(true);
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
      // this.loadLock = true;
      console.log('laile');
      this.$post("php", "efficiency_data/getMubiao", this.buildCondition()).then(
        response => {
          let data = response.data;
          //this.usage = data.usage;
          // let con = data.table_content;
          // if (con) {
          //   document.getElementById("table_con").innerHTML = con;
          // }
          this.tableData = data.table_content;
          this.tableTitle = data.table_title;
        }
      );
      
      this.loadLock = false;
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
        "Efficiency_data/getMubiao?factory_category_id=" +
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

.BoxWrap {
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, .3);
  position: fixed;
  left: 0;
  top: 0;

  .contentModel {
    width: 935px;
    // height: 402px;
    background:#ffffff ;
    position: absolute;
    left: 50%;
    top: 50%;
    color: #000;
    transform: translate(-50%, -50%);
    z-index: 99999;

    .title {
      font-size: 16px;
      margin: 0;
      padding: 13px 0;
      border-bottom: 1px solid #E5E5E5;
      text-indent: 20px;
    }

    .contWarp {
      padding: 0 0px 0 70px;
      margin-top: 10px;

      .inner_con {
        > > > .el-input__inner {
          background: none;
          border: 1px solid #E5E5E5;
          border-radius: 0;
          color: black;
          box-shadow: inset 0 0 0px $border-color;
          // width: 136px;
          height: 33px;
          // line-height: 33px;
        }
      }

      span {
        &:nth-child(1) {
          margin-right: 5px;
        }
      }

      input {
        width: 190px;
        height: 33px;
        line-height: 33px;
        margin-right: 5px;
        border: 1px solid #E5E5E5;
        padding: 0 5px;
      }
    }

    .spanwarp {
      padding: 10px 0px 10px 70px;

      span {
        width: 190px;
        display: inline-block;
        text-align: center;
        margin-right: 5px;
        font-size: 16px;
        font-weight: 600;
      }

      .span1 {
        width: 200px;
      }
    }

    .btnpad {
      padding: 10px 64px;
      text-align: right;
      border-top: 1px solid #E5E5E5;
      margin: 0;

      .quit {
        color: #999999;
      }

      .quedin {
        background-color: #555E7F;
      }
    }
  }
}
</style>
