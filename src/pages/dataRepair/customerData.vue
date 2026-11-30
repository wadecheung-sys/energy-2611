<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <div class="select_wrap condition-warp">
       <el-form :inline="true">
        <el-form-item label="用户中文名称：">
           <el-input v-model="name" placeholder="请输入内容"></el-input>
        </el-form-item>
        <el-form-item label="用户名称：">
           <el-input v-model="uname" placeholder="请输入内容"></el-input>
        </el-form-item>
        <el-form-item label="角色名称：" class="title-height">
            <el-select v-model="rid" placeholder="请选择"  class="erts">
              <el-option v-for="item in roles" :label="item.role_name" :value="item.id"></el-option>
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
          <el-button class="el-button--primary" @click="addbtn">新增</el-button>
        </p>
      </div>
      <el-table id="alermTable"
         :data="tableData" min-height="600"  style="width: 100%"
         :header-cell-style="{background:'#1B294F'}"
         >
        <el-table-column prop="id" label="序号" >
        </el-table-column>
        <el-table-column prop="uname" label="用户名称" >
        </el-table-column>
        <el-table-column prop="name" label="用户中文名称" >
        </el-table-column>
        <el-table-column prop="phone" label="手机号" >
        </el-table-column>
        <el-table-column prop="office_phone" label="办公电话" >
        </el-table-column>
        <el-table-column prop="role_name" label="所属角色" >
        </el-table-column>
        <el-table-column prop="operate_system" label="操作系统" >
          <template slot-scope="scope">
          <span v-if="scope.row.operate_system.indexOf('1')!=-1">pc</span> 
          <span v-if="scope.row.operate_system.indexOf('2')!=-1">mobile</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="备注" >
        </el-table-column>
        <el-table-column prop="is_delete" label="是否删除" >
          <template slot-scope="scope">
          <span v-if="scope.row.is_delete==0">未删除</span>
          <span v-else>未删除</span>
          </template>
        </el-table-column>
        <el-table-column prop="last_login_time" label="最后登录时间" >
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


      <!--页码-->
      <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                    :current-page.sync="cur_page"
                    :page-size="per_page" 
                    :page-sizes="[5, 10, 20, 40]"
                    layout="total, prev, pager, next, jumper"
                    :total="total">
      </el-pagination>
    </div>
    
      <div class="BoxWrap" v-show="dialogVisible">
     <div class="contentModel">
        <p class="title">新增用户数据使用</p>
        <div style="padding-bottom: 15px;">
          <div class="contWarp spanwarp">
            <span class="span1">* 中文用户名称</span>
            <span>*  用户名称</span>
            <span>*密码</span>
            <span>* 确认密码</span>
            <span>手机号</span>
            <span>办公电话</span>
            <span>备注</span>
            <span>* 角色</span>
          </div>
          <div class="contWarp">
            <span><input type="text" v-model="newData.name"></span>
            <span><input type="text" v-model="newData.uname"></span>
            <span><input type="text" v-model="newData.pwd"></span>
            <span><input type="text" v-model="newData.oper_pwd"></span>
            <span><input type="text" v-model="newData.phone"></span>
            <span><input type="text" v-model="newData.office_phone"></span>
            <span><input type="text" v-model="newData.description"></span>
            <span class='inner_con'><el-select v-model="newData.rid" placeholder="请选择"  class="erts">
             <el-option v-for="item in roles" :label="item.role_name" :value="item.id"></el-option>
           </el-select></span>
          </div>
        </div>
        <p class="btnpad">
          <el-button type="text" class="quit" @click="cancel">取消</el-button>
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
          uname: '',
          name: '',
          pwd: '',
          oper_pwd:'',
          phone:'',
          office_phone:'',
          operate_system:'1',
          description: '',
          rid: ''
        },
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
        cur_page:1,
        per_page:10,
        total:0,
        name:'',
        uname:'',
        rid: '',
        //初始化下拉菜单
        roles: [],
        where: [],
        customer_info: [],
        role_info: []
      };
    },
    created () {
      this.getroles();
      this.list();
    },
    methods: {
      // 初始页currentPage、初始每页数据数pagesize和数据data
      handleSizeChange: function (size) {
        this.per_page = size;
        console.log(this.per_page)  //每页下拉显示数据
        this.list();

      },
      handleCurrentChange: function(currentPage){
         this.cur_page = currentPage;
         console.log(this.cur_page)  //点击第几页
         this.list();
      },
      cancel(){
        this.dialogVisible=false;
        this.newData = {};
      },
      //下拉框
      getroles(){
        this.$post('php', 'common/get_user_role_name').then((response) => {
              this.loadLock = false;
              this.roles = response
            }).catch((response) => {
            console.log(response);
          });
      },
      //列表
      list(){
        this.where['name'] = this.name
        this.where['uname'] = this.uname
        this.where['role_id'] = this.rid
        this.$post('php', 'Customer/get_customer_list', {
            cur_page:this.cur_page,
            per_page:this.per_page,
            where:this.where
          }).then((response) => {
            console.log(response.data.data_list)
            this.total = response.data.total;
              this.tableData = response.data.data_list
            }).catch((response) => {
            console.log(response);
          });
      },
      //添加
      submit(){
        this.customer_info['uname'] = this.newData.uname;
        this.customer_info['name'] = this.newData.name;
        this.customer_info['pwd'] = this.$md5(this.newData.pwd);
        this.customer_info['oper_pwd'] = this.$md5(this.newData.oper_pwd);
        this.customer_info['phone'] = this.newData.phone;
        this.customer_info['office_phone'] = this.newData.office_phone;
        this.customer_info['operate_system'] = 1;
        this.customer_info['description'] = this.newData.description;
        this.role_info['role_id'] = this.newData.rid;
        if(this.isedit){

          this.customer_info['id'] = this.newData.id;
          this.$post('php', 'Customer/modify_customer_info', {
            customer_info:this.customer_info,
            role_info: this.role_info
            }).then((response) => {
            if(response.status==200){
              this.dialogVisible = false;
              this.newData = {};
              // this.tableData.splice(this.index,1,this.newData)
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
          this.$post('php', 'Customer/add_customer_info', {
            customer_info:this.customer_info,
            role_info: this.role_info
            }).then((response) => {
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
      //新增按钮
      addbtn(){
        this.dialogVisible = true;
        
        this.isedit = false;
      },
      //修改按钮
      edit(index, data){
        console.log(index);
        console.log(data);
        this.index = index;
        this.isedit = true;
        this.dialogVisible = true;
        this.newData = this.tableData[index];
      },
      //删除
      del(index,data){
        console.log(data);
        this.$confirm('确定要删除该数据吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'error'
        }).then(() => {
          this.$post('php', 'Customer/del_customer', {id:data.id}).then((response) => {
            if(response.status==200){
              this.tableData.splice(index, 1);
              this.$message({
                message: '删除成功',
                type: 'success'
              });
              this.list();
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
      width: 1320px;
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
        span{width: 134px;display: inline-block;text-align: center;margin-right: 5px;font-size: 16px;font-weight: 600;}
        .span1{width:140px;}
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
