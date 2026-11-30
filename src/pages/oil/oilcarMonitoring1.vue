<template>
    <div class="history-wrap" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <div class="condition-warp">
        <el-form :inline="true" :model="formInline">
            <el-form-item label="查询时间：">
            <el-date-picker
              v-model="formInline.date_from"
              type="datetime"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
              placeholder="开始日期时间">
            </el-date-picker>
            至
            <el-date-picker
              v-model="formInline.date_to"
              type="datetime"
              format="yyyy-MM-dd HH:mm:ss"
              value-format="yyyy-MM-dd HH:mm:ss"
              placeholder="结束日期时间">
            </el-date-picker>
          </el-form-item>
          <!-- <el-form-item label="站点">
            <el-select v-model="formInline.userId" placeholder="请选择" style="width: 150px">
              <el-option :label="item.name" :value="item.id" v-for="item in formInline.userList"></el-option>
            </el-select>
          </el-form-item> -->
          <!-- <el-form-item label="枪号">
            <el-select v-model="formInline.clientId" placeholder="请选择"  style="width: 150px" clearable>
              <el-option :label="item" :value="item" v-for="item in formInline.client"></el-option>
            </el-select>
          </el-form-item> -->
          <el-form-item label="卡号">
            <!-- <el-select v-model="formInline.behaviorTypeId" placeholder="请选择"  style="width: 150px" clearable>
              <el-option :label="item" :value="item" v-for="item in formInline.behaviorType"></el-option>
            </el-select> -->
            <el-input v-model="formInline.card_no"></el-input>
          </el-form-item>
          <el-form-item label="车牌号">
            <el-input v-model="formInline.truck_no"></el-input>
          </el-form-item>
          <!-- <el-form-item label="所属机构"> -->
            <!-- <el-select v-model="formInline.behaviorResultId" placeholder="请选择" clearable>
              <el-option :label="item" :value="item" v-for="item in formInline.behaviorResult"></el-option>
            </el-select> -->
            <!-- <el-input v-model="formInline.gascode"></el-input> -->
          <!-- </el-form-item> -->
         
          <el-form-item>
            <el-button type="primary" @click="search()">查询</el-button>
          </el-form-item>
        </el-form>

       
  </div>

  <div class="table-main" style="margin-bottom: 32px;">
        <div class="tool-box right">
          <ul class="tool-list">
            <el-button class="tool-item download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">下载
            </el-button>
            <el-button class="tool-item print" :loading="loadingBtnFlag === '3'" type="primary" @click="print">打印
            </el-button>
          </ul>
        </div>
      </div>

      <!--表-->
      <div class="table-warp">
        <el-table
          :data="tableData"
          border
          style="width: 100%">
          <!-- <el-table-column
            prop="name"
            label="所属省"
            width="180">
          </el-table-column>
          <el-table-column
            prop="ip"
            label="地级市"
            width="180">
          </el-table-column> -->
          <!-- <el-table-column
            prop="station_name"
            label="站点">
          </el-table-column> -->
          <el-table-column 
            prop="card_no"
            sortable
            label="卡号">
          </el-table-column>
          <el-table-column
            prop="station_name"
            sortable
            label="司机名称">
          </el-table-column>
          <el-table-column
            prop="truck_no"
            sortable
            label="车牌号">
          </el-table-column>
          <el-table-column
            prop="oil_num"
            sortable
            label="用量（升）">
          </el-table-column>
          <el-table-column
            prop="oil_time"
            sortable
            label="查询时间">
          </el-table-column>
          <!-- <el-table-column
            prop="pay_price"
            sortable
            label="结算单价（元）">
          </el-table-column>
          <el-table-column
            prop="pay_money"
            sortable
            label="结算金额（元）">
          </el-table-column> -->
          <!-- <el-table-column
            prop="zyl"
            sortable
            label="作业量">
          </el-table-column> 
          <el-table-column
            prop="dandun"
            sortable
            label="单吨能耗">
          </el-table-column>
          <el-table-column
            prop="quota"
            sortable
            label="定额">
          </el-table-column> -->
         
          <div slot="empty">
            <empty-data></empty-data>
          </div>
          <!-- <el-table-column label="操作" >
          <template slot-scope="scope">
            <el-button class="handlebtn el-button  el-button--primary el-button--small" @click="edit(scope.$index, scope.row)">修改</el-button>
          </template>
        </el-table-column> -->
        </el-table>
        <!--分页-->
        <div class="page-warp">
          <el-pagination
            background
            :current-page.sync="page.currentPage"
            :page-size="page.size"
            @current-change="handleCurrentChange"
            layout="prev, pager, next, jumper"
            :total="page.total">
          </el-pagination>
        </div>
      </div>

      <div class="table-print" v-show="false">
        <el-table
          :data="tableData"
          border
          style="width: 100%">
          <el-table-column 
            prop="card_no"
            sortable
            label="卡号">
          </el-table-column>
          <el-table-column
            prop="station_name"
            sortable
            label="司机名称">
          </el-table-column>
          <el-table-column
            prop="truck_no"
            sortable
            label="车牌号">
          </el-table-column>
          <el-table-column
            prop="oil_num"
            sortable
            label="用量（升）">
          </el-table-column>
          <el-table-column
            prop="oil_time"
            sortable
            label="查询时间">
          </el-table-column>
          <!-- <el-table-column
            prop="pay_price"
            sortable
            label="结算单价（元）">
          </el-table-column>
          <el-table-column
            prop="pay_money"
            sortable
            label="结算金额（元）">
          </el-table-column> -->
          <!-- <el-table-column
            prop="zyl"
            sortable
            label="作业量">
          </el-table-column> 
          <el-table-column
            prop="dandun"
            sortable
            label="单吨能耗">
          </el-table-column>
          <el-table-column
            prop="quota"
            sortable
            label="定额">
          </el-table-column> -->
         
          <div slot="empty">
            <empty-data></empty-data>
          </div>
         
        </el-table>
       
      </div>
  <div class="BoxWrap" v-show="dialogVisible">
     <div class="contentModel">
        <p class="title">修改数据使用</p>
        <div style="padding-bottom: 15px;">
          <div class="contWarp spanwarp">
            <span>作业量</span>
            <span>单吨能耗</span>
            <span>定额</span>
          </div>
          <div class="contWarp">
            <span><input type="text" v-model="editData.zyl"></span>
            <span><input type="text" v-model="editData.dandun"></span>
            <span><input type="text" v-model="editData.quota"></span>
     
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
    import {getSession} from '@/utils/tools';
    import emptyData from '@/pages/common/empty';
  
    export default {
      name: 'oilcarMonitoring1',
      components: {emptyData},
      data() {
        return {
          dialogVisible: false,
          loadLock: false,
          loadingBtnFlag: '1',//'1':没有loading，'2'下载loading '3'打印loading
          pid: getSession("projectId"),
          formInline: {
            userId: '',
            clientId: "",
            behaviorTypeId: '',
            behaviorResultId: '',
            date_from: '',
            date_to: '',
            card_no: '',
            truck_no: '',
            gascode: '',
            userList: [],
            client: [],
            behaviorType: {},
            behaviorResult: {}
          },
          tableData: [],
          page: {
            currentPage: 1,
            size: 10,
            total: 0
          },
           editData: {
          id: '',
          zyl: '',
          dandun: '',
          quota: ''
        },
        }
      },
  
  
      mounted() {
        let $this = this;
  
        // this.getSearchList().then(function (response) {
  
        //   if (response) {
        //     $this.formInline.date_from = response.date_from;
        //     $this.formInline.date_to = response.date_to;
        //     $this.formInline.card_no = response.card_no;
        //     $this.formInline.gascode = response.gascode;
        //   }
        // })
        $this.query();
      },
      methods: {
        edit(index, data){
   
        console.log(index);
        console.log(data);
        this.index = index;
        this.isedit = true;
        this.dialogVisible = true;
        this.usage = data.use;
        this.editData = data;
      },
      submit(){
        // this.meters.forEach((item)=>{
        //   console.log('edit data',this.editData)
        //   console.log('item',item)

        // })
          this.$post('php', 'OilcatMonitor/edit_data', this.editData).then((response) => {
            if(response.status==200){
              this.dialogVisible = false;
              this.tableData[this.index] = this.editData
              this.editData = {};
              this.$message({
                message: '修改成功',
                type: 'success'
              });
            }else{
              this.$message.error(response.msg);
            }
          }).catch((response) => {
            console.log(response);
          });
        
      },
        getSearchList: function () {
          return this.$post('php', 'OilcatMonitor/get_base_info', {});
        },
        query: function () {
          let $this = this;
          $this.loadLock = true;
          return this.$post('php', 'OilcatMonitor/get_list', this.buildCondition()).then(function (json) {
            $this.loadLock = false;
            if(json.status === 200){
              $this.tableData = json.data.data_list;
              $this.page.currentPage = parseInt(json.data.page_no);
              $this.page.size = parseInt(json.data.page_size);
              $this.page.total = parseInt(json.data.total_rows);
            }
          });
        },
        buildCondition: function () {
          let obj = {};
          obj.page_no = this.page.currentPage;
          obj.page_size = this.page.size;

          obj.date_from = this.formInline.date_from;
          obj.date_to = this.formInline.date_to;
          obj.gascode = this.formInline.gascode;
          obj.card_no = this.formInline.card_no;
          obj.truck_no = this.formInline.truck_no;
          
          return obj;
        },
        handleCurrentChange:function () {
          this.query();
        },
        search:function () {
          this.page.currentPage = 1;
          this.query();
        },
        download() {
        this.loadingBtnFlag = '2';
        let conditionObj = this.buildCondition(), conditionStr = '';
        for (let index in conditionObj) {
          conditionStr += '&';
          conditionStr += index;
          conditionStr += '=';
          conditionStr += conditionObj[index];
        }

        let a = document.createElement('a');
        let url = 'OilcatMonitor/download_list';
        a.setAttribute('href', this.phpRootUrl + url+'?' + conditionStr);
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

        let content = document.querySelector('.table-print').innerHTML;

        let mywindow = window.open('', '_blank');
        let postConditionStr = '加油车监测数据';
        mywindow.document.write('<html><head><title>' + postConditionStr + '</title>');
        mywindow.document.write('</head><style> body{zoom: 0.5;} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;}' +
          '</style><body>');
        mywindow.document.write('<table style="width: 100%">' + content + '</table>');
        mywindow.document.write('</body></html>');
//          content.style.width = '100%';
        mywindow.document.close(); // necessary for IE >= 10
        mywindow.focus(); // necessary for IE >= 10*/

        mywindow.print();
        //mywindow.close();
        this.loadingBtnFlag = '1';
      },

      }
    }
  </script>
  <style scoped lang="scss">
    .history-wrap {
      width: 100%;
      padding: 20px;
      .condition-warp {
        width: 100%;
        color: $light;
        background-color: $stable;
        padding: $box-inner-gap;
      }
  
      .table-warp{
        margin-top: $box-outer-gap;
        padding: $box-inner-gap;
        background-color: $stable;
      }
    }

    .BoxWrap{
    width: 100%;height: 100%;background: rgba(0,0,0,.3);position: fixed;left: 0;top: 0;
    .contentModel{
      width: 935px;
      // height: 402px;
      //background: #fff;
      background:#555E7F ;
      position: absolute;
      left: 50%;
      top: 50%;
      color: #000;
      transform: translate(-50%,-50%);
      z-index: 99999;
      .title{font-size: 16px;margin: 0;padding: 13px 0;border-bottom: 1px solid #E5E5E5;text-indent: 20px;}
      .contWarp{
        padding: 0 46px 0 40px;margin-top: 10px;
        .inner_con{
             >>>.el-input__inner {
                background: none;
                border:1px solid #E5E5E5;
                border-radius: 0;
                color:  black;
                box-shadow: inset 0 0 0px $border-color;
                // width: 136px;
                height: 33px;
                // line-height: 33px;
              }
          }
          span{
            &:nth-child(1){margin-right: 5px;}
          }
       input{width: 136px;height: 33px;line-height: 33px;margin-right: 5px;border:1px solid #E5E5E5;padding: 0 5px;}
      }
      .spanwarp{
        padding: 10px 46px 10px 40px;
        span{width: 135px;display: inline-block;text-align: center;margin-right: 5px;font-size: 16px;font-weight: 600;}
        .span1{width: 200px;}
      }
      .btnpad{
        padding: 10px 64px;
        text-align: right;
        border-top: 1px solid #E5E5E5;
        margin: 0;
        .quit{color: #999999;}
        .quedin{background-color:#555E7F;}
      }
    }
  }
  </style>
  