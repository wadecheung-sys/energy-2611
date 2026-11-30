<!-- 维修工单 -->
<template>
    <div class="protectWorkorder" v-loading="loadLock"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)">
                <div class="form-box">
                  <el-form :inline="true">
                      <el-form-item label="任务状态：">
                          <el-select v-model="initFrom.status" placeholder="请选择任务状态">
                              <el-option v-for="item in statusArr" :key="item.status" :label="item.status_name" :value="item.status"></el-option>
                          </el-select>
                      </el-form-item>
                      <el-form-item label="紧急程度：">
                          <el-select v-model="initFrom.urgency" placeholder="请选择任务状态">
                              <el-option v-for="item in urgency" :label="item" :value="item"></el-option>
                          </el-select>
                      </el-form-item>
                      <el-form-item label="维修工单编号：">
                          <el-input v-model="initFrom.repair_number" placeholder="请输入维修工单编号"></el-input>
                      </el-form-item>
                      <el-form-item label="维修人：">
                          <el-input v-model="initFrom.repair_user" placeholder="请输入负责人"></el-input>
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
                            <span class="box-title">维修工单列表</span>
                        </el-col>
                        <el-col :span="20">
                            <div>
                                <el-button @click="allotWork" class="right" type="primary">分配人员</el-button>
                                <el-button @click="printData" class="right" type="primary">打印</el-button>
                                <el-button @click="addWorkoder" class="right" type="primary">新增</el-button>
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
                        max-height="658"
                        @selection-change="handleSelectionChange">
                        <el-table-column type="selection" width="45"></el-table-column>
                        <el-table-column prop="row_no" label="序号" width="55"></el-table-column>
                        <el-table-column prop="repair_number"  label="维修单编号"></el-table-column>
                        <el-table-column prop="device_number" show-overflow-tooltip label="设备编号"></el-table-column>
                        <el-table-column prop="device_name"  label="设备名称"></el-table-column>
                        <el-table-column prop="install_position"  label="设备位置" show-overflow-tooltip width="200"></el-table-column>
                        <el-table-column prop="mal_describe"  label="故障描述" show-overflow-tooltip width="200"></el-table-column>
                        <el-table-column prop="urgency"  label="紧急程度" width="100"></el-table-column>
                        <el-table-column prop="report_time"  label="故障报修时间" width="150"></el-table-column>
                        <el-table-column prop="assign_time"  label="派工时间" width="150"></el-table-column>
                        <el-table-column prop="repair_time"  label="维修完成时间" width="150"></el-table-column>
                        <el-table-column prop="repair_user"  label="维修人"></el-table-column>
                        <el-table-column width="90px" prop="status_name"  label="任务状态"></el-table-column>
                        <el-table-column prop="task_number" width="120px" label="操作">
                          <template slot-scope="props">
                              <el-link @click="handelLookDetail(props.row.repair_id, props.row.status)" type="primary">查看</el-link>
                              <el-link v-if="props.row.status == 1 || props.row.status == 2 || props.row.status == 3 || props.row.status == 5" @click="handelCancelDetail(props.row.repair_id)" type="danger">取消</el-link>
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
            <!-- 新增维修工单 -->
                <el-dialog
                  width="40%"
                  title="新增维修工单"
                  :visible.sync="addWorkoderDialog"
                  class="workoderDialog gg-dialog"
                  append-to-body
                  :before-close='addWorkoderCancel'>
                    <div class="tableTop">
                        <el-row>
                            <el-col :span='3'>
                                <i class="stick"></i>
                                <span>故障设备</span>
                            </el-col>
                            <el-col :span="6">
                                <el-link class="addlink" @click="addDeviceBtn" type="primary">添加设备</el-link>
                            </el-col>
                        </el-row>
                    </div>
                    <div>
                        <el-table
                            :data="chooseDevice"
                            :border='true'
                            width="100%">
                            <el-table-column prop="device_number"  label="设备编号"></el-table-column>
                            <el-table-column prop="device_name"  label="设备名称"></el-table-column>
                            <el-table-column prop="device_model"  label="规格型号"></el-table-column>
                            <el-table-column prop="install_position"  label="设备位置"></el-table-column>
                        </el-table>
                    </div>
                    <div class="tableTop">
                        <i class="stick"></i>
                        <span>故障描述</span>
                    </div>
                    <div class="addSelect">
                        <span>紧急程度:</span>
                        <el-select v-model="addWorkoderUrgency" placeholder="请选择任务状态">
                            <el-option v-for="item in addUrgency" :label="item" :value="item"></el-option>
                        </el-select>
                    </div>
                    <div>
                        <el-form>
                            <el-form-item>
                                <el-input type="textarea" v-model="formData.describe"></el-input>
                            </el-form-item>
                            <el-upload
                                action="https://upload-z1.qiniup.com"
                                :data='uploadParams'
                                ref='upload'
                                list-type="picture-card"
                                :on-progress='handleProgress'
                                :on-success='handleSuccess'
                                :on-remove='handleRemove'
                                :multiple='false'
                                :before-upload='upFileBefore'
                                :file-list="currentKeyArr"
                                accept='.jpg,.png'>
                                <i class="el-icon-plus"></i>
                            </el-upload>
                        </el-form>
                    </div>
                    <span slot="footer" class="dialog-footer">
                        <el-button type="primary" @click="addWorkoderConfirm">确定报修</el-button>
                        <el-button @click="addWorkoderCancel">取 消</el-button>
                    </span>
                </el-dialog>
                <chooseDeviceModule :data='deviceList' @confirmDeviceDialog="confirmDeviceDialog" @closeDeviceDialog="closeDeviceDialog"></chooseDeviceModule>
            <!-- 分配人员 -->
                <el-dialog
                    title="分配负责人"
                    class="gg-dialog"
                    :visible.sync="dialogVisible"
                    width="50%">
                    <el-table
                        id="maintainList"
                        :data="allotTableData"
                        :border='true'
                        width="100%">
                        <el-table-column prop="device_number"  label="设备编号"></el-table-column>
                        <el-table-column prop="device_name"  label="设备名称"></el-table-column>
                        <el-table-column prop="install_position"  label="设备位置"></el-table-column>
                        <el-table-column prop="mal_describe"  label="故障描述"></el-table-column>
                        <el-table-column prop="urgency"  label="紧急程度"></el-table-column>
                        <el-table-column prop="report_time"  label="故障报修时间"></el-table-column>
                        <el-table-column label="分配" width="150px">
                            <template slot-scope="scope">
                                <el-select v-model="scope.row.repair_user" placeholder="请选择负责人">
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
            <!-- 详情弹窗 -->
                <el-dialog title="查看维修工单详情"
                    :visible.sync="detailDialog"
                    :close-on-press-escape="false"
                    :close-on-click-modal="false"
                    :show-close="false"
                    class="detailDialog gg-dialog"
                    width="45%">
                    <maintainDetail :detailId='detailId' :detailType='detailType' @currentdetailDialog='currentdetailDialog' @allocationSole='allocationSole'></maintainDetail>
                </el-dialog>
            <!-- 取消弹窗 -->
                <el-dialog title="取消工单"
                    :visible.sync="cancelDetailDialog"
                    :close-on-press-escape="false"
                    :close-on-click-modal="false"
                    :show-close="false"
                    class="detailDialog gg-dialog"
                    width="25%">
                    <el-input type="textarea" v-model="cancelText" placeholder="请输入取消的原因"></el-input>
                    <span slot="footer" class="dialog-footer">
                        <el-button @click="cancelCancel">取 消</el-button>
                        <el-button type="primary" @click="cancelConfirm">确 定</el-button>
                    </span>
                </el-dialog>
                <el-dialog
                  width="13%"
                  title="分配人员"
                  class="gg-dialog"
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

      </el-tabs>
    </div>
