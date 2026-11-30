<template>
    <div class="myProtectWorkorder">
        <el-form :inline="true" class="form-box">
                    <el-form-item class="myTabs">
                      <span :class="myTabsFlag=='backlog'?'':'checkedTab'" @click="tabCheckout('backlog')">待办</span>
                      <span :class="myTabsFlag=='backlog'?'checkedTab':''" @click="tabCheckout('haveDone')">已办</span>
                    </el-form-item>
                    <el-form-item label="任务状态：">
                        <el-select v-model="myStatusId"><el-option v-for="(item, index) in myStatusArr" :key="index" :value="item.status" :label="item.status_name" ></el-option></el-select>
                    </el-form-item>
                    <el-form-item>
                      <el-input v-model="recordNumber" placeholder="请输入维修单编号搜索"></el-input>
                    </el-form-item>
                    <el-form-item>
                      <el-button @click="query" type="primary">查询</el-button>
                    </el-form-item>
              </el-form>
              <div class="tableTop">
                    <el-row>
                        <el-col :span="6">
                            <i class="stick"></i>
                            <span class="box-title">我的工单列表</span>
                        </el-col>
                        <el-col :span="18">
                            <el-button @click="myPrintData" class="right" type="primary">打印</el-button>
                        </el-col>
                    </el-row>
                </div>
                 <div class="maintainTable">
                    <el-table
                        id="mymaintainList"
                        :data="myTableData"
                        :border='true'
                        width="100%"
                        @selection-change="handleSelectionChange">
                        <el-table-column type="selection" width="45"></el-table-column>
                        <el-table-column prop="row_no" label="序号" width="55"></el-table-column>
                        <el-table-column prop="repair_number"  label="维修单编号" show-overflow-tooltip></el-table-column>
                        <el-table-column prop="device_number"  label="设备编号" show-overflow-tooltip></el-table-column>
                        <el-table-column prop="device_name"  label="设备名称"></el-table-column>
                        <el-table-column prop="install_position"  label="设备位置" show-overflow-tooltip width="160"></el-table-column>
                        <el-table-column prop="mal_describe"  label="故障描述" show-overflow-tooltip width="160"></el-table-column>
                        <el-table-column prop="urgency"  label="紧急程度" width="100"></el-table-column>
                        <el-table-column prop="report_time"  label="故障报修时间" width="150"></el-table-column>
                        <el-table-column prop="assign_time"  label="派工时间" width="150"></el-table-column>
                        <el-table-column prop="repair_time"  label="维修完成时间" width="150"></el-table-column>
                        <el-table-column prop="repair_user"  label="维修人" show-overflow-tooltip width="120"></el-table-column>
                        <el-table-column width="90px" prop="status_name"  label="任务状态"></el-table-column>
                        <el-table-column prop="task_number" width="190px" label="操作">
                          <template slot-scope="props">
                              <el-link @click="openMyDetail(props.row.repair_id, props.row.status)" type="primary">查看</el-link>
                              <el-link v-if="props.row.status != 7 && props.row.status != 4 && props.row.status != 6 && props.row.status == 2" @click="tillConfirm(props.row.repair_id, 'take')" type="primary">接单</el-link>
                              <el-link v-if="props.row.status != 7 && props.row.status != 4 && props.row.status != 6 && (props.row.status == 3 || props.row.status == 5)" @click="releaseTill(props.row.user_id, props.row.repair_id)" type="primary">转派</el-link>
                              <el-link v-if="props.row.status != 7 && props.row.status != 4 && props.row.status != 6 && (props.row.status == 3 || props.row.status == 5)" @click="applyForPartBtn(props.row.repair_number)" type="primary">申请</el-link>
                              <el-link v-if="props.row.status != 7 && props.row.status != 4 && props.row.status != 6 " @click="tillConfirm(props.row.repair_id, 'quit')" type="primary">退单</el-link>
                          </template>
                        </el-table-column>
                        <div slot="empty"><empty-data></empty-data></div><!-- 数据为空时展示的组件 -->
                    </el-table>
                  <!-- 分页器 -->
                      <el-pagination
                        background
                        layout="prev, pager, next"
                        :page-size='mypageSize'
                        :total='mytotal'
                        :current-page="requireMypageNum"
                        @current-change='myPageChange'>
                      </el-pagination>
                 </div>
                 <!-- 详情弹窗 -->
                <el-dialog title="查看维修工单"
                    :visible.sync="mydetailDialog"
                    :close-on-press-escape="false"
                    :close-on-click-modal="false"
                    :show-close="false"
                    class="detailDialog gg-dialog"
                    width="45%">
                    <myDetail :mydetailId='mydetailId' :mydetailType='mydetailType' @mycurrentdetailDialog='mycurrentdetailDialog' @takeBill='tillConfirm' @getMyRecordList='getMyRecordList'></myDetail>
                </el-dialog>
                <!-- 转派工单弹窗 -->
                <el-dialog title="转派工单"
                    :visible.sync="resaleTillDialog"
                    :close-on-press-escape="false"
                    :close-on-click-modal="false"
                    :show-close="false"
                    class="detailDialog gg-dialog"
                    width="13%">
                    <div>
                      <el-select v-model="resaleTillId" placeholder="选择转派人">
                        <el-option v-for="item in noOwnUserArr" :key="item.user_id" :label="item.user_name" :value="item.user_id"></el-option>
                    </el-select>
                    </div>
                    <span slot="footer" class="dialog-footer">
                        <el-button @click="resaleTillDialog = false">取 消</el-button>
                        <el-button type="primary" @click="resaleTillConfirm">确 定</el-button>
                    </span>
                </el-dialog>
                <!-- 申请备件弹窗 -->
                <el-dialog title="申请备件"
                    :visible.sync="applyForPartDialog"
                    :close-on-press-escape="false"
                    :close-on-click-modal="false"
                    :show-close="false"
                    class="detailDialog gg-dialog"
                    width="45%">
                    <applyForPart :typeId='1' :applyNumber='applyNumber' @applyForPartDialogClose='applyForPartDialogClose'></applyForPart>
                </el-dialog>
    </div>
