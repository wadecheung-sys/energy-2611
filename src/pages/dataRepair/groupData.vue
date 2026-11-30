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
         <el-form-item label="班组：">
          <el-input placeholder="请输入班组名称" v-model="group_name" style="width: 200px"></el-input>
        </el-form-item>
         <el-form-item>
           <el-button type="primary" @click="list" style="margin-left: 15px;">查询</el-button>
         </el-form-item>
       </el-form>
    </div>

    <!--信息表格-->
    <div class="table_wrap">
      <div class="top-bar">
        <p>班组列表</p>
        <p class="bar_p">
          <!-- <el-button class="el-button--drimary">模板下载</el-button>
          <el-button class="el-button--drimary">导入</el-button> -->
          <el-button class="el-button--primary" @click="adddialog">新增</el-button>
          <el-button class="el-button--primary" @click="download">导出</el-button>
        </p>
      </div>
      <el-table id="alermTable"
         :data="tableData" min-height="600"  style="width: 100%"
         :header-cell-style="{background:'#1B294F'}"
         >
        <el-table-column prop="id" label="序号" >
        </el-table-column>
        <el-table-column prop="company_name" label="公司名称" >
        </el-table-column>
        <el-table-column prop="name" label="班组类型" >
        </el-table-column>
        <el-table-column prop="group_name" label="班组名称" >
        </el-table-column>
        <!-- <el-table-column prop="device_name" label="作业设备" >
        </el-table-column> -->
        <div slot="empty">
          <empty-data></empty-data>
        </div>
        <el-table-column label="操作" >
          <template slot-scope="scope">
              <el-button class="handlebtn el-button  el-button--primary el-button--small" @click="edit(scope.$index, scope.row)">修改</el-button>
              <el-button class="handlebtns el-button  el-button--small" @click="del(scope.$index,scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    

    <!--新增-->
    <el-dialog
      :title="iseditlist[isedit]"
      class="gg-dialog"
      :visible.sync="insertDialogVisible"
      width="24%">
      <el-form :model="newData" status-icon ref="ruleForm" label-width="100px" class="demo-ruleForm">
        <el-form-item label="公司名称：">
          <el-select v-model="newData.company_id" placeholder="请选择" @change="getcompanydevice">
             <el-option v-for="item in companys" :label="item.name" :value="item.id"></el-option>
           </el-select>
        </el-form-item>
        <el-form-item label="班组名称：">
          <el-input v-model="newData.group_name" placeholder="请输入班组名称"></el-input>
        </el-form-item>
        <!-- <el-form-item label="设备：">
          <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">全选</el-checkbox>
          <div style="margin: 15px 0;"></div>
          <el-checkbox-group v-model="checkedCities" @change="handleCheckedCitiesChange">
            <el-checkbox v-for="device in devices" :label="device.id" :key="device.id" :value="device.id">{{device.alias}}</el-checkbox>
          </el-checkbox-group>
        </el-form-item> -->
        <el-form-item label="班组类型：">
          <el-select v-model="newData.type_id" placeholder="请选择"  >
             <el-option v-for="item in grouptypes" :label="item.name" :value="item.id"></el-option>
           </el-select>
        </el-form-item>
        <el-form-item label="定额：">
          <el-input v-model="newData.quota" placeholder="请输入定额"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="insertDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submit">{{iseditlist[isedit]}}</el-button>
        </el-form-item>
      </el-form>

    </el-dialog>


  </div>