</template>

<script>
import emptyData from '@/pages/common/empty'
import maintainDetail from '@/components/device/protectWorkorderDetail';
import chooseDeviceModule from "@/components/device/chosenDeviceTemplate";
import {getQiNiuHost} from "@/utils/deviceTools.js"; //引入公共方法
export default {
  name: 'protectWorkorder',
  components: {
    maintainDetail,
    chooseDeviceModule,
    emptyData
  },
  data () {
    return {
      loadLock: false,
      requireForm: {
        pageNum: 0,
      },
      initFrom: { //实时筛选状态
        status: '', //状态id
        repair_user: '', //负责人
        repair_number: '', //维修编号
        pageSize: 15,
        pageNum: 1,
        urgency: '全部',
      },
      statusArr: [], //状态数组
      total: 0,
      tableData: [], //列表数据
      allotTableData: [], // 分配人员的table数据
      dialogVisible: false, //弹窗flag
      userArr: [], //分配任务用户的列表
      timerType: '', //类型
      selectArr: [], //table选中的数据
      detailDialog: false, //查看详情的dialog
      detailId: 0,
      detailType: 0,
      allocationSoleDialog: false, // 单一分配人员弹窗
      allocationSoleId: {}, //单一分配人员id
      urgency: ['全部','高', '中', '低'],
      addUrgency: ['高', '中', '低'],
      addWorkoderDialog: false, //新增维修工单的dialog
      addWorkoderUrgency: '中',
      chooseDevice: [], //选择设备
      deviceList: {//选择设备弹框数据
        dialogVisible: false,
        choseType: 'single',
        selectedRow: []
      },
      formData: {
        describe: '', //新增维修工单的描述
      },
      uploadParams: {}, //上传图片的参数
      currentKeyArr: [], //当前选择图片展示的数组
      cancelDetailId: 0, //取消的id
      cancelDetailDialog: false, //取消的弹窗
      cancelText: '', // 取消的描述
      printIds: [], // 需要 打印的id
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
    this.inquireWorkorder();
    this.getUserList();
  },
  methods: {
    inquireWorkorder () {
      this.requireForm = JSON.parse(JSON.stringify(this.initFrom));
      this.requireForm.pageNum = 1;
    },
    cancelConfirm () {
      this.$post('java', 'elcmMalfunctionRepair/revokeRepair', {
        repair_id: this.cancelDetailId,
        cancel_reason: this.cancelText
      }).then((res) => {
        if (res.status == 200) {
          this.$message.success(res.msg);
          this.cancelCancel();
          this.getRecordList();
        } else {
          this.$message.error(res.msg);
        }
      })
    },
    cancelCancel () { //取消的关闭键
      this.cancelText = '';
      this.cancelDetailDialog = false;
    },
    handelCancelDetail (id) { //取消的确定键
      this.cancelDetailId = id;
      this.cancelDetailDialog = true;
    },
    addWorkoderConfirm () { //增加维修工单---确定按钮
      if (this.chooseDevice.length > 0) {
        this.$post('java', 'elcmMalfunctionRepair/addRepair', {
          device_id: this.chooseDevice[0].device_id,
          urgency: this.addWorkoderUrgency,
          mal_describe: this.formData.describe,
          mal_url: this.formData.device_url,
        }).then((res) => {
          if (res.status == 200) {
            this.$message.success(res.msg);
            this.getRecordList();
            this.addWorkoderDialog = false;
            this.addWorkoderCancel();
          } else {
            this.$message.error(res.msg);
          }
        })
      } else {
        this.$message.error('请添加设备!')
      }

    },
    addWorkoderCancel () { //增加维修工单---取消按钮
      this.addWorkoderDialog = false;
      this.currentKeyArr = [];
      this.chooseDevice = [];
      this.formData.describe = '';
    },
    closeDeviceDialog () { //选择设备弹窗的取消按钮
      this.deviceList.dialogVisible = false;
    },
    confirmDeviceDialog (dialogObj) { //选择设备弹窗的确定按钮
      this.chooseDevice = dialogObj.selectedData;
      this.deviceList.selectedRow = dialogObj.selectedData;
      this.closeDeviceDialog();
    },
    addDeviceBtn () { //点击添加设备
      this.deviceList.dialogVisible = true;
    },
    addWorkoder () { //新增的按钮
      this.addWorkoderDialog = true;
      this.uploadData();
    },
    allocationSoleConfirm () { //单一分配人员
      this.$post('java', 'elcmMalfunctionRepair/assignUser', {'json' : JSON.stringify([this.allocationSoleId])}).then((res) => {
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
        return item.repair_id;
      });
    },
    allotConfirm () { //分配弹窗 确定
      if (this.filterArrTouser(this.allotTableData)) {
        let afterArr = [];
        afterArr = this.allotTableData.map((item) => {
          let obj = {};
          obj.repair_id = item.repair_id;
          obj.user_id = item.repair_user;
          return obj
        })
        this.$post('java', 'elcmMalfunctionRepair/assignUser', {'json' : JSON.stringify(afterArr)}).then((res) => {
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
        if (!arr[i].repair_user) {
          this.$message.error(`维修负责人不能为空`);
          return false;
        }
      }
      return true;
    },
    allotWork () { //分配人员
      if (this.selectArr.length > 0) {
        if (this.filterArr(this.selectArr)) {
          this.dialogVisible = true;
          this.allotTableData = JSON.parse(JSON.stringify(this.selectArr));
        }
      } else {
        this.$message.error('请至少选择一条维修工单记录');
      }

    },
    printData () { // 打印
      let $this = this;
      if(this.printIds.length == 0){
        this.$message({
          message: "请至少选择一条维修工单进行打印！",
          type: 'warning'
        });
        return;
      }
      let selectedIds = this.printIds.toString();
      let routeData = this.$router.resolve({
        path: '/myProtectWorkorderDetailPrint',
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
      this.$post('java', 'elcmMalfunctionRepair/getRepairList', this.requireForm).then((res) => {
        this.tableData = res.data.repairList;
        this.total = res.data.total;
      })
    },
    getTaskStatus () { //获取状态
      this.$post('java', 'elcmMalfunctionRepair/getRepairStatus').then((res) => {
        this.statusArr = res.data;
        this.initFrom.status = this.statusArr[0].status;
        this.inquireWorkorder();
      })
    },
    getCurrentKeyArrToString () { //给图片路径转成字符串传给后台
      let keyArr = [];
      keyArr.push(this.currentKeyArr.map((item) => {
        return item.url
      }))
      this.formData.device_url = keyArr.toString();
    },
    uploadData () { //文件先上传到七牛云 这里获取token
      this.$post('java', 'qiniu/getUpToken').then((res) => {
        this.uploadParams.token = res.data.upToken;
      })
    },
    upFileBefore (file) { //上传之前做一个筛选
      if (file.size / 1024 / 1024 > 2) {
        this.$message.error('文件不能大约2MB');
        //这里还可以判断是否有重名文件，如果有也可以用下面的方法禁止出现在文件列表中
        this.$refs['upload'].uploadFiles.splice(this.$refs.upload.uploadFiles.length - 1, 1)
      }
    },
    handleRemove (file, list) { //删除图片
      this.currentKeyArr = list;
      this.getCurrentKeyArrToString();
    },
    handleSuccess (req, file, list) { // 上传成功了 就给他的key加到数组里
      let fileUrl = getQiNiuHost() + req.key;
      this.currentKeyArr.push({name: file.name, url: fileUrl});
      this.getCurrentKeyArrToString();
    },
    handleProgress (req, file, list) { //文件上传时
      var timestamp = Date.parse(new Date());
      let fileName = file.name.replace(/&/g, "").replace(/,/g, "");
      this.uploadParams.key = fileName + timestamp;
    }
  }
}
</script>

<style lang='scss' scoped>
.protectWorkorder {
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
      height: 695px;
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
    .demonstration {
        color: #fff;
    }
    .right {
      float: right;
      margin-left: 10px;
    }
}
.el-dialog__wrapper {
  .tableTop {
    width: 100%;
    padding: 10px 10px 10px 0;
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
    .addlink {
      margin-bottom: 5px;
    }
  }
  .addSelect {
    margin-bottom: 13px;
  }
}

</style>

<style lang='scss'>
    .workoderDialog{
      .el-form{
        .el-upload {
          width: 100px;
          height: 100px;
          position: relative;
          .el-icon-plus {
            position: absolute;
            top: 38%;
            left: 36%;
          }
        }
        .el-upload-list--picture-card .el-upload-list__item {
          width: 100px;
          height: 100px;
        }
      }
    }

</style>
