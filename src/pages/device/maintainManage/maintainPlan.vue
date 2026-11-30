<!-- 维护保养计划 -->
<template>
    <div class="maintainPlan" v-loading="loadLock"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)">
        <el-tabs v-model="activeName">
            <el-tab-pane label="未通过" :model='initFrom' name="completed">
              <div class="screenTop">
                  <el-form :inline="true" class="form-box">
                      <el-form-item label='状态：'>
                          <el-select v-model="initFrom.taskStatusId">
                              <el-option v-for="item in initFrom.taskStatus" :key="item.status" :label="item.status_name" :value="item.status"></el-option>
                          </el-select>
                      </el-form-item>
                      <el-form-item label='类型：'>
                          <el-select v-model="initFrom.taskTypeId">
                              <el-option key="0" label="全部" value=""></el-option>
                              <el-option v-for="item in initFrom.taskType" :key="item.maintenance_type_id" :label="item.maintenance_type_name" :value="item.maintenance_type_id"></el-option>
                          </el-select>
                      </el-form-item>
                      <el-form-item label='维保计划单编号：'>
                          <el-input v-model="initFrom.maintainPlanNum"></el-input>
                      </el-form-item>
                      <el-form-item>
                          <el-button @click="search" type="primary">查询</el-button>
                      </el-form-item>
                  </el-form>
              </div>

                <div class="tableTop">
                    <el-row>
                        <el-col :span="6">
                            <i class="stick"></i>
                            <span class="box-title">保养计划列表</span>
                        </el-col>
                        <el-col :span="18">
                            <div>
                                <el-button @click="addPlan" class="right" type="primary">新增计划</el-button>
                            </div>
                        </el-col>
                    </el-row>
                </div>
                <div class="maintainTable">
                    <el-table
                    :data="tableData"
                    :border='true'
                    width="98%">
                        <el-table-column type="index" label="序号"></el-table-column>
                        <el-table-column prop="task_number" label="维保计划单编号"></el-table-column>
                        <el-table-column prop="task_name" label="维保计划名称"></el-table-column>
                        <el-table-column prop="begin_time" label="计划生效日期"></el-table-column>
                        <el-table-column prop="end_time" label="计划截止日期"></el-table-column>
                        <el-table-column prop="status_name" label="状态"></el-table-column>
                        <el-table-column label="操作">
                            <template slot-scope="scope">
                                <el-link @click="cellClike(scope.row)" type="primary">查看</el-link>
                                <el-link @click="removeTaskBtn(scope.row.task_id)" :disabled="scope.row.status==1?false:true" type="primary" class="option-btn">撤销</el-link>
                                <el-link @click="upDataTask(scope.row.task_id)" :disabled="scope.row.status!==1?false:true" type="primary" class="option-btn">编辑</el-link>
                                <el-link @click="openDeleteDialog(scope.row.task_id)" :disabled="scope.row.status!==1?false:true" type="danger" class="option-btn">删除</el-link>
                            </template>
                        </el-table-column>
                        <div slot="empty"><empty-data></empty-data></div><!-- 数据为空时展示的组件 -->
                    </el-table>
                    <el-pagination
                      background
                      layout="prev, pager, next"
                      :page-size='pageObj.pageSize'
                      :total='pageObj.total'
                      :current-page="pageObj.currenPage"
                      @current-change='pageChange'>
                    </el-pagination>
                </div>
            </el-tab-pane>
            <el-tab-pane label="已通过" name="unfinished">
              <div class="screenTop">
                <el-form :inline="true" class="form-box">
                    <el-form-item label='状态：'>
                        <el-select v-model="initFrom.taskStatusId">
                            <el-option v-for="item in initFrom.taskStatus" :key="item.status" :label="item.status_name" :value="item.status"></el-option>
                        </el-select>
                    </el-form-item>
                    <el-form-item label='类型：'>
                        <el-select v-model="initFrom.taskTypeId">
                            <el-option key="0" label="全部" value=""></el-option>
                            <el-option v-for="item in initFrom.taskType" :key="item.maintenance_type_id" :label="item.maintenance_type_name" :value="item.maintenance_type_id"></el-option>
                        </el-select>
                    </el-form-item>
                    <el-form-item label='维保计划单编号：'>
                        <el-input v-model="initFrom.maintainPlanNum"></el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button @click="search" type="primary">查询</el-button>
                    </el-form-item>
                </el-form>
              </div>
                  <div class="tableTop">
                      <el-row>
                          <el-col :span="6">
                              <i class="stick"></i>
                              <span class="box-title">保养计划列表</span>
                          </el-col>
                          <el-col :span="18">
                              <div>
                                  <el-button @click="copyPlan" class="right" type="primary">复制计划</el-button>
                              </div>
                          </el-col>
                      </el-row>
                  </div>
                  <div class="maintainTable">
                      <el-table
                      :data="tableData"
                      :border='true'
                      width="98%"
                      @current-change="handleSelectionChange">
                          <el-table-column width="50px" label="选择">
                            <template slot-scope="scope">
                              <el-checkbox v-model="scope.row.checked"></el-checkbox>
                            </template>
                          </el-table-column>
                          <el-table-column type="index" label="序号"></el-table-column>
                          <el-table-column label="维保计划单编号">
                            <template scope="scope">
                              <el-link @click="cellClike(scope.row)" type="primary">{{scope.row.task_number}}</el-link>
                            </template>
                          </el-table-column>
                          <el-table-column prop="task_name" label="维保计划名称"></el-table-column>
                          <el-table-column prop="begin_time" label="计划生效日期"></el-table-column>
                          <el-table-column prop="end_time" label="计划截止日期"></el-table-column>
                          <el-table-column prop="status_name" label="状态"></el-table-column>
