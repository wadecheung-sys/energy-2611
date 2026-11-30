<template>
  <div class="energy-quota-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <el-row :gutter="10" style="overflow: auto">
      <el-col :sm="24" :md="24" class="right-bar">
        <div class="grid-content">
          <div class="date_wrap">
            <el-button v-for="item in date_list" :class="['default_btn', item.id == date_type?'selected':'']"
                       @click="changeDate(item.id)">{{item.name}}
            </el-button>
            <span class="select_name">时间范围：</span>
            <el-date-picker
              v-model="date_from"
              type="date"
              placeholder="选择开始日期"
              align="right"
              :type="date_des"
              :format='date_format'
              :value-format="date_format"
            >
            </el-date-picker>
            <el-date-picker
              v-model="date_to"
              type="date"
              placeholder="选择结束日期"
              align="right"
              :type="date_des"
              :format='date_format'
              :value-format="date_format"
            >
            </el-date-picker>


           班次选择： <el-select v-model="bc" placeholder="请选择" class="el_width">
              <el-option v-for="item in list_bc" :key="item.id" :label="item.lable" :value="item.id">
              </el-option>
            </el-select>
            流程选择： <el-select v-model="lc" placeholder="请选择" class="el_width" @change="change()">
              <el-option v-for="item in list_lc" :key="item.id" :label="item.flow_path" :value="item.id">
              </el-option>
            </el-select>
            详细流程：<el-select v-model="xx" placeholder="请选择" class="el_width">
              <el-option v-for="item in list_xx" :key="item.flow_path_name" :label="item.flow_path" :value="item.flow_path_name">
              </el-option>
            </el-select>
             班组选择：<el-select v-model="bz" placeholder="请选择" class="el_width">
              <el-option v-for="item in list_bz" :key="item.id" :label="item.lable" :value="item.id">
              </el-option>
            </el-select>
            <el-button class="select_name" type="primary" @click="getData">查询</el-button>
          </div>
          <div>
            <el-table  id="table_data" :data="tableData" border
                       :header-cell-style="{background:'#376CF2',color:'#FFFFFF','text-align':'center',borderColor:'#24273E'}"
                       :cell-style="{'text-align':'center'}"       >
              <el-table-column prop="id" label="序号" width="150">
              </el-table-column>
              <el-table-column prop="parent_flow_name" label="流程">
              </el-table-column>
              <el-table-column prop="flow_path" label="具体流程">
              </el-table-column>
              <el-table-column prop="power" label=" 作业量(t)">
              </el-table-column>
              <el-table-column prop="energy" label=" 耗电量(kWh)" >
              </el-table-column>
              <el-table-column prop="avarage_energy" label=" 单吨能耗(kWh/t)" >
              </el-table-column>
              <el-table-column prop="class_type_name" label="班次" >
              </el-table-column>
              <el-table-column prop="class_id_name" label=" 作业班组" >
              </el-table-column>
              <el-table-column prop="show_date" label="时间">
              </el-table-column>

            </el-table>
            <el-pagination
              background
              :current-page.sync="page.currentPage"
              :page-size="page.size"
              @current-change="handleCurrentChange"
              layout="total,prev, pager, next, jumper"
              :total="page.total">
            </el-pagination>

          </div>

        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
import emptyData from '@/pages/common/empty'
import categoryTree from '@/components/categoryTree'
import {getFactoryList, getNowFormatDate, getLastDay} from '@/utils/tools'