</template>
<script>
  import emptyData from '@/pages/common/empty';
  //import addOilData from '@/components/addOilData.vue';
  export default {
    name: 'groupData',
    components: {
     emptyData
  },
    data: function () {
      return {
        insertDialogVisible: false,
        checkAll: false,
        isIndeterminate: true,
        checkedCities:[],
        defaultChecked: [],
        newData: {
          company_id: '',
          inner_gasoline: '',
          inner_derv: '',
          outer_gasoline: '',
          outer_derv: '',
          device_str:'',
          statistical_at: ''
        },
        loadLock: false,
        tableData: [
          
        ],
        isedit:0,
        iseditlist:['新增','修改'],
        index:'',
        pickerOptions0: {
          disabledDate: (time) => {
            return time.getTime() > Date.now();
          }
        },
        //初始化下拉菜单
        company_id: '',
        companys: [],
        group_name: '',
        grouptypes:[],
        devices:[]
      };
    },
    created () {
      this.loadLock = true;
      this.getcompanys();
      this.getgrouptype();
    },
    methods: {
      adddialog(){
        this.newData = {
          company_id: this.company_id,
          inner_gasoline: '',
          inner_derv: '',
          outer_gasoline: '',
          outer_derv: '',
          device_str:'',
          statistical_at: ''
        };
        this.isedit = 0;
        this.getcompanydevice(this.newData.company_id);
        this.insertDialogVisible = true
      },
      handleCheckAllChange(val) {
        if(val){
            this.devices.forEach(item=>{
                this.checkedCities.push(item.id)
            })
        }else {
            this.checkedCities = []
        }
        this.isIndeterminate = false;
      },
      handleCheckedCitiesChange(value) {
        let checkedCount = value.length;
        this.checkAll = checkedCount === this.devices.length;
        this.isIndeterminate = checkedCount > 0 && checkedCount < this.devices.length;
      },
      //公司下拉框
      getcompanys(){
        this.$post('php', 'company_team/get_company_list').then((response) => {
              this.companys = response.data;
              this.company_id=response.data[0].id;
              this.list();
            }).catch((response) => {
            console.log(response);
          });
      },
      //班组类型
      getgrouptype(){
        this.$post('php', 'company_team/get_group_type').then((response) => {
              this.grouptypes = response.data
            }).catch((response) => {
            console.log(response);
          });
      },
      //设备类型
      getcompanydevice(v){
        console.log(v)
        this.$post('php', 'company_team/get_company_device',{
          company_id:v
        }).then((response) => {
              this.devices = response.data[0].device_info
            }).catch((response) => {
            console.log(response);
          });
      },
      //列表
      list(){
        this.$post('php', 'company_team/group_list', {
            company_id: this.company_id,
            group_name: this.group_name
          }).then((response) => {
              this.loadLock = false;
              this.tableData = response.data
            }).catch((response) => {
            console.log(response);
          });
      },
      download () {
        // this.$get('php', 'company_team/group_list', {
        //     company_id: this.company_id,
        //     group_name: this.group_name
        //   }).then((response) => {
        //       this.loadLock = false;
        //       // this.tableData = response.data
        //     }).catch((response) => {
        //     console.log(response);
        //   });
        let a = document.createElement('a');
        a.setAttribute('href', this.phpRootUrl +'company_team/group_list?group_name='+this.group_name+'&company_id='+this.company_id);
        a.setAttribute('download', '');
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
      },
      //添加和修改
      submit(){
        this.newData.device_str = this.checkedCities.join(',');
        if(this.isedit){
          this.$post('php', 'company_team/update_group', this.newData).then((response) => {
            if(response.code==200){
              this.insertDialogVisible = false;
              this.tableData.splice(this.index,1,this.newData)
              this.newData = {};
              this.$message({
                message: '修改成功',
                type: 'success'
              });
              this.list();
            }else{
              this.$message.error(response.msg);
            }
          }).catch((response) => {
            console.log(response);
          });
        }else{
          this.$post('php', 'company_team/add_group', this.newData).then((response) => {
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
        }
      },
      //修改按钮
      edit(index, data){
        console.log(index);
        console.log(data);
        this.index = index;
        this.isedit = 1;
        this.newData = data;

        this.$post('php', 'company_team/get_company_device',{
          company_id:this.newData.company_id
        }).then((response) => {
              this.devices = response.data[0].device_info
              var arr = this.newData.device_str.split(',')
              this.checkedCites = []
              for(var i = 0; i<arr.length;i++){
                this.checkedCites.push(parseInt(arr[i]));
              }

            }).catch((response) => {
            console.log(response);
          });

        this.insertDialogVisible = true;
      },
      //删除
      del(index,data){
        console.log(data);
        this.$confirm('确定要删除该数据吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'error'
        }).then(() => {
          this.$post('php', 'company_team/del_group', {id:data.id}).then((response) => {
            if(response.code==200){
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
