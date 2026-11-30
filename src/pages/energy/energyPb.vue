<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <div class="select_wrap condition-warp">
       <el-form :inline="true">
         <el-form-item label="公司名称：" class="title-height">
           <el-select v-model="company_id" placeholder="请选择"  class="erts" @change="changeCompany">
             <el-option v-for="item in companys" :label="item.name" :value="item.id"></el-option>
           </el-select>
         </el-form-item>
        <el-form-item label="班组类型：">
          <el-select v-model="type_id" placeholder="请选择"  @change="changeType">
             <el-option v-for="item in grouptypes" :label="item.name" :value="item.id"></el-option>
           </el-select>
        </el-form-item>
        <el-form-item label="班组：">
          <el-input v-model="formInline.group_name" placeholder="请输入班组"></el-input>
        </el-form-item>
        <el-form-item label="时间：" class="title-height">
          <el-date-picker
            v-model="formInline.start"
            type="date"
            :format='date_format'
            :value-format="date_format"
            :picker-options="formInline.pickerOptionsstart"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="至："  class="title-height">
          <el-date-picker
            v-model="formInline.end"
            type="date"
            :format='date_format'
            :value-format="date_format"
            :picker-options="formInline.pickerOptionsend"
          ></el-date-picker>
        </el-form-item>
         <el-form-item>
           <el-button type="primary" @click="list" style="margin-left: 15px;">查询</el-button>
         </el-form-item>
       </el-form>
    </div>

    <!--信息表格-->
    <div class="table_wrap">
      <div class="top-bar">
        <p>当前班组类型: <span>{{company_name}}</span>
        <span style="margin-left:4px">{{type_name}}</span>
        </p>
        <p class="bar_p">
          <el-button class="el-button--primary" @click="add">新增排班</el-button>
        </p>
      </div>
      <el-table id="alermTable"
         :data="tableData" min-height="600"  style="width: 100%"
         :header-cell-style="{background:'#1B294F'}"
         >
        <el-table-column prop="id" label="序号" >
        </el-table-column>
        <el-table-column prop="work_time" label="日期" >
        </el-table-column>
        <el-table-column prop="day_type" label="排班类型" >
          <template slot-scope="scope">
            <span>{{scope.row.day_type==1?'白班(早8:00-20:00)':'晚班(晚20:00-8:00)'}}</span>
          </template>
        </el-table-column>
        <el-table-column prop="group_name" label="班组名称" >
        </el-table-column>
        <el-table-column label="操作" >
          <template slot-scope="scope">
            <el-button class="handlebtns el-button  el-button--small" @click="del(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
        <!-- <el-table-column prop="device_name" label="作业设备" >
        </el-table-column> -->
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
    </div>



    <!--新增-->
    <el-dialog
      title="新增"
      class="gg-dialog"
      :visible.sync="insertDialogVisible"
      width="24%">
      <el-form :model="newData" status-icon ref="ruleForm" label-width="100px" class="demo-ruleForm">
        <el-form-item label="公司名称：">
          <el-select v-model="newData.company_id" placeholder="请选择" @change="getgroups">
             <el-option v-for="item in companys" :label="item.name" :value="item.id"></el-option>
           </el-select>
        </el-form-item>
        <el-form-item label="排班类型：">
          <el-select v-model="newData.day_type_val" placeholder="请选择" @change="getgroups">
             <el-option v-for="item in day_type_list" :label="item.name" :value="item.id"></el-option>
           </el-select>
        </el-form-item>
        <el-form-item label="排班日期：">
          <el-date-picker
            v-model="newData.day_date"
            type="date"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="班组：">
          <el-select v-model="newData.id" placeholder="请选择"  >
             <el-option v-for="item in groups" :label="item.group_name" :value="item.id"></el-option>
           </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="insertDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submit">新增</el-button>
        </el-form-item>
      </el-form>

    </el-dialog>

  </div>

