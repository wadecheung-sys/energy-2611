<!-- 待审批 -->
<template>
  <div class="device-approval-pendingApproval" v-loading="loadLock"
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
        style="width: 100%">
        <el-table-column
          type="selection"
          key="index"
          width="55">
        </el-table-column>
        <el-table-column
          prop="row_no"
          label="序号"
          key="row_no"
          width="55">
        </el-table-column>
        <el-table-column
          prop="odd_number"
          key="odd_number"
          label="单号">
        </el-table-column>
        <el-table-column
          prop="type_name"
          key="type_name"
          label="单据类型">
        </el-table-column>
        <el-table-column
          prop="approval_name"
          key="approval_name"
          show-overflow-tooltip
          label="设备名称/计划名称">
        </el-table-column>
        <el-table-column
          prop="user_name"
          key="user_name"
          label="申请人">
        </el-table-column>
        <el-table-column
          prop="apply_at"
          key="apply_at"
          label="申请时间">
        </el-table-column>
        <el-table-column
          prop="status_name"
          key="status_name"
          label="状态">
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="classlink" @click="toApproval(scope.row)">审批</el-link>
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
    <!-- 审批弹层 -->
    <el-dialog
      :title="staticTypes.approvalTypesMap[currentTypeId]"
      :visible.sync="dialogVisible"
      width="40%"
      class="detail-dialog gg-dialog"
      :close-on-click-modal=false
      :before-close="handleDialogClose">
      <div class="dialog-content">
        <!-- 设备报废审批单详情 -->
        <div v-if="currentTypeId === 4" class="dialog-each">
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">设备报废单编号：{{detailData.scrapDetail ? detailData.scrapDetail.scrap_number : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="box-title">设备信息</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-table
              ref="scrapDetail"
              border
              :data="deviceData"
              tooltip-effect="dark"
              style="width: 100%"
              max-height="500">
              <el-table-column
                prop="assets_type"
                key="assets_type"
                label="资产类型">
              </el-table-column>
              <el-table-column
                prop="device_number"
                key="device_number"
                label="设备编号">
              </el-table-column>
              <el-table-column
                prop="device_name"
                key="device_name"
                label="设备名称">
              </el-table-column>
              <el-table-column
                prop="device_model"
                key="device_model"
                label="规格型号">
              </el-table-column>
              <el-table-column
                prop="install_position"
                key="install_position"
                label="设备位置">
              </el-table-column>
            </el-table>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">申请人：{{detailData.scrapDetail ? detailData.scrapDetail.apply_user : ''}}</span>
            </el-col>
            <el-col :span="16">
              <span class="light-span">申请日期：{{detailData.scrapDetail ? detailData.scrapDetail.apply_time : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <span class="light-span">处置方式：{{detailData.scrapDetail ? detailData.scrapDetail.disposal_mode : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <span class="light-span">处置金额：{{detailData.scrapDetail ? detailData.scrapDetail.disposal_amount : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <span class="light-span">申请原因：{{detailData.scrapDetail ? detailData.scrapDetail.apply_reason : ''}}</span>
            </el-col>
          </el-row>
        </div>

        <!-- 维修工单详情 -->
        <div v-if="currentTypeId === 1" class="dialog-each">
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">维修单编号：{{detailData.repairDetail ? detailData.repairDetail.repair_number : ''}}</span>
            </el-col>
            <el-col :span="16">
              <span class="light-span">维修人：{{detailData.repairDetail ? detailData.repairDetail.repair_user : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">派工时间：{{detailData.repairDetail ? detailData.repairDetail.assign_time : ''}}</span>
            </el-col>
            <el-col :span="16">
              <span class="light-span">维修完成时间：{{detailData.repairDetail ? detailData.repairDetail.repair_time : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">故障设备</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-table
              border
              :data="deviceData"
              tooltip-effect="dark"
              style="width: 100%"
              max-height="500">
              <el-table-column
                prop="device_number"
                key="device_number"
                label="设备编号">
              </el-table-column>
              <el-table-column
                prop="device_name"
                key="device_name"
                label="设备名称">
              </el-table-column>
              <el-table-column
                prop="device_model"
                key="device_model"
                label="规格型号">
              </el-table-column>
              <el-table-column
                prop="install_position"
                key="install_position"
                label="设备位置">
              </el-table-column>
            </el-table>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">故障描述</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">紧急程度：{{detailData.repairDetail ? detailData.repairDetail.urgency : ''}}</span>
            </el-col>
            <el-col :span="8">
              <span class="light-span">报修人：{{detailData.repairDetail ? detailData.repairDetail.report_user : ''}}</span>
            </el-col>
            <el-col :span="8">
              <span class="light-span">报修时间：{{detailData.repairDetail ? detailData.repairDetail.report_time : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <span class="light-span">{{detailData.repairDetail ? detailData.repairDetail.mal_describe : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-image
              class="detail-image"
              v-for="(item, i) in detailData.repairDetail ? detailData.repairDetail.mal_url : []"
              :preview-src-list="detailData.repairDetail.mal_url"
              :src="item">
            </el-image>
          </el-row>
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">维修完成记录</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">维修人：{{detailData.repairDetail ? detailData.repairDetail.repair_user : ''}}</span>
            </el-col>
            <el-col :span="16">
              <span class="light-span">维修完成时间：{{detailData.repairDetail ? detailData.repairDetail.repair_time : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <span class="light-span">维修完成情况：{{detailData.repairDetail ? detailData.repairDetail.repair_describe : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-image
              class="detail-image"
              v-for="(item, i) in detailData.repairDetail ? detailData.repairDetail.repair_url : []"
              :preview-src-list="detailData.repairDetail.repair_url"
              :src="item">
            </el-image>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="6">
              <span class="light-span">备件使用情况：</span>
            </el-col>
          </el-row>
          <el-row class="detail-row" v-for="item in detailData.repairDetail ? detailData.repairDetail.sparepartsRecord : []">
            <el-col :span="8">
              <span class="light-span">备件名称：{{item.spareparts_name + '(' +item.spareparts_number + ')'}}</span>
            </el-col>
            <el-col :span="8">
              <span class="light-span">数量：{{item.use_amount}}</span>
            </el-col>
          </el-row>
        </div>

        <!-- 维保工单详情 -->
        <div v-if="currentTypeId === 2" class="dialog-each">
          <el-row class="detail-row">
            <el-col :span="7">
              <span class="light-span">维保工单编号：{{detailData.recordDetail ? detailData.recordDetail.record_number : ''}}</span>
            </el-col>
            <el-col :span="16">
              <span class="light-span">维保计划名称：{{detailData.recordDetail ? detailData.recordDetail.task_name : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="7">
              <span class="light-span">保养人：{{detailData.recordDetail ? detailData.recordDetail.user_name : ''}}</span>
            </el-col>
            <el-col :span="8">
              <span class="light-span">计划维保日期：{{detailData.recordDetail ? detailData.recordDetail.plan_start_time : ''}}</span>
            </el-col>
            <el-col :span="9">
              <span class="light-span">实际完成时间：{{detailData.recordDetail ? detailData.recordDetail.complete_time : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="box-title">任务内容</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="box-title">维保设备</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-table
              ref="recordDetail"
              border
              :data="deviceData"
              tooltip-effect="dark"
              style="width: 100%"
              max-height="500">
              <el-table-column
                prop="device_number"
                key="device_number"
                label="设备编号">
              </el-table-column>
              <el-table-column
                prop="device_name"
                key="device_name"
                label="设备名称">
              </el-table-column>
              <el-table-column
                prop="device_model"
                key="device_model"
                label="规格型号">
              </el-table-column>
              <el-table-column
                prop="install_position"
                key="install_position"
                label="设备位置">
              </el-table-column>
            </el-table>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <span class="light-span">维保内容：{{detailData.recordDetail ? detailData.recordDetail.operation_content : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">维保周期：{{detailData.recordDetail ? detailData.recordDetail.maintain_intervals : ''}}</span>
            </el-col>
            <el-col :span="16">
              <span class="light-span">任务用时：{{detailData.recordDetail ? detailData.recordDetail.task_work : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-image
              class="detail-image"
              v-for="(item, i) in detailData.recordDetail ? detailData.recordDetail.mal_url : []"
              :preview-src-list="detailData.recordDetail.mal_url"
              :src="item">
            </el-image>
          </el-row>
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="box-title">任务完成记录</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <span class="light-span">{{detailData.recordDetail ? detailData.recordDetail.complete_describe : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-image
              class="detail-image"
              v-for="(item, i) in detailData.recordDetail ? detailData.recordDetail.complete_url : []"
              :preview-src-list="detailData.recordDetail.complete_url"
              :src="item">
            </el-image>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="6">
              <span class="box-title">备件使用情况：</span>
            </el-col>
          </el-row>
          <el-row class="detail-row" v-for="item in detailData.recordDetail ? detailData.recordDetail.sparepartsRecord : []">
            <el-col :span="8">
              <span class="light-span">备件名称：{{item.spareparts_name + '(' +item.spareparts_number + ')'}}</span>
            </el-col>
            <el-col :span="8">
              <span class="light-span">数量：{{item.use_amount}}</span>
            </el-col>
          </el-row>
        </div>


        <!-- 维保计划详情 -->
        <div v-if="currentTypeId === 3" class="dialog-each">
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">类型：{{detailData.taskDetail ? detailData.taskDetail.maintenance_type_name : ''}}</span>
            </el-col>
            <el-col :span="16">
              <span class="light-span">计划名称：{{detailData.taskDetail ? detailData.taskDetail.task_name : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">计划生效日期：{{detailData.taskDetail ? detailData.taskDetail.begin_time : ''}}</span>
            </el-col>
            <el-col :span="8">
              <span class="light-span">计划截止日期：{{detailData.taskDetail ? detailData.taskDetail.end_time : ''}}</span>
            </el-col>
            <el-col :span="8">
              <span class="light-span">实际截止日期：{{detailData.taskDetail ? detailData.taskDetail.actual_end_time : ''}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="8">
              <span class="light-span">保养设备</span>
            </el-col>
          </el-row>
          <el-row class="specialTable">
            <el-table
              ref="taskDetail"
              border
              :data="deviceData"
              tooltip-effect="dark"
              style="width: 100%"
              max-height="500">
              <el-table-column type="expand" key="expandCol">
                <template slot-scope="props">
                  <el-table
                    border
                    :data="props.row.maintainList"
                    tooltip-effect="dark"
                    style="width: 100%"
                    max-height="200">
                    <el-table-column
                      prop="maintain_parts"
                      label="保养部位"
                      key="maintain_parts"
                      width="100">
                    </el-table-column>
                    <el-table-column
                      prop="operation_content"
                      key="operation_content"
                      label="保养内容">
                    </el-table-column>
                    <el-table-column
                      prop="operation_steps"
                      key="operation_steps"
                      label="保养步骤">
                    </el-table-column>
                  </el-table>
                </template>
              </el-table-column>
              <el-table-column
                prop="device_number"
                key="device_number"
                label="设备编号">
              </el-table-column>
              <el-table-column
                prop="device_name"
                key="device_name"
                label="设备名称">
              </el-table-column>
              <el-table-column
                prop="device_model"
                key="device_model"
                label="规格型号">
              </el-table-column>
            </el-table>
          </el-row>
        </div>

        <!-- 不同类型展现的详情不同，但是提交申请内容相同 -->
        <div class="dialog-each">
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-row class="detail-row">
            <el-form label-position="left" label-width="100px" :model="ruleForm" :rules="rules" ref="ruleForm">
              <el-form-item label="审批结果：" prop="status">
                <el-radio-group v-model="ruleForm.status" @change="statusChange">
                  <el-radio :label="3">同意</el-radio>
                  <el-radio :label="2">驳回</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item :rules="{required:ruleForm.status === 2, message:'请填写审批意见'}" label="审批意见：" prop="content">
                <el-input
                  type="textarea"
                  :rows="2"
                  placeholder="请输入审批意见"
                  v-model="ruleForm.content">
                </el-input>
              </el-form-item>
            </el-form>
          </el-row>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
          <el-button @click="handleDialogClose">取 消</el-button>
          <el-button type="primary" @click="submitForm('ruleForm')">确 定</el-button>
        </span>
    </el-dialog>

  </div>
</template>
<script>
import {getApprovalTypes} from "@/utils/deviceTools.js"; //引入公共方法
import emptyData from '@/pages/common/empty';
import { getLastDay, getSession, formatDate } from "@/utils/tools";
export default {
  name: 'pendingApproval',
  components: {emptyData},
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
      tableData: [],
      deviceData: [], //弹层中要展示的设备信息
      detailData: {
        scrapDetail: {}, //报废详情
        repairDetail: {}, //维修详情
        taskDetail: {}, //维保计划详情
        recordDetail: {}, //维保工单详情
        approvalRecord: [] //审批记录(不同类型审批记录相同)
      },
      currentTypeId: 1,
      dialogVisible: false,
      ruleForm: {
        approval_id: 0,
        status: 3,
        content: ''
      },
      rules: {},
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
      this.$post('java', 'elcmApproval/getPendingApprovalList', this.formInline).then((res) => {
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
      //设置表单中的审批id
      this.ruleForm.approval_id = row.approval_id;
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
    statusChange (val) {
      this.$refs['ruleForm'].clearValidate();
    },
    submitForm (formName) {
      let $this = this;
      this.$refs[formName].validate((valid) => {
        if (valid) {
          $this.submitApprove();
        } else {
          return false;
        }
      });
    },
    submitApprove () {
      let $this = this;
      this.$post('java', 'elcmApproval/approve', this.ruleForm).then((res) => {
        if (res.status === 200) {
          $this.handleDialogClose();
          $this.getPendingApprovalList();
          this.$message({
            message: res.msg,
            type: 'success'
          });
        } else {
          this.$message({
            message: res.msg,
            type: 'error'
          });
        }
      }, err => {
      });
    },
    handleDialogClose () {
      this.dialogVisible = false;
      this.$refs.ruleForm.resetFields();
    },
  }
}
</script>

<style scoped lang='scss'>
  .device-approval-pendingApproval{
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
        max-height: 70vh;
        overflow: auto;
        .el-form{
          text-align: left;
        }
        .small-size{
          width: 150px;
        }
        .light-span{
          color: $textColor
        }
        .detail-row{
          margin-top: 10px;
          .detail-hr{
            height: 1px;
            border: none;
            border-top: 1px solid #555555;
          }
          .detail-image{
            width: 100px; height: 100px;margin-right: 10px
          }
          /deep/ .el-table__expanded-cell{
            background-color: $stable;
          }
        }
        .dialog-each{
          margin-right: 10px;
        }
      }
    }
    .specialTable {
      margin-top: 10px;
      /deep/ .el-table__expanded-cell {
        background: $light;
      }
      /deep/ .el-table__expanded-cell:hover {
        background: $dialog-border-color !important;
      }
      /deep/ .el-table--border {
        table {
          border-bottom: 0px !important;
        }
      } 
    }
  }
</style>
