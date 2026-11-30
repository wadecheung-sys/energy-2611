<template>
  <div class="PUE-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域：">
          <el-select v-model="formInline.area" placeholder="请选择">
            <el-option></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="楼栋：">
          <el-select v-model="formInline.station" placeholder="请选择" clearable>
            <el-option></el-option>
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
      </el-table>
    </div>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'

  export default {
    name: '',
    components: {},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        formInline: {
          area: [],
          station: []
        },
        tableData: [{category_name: '北区停车场', amount: '京A 5645645', add_time: '9:00', balance: '12:00'}],
      }
    },


    mounted() {
    },
    methods: {}
  }
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;
    .condition-warp {
      padding: 10px;
      width: 100%;
      background-color: $stable;
    }
  }
</style>