<!--                          <el-table-column label="操作">-->
<!--                              <template slot-scope="scope">-->
<!--                                  <el-switch-->
<!--                                    v-model="scope.row.is_start"-->
<!--                                    :active-value='1'-->
<!--                                    :inactive-value='0'-->
<!--                                    active-color="#376CF2"-->
<!--                                    inactive-color="#cecece"-->
<!--                                    @click.native='switchStatusChange(scope.row, scope.$index)'>-->
<!--                                  </el-switch>-->
<!--                              </template>-->
<!--                          </el-table-column>-->
                          <div slot="empty"><empty-data></empty-data></div><!-- 数据为空时展示的组件 -->
                      </el-table>
                      <el-pagination
                        background
                        layout="prev, pager, next"
                        :page-size='pageObj.pageSize'
                        :total='pageObj.total'
                        :current-page="pageObj.currenPage"
                        @current-change='pageChange'>
                      </el-pagination>
                  </div>
            </el-tab-pane>
        </el-tabs>
        <!-- 详情弹窗 -->
        <el-dialog
            title="查看维保计划详情"
            :visible.sync="detailVisible"
            class="detailDialog gg-dialog"
            width="50%">
            <planDetail :detailDialogData="detailDialogData" :timeLineData="timeLineData"></planDetail>
        </el-dialog>
        <!-- 添加弹窗 编辑弹窗 -->
        <el-dialog
          :title="maintainPlanTitle"
          :visible.sync="handleMaintain"
          :close-on-press-escape="false"
          :close-on-click-modal="false"
          :show-close="false"
          class="detailDialog gg-dialog"
          width="85%">
            <handleMaintainPlan :maintainPlanType='maintainPlanType' @currentHandleMaintain='currentHandleMaintain' :getTaskList='getTaskList' :upTaskId='upTaskId'></handleMaintainPlan>
        </el-dialog>
        <el-dialog
            class="gg-dialog"
            :title="startOrStopTitle"
            :visible.sync="startOrStopTitleFlag"
            width="30%">
            <span slot="footer" class="dialog-footer">
                <el-button @click="startOrStopCancel">取 消</el-button>
                <el-button type="primary" @click="startOrStopConfirm">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import emptyData from '@/pages/common/empty';