</template>
<script>
import {getNowFormatDate,formatDate} from '@/utils/tools'
  import emptyData from '@/pages/common/empty';
  export default {
    name: 'groupData',
    components: {
     emptyData
  },
    data: function () {
      return {
        insertDialogVisible: false,
        loadLock: false,
        tableData: [],
        //筛选表单项
        formInline: {
          group_name:'',
          start:getNowFormatDate(),
          end:'',
          pickerOptionsstart: {
            disabledDate: (time) => {
              if (this.date != "") {
                return time.getTime() > new Date().getTime();
              }
            }
          },
          pickerOptionsend: {
            disabledDate: (time) => {
              if (this.date != "") {
                return time.getTime() <= new Date().getTime();
              }
            }
          },
          month:'',
          year:''
        },
          company_id: '',
          company_name:'',
          type_id:'',
          type_name:'',
        date_format: 'yyyy-MM-dd',
        isedit:'',
        index:'',
        companys: [],
        groups: [],
        grouptypes:[],
        day_type_list:[
          {
            name:'白班',
            id:1
          },
          {
            name:'夜班',
            id:2
          },
        ],
        newData: {
          day_date:'',
          day_type_val:1,
          company_id: '',
          type_id:'0',
        },
        //测试日历工鞥
        year: null,
        month: null,
        day: null,
        currentDay: null,
        currentYearMonthTimes: null,//当前年的月的天数
        monthOneDay: null,//一个月中的某一天
        curDate: null,
        prevDays: null,//上一月天数
      };
    },
    computed: {
      curDays() {
        return new Date(this.year, this.month, 0).getDate();
      },
      // 设置该月日期起始值（找到一号是在哪里）
      beginDay() {
        return new Date(this.year, this.month - 1, 1).getDay();
      }
    },
    created () {
      this.getEndDay()
      this.getInitDate();
      this.currentYearMonthTimes = this.mGetDate(this.year, this.month); //本月天数
      this.prevDays = this.mGetDate(this.year, this.month - 1);
      this.curDate = `${this.year}-${this.month}-${this.day}`
      // console.log(this.curDate)
      this.getgrouptype()
      this.getcompanys();
      
    },
    methods: {
      getEndDay(){
        //结束日期默认为12天后的日期
        let endDate=new Date(new Date().setDate(new Date().getDate() + 12));
        this.formInline.end=endDate;
      },
      changeCompany(val){
        this.companys.forEach(element => {
          if(element.id==val){
            this.company_name=element.name;
          }
        });
        this.list();
      },
      changeType(val){
        this.grouptypes.forEach(element => {
          if(element.id==val){
            this.type_name=element.name;
          }
        });
      },
      refresh(){ //强制刷新页面
        location. reload()
      },
      computedDay() {
        const allDay = new Date(this.year, this.month, 0).getDate();
        if (this.day > allDay) {
          this.day = allDay;
        }
      },
      //设置页头显示的年月日
      getInitDate() {
        const date = new Date();
        this.year = date.getFullYear();
        this.month = date.getUTCMonth() + 1;
        this.day = date.getDate();
      },
      // 如果要获取当前月份天数:
      mGetDate() {
        var date = new Date();
        var year = date.getFullYear();
        var month = date.getMonth() + 1;
        var d = new Date(year, month, 0);
        return d.getDate();
      },



      //公司下拉框
      getcompanys(){
        this.$post('php', 'company_team/get_company_list').then((response) => {
    
              this.company_id=response.data[0].id;
              this.newData.company_id=response.data[0].id;
              this.company_name=response.data[0].name;
              this.companys = response.data;
              this.list();
              this.getgroups();
            }).catch((response) => {
            console.log(response);
          });
      },

      //班组类型
      getgrouptype(){
        this.$post('php', 'company_team/get_group_type').then((response) => {
         
              this.grouptypes = response.data
              var arr = []
              arr['id']='0'
              arr['name']='全部'
              this.grouptypes.unshift(arr);
              this.type_name=this.grouptypes[0].name;
              this.type_id=this.grouptypes[0].id;
            }).catch((response) => {
            console.log(response);
          });
      },
      //班组
      getgroups(){
        this.$post('php', 'company_team/group_list',{
          company_id:this.newData.company_id
        }).then((response) => {
              this.groups = response.data
              var arr = []
              // arr['id']='0'
              // arr['group_name']='全部'
              // this.groups.unshift(arr);
            }).catch((response) => {
            console.log(response);
          });
      },
      //列表
      list(){
        let param={
          group_name:this.formInline.group_name,
          start:this.formInline.start,
          end:this.formInline.end,
          type_id:this.type_id,
          company_id:this.company_id
        }
        this.$post('php', 'company_team/get_calendar',param).then((response) => {
              this.tableData = response.data
              this.computedDay()
            }).catch((response) => {
            console.log(response);
          });
      },
      add(type,time){
        this.insertDialogVisible = true;
        this.newData.company_id=this.company_id;
        this.type = type
        this.newData.time = time;
      },
      
      //添加和修改
      submit(){
        let params={
          company_id:this.newData.company_id,
          type_id:'0',
          time:this.newData.day_date,
          id:this.newData.id,//班组id
          day_type:this.newData.day_type_val,
          // custom_name:this.newData.day_type_val,
        }
        
        this.$post('php', 'company_team/add_calendar',params).then((response) => {
          if(response.code==200){
            this.insertDialogVisible = false;
            this.newData = {};
            this.list();
            this.$message({
              message: '添加成功',
              type: 'success'
            });
          }else{
            this.$message.error(response.msg);
          }
        }).catch((response) => {
          console.log(response);
        });
      },
      //删除
      del(id){
        console.log(id);
        this.$confirm('确定要删除该数据吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'error'
        }).then(() => {
          this.$post('php', 'company_team/del_calendar', {id:id}).then((response) => {
            if(response.code==200){
              this.list();
              this.$message({
                message: '删除成功',
                type: 'success'
              });
            }else{
              this.$message.error(response.msg);
            }
          }).catch((response) => {
            console.log(response);
          });
        }).catch(() => {
          // this.$message({
          //   type: 'info',
          //   message: '已取消删除'
          // });          
        });
        
      }
    }
  };
