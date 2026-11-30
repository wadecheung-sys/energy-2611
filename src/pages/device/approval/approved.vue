<!-- 待审批 -->
<template>
  <div class="device-approval-approved" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline" class="form-box">
        <el-form-item label="审批类型：">
          <el-select :clearable=false class="small-size" @change="handleSelectionChange" v-model="formInline.type_id" placeholder="请选择审批类型">
            <el-option key="0" label="全部" value=""></el-option>
            <el-option
              v-for="item in staticTypes.approvalTypes"
              :key="item.type_id"
              :label="item.type_name"
              :value="item.type_id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="right">
          <i class="el-icon-search" @click="search"></i>
        </el-form-item>
        <el-form-item label="" class="right">
          <el-input v-model="formInline.param" placeholder="请输入申请单号或申请人" clearable></el-input>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-warp">
      <el-table
        :data="tableData"
        border
        tooltip-effect="dark"
        style="width: 100%"
      >
        <el-table-column
          type="selection"
          width="55">
        </el-table-column>
        <el-table-column
          prop="row_no"
          label="序号"
          width="55">
        </el-table-column>
        <el-table-column
          prop="odd_number"
          label="单号">
        </el-table-column>
        <el-table-column
          prop="type_name"
          label="单据类型">
        </el-table-column>
        <el-table-column
          prop="approval_name"
          show-overflow-tooltip
          label="设备名称/计划名称">
        </el-table-column>
        <el-table-column
          prop="user_name"
          label="申请人">
        </el-table-column>
        <el-table-column
          prop="apply_at"
          label="申请时间">
        </el-table-column>
        <el-table-column
          prop="status_name"
          label="状态">
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="classlink" @click="toApproval(scope.row)">查看</el-link>
          </template>
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
      <el-pagination
        background
        layout="prev, pager, next"
        :page-size='pagenation.pageSize'
        :current-page.sync='pagenation.currentPage'
        @current-change='setPageInfo'
        :total="pagenation.total">
      </el-pagination>
    </div>

    <!--报废设备详情-->
    <device-discard-info v-if="currentTypeId === 4" :data="{id: detailData.scrapDetail ? detailData.scrapDetail.scrap_id : 0, dialogVisible: dialogVisible}"
                         @closeDeviceDiscardInfoDialog="handleDialogClose"></device-discard-info>
    <!-- 维保工单详情弹窗 -->
    <el-dialog v-if="currentTypeId === 2" title="查看维保工单详情"
               :visible.sync="dialogVisible"
               :close-on-press-escape="false"
               :close-on-click-modal="false"
               :show-close="false"
               class="detailDialog gg-dialog"
               width="45%">
      <maintainDetail :detailId='detailData.recordDetail ? detailData.recordDetail.record_id : 0' :detailType='detailData.recordDetail ? detailData.recordDetail.status : 1' @currentdetailDialog='() => this.dialogVisible = false' @allocationSole='() => this.dialogVisible = false'></maintainDetail>
    </el-dialog>

    <!-- 维休工单详情弹窗 -->
    <el-dialog v-if="currentTypeId === 1" title="查看维修工单详情"
               :visible.sync="dialogVisible"
               :close-on-press-escape="false"
               :close-on-click-modal="false"
               :show-close="false"
               class="detailDialog gg-dialog"
               width="45%">
      <repairDetail :detailId='detailData.repairDetail ? detailData.repairDetail.repair_id : 0' :detailType='detailData.repairDetail ? detailData.repairDetail.status : 1' @currentdetailDialog='() => this.dialogVisible = false' @allocationSole='() => this.dialogVisible = false'></repairDetail>
    </el-dialog>

    <!-- 维保计划详情弹窗 -->
    <el-dialog
      v-if="currentTypeId=== 3"
      title="查看维保计划详情"
      :visible.sync="dialogVisible"
      class="detailDialog gg-dialog"
      width="50%">
      <planDetail :detailDialogData="detailData.taskDetail" :timeLineData="detailData.approvalRecord"></planDetail>
    </el-dialog>

  </div>