import timeLine from '@/components/device/timeLine';
import planDetail from '@/components/device/maintainPlanDetail.vue';
import handleMaintainPlan from './handleMaintainPlan'
export default {
  name: 'maintainPlan',
  components: {
    emptyData,
    timeLine,
    planDetail,
    handleMaintainPlan
  },
  data () {
    return {
      loadLock: false,
      activeName: 'completed', //当前tab的标识
      initFrom: { //初始化表单数据
        taskStatus: [], //状态数组
        taskStatusId: '', //状态id
        taskType: [], //类型数组
        taskTypeId: '', //类型id
        maintainPlanNum: '', //维保计划单编号
      },
      tableData: [], // 表格数据
      planStatus: 0, //当前是未通过还是已通过
      detailVisible: false, //详情的弹窗
      detailDialogData: {
        relation: [], //详情弹窗表格数据
        maintenance_type_name: '', //详情弹窗类型
        task_name: '',
        status_name: '',
        begin_time: '',
        end_time: '',
      },
      timeLineData: {}, //审批记录数据
      handleMaintain: false, //新增 修改维保计划dialog
      maintainPlanType: 'add', //类型为 新增 修改
      maintainPlanTitle: '', //dialog头文字
      upTaskId: 0, //更新详情id
      templateRadio: false,
      startOrStop: {}, //开启/暂停接口参数
      startOrStopTitle: '', // 开启暂停弹窗头
      startOrStopTitleFlag: false, // 开启暂停弹窗控制
      startOrStopIndex: 0, // 操作switch的index
      pageObj: {
        pageSize: 18,
        currenPage: 1,
        total: 0,
      },
      repealId: 0, //撤销申请的id
    }
  },
  watch: {
    'activeName': {
      deep: true,
      handler () {
        this.initPageData();
      }
    },
    'maintainPlanType': {
      deep: true,
      handler (val) {
        if (val === 'add' || val === 'copy') {
          this.maintainPlanTitle = '新增维护保养计划';
        } else {
          this.maintainPlanTitle = '修改维护保养计划';
        }
      }
    },
    'pageObj.currenPage': {
      deep: true,
      handler: function () {
        this.getTaskList();
      }
    }
  },
  mounted () {
    let _this = this;
    _this.initPageData();
  },
  methods: {
    initPageData () {
      if (this.activeName === 'completed') {
        this.planStatus = 0;
        this.getTaskType();
      } else if (this.activeName === 'unfinished') {
        this.planStatus = 1;
        this.getTaskType();
      }
      this.pageObj.currenPage = 1;
    },
    search () {
      this.pageObj.currenPage = 1;
      this.getTaskList();
    },
    pageChange (val) {
      this.pageObj.currenPage = val;
    },
    startOrStopConfirm () { //switch确定
      this.$post('java', 'elcmTask/startOrStop', this.startOrStop).then((res) => {
        if (res.status == 200) {
          this.$message.success(res.msg);
          this.getTaskList();
        } else {
          this.$message.error(res.msg);
        }
        this.startOrStopTitleFlag = false;
      })
    },
    startOrStopCancel () { //switch取消
      if (this.tableData[this.startOrStopIndex].is_start) {
        this.tableData[this.startOrStopIndex].is_start = 0;
      } else {
        this.tableData[this.startOrStopIndex].is_start = 1;
      }
      this.startOrStopTitleFlag = false;
    },
    switchStatusChange (row, index) {
      this.startOrStopIndex = index;
      this.startOrStopTitleFlag = true;
      this.startOrStop.task_id = row.task_id;
      this.startOrStop.is_start = row.is_start;
      if (row.is_start) {
        this.startOrStopTitle = '确定开启吗'
      } else {
        this.startOrStopTitle = '确定关闭吗'
      }
    },
    copyPlan () { //复制计划
      let leastOne = false;
      let importId = '';
      this.tableData.forEach((item, index) => {
        if (item.checked === true) {
          leastOne = true;
          importId = item.task_id
        }
      });
      if (leastOne) {
        this.handleMaintain = true;
        this.maintainPlanType = 'copy';
        this.upTaskId = importId;
      } else {
        this.$message.error('选择一条计划用来复制内容');
      }
    },
    handleSelectionChange (row) { //选中的数据做单选
      this.tableData.forEach((item, index) => {
        // 排他,每次选择时把其他选项都清除
        if (item.task_id !== row.task_id) {
          this.$set(this.tableData[index], 'checked', false);
        }
      })
    },
    currentHandleMaintain (val) { //调整dialog的展示与否
      this.handleMaintain = val;
    },
    cellClike (row) { //点击单元格
        this.getDeviceMaintainRelation(row.task_id);
        this.detailVisible = true;
    },
    getDeviceMaintainRelation (id) { //获取部件
      this.$post('java', 'elcmTask/getTaskDetail', {
        task_id: id,
      }).then((res) => {
        this.detailDialogData = res.data.taskDetail;
        this.timeLineData = res.data.approvalRecord;
      })
    },
    addPlan () { //新增计划按钮
      this.handleMaintain = true;
      this.maintainPlanType = 'add';
      this.upTaskId = 'add';
    },
    upDataTask (id) { //修改申请
      this.upTaskId = id;
      this.handleMaintain = true;
      this.maintainPlanType = 'compile';
    },
    openDeleteDialog (id) {
      this.$confirm('确定要删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
      }).then(() => {
        this.$post('java', 'elcmTask/deleteTask', {
          task_id: id
        }).then((res) => {
          if (res.status == 200) {
            this.$message.success(res.msg);
            this.getTaskList();
          } else {
            this.$message.error(res.msg);
          }
        })
      })
    },
    removeTaskBtn (id) {
      this.$confirm('确定要撤销吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
      }).then(() => {
        this.$post('java', 'elcmTask/revokeTask', {
          task_id: id,
        }).then((res) => {
          if (res.status == 200) {
            this.$message.success(res.msg);
            this.getTaskList();
          } else {
            this.$message.error(res.msg);
          }
        })
      })
    },
    getTaskList () { //获取列表
      this.$post('java', 'elcmTask/getTaskList', {
        is_agree: this.planStatus,
        maintenance_type_id: this.initFrom.taskTypeId,
        task_number: this.initFrom.maintainPlanNum,
        status: this.initFrom.taskStatusId,
        pageNum: this.pageObj.currenPage,
        pageSize: this.pageObj.pageSize,
      }).then((res) => {
        if (res.status === 200) {
          this.tableData = res.data.taskList;
          this.tableData.forEach((item, index) => {
            this.$set(this.tableData[index], 'checked', false);
          });
          this.pageObj.total = res.data.total;
        }
      })
    },
    getTaskStatus () { //获取状态
      this.$post('java', 'elcmTask/getTaskStatus', {
        is_agree: this.planStatus,
      }).then((res) => {
        if (res.status === 200) {
          this.initFrom.taskStatus = res.data;
          this.initFrom.taskStatusId = this.initFrom.taskStatus[0].status;
          this.getTaskList(status)
        }
      })
    },
    getTaskType () { //获取类型
      this.$post('java', 'elcmTask/getTaskType').then((res) => {
        if (res.status === 200) {
          this.initFrom.taskType = res.data;
          // this.initFrom.taskTypeId = this.initFrom.taskType[0].maintenance_type_id;
          this.getTaskStatus(0);
        }
      })
    },
  }
}
</script>

