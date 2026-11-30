<!-- 维修工单详情-->
<template>
    <div class="protectWorkorderDetail">
        <div class="initMsg">
            <el-row>
                <el-col :span="8"><span>维修单编号：{{detailDialogData.repair_number}}</span></el-col>
                <el-col :span="8"><span>维修人：{{detailDialogData.repair_user}}</span></el-col>
                <el-col :span="8"><span>任务状态：{{detailDialogData.status_name}}</span></el-col>
            </el-row>
            <el-row>
              <el-col :span="8"><span>派工时间：{{detailDialogData.assign_time}}</span></el-col>
                <el-col :span="16"><span>维修完成时间：{{detailDialogData.repair_time}}</span></el-col>
            </el-row>
        </div>
        <el-divider></el-divider>
        <div class="protectDevice">
              <div class="title"><i class="stick"></i>维保设备</div>
              <el-row>
                <el-form :inline='true'>
                  <el-col :span="12">
                      <el-form-item label="设备编号：">{{detailDialogData.mal_device.device_number}}</el-form-item>
                  </el-col>
                  <el-col :span="12">
                      <el-form-item label="设备名称：">{{detailDialogData.mal_device.device_name}}</el-form-item>
                  </el-col>
                  <el-col :span="12">
                      <el-form-item label="规格型号：">{{detailDialogData.mal_device.device_model}}</el-form-item>
                  </el-col>
                  <el-col :span="12">
                      <el-form-item label="设备位置：">{{detailDialogData.mal_device.install_position}}</el-form-item>
                  </el-col>
                </el-form>
              </el-row>

        </div>
        <div v-if="detailDialogData.mal_content" class="protectDevice">
            <el-divider></el-divider>
            <div class="title"><i class="stick"></i>故障描述</div>
            <el-form :inline='true'>
              <el-form-item label="紧急程度：">{{detailDialogData.mal_content.urgency}}</el-form-item>
              <el-form-item label="报修人：">{{detailDialogData.mal_content.report_user}}</el-form-item>
              <el-form-item label="报修时间：">{{detailDialogData.mal_content.report_time}}</el-form-item>
              <div>
                  <el-form-item>{{detailDialogData.mal_content.mal_describe}}</el-form-item>
              </div>
              <el-form-item>
                <div class="imgWrap">
                  <el-image
                    class="detail-image"
                    v-for="(item, index) in detailDialogData.mal_content.mal_url"
                    :preview-src-list="detailDialogData.mal_content.mal_url"
                    :src="item">
                  </el-image>
                </div>
              </el-form-item>
            </el-form>
        </div>
        <div v-if="detailDialogData.mal_completed && !this.changeRecordFlag" class="protectDevice">
            <el-divider></el-divider>
            <div class="title">
                <i class="stick"></i>维修完成记录
                <el-button v-if="mydetailType === 5" @click="changeRecord" class="changeRecord" type="primary">修改记录</el-button>
            </div>
            <el-form :inline='true'>
              <el-form-item label="维修人：">{{detailDialogData.mal_completed.repair_user}}</el-form-item>
              <el-form-item label="维修完成时间：">{{detailDialogData.mal_completed.repair_time}}</el-form-item>
              <el-row>
                <el-form-item label="维修完成情况：">{{detailDialogData.mal_completed.repair_describe}}</el-form-item>
              </el-row>
              <el-form-item>
                <div class="imgWrap">
                  <el-image
                    class="detail-image"
                    v-for="(item, index) in detailDialogData.mal_completed.repair_url"
                    :preview-src-list="detailDialogData.mal_completed.repair_url"
                    :src="item">
                  </el-image>
                </div>
              </el-form-item>
              <div v-if="detailDialogData.mal_content.sparepartsRecord" class="title">备件使用情况</div>
              <el-form-item v-if="detailDialogData.mal_content.sparepartsRecord">
                <div v-for="(item, index) in detailDialogData.mal_content.sparepartsRecord" :key="index">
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
  name: 'protectWorkorderDetail',
  props: ['currentdetailDialog', 'detailId', 'detailType', 'allocationSole'],
  components: {
    timeLine
  },
  data () {
    return {
      detailDialogData: {}, //详细信息
      userId: 0, //用户id
      repair_id: 0,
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
      this.$emit('allocationSole', {user_id: this.userId, repair_id: this.repair_id});
    },
    detailCancel () { //取消按钮
      this.$emit('currentdetailDialog', false);
    },
    getRecordDetail () { //获取详细信息
      this.$post('java', 'elcmMalfunctionRepair/getRepair', {
        repair_id: this.detailId
      }).then((res) => {
        this.detailDialogData = res.data;
        this.userId = res.data.user_id;
        this.repair_id = res.data.repair_id;
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.protectWorkorderDetail {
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
          margin-top:10px;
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
      .el-form {
        height: 100%;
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
