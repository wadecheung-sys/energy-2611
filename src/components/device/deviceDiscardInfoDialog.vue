<!--设备报废详情弹框组件-->
<template>
  <div class="device-discard-info">
    <el-dialog
      :title="title"
      :visible.sync="deviceDiscardInfoVisible"
      width="45%"
      class="gg-dialog"
      :before-close="handleClose">
      <div class="dialog-warp">

        <div class="mark-box" v-if="this.deviceDiscardInfoVisible">
          <img :src="approvalMiss" alt="" :class="{'animation':infoData.status === 3}" v-if="infoData.status === 3">
          <img :src="approvalDismiss" alt="" :class="{'animation':infoData.status === 2}" v-if="infoData.status === 2">
        </div>

        <div class="detail-row">
          <div class="detail-col">设备报废单编号：{{infoData.scrap_number}}</div>
          <div class="detail-col">状态：{{infoData.status_name}}</div>
        </div>
        <div class="box-title">设备信息</div>
        <el-table
          :data="tableData"
          border
          class="add-table"
          max-height="200"
          style="width: 100%">
          <el-table-column
            prop="assets_type"
            label="资产类型">
          </el-table-column>
          <el-table-column
            prop="device_number"
            label="设备编号">
          </el-table-column>
          <el-table-column
            prop="device_name"
            label="设备名称">
          </el-table-column>
          <el-table-column
            prop="device_model"
            label="规格型号">
          </el-table-column>
          <el-table-column
            prop="install_position"
            label="设备位置">
          </el-table-column>
        </el-table>
        <div class="detail-row">
          <div class="detail-col">申请人：{{infoData.apply_user}}</div>
          <div class="detail-col">申请时间：{{infoData.apply_time}}</div>
        </div>
        <div class="detail-row">
          <div class="detail-col">处置方式：{{infoData.disposal_mode}}</div>
          <div class="detail-col">处置金额：{{infoData.disposal_amount}}元</div>
        </div>
        <div class="detail-row">
          <div class="detail-col">申请原因：{{infoData.apply_reason}}</div>
        </div>

        <div class="box-title">审批记录</div>
        <time-line :data="approvalData"></time-line>

      </div>

    </el-dialog>
  </div>
</template>
<script>
  import { getSession } from '@/utils/tools';
  import timeLine from '@/components/device/timeLine';
  import approvalMiss from '@/assets/images/device/approval_miss.png';
  import approvalDismiss from '@/assets/images/device/approval_dismiss.png';

  export default {
    name: 'deviceDiscardInfo',
    components: {timeLine},
    props: ['data'],
    data () {
      return {
        title: ' 查看设备报废申请详情',
        deviceDiscardInfoVisible: true,
        approvalMiss:approvalMiss,
        approvalDismiss:approvalDismiss,
        infoData: {},
        tableData: [],
        curId: '',
        approvalData: [],//审批记录
      };
    },
    watch: {
      'data.dialogVisible': function (newVal, oldVal) {
        this.deviceDiscardInfoVisible = newVal;
      },
      'data.id': function (newVal, oldVal) {
        this.curId = newVal;
        this.getData();
      },
    },
    created () {
      this.deviceDiscardInfoVisible = this.data.dialogVisible;
      this.curId = this.data.id;

    },
    mounted () {
    },
    methods: {
      getData () {
        this.$post('java', 'elcmDeviceScrap/getScrapDetail', {scrap_id: this.curId}).then((response) => {
          if (response.status === 200) {
            this.loadLock = false;
            let json = response.data;
            this.infoData = json.scrapDetail;
            let arr = [];
            arr.push(json.scrapDetail);
            this.tableData = arr;

            this.approvalData = json.approvalRecord;
          } else {
            this.$message({
              message: response.msg,
              type: 'error'
            });
          }

        }, err => {
          this.loadLock = false;
        });
      },
      //关闭dialog触发
      handleClose () {
        this.deviceDiscardInfoVisible = false;
        this.$emit('closeDeviceDiscardInfoDialog', this);
      }
    }
  };
</script>
<style scoped lang="scss">
  .device-discard-info {
    width: 100%;

    .condition-warp {
      width: 100%;
    }
    .box-title{
      color: $textColor;
    }
    .dialog-warp{
      position: relative;

      .el-table{
        margin-bottom: 15px;
      }

      .mark-box{
        position: absolute;
        right: 10px;
        top: -17px;

        .animation{
          -webkit-animation: fly .1s
        }
        @-webkit-keyframes fly {
          from {
            -webkit-transform: scale(4);
            -o-transform: scale(4);
            //height: 0;
            transform: scale(4);
            //opacity: 0
          }
          to {
            -webkit-transform: scale(1);
            -o-transform: scale(1);
            height: .2rem;
            transform: scale(1);
            opacity: 1
          }
        }

        img{
          width: 100%;
          height: 100%;

        }
      }

      .detail-row {
        color: $textColor;
        margin-bottom: 15px;

        .detail-col {
          display: inline-block;
          margin-right: 15px;
        }
      }
    }

  }
</style>
