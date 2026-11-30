<!-- 维保工单详情-->
<template>
    <div class="maintainWorkorderDetail">
        <div class="initMsg">
            <el-row>
                <el-col :span="8"><span>维保工单编号：{{detailDialogData.record_number}}</span></el-col>
                <el-col :span="8"><span>维保计划名称：{{detailDialogData.task_name}}</span></el-col>
                <el-col :span="8"><span>任务状态：{{detailDialogData.status_name}}</span></el-col>
            </el-row>
            <el-row>
                <el-col :span="8"><span>保养人：{{detailDialogData.user_name}}</span></el-col>
                <el-col :span="8"><span>计划维保日期：{{detailDialogData.plan_start_time}}</span></el-col>
                <el-col :span="8"><span>实际完成时间：{{detailDialogData.complete_time}}</span></el-col>
            </el-row>
        </div>
        <el-divider></el-divider>
        <div class="protectDevice">
              <div class="title"><i class="stick"></i>维保设备</div>
              <el-form :inline='true'>
                <el-col :span="12">
                    <el-form-item label="设备编号：">{{detailDialogData.maintenance_content.device_number}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="设备名称：">{{detailDialogData.maintenance_content.device_name}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="规格型号：">{{detailDialogData.maintenance_content.device_model}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="设备位置：">{{detailDialogData.maintenance_content.install_position}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="维保周期：">{{detailDialogData.maintenance_content.maintain_intervals}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="任务用时：">{{detailDialogData.maintenance_content.task_work}}</el-form-item>
                </el-col>
                <el-form-item label="维保内容："><span>{{detailDialogData.maintenance_content.operation_content}}</span></el-form-item>
              </el-form>
        </div>
        <el-divider v-if="detailDialogData.maintenance_completed"></el-divider>
        <div v-if="detailDialogData.maintenance_completed" class="protectDevice">
            <div class="title"><i class="stick"></i>任务完成记录</div>
            <el-form :inline='true'>
              <el-form-item>{{detailDialogData.maintenance_completed.complete_describe}}</el-form-item>
              <el-form-item>
                <div class="imgWrap">
                  <el-image
                    class="detail-image"
                    v-for="(item, index) in detailDialogData.maintenance_completed.complete_url"
                    :preview-src-list="detailDialogData.maintenance_completed.complete_url"
                    :src="item">
                  </el-image>
                </div>
              </el-form-item>
                <div class="title">备件使用情况</div>
              <el-form-item>
                <div v-for="(item, index) in detailDialogData.maintenance_completed.sparepartsRecord" :key="index">
                  <span>备件名称：</span>{{item.spareparts_name}}
                  <span>数量：</span>{{item.out_amount}}
                </div>
              </el-form-item>
            </el-form>
        </div>
        <el-divider v-if="detailDialogData.approvalRecord.length > 0"></el-divider>
        <div v-if="detailDialogData.approvalRecord.length > 0">
            <div class="title"><i class="stick"></i>审批记录</div>
            <time-Line :data='detailDialogData.approvalRecord'></time-Line>
        </div>
        <div class="rightOrNot">
          <img v-if="detailType === 6" :src="require('@/assets/images/device/approval_miss.png')" alt="">
          <img v-if="detailType === 5" :src="require('@/assets/images/device/approval_dismiss.png')" alt="">
        </div>
        <div class="operationBox">
            <el-button v-if="detailType === 1" @click="solePerpo" type="primary">分配人员</el-button>
            <el-button @click="detailCancel" type="primary">关闭</el-button>
        </div>
    </div>
</template>

<script>
import timeLine from '@/components/device/timeLine';
export default {
  name: 'maintainWorkorderDetail',
  props: ['currentdetailDialog', 'detailId', 'detailType', 'allocationSole'],
  components: {
    timeLine
  },
  data () {
    return {
      detailDialogData: {}, //详细信息
      userId: 0, //用户id
      record_id: 0,
    }
  },
  watch: {
    'detailId': {
      deep: true,
      handler: function (val) {
        if (val != 0) {
          this.getRecordDetail();
        }

      }
    }
  },
  mounted () {
    let _this = this;
    _this.getRecordDetail();
  },
  methods: {
    solePerpo () {
      this.$emit('allocationSole', {user_id: this.userId, record_id: this.record_id});
    },
    detailCancel () { //取消按钮
      this.$emit('currentdetailDialog', false);
    },
    getRecordDetail () { //获取详细信息
      this.$post('java', 'elcmTask/getRecordDetail', {
        record_id: this.detailId
      }).then((res) => {
        this.detailDialogData = res.data;
        this.userId = res.data.user_id;
        this.record_id = res.data.record_id;
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.maintainWorkorderDetail {
    width: 100%;
    color: #fff;
    position: relative;
    .operationBox {
      width: 100%;
      text-align: center;
      button {
        width: 100px;
        height: 34px;
      }
    }
    .initMsg {
        width: 100%;
        color:#fff;
        margin-bottom: 10px;
        /deep/ .el-row {
          margin-top: 10px;
        }
    }
    /deep/ .el-divider {
      background: #000000;
    }
    /deep/ .el-divider--horizontal {
      margin: 0;
    }
    /deep/ .el-table__expanded-cell {
      background: #000;
    }
    .protectDevice {
      color: #fff;
      .imgWrap {
        .detail-image {
          width: 100px;
          height: 100px;
          margin-right: 10px
        }
      }
    }
    .title {
        color:#fff;
        font-weight: 800;
        font-size: $font-size-small;
        margin: 10px 0px 5px 0px;
    }
    /deep/ .el-table__expand-icon > .el-icon {
      color: #fff;
    }
    .stick {
      width: 2px;
      height: 13px;
      display: inline-block;
      background: #7BF8FA;
      margin: 0 5px;
    }
    .rightOrNot {
      position: absolute;
      top: -3%;
      left: 82%;
    }
}

</style>