</template>

<script>
import emptyData from '@/pages/common/empty';
import myDetail from '@/components/device/myprotectWorkorderDetail';
import applyForPart from '@/components/device/applyForPart';
export default {
  name: 'myProtectWorkorder',
  components: {
    emptyData,
    myDetail,
    applyForPart
  },
  watch: {
    'myTabsFlag': {
      deep: true,
      immediate: true,
      handler: function (val) {
        if (val == 'backlog') {
          this.myIsagree = 0;
        } else {
          this.myIsagree = 1;
        }
        this.getMyTaskStatus();
        this.query();
      }
    },
    'requireMypageNum': {
      deep: true,
      immediate: true,
      handler: function () {
        this.getMyRecordList();
      }
    },
  },
  data () {
    return {
      // 我的工单数据
      myIsagree: 0, //代办状态
      myTabsFlag: 'backlog', //代办已办的tab
      myStatusArr: [], //我的工单---状态列表
      myStatusId: 0,
      recordNumber: '', // 搜索框编号
      myTableData: [], //我的工单列表
      mypageNum: 1, //页码
      mypageSize: 18, //每页数量
      mytotal: 0, //总数量
      mydetailDialog: false,
      mydetailId: 0, //我的工单---详情弹窗id
      mydetailType: 0, //我的工单---详情弹窗
      tillHandleTitle: '', //我的工单--接单/退单弹窗标题
      tillHandle: false, //我的工单--接单/退单弹窗
      tillId: 0, //我的工单--接单/退单需要的id
      tillType: '', //我的工单--判断接单还是退单
      resaleTillDialog: false, //转派工单
      resaleTillId: '', //转派工单的id
      resaleTillRecordId: 0, //工单aid
      applyForPartDialog: false, //申请备件dialog
      applyNumber: '',
      userArr: [], //分配任务用户的列表
      noOwnUserArr: [], //没有用户自己的列表
      requireRecordNumber: '',
      requireMyStatusId: 0,
      requireMypageNum: 1,
      selectArr: [], //我的工单列表__选中的
    }
  },
  methods: {
    query () {
      this.inquireWorkorder();
    },
    inquireWorkorder () {
      this.requireRecordNumber = this.recordNumber;
      this.requireMyStatusId = this.myStatusId;
      this.requireMypageNum = 1;
      this.getMyRecordList();
    },
    getnoOwnUserList () { //获取用户
      this.$post('java', 'webCommon/getUserList', {remove_self: 1}).then((res) => {
        this.noOwnUserArr = res.data;
      })
    },
    getUserList () { //获取用户
      this.$post('java', 'webCommon/getUserList').then((res) => {
        this.userArr = res.data;
      })
    },
    handleSelectionChange (val) { //获取table选中的数据
      this.selectArr = val.map((item) => {
        return item.repair_id;
      });
    },
    myPrintData () { //打印
      let $this = this;
      if(this.selectArr.length == 0){
        this.$message({
          message: "请至少选择一条维修工单进行打印！",
          type: 'warning'
        });
        return;
      }
      let selectedIds = this.selectArr.toString();
      let routeData = this.$router.resolve({
        path: '/myProtectWorkorderDetailPrint',
        query: {
          selectedIds: selectedIds
        }
      });
      window.open(routeData.href, '_blank');
    },
    tillConfirm (id, type) { //接单弹窗的确定按钮
      let postUrl = '';
      let postTitle = '';
      if (type === 'take') {
        postUrl = 'elcmMalfunctionRepair/receiveRepair';
        postTitle = '确定接单吗?'
      } else {
        postUrl = 'elcmMalfunctionRepair/chargeback';
        postTitle = '确定退单吗?'
      }
      this.$confirm(postTitle, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        customClass:'gg-dialog',//classname
      }).then(() => {
        this.$post('java', postUrl, {
          repair_id: id
        }).then((res) => {
          if (res.status == 200) {
            this.$message.success(res.msg);
            this.tillHandle = false;
            this.mydetailDialog = false;
            this.getMyRecordList();
          } else {
            this.$message.error(res.msg);
          }
        })
      })
    },
    applyForPartDialogClose (val) {
      this.applyForPartDialog = val;
    },
    applyForPartBtn (num) { //申请备件弹窗
      this.applyForPartDialog = true;
      this.applyNumber = num;
    },
    resaleTillConfirm () { //转派工单
      this.$post('java', 'elcmMalfunctionRepair/transfer', {
        repair_id: this.resaleTillRecordId,
        repair_user: this.resaleTillId
      }).then((res) => {
        if (res.status === 200) {
          this.$message.success(res.msg);
          this.getMyRecordList();
          this.resaleTillDialog = false;
        } else {
          this.$message.error(res.msg)
        }
      })
    },
    releaseTill (id, recordId) {
      this.resaleTillDialog = true;
      this.resaleTillRecordId = recordId;
      this.getnoOwnUserList();
    },
    mycurrentdetailDialog (val) { //调整dialog的展示与否
      this.mydetailDialog = val;
      this.mydetailId = 0;
    },
    openMyDetail (id, type) { //打开我的工单详情
      this.mydetailDialog = true;
      this.mydetailId = id;
      this.mydetailType = type;
    },
    myPageChange (val) {
      this.requireMypageNum = val;
    },
    getMyRecordList () { //获取我的工单列表
      this.$post('java', 'elcmMalfunctionRepair/getMyRepairList', {
        is_complete: this.myIsagree,
        status: this.requireMyStatusId,
        repair_number: this.requireRecordNumber,
        pageNum: this.requireMypageNum,
        pageSize: this.mypageSize
      }).then((res) => {
        this.myTableData = res.data.repairList;
        this.mytotal = res.data.total;
      })
    },
    getMyTaskStatus () { //我的工单---任务状态
      this.$post('java', 'elcmMalfunctionRepair/getRepairStatus', {
        is_agree: this.myIsagree
      }).then((res) => {
        this.myStatusArr = res.data;
        this.myStatusId = res.data[0].status;
        this.inquireWorkorder()
      })
    },
    tabCheckout (val) { //当代办已办变化时
      this.myTabsFlag = val;
    },
  }
}
</script>

<style lang="scss" scoped>
.myProtectWorkorder {
    color: #fff;
    width: 100%;
    font-size: $font-size-small;
    // .el-tabs__nav-wrap {
    //     top: 0;
    //     left: -22.5%;
    // }
    .form-box {
      background: $stable;
      padding: $box-inner-gap;
      .el-form-item {
        margin: 0;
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
    .demonstration {
        color: #fff;
    }
    .right {
      float: right;
      margin-left: 10px;
    }
}
</style>
