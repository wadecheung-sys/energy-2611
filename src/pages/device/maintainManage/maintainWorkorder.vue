<!-- 维护保养工单 -->
<template>
    <div class="maintainWorkorder" v-loading="loadLock"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)">
                <div class="form-wrap">
                  <el-form :inline="true">
                      <el-form-item label="维保工单编号：">
                          <el-input v-model="initFrom.record_number" placeholder="请输入维保工单编号"></el-input>
                      </el-form-item>
                      <el-form-item label="负责人：">
                          <el-input v-model="initFrom.name" placeholder="请输入负责人"></el-input>
                      </el-form-item>
                      <el-form-item label="任务状态：">
                          <el-select v-model="initFrom.status" placeholder="请选择任务状态">
                              <el-option v-for="item in statusArr" :key="item.status" :label="item.status_name" :value="item.status"></el-option>
                          </el-select>
                      </el-form-item>
                      <el-form-item label="设备编号：">
                          <el-input v-model="initFrom.device_number" placeholder="请输入设备编号"></el-input>
                      </el-form-item>
                      <el-form-item label="设备名称：">
                          <el-input v-model="initFrom.device_name" placeholder="请输入设备名称"></el-input>
                      </el-form-item>
                      <el-form-item>
                          <el-button @click="inquireWorkorder" type="primary">查询</el-button>
                      </el-form-item>
                  </el-form>
                </div>
                <div class="tableTop">
                    <el-row>
                        <el-col :span="4">
                            <i class="stick"></i>
                            <span class="box-title">保养工单列表</span>
                        </el-col>
                        <el-col :span="20">
                            <div>
                                <el-button @click="adjustTimer('设置提醒')" class="right" type="primary">设置提醒</el-button>
                                <el-button @click="allotWork" class="right" type="primary">分配人员</el-button>
                                <el-button @click="adjustTimer('调整保养时间')" class="right" type="primary">调整保养时间</el-button>
                                <el-button @click="printData" class="right" type="primary">打印</el-button>
                            </div>
                        </el-col>
                    </el-row>
                </div>
                <div class="maintainTable">
                    <el-table
                        id="maintainList"
                        :data="tableData"
                        :border='true'
                        width="100%"
                        @selection-change="handleSelectionChange">
                        <el-table-column type="selection" width="45"></el-table-column>
                        <el-table-column prop="row_no" label="序号" width="55"></el-table-column>
                        <el-table-column prop="record_number"  label="维保工单编号"></el-table-column>
                        <el-table-column prop="task_name"  label="维保计划名称" show-overflow-tooltip></el-table-column>
                        <el-table-column prop="device_number"  label="设备编号"></el-table-column>
                        <el-table-column prop="device_name"  label="设备名称"></el-table-column>
                        <el-table-column prop="install_position"  label="设备位置" show-overflow-tooltip></el-table-column>
                        <el-table-column prop="maintain_parts"  label="保养部位"></el-table-column>
                        <el-table-column prop="remind_time"  label="提醒时间" width="150"></el-table-column>
                        <el-table-column prop="plan_start_time"  label="计划维保日期" width="150"></el-table-column>
                        <el-table-column prop="complete_time"  label="实际完成时间" width="150"></el-table-column>
                        <el-table-column prop="user_name"  label="负责人"></el-table-column>
                        <el-table-column width="90px" prop="status_name"  label="任务状态"></el-table-column>
                        <el-table-column prop="task_number" width="65px" label="操作">
                          <template slot-scope="props">
                              <el-link @click="handelLookDetail(props.row.record_id, props.row.status)" type="primary">查看</el-link>
                          </template>
                        </el-table-column>
                        <div slot="empty"><empty-data></empty-data></div><!-- 数据为空时展示的组件 -->
                    </el-table>
                    <!-- 分页器 -->
                    <el-pagination
                      background
                      layout="prev, pager, next"
                      :page-size='initFrom.pageSize'
                      :total='total'
                      :current-page="requireForm.pageNum"
                      @current-change='pageChange'>
                    </el-pagination>
                </div>
            <!-- 分配人员 -->
                <el-dialog
                    class="gg-dialog"
                    title="分配负责人"
                    :visible.sync="dialogVisible"
                    width="50%">
                    <el-table
                        id="maintainList"
                        :data="allotTableData"
                        :border='true'
                        width="100%">
                        <el-table-column prop="device_type_name" label="类型"></el-table-column>
                        <el-table-column prop="device_number"  label="设备编号"></el-table-column>
                        <el-table-column prop="device_name"  label="设备名称"></el-table-column>
                        <el-table-column prop="install_position"  label="设备位置"></el-table-column>
                        <el-table-column prop="maintain_parts"  label="保养部位"></el-table-column>
                        <el-table-column prop="maintain_intervals"  label="保养周期"></el-table-column>
                        <el-table-column label="分配" width="150px">
                            <template slot-scope="scope">
                                <el-select v-model="scope.row.user_id" placeholder="请选择负责人">
                                    <el-option v-for="item in userArr" :key="item.user_id" :label="item.user_name" :value="item.user_id"></el-option>
                                </el-select>
                            </template>
                        </el-table-column>
                        <div slot="empty"><empty-data></empty-data></div><!-- 数据为空时展示的组件 -->
                    </el-table>
                    <span slot="footer" class="dialog-footer">
                        <el-button @click="allotCancel">取 消</el-button>
                        <el-button type="primary" @click="allotConfirm">确 定</el-button>
                    </span>
                </el-dialog>
            <!-- 保养时间/提醒时间 弹窗 -->
                <el-dialog
                    class="gg-dialog"
                    :title="timerTitle"
                    :visible.sync="timerDialog"
                    :before-close="timerDialogCancel"
                    width="20%">
                    <div class="block">
                        <span>将时间调节至</span>
                        <el-date-picker
                            v-if="timerType === '设置提醒'"
                            v-model="timer"
                            type="date"
                            format="yyyy-MM-dd"
                            value-format="yyyy-MM-dd"
                            placeholder="选择日期时间">
                        </el-date-picker>
                        <el-date-picker
                            v-else
                            v-model="dater"
                            type="date"
                            format="yyyy-MM-dd"
                            value-format="yyyy-MM-dd"
                            placeholder="选择日期时间">
                        </el-date-picker>
                    </div>
                    <span slot="footer" class="dialog-footer">
                        <el-button @click="timerDialogCancel">取 消</el-button>
                        <el-button type="primary" @click="timerDialogConfirm">确 定</el-button>
                    </span>
                </el-dialog>
              <!-- 详情弹窗 -->
                <el-dialog title="查看维保工单详情"
                    :visible.sync="detailDialog"
                    :close-on-press-escape="false"
                    :close-on-click-modal="false"
                    :show-close="false"
                    class="detailDialog gg-dialog"
                    width="45%">
                    <maintainDetail :detailId='detailId' :detailType='detailType' @currentdetailDialog='currentdetailDialog' @allocationSole='allocationSole'></maintainDetail>
                </el-dialog>
                <el-dialog
                  class="gg-dialog"
                  width="13%"
                  title="分配人员"
                  :visible.sync="allocationSoleDialog"
                  append-to-body>
                  <el-select v-model="allocationSoleId.user_id" placeholder="请选择负责人">
                      <el-option v-for="item in userArr" :key="item.user_id" :label="item.user_name" :value="item.user_id"></el-option>
                  </el-select>
                  <span slot="footer" class="dialog-footer">
                        <el-button @click="allocationSoleDialog = false">取 消</el-button>
                        <el-button type="primary" @click="allocationSoleConfirm">确 定</el-button>
                    </span>
                </el-dialog>
            </el-tab-pane>

      </el-tabs>
    </div>