</template>
<script>
  import {getApprovalTypes} from "@/utils/deviceTools.js"; //引入公共方法
  import emptyData from '@/pages/common/empty';
  import deviceDiscardInfo from '@/components/device/deviceDiscardInfoDialog';
  import maintainDetail from '@/components/device/maintainWorkorderDetail';
  import repairDetail from '@/components/device/protectWorkorderDetail';
  import planDetail from '@/components/device/maintainPlanDetail.vue';
  export default {
    name: 'pendingApproval',
    components: {emptyData, deviceDiscardInfo, maintainDetail, planDetail, repairDetail},
    data: function () {
      return {
        loadLock: false,
        staticTypes: {
          approvalTypes: [],
          approvalTypesMap: {}, //审批类型map映射，key为type_id，value为type_name，用于弹层展示title
        },
        formInline: { //查询条件
          type_id: '', //审批类型
          param: '', //申请单号或申请人
          pageNum: 1, //当前页码
          pageSize: 17 //每页条数
        },
        pagenation: { //分页参数
          pageSize: 17,
          total: 0,
          currentPage: 1,
        },
        currentTypeId: 1,
        tableData: [],
        deviceData: [], //弹层中要展示的设备信息
        detailData: {
          scrapDetail: {}, //报废详情
          repairDetail: {}, //维修详情
          taskDetail: {}, //维保计划详情
          recordDetail: {}, //维保工单详情
          approvalRecord: [] //审批记录(不同类型审批记录相同)
        },
        dialogVisible: false,
      }
    },
    mounted () {
      this.initPageData(); //初始化数据
    },
    methods: {
      initPageData () {
        this.getPendingApprovalList();//获取待审批列表
        this.getApprovalTypes();//获取审批类型
      },
      getPendingApprovalList () {
        let $this = this;
        $this.loadLock = true;
        this.$post('java', 'elcmApproval/getApprovedList', this.formInline).then((res) => {
          $this.loadLock = false;
          if (res.status === 200) {
            this.tableData = res.data.approvalList;
            this.pagenation.total = res.data.total;
          } else {
            $this.$message({
              message: res.msg,
              type: 'error'
            });
          }
        }, err => {
          $this.loadLock = false;
        });
      },
      getApprovalTypes () {
        let $this = this;
        getApprovalTypes().then((res) => {
          if (res.status === 200) {
            $this.staticTypes.approvalTypes = res.data;
            $this.formInline.type_id = ''
            //封装approvalTypesMap
            res.data.forEach(item => {
              $this.staticTypes.approvalTypesMap[item.type_id] = item.type_name + "审批";
            })
          }
        })
      },
      search () {
        this.formInline.pageNum = 1;
        this.getPendingApprovalList();
      },
      setPageInfo (val) {
        this.formInline.pageNum = this.pagenation.currentPage; //当前条件不变 仅改变页码
        this.formInline.pageSize = this.pagenation.pageSize;
        this.getPendingApprovalList();
      },
      handleSelectionChange (val) {
        this.formInline.pageNum = 1;
        this.formInline.type_id = val;
        this.dialogVisible = false;
        this.getPendingApprovalList();
      },
      toApproval (row) {
        this.currentTypeId = row.type_id;
        this.getPendingApprovalByNumber(row.odd_number);
      },
      getPendingApprovalByNumber (number) {
        this.loadLock = true;
        let $this = this;
        this.$post('java', `elcmApproval/getApproveDetail?odd_number=${number}&type_id=${this.currentTypeId}`).then((res) => {
          if (res.status === 200) {
            //回显数据
            $this.$nextTick(function () {
              this.detailData = res.data;
              //判断类型根据不同类型对设备的不同处理方式
              $this.handleDevice();
            })
            this.loadLock = false;
            this.dialogVisible = true;
          } else {
            $this.$message({
              message: res.msg,
              type: 'error'
            });
          }
        }, err => {
          this.loadLock = false;
        });
      },
      handleDevice () {
        this.deviceData = [];
        let deviceDetail = {};
        if(this.currentTypeId === 4)
          deviceDetail = this.detailData.scrapDetail;
        else if(this.currentTypeId === 1)
          deviceDetail = this.detailData.repairDetail;
        else if(this.currentTypeId === 2)
          deviceDetail = this.detailData.recordDetail;
        else
          deviceDetail = {};
        let {device_name, device_number, device_model, assets_type, install_position} = deviceDetail;
        if(this.currentTypeId !== 3)
          this.deviceData.push({device_name, device_number, device_model, assets_type, install_position})
        else
          this.deviceData = this.detailData.taskDetail.relation;
      },
      handleDialogClose () {
        this.dialogVisible = false;
      },
    }
  }
</script>

<style scoped lang='scss'>
  .device-approval-approved{
    .el-divider {
      background: $positive-fa;
      width: 2px;
      height: 11px;
      margin: 0 2px;
    }
    .condition-warp {
      padding:$box-inner-gap;
      background-color: $stable;
      width: 100%;
      .form-box {
        width:100%;
        display: inline-block;
      }
      .right {
        position: relative;
        .el-icon-search {
          color: $positive;
          cursor: pointer;
          font-size: 20px;
        }
      }
    }
    .classlink {
      margin-left: 10px;
    }
    .table-warp {
      padding:$box-inner-gap;
      margin-top:$box-outer-gap;
      background-color: $stable;
      .top-breadcrumb {
        color: $textColor;
      }
      .top-bar {
        margin: 0 0 10px;
        overflow: hidden;
        .el-button {
          margin: 0 5px;
        }
      }
    }
    .detail-dialog{
      .dialog-content{
        height: 70vh;
        overflow: auto;
        .el-form{
          text-align: left;
        }
        .small-size{
          width: 150px;
        }
        .light-span{
          color: $textColor;
        }
      }
    }
  }
</style>
