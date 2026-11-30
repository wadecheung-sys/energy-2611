<template>
  <div class="invest-list-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="余额类型">
          <el-select v-model="formInline.type" placeholder="请选择余额类型" @change="onChangeType">
            <el-option :label="item" :value="$index" v-for="(item,$index) in typeList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="商户/表">
          <el-select v-model="formInline.customer" placeholder="请选择商户/表" clearable>
            <el-option :label="item.category_name" :value="item.category_id" v-for="item in customerList"></el-option>
          </el-select>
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
          prop="balance"
          label="电费余额" v-if="formInline.type === '1'">
        </el-table-column>
        <el-table-column
          prop="balance"
          label="水费余额" v-if="formInline.type === '2'">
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
    name: 'investList',
    data() {
      return {
        loadLock:false,
        formInline: {
          type:'1',
          customer: '',
        },
        tableData: [],
        typeList:[
          {name:'电',value:'1'},
          {name:'水',value:'2'},
        ],
        customerList: [],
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
          1: '电',
          2: '水'
        }
        return obj[val];
      }
    },
    methods: {
      getList: function () {
        this.loadLock = true;
        let $this = this;
        return this.$post('php', 'pay/get_balance_list', this.buildCondition()).then(function (response) {
          $this.loadLock = false;
          let json = response.data.data_list;
          $this.page.currentPage = parseInt(json.cur_page);
          $this.page.size = parseInt(json.per_page);
          $this.page.total = parseInt(json.total_rows);
          $this.tableData = json.balance_list;
        }, err => {
          $this.loadLock = false;
        })
      },
      onChangeType:function () {
        let $this =this;
        $this.formInline.customer = '';
        this.getList().then(function () {
          //同时还要更新商户表
          $this.renderCondition().then(function (response) {
              let data = response.data;
              $this.customerList = data.data_list;
            })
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
//        obj.where.add_time = this.formInline.add_time;
//        obj.where.end_time = this.formInline.end_time;
        return obj;
      },
      print:function (item) {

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
  .invest-list-warp {
    padding: 20px;
    background-color: $stable;
    .condition-warp {

      .el-form-item__label {
        color: $light;
      }

    }
  }
</style>
