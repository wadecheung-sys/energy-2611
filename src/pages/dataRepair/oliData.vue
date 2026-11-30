<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <div class="select_wrap condition-warp">
       <el-form :inline="true">
         <el-form-item label="公司名称：" class="title-height">
           <el-select v-model="company_id" placeholder="请选择"  class="erts" @change="selectChange(company_id)">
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
                 placeholder="请选择">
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
         :data="tableData" min-height="600"  style="width: 100%;"
         :header-cell-style="{background:'#1B294F'}"
         >
        <el-table-column prop="id" label="序号" >
        </el-table-column>
        <el-table-column prop="company" label="公司名称" >
        </el-table-column>
        <el-table-column v-if="isTuolun&&company_id=='45'" prop="number" label="设备编号" >
        </el-table-column>
        <el-table-column prop="inner_gasoline" label="内加汽油量(T)" >
        </el-table-column>
        <el-table-column prop="inner_derv" label="内加柴油量(T)" >
        </el-table-column>
          <!--        </el-table-column> -->
        <el-table-column prop="outer_gasoline" label="协力单位汽油量(T)" >
        </el-table-column>
        <el-table-column prop="outer_derv" label="协力单位柴油量(T)" >
        </el-table-column>
        <el-table-column prop="name" label="操作人" >
        </el-table-column>
        <el-table-column prop="statistical_at" label="数据时间" >
        </el-table-column>
         <el-table-column prop="update_at" label="操作时间" >
        </el-table-column>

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

      <div class="BoxWrap" v-show="dialogVisible">
     <div class="contentModel">
        <p class="title">新增油数据使用</p>
        <div style="padding-bottom: 15px;">
          <div class="contWarp spanwarp">
            <span class="span1">公司名称</span>
            <span v-if="isTuolun" class="span1">用途</span>
            <span v-if="isTuolun" class="span1">设备编号</span>
            <span v-if="!isProduce||!isTuolun">汽油(T)</span>
            <span>柴油(T)</span>
            <span v-if="!isProduce||!isTuolun" style="width:138px">协力单位汽油(T)</span>
            <span v-if="!isProduce||!isTuolun">协力单位柴油(T)</span>
            <span>时间</span>
          </div>
          <div class="contWarp">
           <span class='inner_con' v-if="newData.company_id">
              <el-select :disabled="true" v-model="newData.company_id" @change="selectChange" placeholder="请选择"  class="erts">
             <el-option v-for="item in companys" :label="item.name" :value="item.id"></el-option>
           </el-select>
         </span>
         <span class='inner_con' v-else>
              <el-select v-model="newData.company_id" placeholder="请选择" @change="selectChange"  class="erts">
             <el-option v-for="item in companys" :label="item.name" :value="item.id"></el-option>
           </el-select>
         </span>
          <span v-if="isTuolun" class='inner_con' >
              <el-select :disabled="isdisable" v-model="usage" placeholder="请选择"  class="erts" @change="usageChange">
             <el-option v-for="item in usages" :label="item.name" :value="item.id"></el-option>
           </el-select>
         </span>
         <span v-if="isTuolun" class='inner_con' >
              <el-select  :disabled="isdisable"  v-model="newData.number" placeholder="请选择"  class="erts" >
             <el-option v-for="item in numberList" :label="item.name" :value="item.name"></el-option>
           </el-select>
         </span>
            <span v-if="!isProduce||!isTuolun"><input type="text" v-model="newData.inner_gasoline"></span>
            <span ><input type="text" v-model="newData.inner_derv"></span>
            <span  v-if="!isProduce||!isTuolun"><input type="text" v-model="newData.outer_gasoline"></span>
            <span v-if="!isProduce||!isTuolun"><input type="text" v-model="newData.outer_derv"></span>
            <span class="inner_con"><el-date-picker v-model="newData.statistical_at" type="month" value-format="yyyy-MM">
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
  //import addOilData from '@/components/addOilData.vue';
  export default {
    name: 'oliData',
    components: {
     emptyData
  },
    data: function () {
      return {
        dialogVisible: false,
        isTuolun:false,//是否是拖轮公司
        isProduce:true,
        usage:"0",
        isdisable:false,//用途选项是否禁止修改
        newData: {
          number:'',

          company_id: '',
          inner_gasoline: '',
          inner_derv: '',
          outer_gasoline: '',
          outer_derv: '',
          statistical_at: ''
        },
        usages:[{
          name:'生产',
          id:"0"
        },{
          name:'办公',
          id:"1"
        }],
        numberList:[],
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
        company_id: '',
        companys: [],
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
      };
    },
    created () {
      this.loadLock = true;
      this.getcompanys();
      this.list();
    },
    methods: {
      selectChange(company_id){
        this.company_id=company_id
        // alert(company_id)
        if(company_id==45){
          this.isTuolun=true
          this.list()
        }else{
          this.isTuolun=false
        }
      },
      usageChange(usage){
        if(usage==="0"){
          //生产
          this.isProduce=true
        }else if(usage==="1"){
          this.isProduce=false
        }
      },
      //公司下拉框
      getcompanys(){
        this.$post('php', 'company_team/get_company_list').then((response) => {

              this.companys = response.data
              this.company_id=response.data[0].id
            }).catch((response) => {
            console.log(response);
          });
      },
      //列表
      list(){
        let url='Data_entry/index_oil'
        if(this.isTuolun){
          url='Data_entry/index_tl_oil'
        }
        this.$post('php', url, {
            company_id: this.company_id,
            year: this.year,
            month:this.month
          }).then((response) => {
              this.loadLock = false;
              if(this.isTuolun){
                this.tableData = response.data.result
              let _numberList=[]
              //格式化下拉框选项的数据
              response.data.number.forEach((item,index) => {
                _numberList.push({
                  name:item,
                  id:index,
                })
              });
              this.numberList=_numberList
              }else{
                this.tableData = response.data
              }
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
      //添加和修改
      submit(){
        if(this.isedit){
          let url='Data_entry/edit_oil'
          let params=this.newData
           if(this.isTuolun){
             url= 'Data_entry/edit_tl_oil'
             params={
                inner_gasoline:this.newData.inner_gasoline,
                inner_derv:this.newData.inner_derv,
                outer_gasoline:this.newData.outer_gasoline,
                outer_derv:this.newData.outer_derv,
                statistical_at:this.newData.statistical_at,
                id:this.newData.id,
                use:String(this.usage)
             }
           }
          this.$post('php', url, params).then((response) => {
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
          let url='Data_entry/create_oil'
           if(this.isTuolun){
             url= 'Data_entry/create_tl_oil'
           }
           let params=this.newData
           params.use=String(this.usage)
          // let params={
          //  company_id	:	45,
          //  inner_gasoline:	10,
          //  inner_derv: 20.2,
          //  outer_gasoline	 :	11.7,
          //  outer_derv	 :	44.56,
          //  statistical_at :	'2021-06-21',
          //  number	: 	'京唐港拖3号',
          //  use:	'1'}
          this.$post('php', url, params).then((response) => {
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
        this.isdisable=false//下拉框允许修改
        this.newData = {
          company_id: '',
          inner_gasoline: '',
          inner_derv: '',
          outer_gasoline: '',
          outer_derv: '',
          statistical_at: ''
        }
        if(this.company_id!='all'){
           this.newData.company_id=this.company_id
        }


        this.isedit = false;
        this.index = ''
      },
      //修改按钮
      edit(index, data){
        if(data.company_id=='45'){
          // 拖轮公司
          this.isTuolun=true
          this.isdisable=true////下拉框不允许修改

            if(data.use==="0"){
              //生产
              this.isProduce=true
            }else if(data.use==="1"){
              this.isProduce=false
            }
        }else{
           this.isTuolun=false
        }
        console.log(index);
        console.log(data);
        this.index = index;
        this.isedit = true;
        this.dialogVisible = true;
        this.usage = data.use;
        this.newData = data;
      },
      //删除
      del(index,data){
        console.log(data);
        this.$confirm('确定要删除该数据吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'error'
        }).then(() => {
          let url='Data_entry/delete_oil'
          let params={id:data.id}
           if(this.isTuolun){
             url= 'Data_entry/delete_tl_oil'
             params={
                inner_gasoline:data.inner_gasoline,
                inner_derv:data.inner_derv,
                outer_gasoline:data.outer_gasoline,
                outer_derv:data.outer_derv,
                statistical_at:data.statistical_at,
                id:data.id,
             }
           }
          this.$post('php', url, params).then((response) => {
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
      width: 75vw;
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
        span{width: 142px;display: inline-block;text-align: center;margin-right: 5px;font-size: 16px;font-weight: 600;}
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
