<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="top_wrap clear">
      <div class="left clear item_wrap">
        <span class="select_name left">门禁编号：</span>
        <div class="left">
          <el-select v-model="order_id">
            <el-option v-for="item in order_list" :key="item.id" :label="item.door_code" :value="item.door_code"></el-option>
          </el-select>
        </div>
      </div>
      <div class="left clear item_wrap">
        <span class="select_name left">开门时间：</span>
        <div class="left">
          <el-date-picker v-model="date_from" type="date" placeholder="选择开始日期" align="right" format='yyyy-MM-dd' value-format="yyyy-MM-dd" :picker-options="pickerOptions0">
          </el-date-picker>
          <span class="split_line">至</span>
          <el-date-picker v-model="date_to" type="date" placeholder="选择结束日期" align="right" format='yyyy-MM-dd' value-format="yyyy-MM-dd" :picker-options="pickerOptions1">
          </el-date-picker>
        </div>
      </div>
      <div class="left clear item_wrap">
        <span class="select_name left">用户姓名：</span>
        <div class="left">
          <el-input v-model="user_name"></el-input>
        </div>
      </div>
      <el-button class="left" type="primary" @click="btnClick">查询</el-button>
    </div>
    <!--信息表格-->
    <div class="table_wrap">
      <el-table :data="tableData" border style="width: 100%;">
        <el-table-column prop="devSn" label="门禁编号" width="250">
        </el-table-column>
        <el-table-column prop="devName" label="门禁名称" width="250">
        </el-table-column>
        <el-table-column prop="areaName" label="安装位置" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="eventTime" label="开门时间" width="250">
        </el-table-column>
        <el-table-column prop="pin" label="用户编号" width="220">
        </el-table-column>
        <el-table-column prop="name" label="用户姓名" width="200">
        </el-table-column>
        <el-table-column prop="in_out" label="进/出门" width="165">
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
      <!--页码-->
      <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page.sync="current_page" :page-size="size_num" layout="total, prev, pager, next, jumper" :total="total_num">
      </el-pagination>
    </div>

  </div>
</template>

<script>
  import emptyData from '@/pages/common/empty';
  export default {
    name: 'accessControlRecords',
    components: {
      emptyData
    },
    data() {

      return {
        order_id: '',
        order_list: [],
        date_from: '',
        date_to: '',
        pickerOptions0: {
          disabledDate: (time) => {
            let date_to = this.date_to;
            if(date_to){
              return time.getTime() > new Date(date_to).getTime() - (1 * 24 * 60 * 60 * 1000)+1;
            }else{
              return time.getTime() > Date.now();
            }

          }
        },
        pickerOptions1: {
          disabledDate: (time) => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return time.getTime() < new Date(beginDateVal).getTime() - (1 * 24 * 60 * 60 * 1000)+1  || time.getTime() > Date.now();
            }else{
              return time.getTime() > Date.now();
            }
          }
        },
        loadLock: true,
        user_name: '',
        user_list: [],
        total_sum: '',
        price: '',
        used_num: '',
        balance: '',
        tableData: [],
        current_page: 1,
        size_num: 18,
        total_num: 0
      }
    },
    mounted() {
      this.initSelect();
//      this.query(1);
    },
    methods: {
      btnClick () {
        this.current_page = 1;
        this.query(1);
      },
      initSelect(){
        this.$post('php','door/getSelectData',{})
        .then((response)=>{
          if(response.status == 200){
            let temp = [{id: '', door_code: '全部'}];
            this.order_list = temp.concat(response.data);
            this.order_id = '';
            this.query(1);
          }else{
            this.$message({
              type: 'error',
              message: response.msg
            });
          }

        }).catch((response)=>{
          console.log(response);
        });
      },
    query (page) {
      this.loadLock = true;
      this.$post('php','door/transactionByOption',{
        deviceSn: this.order_id,
        name: this.user_name,
        bdate: this.date_from,
        edate: this.date_to,
        pageNo: page,
        pageSize: this.size_num
      })
        .then((response)=>{
          if (response.status == 200) {
            this.tableData = response.data.doorData;
            this.total_num = response.data.total;
          } else {
            this.$message({
              type: 'error',
              message: response.msg
            });
          }
          this.loadLock = false;
        }).catch((response) => {
          console.log(response);
        });
      },
      check(index,row){
        this.$router.push({
          path: '/msgManagement/check',
          query: {
            id: row.id,
            date: row.senddate
          }
        });
      },
      handleSizeChange(val) {
        this.query(val);
      },
      handleCurrentChange(val) {
        this.query(val);
      },
    }
  }
</script>

<style scoped lang="scss">
  .con_wrap {
    padding: $box-inner-gap;
    .top_wrap{
      background-color: $stable;
      margin-top: $box-outer-gap;
      width: 100%;
      padding: $box-inner-gap;
      span{
        color: $light;
        height: 32px;
        line-height: 32px;
      }
      .item_wrap{
        margin-right: 20px;
        font-size: $font-size-small;

        .select_name{
          margin-right: 10px;
        }
        .split_line{
          margin: 0 10px;
        }
      }
      .add_btn{
        background: #091425;
        color: #ffffff;
        border: none;
      }
    }

    .table_wrap{
      background-color: $stable;
      padding: $box-inner-gap;
      margin-top: $box-outer-gap;
    }
  }
</style>