</template>

<script>
import emptyData from '@/pages/common/empty';
import maintainDetail from '@/components/device/maintainWorkorderDetail';
import applyForPart from '@/components/device/applyForPart';
export default {
  name: 'maintainWorkorder',
  components: {
    emptyData,
    maintainDetail,
    applyForPart
  },
  data () {
    return {
      loadLock: false,
      requireForm: {
        pageNum: 0,
      },
      initFrom: {
        status: '', //状态id
        name: '', //负责人
        record_number: '', //维保编号
        device_number: '', //设备编号
        device_name: '', //设备名称
        pageSize: 18,
        pageNum: 1,
      },
      statusArr: [], //状态数组
      total: 0,
      tableData: [], //列表数据
      allotTableData: [], // 分配人员的table数据
      dialogVisible: false, //弹窗flag
      userArr: [], //分配任务用户的列表
      timerDialog: false, //保养时间/提醒时间 弹窗
      timerTitle: '', //保养时间/提醒时间 弹窗的标题
      timer: '2020-01-01 12:00:05', //时间日期选择器的val
      dater: '2020-01-01',
      timerType: '', //类型
      selectArr: [], //table选中的数据
      detailDialog: false, //查看详情的dialog
      detailId: 0,
      detailType: 0,
      allocationSoleDialog: false, // 单一分配人员弹窗
      allocationSoleId: 0, //单一分配人员id
      printIds: [], //打印id
    }
  },
  watch: {
    'requireForm.pageNum': {
      deep: true,
      handler: function () {
        this.getRecordList();
      }
    },
  },
  mounted () {
    this.getTaskStatus();
    this.getUserList();
    this.inquireWorkorder();
  },
  methods: {
    inquireWorkorder () {
      this.requireForm = JSON.parse(JSON.stringify(this.initFrom));
      this.requireForm.pageNum = 1;
    },
    allocationSoleConfirm () { //单一分配人员
      this.$post('java', 'elcmTask/assignUser', {'json' : JSON.stringify([this.allocationSoleId])}).then((res) => {
        if (res.status === 200) {
          this.$message.success(res.msg);
          this.allocationSoleDialog = false;
          this.detailDialog = false;
          this.detailId = 0;
          this.getRecordList();
        } else {
          this.$message.error(res.msg);
        }
      })
    },
    allocationSole (val) {
      this.getUserList();
      this.allocationSoleId = val;
      this.allocationSoleDialog = true;
    },
    currentdetailDialog (val) { //调整dialog的展示与否
      this.detailDialog = val;
      this.detailId = 0;
    },
    handelLookDetail (id, type) { //查看详情弹窗
      this.detailDialog = true;
      this.detailId = id;
      this.detailType = type;
    },
    handleSelectionChange (val) { //获取table选中的数据
      this.selectArr = val;
      this.printIds = val.map((item) => {
        return item.record_id;
      });
    },
    timerDialogConfirm () { //时间弹窗确定按钮
      if (this.timer || this.dater) {
        let newArr = this.selectArr.map((item) => {
          return item.record_id
        })
        if (this.timerType === '设置提醒') {
          this.$post('java', 'elcmTask/assignRemindTime', {
            remind_time: this.timer,
            record_ids: newArr.join(',')
          }).then((res) => {
            if (res.status == 200) {
              this.$message.success(res.msg);
              this.timerDialog = false;
              this.getRecordList();
            } else {
              this.$message.error(res.msg);
            }
          })
        } else {
          this.$post('java', 'elcmTask/updateStartTime', {
            start_time: this.dater,
            record_ids: newArr.join(',')
          }).then((res) => {
            if (res.status == 200) {
              this.$message.success(res.msg);
              this.timerDialog = false;
              this.getRecordList();
            } else {
              this.$message.error(res.msg);
            }
          })
        }
      } else {
        this.$message.error('请选择必填项');
      }
    },
    timerDialogCancel () { //时间弹窗取消按钮
      this.timerDialog = false;
    },
    adjustTimer (type) { //调整保养时间
      if (this.selectArr.length < 1) {
        this.$message.error(`至少选择一条需要${type}的工单`);
      } else {
        this.timerType = type;
        this.timerDialog = true;
        this.timer = '';
        this.dater = '';
        this.timerTitle = type;
      }
    },
    filterArr (arr) { //当前数组有没有非待派单状态的
      for (let i = 0 ; i < arr.length ; i++) {
        if (arr[i].status !== 1) {
          this.$message.error(`非待派单状态记录不能进行分配人员操作`);
          return false;
        }
      }
      return true;
    },
    filterArrTouser (arr) {
      for (let i = 0 ; i < arr.length ; i++) {
        if (!arr[i].user_id) {
          this.$message.error(`负责人不能为空`);
          return false;
        }
      }
      return true;
    },
    allotConfirm () { //分配弹窗 确定
      if (this.filterArrTouser(this.allotTableData)) {
        let afterArr = [];
        afterArr = this.allotTableData.map((item) => {
          let obj = {};
          obj.record_id = item.record_id;
          obj.user_id = item.user_id;
          return obj
        })
        this.$post('java', 'elcmTask/assignUser', {'json' : JSON.stringify(afterArr)}).then((res) => {
          if (res.status === 200) {
            this.$message.success(res.msg);
            this.dialogVisible = false;
            this.getRecordList();
          } else {
            this.$message.error(res.msg);
          }
        })
      }

    },
    allotCancel () { //分配弹窗 取消
      this.dialogVisible = false;
    },
    getUserList () { //获取用户
      this.$post('java', 'webCommon/getUserList').then((res) => {
        this.userArr = res.data;
      })
    },
    allotWork () { //分配人员
      if (this.selectArr.length > 0) {
        if (this.filterArr(this.selectArr)) {
          this.dialogVisible = true;
          this.allotTableData = JSON.parse(JSON.stringify(this.selectArr));
        }
      } else {
        this.$message.error('请至少选择一条维保工单记录');
      }
    },
    printData () { // 打印
      let $this = this;
      if(this.printIds.length == 0){
        this.$message({
          message: "请至少选择一条维保工单进行打印！",
          type: 'warning'
        });
        return;
      }
      let selectedIds = this.printIds.toString();
      let routeData = this.$router.resolve({
        path: '/maintainDetainPrint',
        query: {
          selectedIds: selectedIds
        }
      });
      window.open(routeData.href, '_blank');
    },
    pageChange (val) { //页码改变
      this.requireForm.pageNum = val;
    },
    getRecordList () { //获取列表
      this.$post('java', 'elcmTask/getRecordList', this.requireForm).then((res) => {
        this.tableData = res.data.recordList;
        this.total = res.data.total;
      })
    },
    getTaskStatus () { //获取状态
      this.$post('java', 'elcmTask/getRecordStatus').then((res) => {
        this.statusArr = res.data;
        this.initFrom.status = this.statusArr[0].status;
      })
    },
  }
}
</script>

<style lang='scss' scoped>
.maintainWorkorder {
    width: 100%;
    font-size: $font-size-small;
    color: #fff;
    // .el-tabs__nav-wrap {
    //     top: 0;
    //     left: -22.5%;
    // }
    .form-wrap {
      background: $stable;
      .el-form-item {
        margin: 0;
        padding: $box-inner-gap;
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
        .right {
            float: right;
            margin-left: 10px;
        }
    }
    .maintainTable {
      width:100%;
      background: $stable;
      padding: $box-inner-gap;
      padding-top: 0;
    }
    .myTabs {
      span {
        width:60px;
        height: 32px;
        line-height: 32px;
        border-radius: 10% 10% 0 0;
        display: inline-block;
        background: $positive;
        text-align: center;
        cursor: pointer;
      }
      .checkedTab {
        background: #cecece;
      }
    }
    .magnifyBtn {
      height: 32px;
    }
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
    .right {
      float: right;
      margin-left: 10px;
    }
}
</style>