<style lang="scss" scoped>
.maintainPlan {
    width: 100%;
    font-size: $font-size-small;
    color: #fff;
    // .el-tabs__nav-wrap {
    //     top: 0;
    //     left: -22.5%;
    // }
  /deep/ .el-tabs__nav-wrap::after {
    position: static !important;
  }
  /deep/ .el-tabs__item  {
    color: #999999;
    font-size: $font-size-base;
  }
  /deep/ .el-tabs__item:hover {
    color: #ffffff;
  }
  /deep/ .is-active {
    color: #ffffff;
  }
    // /deep/ .el-checkbox__inner {
    //   background: #151e31 !important;
    //   border: 1px solid #F9F9F9;
    // }
    // /deep/ thead {
    //   .el-table-column--selection {
    //     .cell {
    //       display: none;
    //     }
    //   }
    // }
    .screenTop {
      background: $stable;
      padding: $box-inner-gap;
      .el-form-item {
        margin:0;
      }
    }
    .tableTop {
        width: 100%;
        margin-top: $box-outer-gap;
        padding: $box-inner-gap;
        background: $stable;
        .stick {
            width: 2px;
            height: 13px;
            display: inline-block;
            background: #7BF8FA;
        }
    }
    .detailDialog {
      .initMsg {
        width: 100%;
        height: 94px;
        color:#fff;
      }
      /deep/ .el-divider--horizontal {
        margin: 0;
      }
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
      .protectDevice {
        color: #fff;
      }
      .title {
          color:#fff;
          font-weight: 800;
          font-size: $font-size-small;
          margin: 5px 0px;
      }
      /deep/ .el-table__expand-icon > .el-icon {
        color: $textColor;
      }
    }

    .maintainTable {
        width:100%;
        background: $stable;
        padding: $box-inner-gap;
        padding-top: 0;
      .option-btn{
        margin-left: 10px;
      }
    }
    .right {
        float: right;
        margin-left: 10px;
    }
}
</style>
