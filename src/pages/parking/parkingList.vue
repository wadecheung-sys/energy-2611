<template>
  <div class="parking-list-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="list-warp condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="停车场：">
          <el-select v-model="formInline.area" placeholder="请选择">
            <el-option v-for="item in formInline.list" :label="item.name" :value="item.val"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="车牌号：">
          <el-select v-model="formInline.station" placeholder="请选择" clearable>
            <el-option v-for="item in formInline.nos" :label="item.name" :value="item.val"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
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
    <div class="table-warp">
      <el-table
        :data="tableData"
        border
        style="width: 100%">
        <el-table-column
          prop="category_name"
          label="停车场">
        </el-table-column>
        <el-table-column
          prop="amount"
          label="车牌号码">
        </el-table-column>
        <el-table-column
          prop="add_time"
          label="进场时间">
        </el-table-column>
        <el-table-column
          prop="balance"
          label="出场时间">
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
    </div>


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
</template>
<script>
  import { getSession } from '@/utils/tools';
  import emptyData from '@/pages/common/empty';

  export default {
    name: 'parkingList',
    components: {emptyData},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        formInline: {
          area: '1',
          station: '1',
          list: [{
            name: '地下停车场',
            val: '1'
          }],
          nos: [{
            name: '京Q22F90',
            val: '1'
          }],
          add_time: '',
          end_time: ''
        },
        page: {
          currentPage: 1,
          size: 5,
          total: 0
        },
        tableData: [
          {category_name: '地下停车场', amount: '京Q22F90', add_time: '9:00', balance: '12:00'},
          {category_name: '地下停车场', amount: '京N73L70', add_time: '7:50', balance: '14:06'},
          {category_name: '地下停车场', amount: '京L25L30', add_time: '15:20', balance: '20:11'},
          {category_name: '地下停车场', amount: '京A83H90', add_time: '12:30', balance: '23:05'},
        ],
      };
    },

    mounted () {
    },
    methods: {}
  };
</script>
<style scoped lang="scss">
  .parking-list-wrap {
    width: 100%;

    .list-warp {
      width: 100%;
      background-color: $stable;
      padding: $box-inner-gap;
    }

    .table-warp{
      margin-top: $box-outer-gap;
      background-color: $stable;
      padding: $box-inner-gap;
    }
  }
</style>
