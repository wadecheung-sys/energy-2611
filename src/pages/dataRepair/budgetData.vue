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
          <!-- <el-button class="el-button--primary" @click="dialogVisible = true">新增</el-button> -->
        </p>
      </div>
      <el-table id="alermTable"
         :data="tableData" min-height="600"  style="width: 100%"
         :header-cell-style="{background:'#1B294F'}"
         border
         >
        <el-table-column prop="id" label="序号" >
        </el-table-column>
        <el-table-column prop="company" label="公司名称" >
        </el-table-column>
        <el-table-column prop="budget" label="综合能耗目标值" >
        </el-table-column>
        <el-table-column prop="b_unit" label="单位" >
        </el-table-column>
        <el-table-column prop="coefficient" label="干散货可比能耗数据" >
        </el-table-column>
        <el-table-column prop="c_unit" label="单位" >
        </el-table-column>
        <el-table-column prop="elec_power" label="公司用电目标值" >
        </el-table-column>
        <el-table-column prop="e_unit" label="单位" >
        </el-table-column>
        <el-table-column prop="name" label="操作人" >
        </el-table-column>
         <el-table-column prop="update_at" label="操作时间" >
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
        <el-table-column label="操作" >
          <template slot-scope="scope">
            <el-button class="handlebtn el-button  el-button--primary el-button--small" @click="edit(scope.$index, scope.row)">修改</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
      <div class="BoxWrap" v-show="dialogVisible">
     <div class="contentModel">
        <p class="title">编辑年度指标使用</p>
        <div style="padding-bottom: 15px;">
          <div class="contWarp spanwarp">
            <span class="span1">公司名称</span>
            <span class='inner_con'><el-select v-model="newData.id"  placeholder="请选择"  class="erts">
              <el-option v-for="item in companys" :label="item.name" :value="item.id"></el-option>
            </el-select></span>
          </div>
          <div class="contWarp boxshadow">
            <div class="label">综合能耗数据</div>
            <span>指标：</span><span><input type="text" v-model="newData.budget"></span>
            <span>单位：</span><span class='inner_con'><el-select v-model="newData.b_unit" placeholder="请选择"  class="erts">
             <el-option v-for="item in unitList" :label="item.name" :value="item.name"></el-option>
           </el-select></span>
          </div>
          <div class="contWarp boxshadow">
            <div class="label">干散货可比能耗数据</div>
            <span>指标：</span><span><input type="text" v-model="newData.coefficient"></span>
            <span>单位：</span><span class='inner_con'><el-select v-model="newData.c_unit" placeholder="请选择"  class="erts">
             <el-option v-for="item in unitList" :label="item.name" :value="item.id"></el-option>
           </el-select></span>
          </div>
          <div class="contWarp boxshadow">
            <div class="label">公司用电目标值</div>
            <span>指标：</span><span><input type="text" v-model="newData.elec_power"></span>
            <span>单位：</span><span class='inner_con'><el-select v-model="newData.e_unit" placeholder="请选择"  class="erts">
             <el-option v-for="item in unitList" :label="item.name" :value="item.id"></el-option>
           </el-select></span>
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
          id: '',
          b_unit:'',
          c_unit:'',
          e_unit:'',
          budget:'',
          coefficient:'',
          elec_power:'',
        },
        loadLock: false,
        unitList:[
          {
            name:'tce/万t',
            id:'1'
          },
          {
            name:'tce/年',
            id:'2'
          },
          {
            name:'tce/艘次',
            id:'3'
          },
          {
            name:'tce/万元',
            id:'4'
          },
          {
            name:'tce/万标箱',
            id:'5'
          },
        ],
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
        year: '',
      };
    },
    created () {
      this.loadLock = true;
      this.getcompanys();
    },
    methods: {
      //公司下拉框
      getcompanys(){
        this.$post('php', 'company_team/get_company_list').then((response) => {
              this.companys = response.data;
              this.company_id=this.companys[0].id;
              this.list();
            }).catch((response) => {
            console.log(response);
          });
      },
      //列表
      list(){
        this.$post('php', 'Data_entry/index_budget', {
            company_id: this.company_id,
            year: this.year
          }).then((response) => {
              this.loadLock = false;
              this.tableData = response.data
            }).catch((response) => {
            console.log(response);
          });
      },
      //添加
      submit(){
        if(this.isedit){
          console.log('this.newData',this.newData)
          this.$post('php', 'Data_entry/edit_budget', this.newData).then((response) => {
            if(response.status==200){
              this.dialogVisible = false;
              this.tableData[this.index] = this.newData
              this.newData = {};
              //this.tableData.splice(this.index,1,this.newData)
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
        }
      },
      //修改按钮
      edit(index, data){
        console.log(index);
        console.log(data);
        this.index = index;
        this.isedit = true;
        this.dialogVisible = true;
        this.newData = data;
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
      .top-bar {
        padding: 0 10px;
        color: #FFFFFF;
        font-size: 15px;
        display: flex;
        .bar_p{
          margin-left: auto;
        }
      }
  >>>.el-table th>.cell {
    text-align: left;
    padding: 4px 10px;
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
      width: 580px;
      // height: 402px;
      background: #fff;
      position: absolute;
      left: 50%;
      top: 50%;
      color: #000;
      transform: translate(-50%,-50%);
      z-index: 99999;
      .title{font-size: 16px;margin: 0;padding: 13px 0;border-bottom: 1px solid #E5E5E5;text-indent: 20px;}
      .boxshadow{
        margin: 10px;
        border-radius: 5px;
        border: 1px solid #E5E5E5;;
      }
      .contWarp{
        padding: 0 46px 10px 40px;
        margin-top: 10px;
        .label{
          height: 40px;
          line-height: 40px;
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
          span{
            &:nth-child(1){margin-right: 5px;}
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
