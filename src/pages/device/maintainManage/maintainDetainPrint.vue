<template>
  <!-- 维保工单打印模板数据 -->
  <div class="print_con_wrap" ref="printTemplate"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div v-for="(item,index) in printData" v-show="true" class="print_wrap">
      <div class="print_row">
        <div class="print_col_three">维保工单编号：{{item.record_number}}</div>
        <div class="print_col_three">维保计划名称：{{item.task_name}}</div>
        <div class="print_col_three">任务状态：{{item.status_name}}</div>
      </div>
      <div class="print_row">
        <div class="print_col_three">保养人：{{item.user_name}}</div>
        <div class="print_col_three">计划维保日期：{{item.plan_start_time}}</div>
        <div class="print_col_three">实际完成时间：{{item.complete_time}}</div>
      </div>
      <div class="print_title">维保设备</div>
      <div class="print_row">
        <div class="print_col_four">设备编号：{{item.maintenance_content.device_number}}</div>
        <div class="print_col_four">设备名称：{{item.maintenance_content.device_name}}</div>
      </div>
      <div class="print_row">
        <div class="print_col_four">规格型号：{{item.maintenance_content.device_model}}</div>
        <div class="print_col_four">报备位置：{{item.maintenance_content.install_position}}</div>
      </div>
      <div class="print_row">
        <div class="print_col_four">维保周期：{{item.maintenance_content.maintain_intervals}}</div>
        <div class="print_col_four">任务用时：{{item.maintenance_content.task_work}}</div>
      </div>
      <div class="print_row">维保内容：{{item.maintenance_content.operation_content}}</div>
      <div v-if="item.maintenance_completed" class="print_title">任务完成记录</div>
      <div v-if="item.maintenance_completed" class="print_row">{{item.maintenance_completed.complete_describe}}</div>
      <el-row v-if="item.maintenance_completed" class="print_wrap_header">
        <el-col :span="8" v-for="(imgSrc, index) in item.maintenance_completed.complete_url" :key="index">
            <div class="img_wrap">
                <img :src="imgSrc" alt="">
            </div>
        </el-col>
      </el-row>
      <div v-if="item.maintenance_completed && item.maintenance_completed.sparepartsRecord.length > 0" class="print_title">备件使用情况</div>
      <div v-if="item.maintenance_completed && item.maintenance_completed.sparepartsRecord.length > 0">
        <div v-for="(com, comInt) in item.maintenance_completed.sparepartsRecord" :key="`${comInt}com`" class="print_row">
            <div class="print_col_two">备件名称：{{com.spareparts_name}}</div>
            <div class="print_col_two">数量：{{com.out_amount}}</div>
            <div class="print_col_two"></div>
            <div class="print_col_two"></div>
        </div>
      </div>
      <div v-if="item.approvalRecord.length > 0" class="print_title">审批记录</div>
      <!-- <time-Line v-if="item.approvalRecord > 0" :data='item.approvalRecord'></time-Line> -->
      <div v-if="item.approvalRecord.length > 0" class="timeline-wrap">
        <ul>
          <li class="timeline-item" v-for="(timeline,lineInd) in item.approvalRecord" :key="lineInd">
            <div class="tail" v-show="(lineInd+1) !== item.approvalRecord.length"></div>
            <div class="icon-node">
              <img :src="require('@/assets/images/device/timeline_icon.png')" alt="">
            </div>
            <div class="item-content">
              <div class="item-content-head">
                {{timeline.user_name}}{{timeline.status ? `（${timeline.status}）` : '&nbsp;&nbsp;&nbsp;&nbsp;'}}  {{timeline.record_time}}
              </div>
              <div class="item-content-body">
                {{timeline.content}}
              </div>
            </div>
          </li>
        </ul>
      </div>
      <div class="print_rightTop">
          <img v-if="item.status == 5" :src="require('@/assets/images/device/approval_dismiss.png')" alt="">
          <img v-if="item.status == 6" :src="require('@/assets/images/device/approval_miss.png')" alt="">
      </div>
    </div>
  </div>
</template>

<script>
import timelineIcon from '@/assets/images/device/timeline_icon.png'
import errorStatus from "@/assets/images/device/approval_dismiss.png"
import successStatus from "@/assets/images/device/approval_miss.png"

import { formatDate } from "@/utils/tools";
export default {
  name: 'sparePartsOutApplyPrint',
  data () {
    return {
      loadLock: false,
      printData: [], //需要打印的数据
    }
  },
  created () {
    this.initData();
  },
  methods: {
    initData () {
      let selectedIds = this.$route.query.selectedIds;
      this.$post('java', 'elcmTask/getRecordByIds', {
        record_id: selectedIds,
      })
        .then((response) => {
            response.data.forEach(item => {
            item.out_time = formatDate(new Date(item.out_time), "");
            item.apply_time = formatDate(new Date(item.apply_time), "");
          })
          this.printData = response.data;
          setTimeout(function () {
            window.print();
          }, 1000);
        }).catch((response) => {
          console.log(response);
        });
    },
  },
  watch: {
      '$route': 'initData'
  }
  }
</script>
<style scoped lang="scss">
  .print_con_wrap{
    overflow: auto;
    height: 100%;
    .print_wrap{
      margin-bottom: 100px;
      page-break-after:always;
      position: relative;
      .print_rightTop {
        width: 50px;
        position: absolute;
        left: 82%;
        top: 0%;
      }
      .print_row {
        width: 95%;
        margin-left: 5%;
        margin-top: 10px;
        text-align: left;
        .print_col_one {
          width: 10%;
          display: inline-block;
          text-align: left;
        }
        .print_col_two {
          width: 20%;
          display: inline-block;
          text-align: left;
        }
        .print_col_three {
          width: 30%;
          display: inline-block;
          text-align: left;
        }
        .print_col_four {
          width: 40%;
          display: inline-block;
          text-align: left;
        }
      }
      .print_title {
        font-weight: 800;
        text-align: left;
        margin-top: 10px;
      }
      .timeline-wrap {
          width: 95%;
          margin-left: 4%;
          padding: 20px;
        ul{
          padding: 0;
        }
        .timeline-item{
          position: relative;
          min-height: 58px;
          color: $light;
          .tail{
            position: absolute;
            left: 0;
            border-left: 2px dotted $positive;
            height: 100%;
          }

          .icon-node{
            position: absolute;
            top: -1px;
            left: -20px;
            height: 40px;
            width: 40px;
            background-color: $stable;
          }

          .item-content{
            padding-left: 30px;
            text-align: left;
            .item-content-body{
              margin: 5px 0 7px;
              line-height: 1.5;
            }
          }
        }

      }
      .print_wrap_header{
        margin-top: 10px;
        margin-bottom: 10px;
        .img_wrap {
            width: 100%;
            img {
                width: 100%;
                height: 200px;
            }
        }
      }
    }
    /deep/ td{
      color:#000;
      border: 1px solid $positive;
      div{
        color:$light
      }
    }
    /deep/ th{
      color:#000;
      border: 1px solid $positive;
      div{
        color:$light
      }
    }
  }
</style>

