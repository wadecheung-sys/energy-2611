<template>
  <div class="maintainPlanDetail">
    <div class="initMsg">
      <el-form :inline="true">
        <el-col :span="8">
          <el-form-item label='类型：'>
            <span>{{detailDialogData.maintenance_type_name}}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label='计划名称：'>
            <span>{{detailDialogData.task_name}}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label='状态：'>
            <span>{{detailDialogData.status_name}}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label='计划生效日期：'>
            <span>{{detailDialogData.begin_time}}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label='计划截止日期：'>
            <span>{{detailDialogData.end_time}}</span>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label='实际截止日期：'>
            <span>{{detailDialogData.actual_end_time}}</span>
          </el-form-item>
        </el-col>
      </el-form>
    </div>
    <el-divider></el-divider>
    <div class="protectDevice">
      <div class="title">保养设备</div>
      <el-table
        :data="detailDialogData.relation"
        style="width: 100%">
        <el-table-column type="expand">
          <template slot-scope="item">
            <el-table
              border
              :data="item.row.maintainList"
              style="width: 100%">
              <el-table-column label="保养部位" prop="maintain_parts"></el-table-column>
              <el-table-column label="保养内容" prop="operation_content"></el-table-column>
              <el-table-column label="保养步骤" prop="operation_steps"></el-table-column>
              <el-table-column label="标准用时" prop="task_work"></el-table-column>
              <el-table-column label="保养周期" prop="maintain_intervals"></el-table-column>
              <el-table-column label="上次保养时间" prop="last_maintenance_time"></el-table-column>
            </el-table>
          </template>
        </el-table-column>
        <el-table-column label="设备编号" prop="device_number"></el-table-column>
        <el-table-column label="设备名称" prop="device_name"></el-table-column>
        <el-table-column label="设备型号" prop="device_model"></el-table-column>
        <el-table-column label="设备位置" prop="install_position"></el-table-column>
      </el-table>
    </div>
    <el-divider></el-divider>
    <div>
      <div class="box-title">审批记录</div>
      <time-Line :data='timeLineData'></time-Line>
    </div>
  </div>
</template>

<script>
import timeLine from '@/components/device/timeLine';
export default {
  name: 'maintainPlanDetail',
  props: ['detailDialogData', 'timeLineData'],
  components: {
    timeLine
  },
  data () {
    return {
    }
  },
  watch: {
    'detailDialogData': {
      deep: true,
      handler: function (val) {
      }
    }
  },
  mounted () {
    let _this = this;
  },
  methods: {
    detailCancel () { //取消按钮
      this.$emit('currentdetailDialog', false);
    },
  }
}
</script>

<style lang="scss" scoped>
.maintainPlanDetail {
  .initMsg {
    width: 100%;
    height: 94px;
    color:$textColor;
  }
  /deep/ .el-divider--horizontal {
    margin: 0;
  }
  /deep/ .el-table__expanded-cell {
    background: #000;
  }
  .protectDevice {
    color: $textColor;
  }
  .title {
    color:$textColor;
    font-weight: 800;
    font-size: $font-size-small;
    margin: 5px 0px;
  }
  /deep/ .el-table__expand-icon > .el-icon {
    color: $textColor;
  }
}

</style>
