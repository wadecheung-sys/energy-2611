<template>
  <div class="invest--log-list-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="充值类型">
          <el-select v-model="formInline.type" placeholder="请选择类型" @change="onChangeType">
            <el-option :label="item" :value="$index" v-for="item,$index in typeList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="商户/表">
          <el-select v-model="formInline.customer" placeholder="请选择商户/表" clearable>
            <el-option :label="item.category_name" :value="item.category_id" v-for="item in customerList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="充值时间">
          <el-col :span="11">
            <el-form-item prop="date1">
              <el-date-picker type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="开始时间"
                              v-model="formInline.add_time"
                              style="width: 100%;"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col class="line" :span="1">-</el-col>
          <el-col :span="11">
            <el-form-item prop="date2">
              <el-date-picker type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="结束时间"
                              v-model="formInline.end_time"
                              style="width: 100%;"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="list-warp">
      <el-table
        :data="tableData"
        border
        style="width: 100%">
        <el-table-column
          prop="category_name"
          label="商户">
        </el-table-column>
        <el-table-column
          prop="amount"
          label="充值金额">
        </el-table-column>
        <el-table-column
          prop="add_time"
          label="充值时间">
        </el-table-column>
        <el-table-column
          prop="balance"
          label="剩余金额">
        </el-table-column>
        <el-table-column
          prop="type"
          label="充值类型">
          <span slot-scope="item">
             {{item.row.type | filterChargeType}}
          </span>
        </el-table-column>
        <el-table-column
          prop="name"
          label="操作人">
        </el-table-column>
      </el-table>


      <div class="page-warp">
        <el-pagination
          background
          :current-page.sync="page.currentPage"
          :page-size="page.size"
          @current-change="handleCurrentChange"
          layout="prev, pager, next, jumper"
          :total="page.total">
        </el-pagination>
      </div>

    </div>

  </div>
</template>

<script>
  export default {
    name: 'investLogList',
    data() {

      return {
        loadLock:false,
        formInline: {
          customer: '',
          type: '1',
          add_time: '',
          end_time: ''
        },
//        pickerAddTime:{
//          disabledDate: (time) => {
//            let $this = this;
//            if ($this.formInline.end_time&&$this.formInline.end_time !== "") {
//              return time.getTime() > new Date($this.formInline.end_time).getTime();
//            }
//          }
//        },
//        pickerEndTime:{
//          disabledDate: (time) => {
//            let $this = this;
//            if ($this.formInline.add_time&&$this.formInline.add_time !== "") {
//              return time.getTime() < new Date($this.formInline.add_time).getTime();
//            }
//          }
//        },
        tableData: [],
        customerList: [],
        typeList: [],
        page: {
          currentPage: 1,
          size: 5,
          total: 0
        }
      }
    },
    mounted() {
      let $this = this;
      this.renderCondition().then(function (response) {
        let data = response.data;
        $this.customerList = data.data_list;
        $this.typeList = data.type_info;
      })
      this.getList();
    },
    filters: {
      filterChargeType: function (val) {
        let obj = {
          2: '水',
          1: '电'
        }
        return obj[val];
      }
    },
    methods: {
      getList: function () {
        this.loadLock = true;
        let $this = this;
        return this.$post('php', 'pay/get_pay_log_list', this.buildCondition()).then(function (response) {
          $this.loadLock = false;
          let json = response.data.data_list;
          $this.page.currentPage = parseInt(json.cur_page);
          $this.page.size = parseInt(json.per_page);
          $this.page.total = parseInt(json.total_rows);
          $this.tableData = json.pay_log_list;
        } ,err => {
          $this.loadLock = false;
        });
      },
      onChangeType:function () {
        let $this = this;
        this.formInline.customer = '';
        this.renderCondition().then(function (response) {
          let data = response.data;
          $this.customerList = data.data_list;
        })
      },
      renderCondition: function (type) {
        return this.$post('php', 'pay/get_business_user', {type: this.formInline.type});
      },
      buildCondition: function () {
        let obj = {};
        obj.cur_page = this.page.currentPage;
        obj.where = {};
        obj.where.type = this.formInline.type;
        obj.where.category_id = this.formInline.customer;
        obj.where.add_time = this.formInline.add_time;
        obj.where.end_time = this.formInline.end_time;
        return obj;
      },
      handleCurrentChange: function () {
        this.getList();
      },
      onSubmit: function () {
        this.page.currentPage = 1;
        this.getList();
      }
    }
  }
</script>

<style lang="scss" scoped="">
  .invest--log-list-warp {
    padding: 20px;
    background-color: $stable;
    .condition-warp {

      .el-form-item__label {
        color: $light;
      }

    }
  }
</style>
