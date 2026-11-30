<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <!--信息表格-->
    <div class="table_wrap">
      <el-table :data="tableData"  border style="width: 100%">
        <!--  <el-table-column prop="id" label="编号" width='123'>
         </el-table-column> -->
        <el-table-column prop="uname" label="用户名" width='200'>
        </el-table-column>
        <el-table-column prop="oper" label="行为" >
          <template slot-scope="scope">
            <span v-if="scope.row.oper == 'logout'">登出</span>
            <span v-else>登入</span>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP地址" >
        </el-table-column>
        <el-table-column prop="oper_time" label="时间" >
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
    name: 'msgManagement',
    components: {emptyData},
    data() {
      return {
        loadLock: false,
        now_order: 0,
        order_list: [],
        now_local: 0,
        local_list: [],
        tableData: [],
        current_page: 1,
        size_num: 21,
        total_num: 0,


        //查看
        checkFlag: false,
        check_data: [],
        current_check_page: 1,
        check_num: 10,
        check_total: 100,

      }
    },
    mounted() {
      this.loadLock = true;
      this.query(1);
    },
    methods: {
      query(page){
        this.$post('php', 'User_log/get_list', {
          per_page: this.size_num,
          cur_page: page,
        })
          .then((response) => {
            this.loadLock = false;
            this.tableData = response.data.data_list.result_list;
            this.total_num = response.data.data_list.total_rows;
          })
          .catch((response) => {})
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
    background: $stable;
    padding: $box-inner-gap;
    .top_wrap{
      margin: 10px 0 30px;
      width: 100%;
      span{
        color: $light;
        height: 32px;
        line-height: 32px;
      }
      .item_wrap{
        margin-right: 20px;

        .select_name{
          margin-right: 10px;
        }
        .split_line{
          margin: 0 10px;
        }
      }
      .info_wrap{
        span{
          margin-left: 20px;
        }
      }
      .fun_btn{
        background: #0C1424;
        color: $light;
        border: none;
      }
    }
    .el-dialog{
      .el-form{
        div{
          width: 95%;
          margin: 0 auto;
        }
        .box_footer{
          text-align: right;
          padding-right: 20px;
        }
      }
    }
  }
</style>
