<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <div class="select_wrap condition-warp">
       <el-form :inline="true">
         <el-form-item label="公司名称：" class="title-height">
           <el-select v-model="company_id" placeholder="请选择"  class="erts">
             <el-option v-for="item in companys" :label="item.name" :value="item.id"></el-option>
           </el-select>
         </el-form-item>
         <el-form-item label="统计时间 年：" class="title-height">
           <el-date-picker
                class="erts"
                 type="year"
                 v-model="year"
                 format='yyyy' value-format="yyyy"
                 :picker-options="pickerOptions0"
                 placeholder="请选择"
                 @change="changeDate">
           </el-date-picker>
         </el-form-item>
          <el-form-item label="月：" class="title-height">
           <el-select v-model="month" placeholder="请选择"  class="erts" >
             <el-option v-for="item in monthList" :label="item.label" :value="item.id"></el-option>
           </el-select>
         </el-form-item>
         <el-form-item>
           <el-button type="primary" @click="list" style="margin-left: 15px;">查询</el-button>
         </el-form-item>
       </el-form>
    </div>

    <!--信息表格-->
    <div class="table_wrap">
      <div class="top-bar">
        <p>数据补录</p>
        <p class="bar_p">
          <!-- <el-button class="el-button--drimary">模板下载</el-button>
          <el-button class="el-button--drimary">导入</el-button> -->
          <el-button class="el-button--primary" @click="add">新增</el-button>
        </p>
      </div>
      <el-table id="alermTable"
         :data="tableData" min-height="600"  style="width: 100%"
         :header-cell-style="{background:'#1B294F'}"
         >
         <el-table-column prop="id" label="序号" >
         </el-table-column>
         <el-table-column prop="company" label="公司名称" >
         </el-table-column>
        <el-table-column prop="statistical_at" label="数据时间" >
        </el-table-column>
         <el-table-column prop="updated_at" label="操作时间" >
        </el-table-column>
        <!-- <el-table-column prop="gas_name" label="气表名称" >
        </el-table-column> -->
        <el-table-column prop="power" label="水(t)" >
        </el-table-column>
        <el-table-column prop="name" label="操作人" >
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
        <el-table-column label="操作" >
          <template slot-scope="scope">
            <el-button class="handlebtn el-button  el-button--primary el-button--small" @click="edit(scope.$index, scope.row)">修改</el-button>
            <el-button class="handlebtns el-button  el-button--small" @click="del(scope.$index, scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

      <div class="BoxWrap" v-show="dialogVisible">
     <div class="contentModel">
        <p class="title">新增水数据使用</p>
        <div style="padding-bottom: 15px;">
          <div class="contWarp spanwarp">
            <span class="span1">分类</span>
            <!-- <span>气表名称</span> -->
            <span style="width:156px">水(t)</span>
            <span>时间</span>
          </div>
          <div class="contWarp">
            <span class='inner_con'><el-select v-model="newData.meter_id" placeholder="请选择"  class="erts">
             <el-option v-for="item in meters" :label="item.desc" :value="item.id"></el-option>
           </el-select></span>
            <span><input type="text" v-model="newData.power"></span>
            <span class='inner_con'><el-date-picker v-model="newData.statistical_at" value-format="yyyy-MM" type="month">
          </el-date-picker></span>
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
  import emptyData from '@/pages/common/empty';
  export default {
    name: 'fueiGasData',
    components: {
     emptyData
  },
    data: function () {
      return {
        dialogVisible: false,
        newData: {
          meter_id: '',
          gas_name: '',
          power: '',
          statistical_at: ''
        },
        gas_names:[{
          name:'燃气一表'
        },{
          name:'燃气二表'
        }],
        loadLock: false,
        tableData: [

        ],
        isedit:'',
        index:'',
        pickerOptions0: {
          disabledDate: (time) => {
            return time.getTime() > Date.now();
          }
        },
        //初始化下拉菜单
        company_id: 'all',
        companys: [],
        meters:[],
        year: '',
        monthList:[{
          label:'1月',
          id:'01'
        },{
          label:'2月',
          id:'02'
        },{
          label:'3月',
          id:'03'
        },{
          label:'4月',
          id:'04'
        },{
          label:'5月',
          id:'05'
        },{
          label:'6月',
          id:'06'
        },{
          label:'7月',
          id:'07'
        },{
          label:'8月',
          id:'08'
        },{
          label:'9月',
          id:'09'
        },{
          label:'10月',
          id:'10'
        },{
          label:'11月',
          id:'11'
        },{
          label:'12月',
          id:'12'
        },],
        month:'',
        statistical_at:''
      };
    },
    created () {
      this.loadLock = true;
      //  this.year=''+new Date().getFullYear()
      this.getcompanys();
      this.getElecMeters();
      // this.list();
    },
    methods: {
      changeDate(){
        this.statistical_at=''+this.year+'-'+this.month;
      },
      //只有物业有气数据部署，所以气补录页面写成固定值，{name:'物业',id:'38'}
      //公司下拉框
      getcompanys(){
        // alert(11)
        this.$post('php', 'company_team/get_company_list').then((response) => {
              this.companys = response.data;
              this.company_id=this.companys[0].id;
              this.list();
            }).catch((response) => {
            console.log(response);
          });
      },
      getElecMeters(){
        // alert(11)
        this.$post('php', 'Data_entry/get_water_meters').then((response) => {
              this.meters = response.data
            }).catch((response) => {
            console.log(response);
          });
      },
      //列表
      list(){
        this.$post('php', 'Data_entry/index_water', {
            company_id: this.company_id,
            statistical_at:''+this.year+'-'+this.month
          }).then((response) => {
              this.loadLock = false;
              this.tableData = response.data
              //操作时间：update_at有时显示update_at的数据，update_at为空时显示create_at的数据。
              this.tableData.forEach(item=>{
                if(!item.update_at){
                  item.update_at=item.create_at
                }
              })
            }).catch((response) => {
            console.log(response);
          });
      },
      //添加
      submit(){
        this.meters.forEach((item)=>{
          console.log('meter_id',this.newData.meter_id)
          console.log('meter_id',item)
          if(item.id==this.newData.meter_id){
            this.newData.company_id=item.company_id
          }
        })
        // meter_id
        // this.newData.company_id
        if(this.isedit){
          this.$post('php', 'Data_entry/edit_water', this.newData).then((response) => {
            if(response.status==200){
              this.dialogVisible = false;
              this.tableData[this.index] = this.newData
              this.newData = {};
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
        }else{
          this.$post('php', 'Data_entry/create_water', this.newData).then((response) => {
            if(response.status==200){
              this.dialogVisible = false;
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
        }
      },
      add(){
        this.dialogVisible = true;
        this.newData = {
          company_id: '',
          power: '',
          statistical_at: ''
        }
        this.isedit = false;
        this.index = ''
      },
      //修改按钮
      edit(index, data){
        console.log(index);
        console.log(data);
        this.index = index;
        this.isedit = true;
        this.dialogVisible = true;
        this.newData = data;
      },
      //修改操作
      editform(){
        console.log(this.newData)

      },
      //删除
      del(index,data){
        console.log(data);
        this.$confirm('确定要删除该数据吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'error'
        }).then(() => {
          this.$post('php', 'Data_entry/delete_water', {
            id:data.id,
            meter_id:data.meter_id,
            statistical_at:data.statistical_at,

          }).then((response) => {
            if(response.status==200){
              this.tableData.splice(index, 1);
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
<style scoped lang="scss">
  .el-form-item{margin-bottom: 0;}
  .handlebtns{background: none;border: 1px solid #D50000;color: #D50000;}
  .title-height{display: inline-block;}
  .el-form .el-form-item__label{margin-left: 10px;}
  .lintits .el-form-item__label{margin-right: 10px;}
  .el-button--drimary{
    background: #243360;
    border: 1px solid #243360;
    color: white;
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
        span{width: 190px;display: inline-block;text-align: center;margin-right: 5px;font-size: 16px;font-weight: 600;}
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
