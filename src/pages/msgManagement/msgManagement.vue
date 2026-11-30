<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="top_wrap clear">
      <div class="left clear item_wrap">
        <span class="select_name left">发送时间：</span>
        <div class="left">
          <el-date-picker v-model="date_from" type="date" placeholder="选择开始日期" align="right" format='yyyy-MM-dd'
                          value-format="yyyy-MM-dd" :picker-options="pickerOptions0">
          </el-date-picker>
          <span class="split_line">至</span>
          <el-date-picker v-model="date_to" type="date" placeholder="选择结束日期" align="right" format='yyyy-MM-dd'
                          value-format="yyyy-MM-dd" :picker-options="pickerOptions1">
          </el-date-picker>
        </div>
      </div>
      <el-button class="left" type="primary" @click="query(1)">查询</el-button>
      <div class="info_wrap clear right">
        <span>总额：{{total_sum}}元</span>
        <span>价格：{{price}}元/条</span>
        <span>已用：{{used_num}}条</span>
        <span>余额：{{balance}}元</span>
      </div>
    </div>
    <!--信息表格-->
    <div class="table_wrap">
      <el-table :data="tableData" border style="width: 100%">
        <el-table-column prop="order" label="序号" width="195">
        </el-table-column>
        <el-table-column prop="senddate" label="统计时间" width="240">
        </el-table-column>
        <el-table-column prop="total" label="发送总量" width="240">
        </el-table-column>
        <el-table-column prop="success" label="发送成功量" width="240">
        </el-table-column>
        <el-table-column prop="fail" label="发送失败量" width="240">
        </el-table-column>
        <el-table-column prop="success_rate" label="发送成功率" width="240">
        </el-table-column>
        <el-table-column label="操作" style="text-align:center;">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="btn" @click="check(scope.$index, scope.row)">查看</el-link>
          </template>
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
      <!--页码-->
      <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                     :current-page.sync="current_page" :page-size="size_num" layout="total, prev, pager, next, jumper"
                     :total="total_num">
      </el-pagination>
    </div>

  </div>
</template>

<script>
  import emptyData from '@/pages/common/empty'
  export default {
    name: 'msgManagement',
    components: {
      emptyData,
    },
    data () {
      return {
        loadLock: false,
        date_from: '',
        date_to: '',
        pickerOptions0: {
          disabledDate: (time) => {
            let date_to = this.date_to;
            if (date_to) {
              return time.getTime() > new Date(date_to).getTime() - (1 * 24 * 60 * 60 * 1000) + 1;
            } else {
              return time.getTime() > Date.now();
            }

          }
        },
        pickerOptions1: {
          disabledDate: (time) => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return time.getTime() < new Date(beginDateVal).getTime() - (1 * 24 * 60 * 60 * 1000) + 1 || time.getTime() > Date.now();
            } else {
              return time.getTime() > Date.now();
            }
          }
        },
        total_sum: '',
        price: '',
        used_num: '',
        balance: '',
        tableData: [],
        current_page: 1,
        size_num: 18,
        total_num: 0
      };
    },
    mounted () {
      this.loadLock = true;
      this.query(1);
    },
    methods: {
      query (page) {
        this.$post('php', 'message_manage/getMessageCount', {
          bdate: this.date_from,
          edate: this.date_to,
          pagSize: this.size_num,
          pagNum: page
        })
          .then((response) => {
            if (response.status == 200) {
              this.loadLock = false;
              let data = response.data;
              this.tableData = data.data_list.MessageCountData;
              let len = this.tableData.length;
              for (let i = 0; i < len; i++) {
                this.tableData[i].order = i + 1;
              }
              this.total_sum = data.account_list.amount;
              this.price = data.account_list.unit_price;
              this.used_num = data.account_list.send;
              this.balance = data.account_list.account_balance;
              this.total_num = parseInt(data.data_list.total);
            } else {
              this.loadLock = false;
              this.$message({
                type: 'error',
                message: response.msg
              });
            }

          }).catch((response) => {
          console.log(response);
        });
      },
      check (index, row) {
        //document.querySelector('.tags-warp .active span i').click();
        this.$router.push({
          path: '/msgManagementCheck',
          query: {
            date: row.senddate
          }
        });

      },
      handleSizeChange (val) {
        this.query(val);
      },
      handleCurrentChange (val) {
        this.query(val);
      },
    }
  };
</script>

<style scoped lang="scss">
  .con_wrap {
    padding: 10px;
    .top_wrap {
      padding: 10px;
      width: 100%;
      background-color: $stable;
      margin-bottom: $box-outer-gap;
      span {
        color: $light;
        height: 32px;
        line-height: 32px;
      }
      .item_wrap {
        margin-right: 20px;

        .select_name {
          margin-right: 10px;
        }
        .split_line {
          margin: 0 10px;
        }
      }
      .info_wrap {
        span {
          margin-left: 20px;
        }
      }
    }

    .table_wrap{
      padding: $box-inner-gap;
      background-color: $stable;
    }
  }
</style>
