<template>
  <div class="history-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="操作用户：">
          <el-select v-model="formInline.userId" placeholder="请选择" style="width: 150px">
            <el-option :label="item.name" :value="item.id" v-for="item in formInline.userList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="客户端：">
          <el-select v-model="formInline.clientId" placeholder="请选择"  style="width: 150px" clearable>
            <el-option :label="item" :value="item" v-for="item in formInline.client"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="操作类型：">
          <el-select v-model="formInline.behaviorTypeId" placeholder="请选择"  style="width: 150px" clearable>
            <el-option :label="item" :value="item" v-for="item in formInline.behaviorType"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="操作结果：">
          <el-select v-model="formInline.behaviorResultId" placeholder="请选择" clearable>
            <el-option :label="item" :value="item" v-for="item in formInline.behaviorResult"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="操作时间：">
          <el-date-picker
            v-model="formInline.date_from"
            type="date"
            placeholder="开始日期">
          </el-date-picker>
          至
          <el-date-picker
            v-model="formInline.date_to"
            type="date"
            placeholder="结束日期">
          </el-date-picker>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="search()">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!--表-->
    <div class="table-warp">
      <el-table
        :data="tableData"
        border
        style="width: 100%">
        <el-table-column
          prop="name"
          label="操作用户"
          width="180">
        </el-table-column>
        <el-table-column
          prop="ip"
          label="IP地址"
          width="180">
        </el-table-column>
        <el-table-column
          prop="client"
          label="客户端">
        </el-table-column>
        <el-table-column
          prop="behavior_type"
          label="操作类型">
        </el-table-column>
        <el-table-column
          prop="detailed_type"
          label="具体操作">
        </el-table-column>
        <el-table-column
          prop="behavior_result"
          label="操作结果">
        </el-table-column>
        <el-table-column
          prop="log_time"
          label="操作时间">
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
      <!--分页-->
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
  import {getSession} from '@/utils/tools';
  import emptyData from '@/pages/common/empty';

  export default {
    name: '',
    components: {emptyData},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        formInline: {
          userId: '',
          clientId: "",
          behaviorTypeId: '',
          behaviorResultId: '',
          date_from: '',
          date_to: '',
          userList: [],
          client: [],
          behaviorType: {},
          behaviorResult: {}
        },
        tableData: [],
        page: {
          currentPage: 1,
          size: 21,
          total: 0
        }
      }
    },


    mounted() {
      let $this = this;

      this.getSearchList().then(function (response) {

        if (response) {
          $this.formInline.userList = response.user_list;
          $this.formInline.client = response.client;
          $this.formInline.behaviorType = response.behavior_type;
          $this.formInline.detailedType = response.detailed_type;
          $this.formInline.behaviorResult = response.behavior_result;
        }
      })
      $this.query();
    },
    methods: {
      getSearchList: function () {
        return this.$post('php', 'Operation_logs/get_base_info', {});
      },
      query: function () {
        let $this = this;
        $this.loadLock = true;
        return this.$post('php', 'Operation_logs/get_list', this.buildCondition()).then(function (json) {
          $this.loadLock = false;
          if(json.status === 200){
            $this.tableData = json.data.data_list.list;
            $this.page.currentPage = parseInt(json.data.cur_page);
            $this.page.size = parseInt(json.data.per_page);
            $this.page.total = parseInt(json.data.data_list.total_rows);
          }
        });
      },
      buildCondition: function () {
        let obj = {};
        obj.cur_page = this.page.currentPage;
        obj.per_page = this.page.size;

        obj.uid = this.formInline.userId;
        obj.client = this.formInline.clientId;
        obj.behavior_type = this.formInline.behaviorTypeId;
        obj.detailed_type = this.formInline.behaviorResultId;
        obj.date_from = this.formInline.date_from;
        obj.date_to = this.formInline.date_to;
        return obj;
      },
      handleCurrentChange:function () {
        this.query();
      },
      search:function () {
        this.page.currentPage = 1;
        this.query();
      }
    }
  }
</script>
<style scoped lang="scss">
  .history-wrap {
    width: 100%;
    padding: 20px;
    .condition-warp {
      width: 100%;
      color: $light;
      background-color: $stable;
      padding: $box-inner-gap;
    }

    .table-warp{
      margin-top: $box-outer-gap;
      padding: $box-inner-gap;
      background-color: $stable;
    }
  }
</style>
