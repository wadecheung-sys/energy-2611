<template>
  <!-- 维修我的工单打印模板数据 -->
  <div class="print_con_wrap" ref="printTemplate" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div v-for="(item,index) in printData" v-show="true" class="print_wrap">
      <div class="print_row">
        <div class="print_col_three">维修单编号：{{item.repair_number}}</div>
        <div class="print_col_three">维修人：{{item.repair_user}}</div>
        <div class="print_col_three">任务状态：{{item.status_name}}</div>
      </div>
      <div class="print_row">
        <div class="print_col_three">派工时间：{{item.assign_time}}</div>
        <div class="print_col_three">维修完成时间：{{item.repair_time}}</div>
        <div class="print_col_three"></div>
      </div>
      <div class="print_title">故障设备</div>
      <div class="print_row">
        <div class="print_col_four">设备编号：{{item.mal_device.device_number}}</div>
        <div class="print_col_four">设备名称：{{item.mal_device.device_name}}</div>
      </div>
      <div class="print_row">
        <div class="print_col_four">规格型号：{{item.mal_device.device_model}}</div>
        <div class="print_col_four">报备位置：{{item.mal_device.install_position}}</div>
      </div>
      <div class="print_title">故障描述</div>
      <div class="print_row">
        <div class="print_col_three">紧急程度：{{item.mal_content.urgency}}</div>
        <div class="print_col_three">报修人：{{item.mal_content.report_user}}</div>
        <div class="print_col_three">报修时间：{{item.mal_content.report_time}}</div>
      </div>
      <el-row class="print_wrap_header">
        <el-col :span="8" v-for="(imgSrc, index) in item.mal_content.mal_url" :key="index">
            <div class="img_wrap">
                <img :src="imgSrc" alt="">
            </div>
        </el-col>
      </el-row>
      <div v-if="item.mal_completed" class="print_title">维修完成记录</div>
      <div v-if="item.mal_completed" class="print_row">
        <div class="print_col_two">维修人：{{item.mal_completed.repair_user}}</div>
        <div style="margin-right: 5%" class="print_col_three">维修完成时间：{{item.mal_completed.repair_time}}</div>
        <div class="print_col_four">维修完成情况：{{item.mal_completed.repair_describe}}</div>
      </div>
      <el-row v-if="item.mal_completed" class="print_wrap_header">
        <el-col :span="8" v-for="(imgSrc, index) in item.mal_completed.repair_url" :key="index">
            <div class="img_wrap">
                <img :src="imgSrc" alt="">
            </div>
        </el-col>
      </el-row>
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
      this.loadLock= true;
      let selectedIds = this.$route.query.selectedIds;
      this.$post('java', 'elcmMalfunctionRepair/getRepairByIds', {
        repair_id: selectedIds,
      })
        .then((response) => {
          this.loadLock= false;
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