</script>
<style>
  * {
    margin: 0px;
    border: 0px;
    list-style: none;
  }

  .calender2 {
    margin-top: 20px;
    margin-left:20px;
    width: 99%;
  }

  .date-header {
    height: 60px;
    width: 422px;
    display: flex;
    align-items: center;
    justify-content: space-around;
  }
  .date-headers {
    height: 60px;
    width: 422px;
    display: flex;
  }

  

  .show-date {
    margin-left: 40px;
    margin-top: 0px;
    display: inline-block;
    line-height: 30px;
    text-align: center;
    width: 310px;
    color: #fff;
  }

  .week-header {
    color: #fff;
    font-size: 18px;
    line-height: 30px;
  }

  .week-header div {
    margin: 0;
    padding: 0;
    display: inline-block;
    height: 50px;
    line-height: 50px;
    width: 242px;
    text-align: center;
    font-weight: bold;
    border: 1px solid #ccc;
  }

  .every-day {
    display: inline-block;
    width: 242px;
    font-size: 18px;
    text-align: center;
    line-height: 50px;
    color: #fff;
    border: 1px solid #ccc;
  }
  
  .other-day {
    color: #ccc;
  }

  .nowDay {
    background: #333;
    border: 1px solid #87c66d;
  }
  .baishuju{
    color:#000;
    background: #fff;
    font-size: 12px;
    line-height: 20px;
    width: 118px;
    min-height: 80px;
    float: left;
  }
  .yeshuju{
    color:#fff;
    background: #000;
    font-size: 12px;
    line-height: 20px;
    width: 118px;
    min-height: 80px;
    float: left;
  }
  .ye{
    width: 119px;
    height: 80px;
    line-height: 80px;
    color:#fff;
    background: #000;
    float: left;
  }
  .bai{
    width: 119px;
    height: 80px;
    line-height: 80px;
    color:#000;
    background: #fff;
    float: left;
  }
  .wu{
    width: 238px;
    height: 80px;
    line-height: 80px;
    color:#fff;
    background: #000;
    float: left;
  }
  .active-day {
    /* padding: 2px */
    /* border-sizing:content-box; */
    border: 2px solid rgb(35, 137, 206);
  }
</style>
<style scoped lang="scss">
  .el-form-item{margin-bottom: 25px;}
  .handlebtns{background: none;border: 1px solid #D50000;color: #D50000;}
  .title-height{display: inline-block;}
  .el-form .el-form-item__label{margin-left: 10px;}
  .lintits .el-form-item__label{margin-right: 10px;}
  .el-button--drimary{
    background: #243360;
    border: 1px solid #243360;
    color: white;
  }
  .el-input--small .el-input__inner{
    color: black;
  }
  .meunModel{
    span{
      display: inline-block;
      width: 82px;
      height: 34px;
      line-height: 34px;
      text-align: center;
      background: #243360;
      color: #FFFFFF;
      margin-left: 8px;
      border-radius: 2px;
    }
  }
  .warning-row{
     background:#1B294F!important;
  }
  .con_wrap {
    height: 820px;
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
      margin-left: 5px;
    }

    .is_deal, .is_register {
      background: #121E33;
      border-color: #494646;
    }
    .table_wrap {
      background: $stable;
      margin-top:$box-outer-gap;
      padding: $box-inner-gap;
        >>>.el-table th>.cell {
    text-align: left;
    padding: 4px 10px;
}
      .top-bar {
        padding: 0 10px;
        color: #FFFFFF;
        font-size: 15px;
        display: flex;
        .bar_p{
          margin-left: auto;
        }
      }

      .el-table__body-wrapper {
        background: $stable;
      }
      .connect_line {
        color: #ddd;
      }
      .el-link.el-link--primary{
        margin: 0 7.5px;
      }
    }

    .detail_name, .detail_con {
      color: $light;
    }
    .el-table--striped .el-table__body tr.el-table__row--striped td, .el-table {
      background: none;
    }
  }
.BoxWrap{
    width: 100%;height: 100%;background: rgba(0,0,0,.3);position: fixed;left: 0;top: 0;
    .contentModel{
      width: 1200px;
      // height: 402px;
      background: #fff;
      position: absolute;
      left: 50%;
      top: 50%;
      color: #000;
      transform: translate(-50%,-50%);
      z-index: 99999;
      .title{font-size: 16px;margin: 0;padding: 13px 0;border-bottom: 1px solid #E5E5E5;text-indent: 20px;}
      .contWarp{
        padding: 0 46px 0 40px;margin-top: 10px;
          span{
            &:nth-child(1){margin-right: 5px;}
          }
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
       input{width: 136px;height: 33px;line-height: 33px;margin-right: 5px;border:1px solid #E5E5E5;padding: 0 5px;}
      }
      .spanwarp{
        padding: 10px 46px 10px 40px;
        span{width: 134px;display: inline-block;text-align: center;margin-right: 5px;font-size: 16px;font-weight: 600;}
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