export default {
  name: 'energyQuota',
  components: {
    emptyData,
    categoryTree
  },
  data() {
    return {
      page:{
        currentPage:1,
        size:5,
        total:0
      },
      list_bc:[
        {id:0,lable:"全部"},
        {id:1,lable:"白班"},
        {id:2,lable:"夜班"},
      ],
      bc:0,
      list_lc:[],
      lc:'',
      list_xx:[],
      xx:'',
      list_bz:[
        {id:0,lable:"全部"},
        {id:1,lable:"A班"},
        {id:2,lable:"B班"},
        {id:3,lable:"C班"},
        {id:4,lable:"D班"},
      ],
      bz:0,
      table_data:[],
      check_list:[],
      loadLock: false,
      fid: '',
      factory_list: [],
      treeData: {},
      date_type: 1,
      date_list: [
        {
          id: 1,
          name: '日'
        },
        {
          id: 2,
          name: '月'
        },
        {
          id: 3,
          name: '年'
        }
      ],
      date_format: 'yyyy-MM-dd',
      date_des: 'date',
      date_tip: 'day_data',
      date_from: '',
      date_to: '',
      pickerOptions0: {
        disabledDate: (time) => {
          if (this.date_to) {
            return time.getTime() > new Date(this.date_to).getTime();
          } else {
            return time.getTime() > Date.now();
          }

        }
      },
      pickerOptions1: {
        disabledDate: (time) => {
          let beginDateVal = this.date_from;
          if (beginDateVal) {
            return time.getTime() < new Date(beginDateVal).getTime() - (1 * 24 * 60 * 60 * 1000) + 1 || time.getTime() > Date.now() - (1 * 24 * 60 * 60 * 1000);
          } else {
            return time.getTime() > Date.now() - (1 * 24 * 60 * 60 * 1000);
          }
        }
      },
      tab_id: 0,
      tab_list: [{
        id: 1,
        name: '总能耗'
      }, {
        id: 2,
        name: '总用电量'
      }],
      type_id: 1,
      type_list: [
        {
          id: 1,
          name: '电'
        },
        {
          id: 2,
          name: '水'
        },
      ],
      usage: 0,
      tableData: [],
      tableTitle: [],
      tableMerge: [],
    }
  },

  created(){

  },
  mounted() {
    let $this = this;
    // $this.initDate();
    this.getData()
    this.getSelect()
    // this.getTree()
    // this.$nextTick(
    //   this.getData()
    // )
  },
  methods: {
    handleCurrentChange: function (val) {
      this.page.currentPage = val;
      this.getData()
    },
    getTree() {
      this.$post('php', 'efficiency_data/get_area_tree_rl', {
        energy_type:this.type_id
      })
        .then((response) => {
          response.data.check_list=[]
          response.data.data_list.forEach((item)=>{
            if(item.nodes.length>0){
              item.nodes.forEach((i)=>{
                i.id=item.id+'_'+i.id
                response.data.check_list.push(i.id)
              })
            }
          })
          this.treeData = response.data;
          this.check_list=response.data.check_list
          console.log(this.check_list)
        })
    },
    getSelect: function () {

      let $this = this;

      $this.$post('php', 'Tsg_overall_trend/get_company_ksmt_flow',)
        .then((response) => {
         this.list_lc= response.data

        })
    },
    getData: function () {
      let $this = this;
      $this.$post('php', 'Tsg_overall_trend/get_company_ksmt_flow_data',this.buildCondition())
        .then((response) => {
          $this.loadLock = false;
          this.tableData = response.data.data;
          this.page.total=response.data.total_rows
        })
    },
    change(){
      let a= this.list_lc.find((item)=>{
         return   item.id==this.lc
       })

       this.list_xx=a.node
       this.xx=a.node[0].flow_path_name

    },
    changeFactory: function () {
      this.getTree();
    },

    initDate() {
      if (this.date_type == 1) {//日
        this.date_from = getLastDay('',"month") + "-01";
        this.date_to = getLastDay();
      } else if (this.date_type == 2) {//月
        this.date_from = getLastDay('',"month");
        this.date_to = getLastDay('',"month");
      }
      if (this.date_type == 3) {//年
        this.date_from = getLastDay('','year').toString();
        this.date_to = getLastDay('','year').toString();
      }
    },
    changeDate(date_id) {
      if (date_id == 1) {   //日
        this.date_format = 'yyyy-MM-dd';
        this.date_des = 'date';
        this.date_tip = 'day_data';
      } else if (date_id == 2) {
        this.date_format = 'yyyy-MM';
        this.date_des = 'month';
        this.date_tip = 'month_data';
      } else if (date_id == 3) {
        this.date_format = 'yyyy';
        this.date_des = 'year';
        this.date_tip = 'year_data';
      }
      this.date_type = date_id;
      this.initDate();
    },
    buildCondition: function () {
      let obj = {};

      obj.pageNum=this.page.currentPage;
      obj.pageSize=this.page.size;
      obj.class_type = this.bc;
      obj.date_type = this.date_tip;
      obj.date_from = this.date_from;
      obj.date_to = this.date_to;
      obj.class_id = this.bz;
      obj.flow_name=this.xx
      return obj;
    }

  }
}
</script>
<style scoped lang="scss">
.energy-quota-wrap {
   .el_width{
     width: 120px;
   }
  width: 100%;
  height: 100%;
  color: $light;
  .el-row {
    height: 100%;
  }
  //按钮
  .default_btn {
    background: #0C1424;
    color: $light;
    border: none;
    padding: 10px 25px;
    margin-left: 10px;
    &.selected {
      background: $positive;
    }
  }

  .left-bar, .right-bar {
    margin-top: 20px;
    height: 100%;
    .grid-content {
      height: 100%;

      .title-height{
        margin-top:16px;
        margin-bottom:8px;
      }
      .select_name{
        margin-left:8px;
      }
    }
  }
  .left-bar{
    height: 100%;
    // background-color: $stable;
    .grid-content {
      height: 100%;
      padding: $box-inner-gap;
    }
  }
  .date_wrap{
    // background-color: $stable;
    padding: $box-inner-gap;
  }

  .table_wrap {
    margin-top: $box-outer-gap;
    padding: $box-inner-gap;
    // background-color: $stable;
    .table_p {
      width: 100%;
      span {
        display: inline-block;
        width: 50%;
        text-align: center;
      }
    }
  }

  .link-btn {
    a {
      color: $light;
      text-decoration: none;
    }
  }

}
</style>
