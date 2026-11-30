<!-- 故障报修 -->
<template>
  <div class="device-spareParts-In" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline" class="form-box">
        <el-form-item label="状态：">
          <el-select v-model="formInline.status" placeholder="请选择">
            <el-option key="0" label="全部" value="0"></el-option>
            <el-option
              v-for="item in staticTypes.status"
              :key="item.status"
              :label="item.status_name"
              :value="item.status">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="紧急程度：">
          <el-select v-model="formInline.urgency" placeholder="请选择">
            <el-option key="0" label="全部" value=""></el-option>
            <el-option key="1" label="高" value="高"></el-option>
            <el-option key="2" label="中" value="中"></el-option>
            <el-option key="3" label="低" value="低"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="报修单编号：">
          <el-input v-model="formInline.malfunction_number" placeholder="请输入报修单编号" clearable></el-input>
        </el-form-item>
        <el-form-item label="报修人：">
          <el-input v-model="formInline.report_user" placeholder="请输入报修人名称" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="search" type="primary">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-warp">
      <el-row>
        <el-col :span="8">
          <div class="top-title">
            <el-divider direction="vertical"></el-divider>
            <span class="top-breadcrumb box-title">故障报修列表</span>
          </div>
        </el-col>
        <el-col :span="16">
          <div class="top-bar">
            <el-button type="primary" class="right" :disabled="loadLock" @click="handelAdd">新增
            </el-button>
          </div>
        </el-col>
      </el-row>
      <el-table
        :data="tableData"
        border
        tooltip-effect="dark"
        style="width: 100%"
        max-height="658"
      >
        <el-table-column
          prop="row_no"
          label="序号"
          width="55">
        </el-table-column>
        <el-table-column
          prop="malfunction_number"
          label="报修单编号">
        </el-table-column>
        <el-table-column
          prop="device_number"
          show-overflow-tooltip
          label="设备编号">
        </el-table-column>
        <el-table-column
          prop="device_name"
          show-overflow-tooltip
          label="设备名称">
        </el-table-column>
        <el-table-column
          prop="install_position"
          width="210"
          label="设备位置" show-overflow-tooltip>
        </el-table-column>
        <el-table-column
          prop="mal_describe"
          width="260"
          label="故障描述" show-overflow-tooltip>
        </el-table-column>
        <el-table-column
          prop="urgency"
          width="80"
          label="紧急程度">
        </el-table-column>
        <el-table-column
          prop="report_time"
          label="报修时间">
        </el-table-column>
        <el-table-column
          prop="report_user"
          label="报修人">
        </el-table-column>
        <el-table-column
          prop="is_repair"
          width="100"
          label="是否转维修">
        </el-table-column>
        <el-table-column
          prop="status_name"
          width="100"
          label="状态">
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="classlink" @click="openDetail(scope.row)">查看</el-link>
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
    <!-- 新增故障上报弹层 -->
    <el-dialog
      title="新增故障报修"
      :visible.sync="addDialogVisible"
      width="40%"
      class="detail-dialog gg-dialog"
      :close-on-click-modal=false
      top="100px"
      :before-close="handleAddDialogClose">
      <div class="dialog-content">
        <div class="dialog-each">
          <el-row class="detail-row">
            <el-col :span="3">
              <el-divider direction="vertical"></el-divider>
              <span class="light-span">故障设备</span>
            </el-col>
            <el-col :span="12">
              <el-link type="primary" :underline="false" class="classlink" @click="choseDevice">选择设备</el-link>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-table
              ref="multipleTable"
              border
              tooltip-effect="dark"
              :data="selectedDevice"
              style="width: 100%">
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
          </el-row>
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-form label-position="left" label-width="100px" :model="ruleForm" :rules="rules" ref="ruleForm">
            <el-row class="detail-row">
              <el-col :span="4">
                <el-divider direction="vertical"></el-divider>
                <span class="light-span">故障描述</span>
              </el-col>
            </el-row>
            <el-form-item label="紧急程度：" prop="urgency">
              <el-select class="small-size" v-model="ruleForm.urgency" placeholder="请选择">
                <el-option key="1" label="高" value="高"></el-option>
                <el-option key="2" label="中" value="中"></el-option>
                <el-option key="3" label="低" value="低"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="故障内容：" prop="mal_describe">
              <el-input
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 10}"
                placeholder="请输入故障内容"
                v-model="ruleForm.mal_describe">
              </el-input>
            </el-form-item>
            <el-form-item label="故障图片：" prop="mal_url">
              <qi-niu-upload :data="staticTypes.malFileList" ref="malPicUpload"
                             @fileChange="malFileChange"></qi-niu-upload>
            </el-form-item>
            <el-row class="detail-row">
              <hr class="detail-hr"/>
            </el-row>
            <el-form-item label="是否立即处理：" prop="is_repair">
              <el-switch
                v-model="ruleForm.is_repair"
                active-value=0
                inactive-value=1>
              </el-switch>
            </el-form-item>
            <el-row class="detail-row" style="margin-bottom: 10px" v-if="ruleForm.is_repair === '0'">
              <el-col :span="4">
                <el-divider direction="vertical"></el-divider>
                <span class="light-span">维修描述</span>
              </el-col>
            </el-row>
            <el-form-item label="维修内容：" prop="repair_describe" v-if="ruleForm.is_repair === '0'">
              <el-input
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 10}"
                placeholder="请输入维修内容"
                v-model="ruleForm.repair_describe">
              </el-input>
            </el-form-item>
            <el-form-item label="维修图片：" prop="repair_url" v-if="ruleForm.is_repair === '0'">
              <qi-niu-upload :data="staticTypes.repairFileList" ref="repairPicUpload"
                             @fileChange="repairFileChange"></qi-niu-upload>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleAddDialogClose">取消</el-button>
        <el-button type="primary"
                   @click="submitForm('ruleForm')">{{ruleForm.is_repair === '0' ? '确定' : '转维修'}}</el-button>
      </span>
    </el-dialog>
    <el-dialog class="gg-dialog" :visible.sync="img.dialogImageVisible">
      <img width="100%" :src="img.dialogImageUrl" alt="">
    </el-dialog>

    <!-- 查看故障上报弹层 -->
    <el-dialog
      title="查看故障报修详情"
      :visible.sync="checkDialogVisible"
      width="40%"
      class="detail-dialog gg-dialog"
      :close-on-click-modal=false
      top="100px"
      :before-close="handleCheckDialogClose">
      <div class="dialog-content">
        <div class="dialog-each">
          <el-row class="detail-row">
            <el-col :span="12">
              <span class="light-span">报修单编号：{{detailData.malfunction_number}}</span>
            </el-col>
            <el-col :span="12">
              <span class="light-span">报修人：{{detailData.report_user}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="12">
              <span class="light-span">报修时间：{{detailData.report_time}}</span>
            </el-col>
            <el-col :span="12">
              <span class="light-span">任务状态：{{detailData.status_name}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="4">
              <el-divider direction="vertical"></el-divider>
              <span class="light-span">故障设备</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-table
              ref="multipleTable"
              border
              tooltip-effect="dark"
              :data="selectedDevice"
              style="width: 100%">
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
          </el-row>
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="4">
              <el-divider direction="vertical"></el-divider>
              <span class="light-span">故障描述</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="6">
              <span class="light-span">紧急程度：{{detailData.urgency}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <span class="light-span">故障内容：{{detailData.mal_describe}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="24">
              <el-image
                class="detail-image"
                v-for="(item, i) in detailData.mal_url"
                :preview-src-list="detailData.mal_url"
                :src="item">
              </el-image>
            </el-col>
          </el-row>
          <el-row class="detail-row">
            <hr class="detail-hr"/>
          </el-row>
          <el-row class="detail-row">
            <el-col :span="6">
              <span class="light-span">是否转维修：{{detailData.is_repair}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row" v-if="detailData.is_repair === '否'">
            <el-col :span="4">
              <el-divider direction="vertical"></el-divider>
              <span class="light-span">维修描述</span>
            </el-col>
          </el-row>
          <el-row class="detail-row" v-if="detailData.is_repair === '否'">
            <el-col :span="24">
              <span class="light-span">维修内容：{{detailData.repair_describe}}</span>
            </el-col>
          </el-row>
          <el-row class="detail-row" v-if="detailData.is_repair === '否'">
            <el-col :span="24">
              <el-image
                class="detail-image"
                v-for="(item, i) in detailData.repair_url"
                :preview-src-list="detailData.repair_url"
                :src="item">
              </el-image>
            </el-col>
          </el-row>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCheckDialogClose" v-if="detailData.is_repair === '否'">关闭</el-button>
        <el-button type="primary" @click="openRepairDetail" v-if="detailData.is_repair === '是'">查看维修进度</el-button>
      </span>
    </el-dialog>

    <!--选择设备dialog-->
    <devices-list :data="deviceList" ref="deviceListDialog" @confirmDeviceDialog="confirmDeviceDialog"
                  @closeDeviceDialog="closeDeviceDialog"></devices-list>

    <!-- 维休工单详情弹窗 -->
    <el-dialog title="查看维修工单详情"
               :visible.sync="repairDialogVisible"
               :close-on-press-escape="false"
               :close-on-click-modal="false"
               :show-close="false"
               class="detailDialog gg-dialog"
               width="45%">
      <repairDetail :detailId='detailData.malfunction_id' :detailType='detailData.repair_status' @currentdetailDialog='() => this.repairDialogVisible = false' @allocationSole='allocationSole'></repairDetail>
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
  </div>
</template>
<script>
  import {getMalfunctionRepairStatus} from "@/utils/deviceTools.js"; //引入公共方法
  import emptyData from '@/pages/common/empty';
  import {getLastDay, getSession, formatDate} from "@/utils/tools";
  import devicesList from '@/components/device/chosenDeviceTemplate.vue';
  import repairDetail from '@/components/device/protectWorkorderDetail';
  import qiNiuUpload from '@/components/device/QiNiuUpload.vue';

  export default {
    name: 'sparePartsIn',
    components: {emptyData, devicesList, repairDetail, qiNiuUpload},
    data: function () {
      return {
        loadLock: false,
        staticTypes: {
          status: [],
          malFileList: [], //故障上传的所有图片
          repairFileList: [], //维修上传的所有图片
        },
        formInline: { //查询条件
          status: '0', //任务状态
          urgency: '', //紧急程度
          malfunction_number: '', //报修单编号
          report_user: '', //报修人
          pageNum: 1, //当前页码
          pageSize: 18 //每页条数
        },
        pagenation: { //分页参数
          pageSize: 18,
          total: 0,
          currentPage: 1,
        },
        tableData: [],
        detailData: {},
        selectedDevice: [],
        addDialogVisible: false,
        checkDialogVisible: false,
        repairDialogVisible: false,
        ruleForm: {
          device_id: 0,
          urgency: "高",
          mal_describe: '',
          mal_url: '',
          is_repair: '1',
          repair_describe: ''
        },
        img: {
          dialogImageVisible: false,
          dialogImageUrl: ''
        },
        rules: {
          mal_describe: [
            {required: true, message: "请输入故障内容"}
          ],
          repair_describe: [
            {required: true, message: "请输入维修内容"}
          ]
        },
        deviceList: {//选择设备弹框数据
          dialogVisible: false,
          choseType: 'single',
          selectedRow: []
        },
        allocationSoleDialog: false, // 单一分配人员弹窗
        allocationSoleId: {}, //单一分配人员id
        userArr: [], //分配任务用户的列表
      }
    },
    mounted() {
      this.initPageData(); //初始化数据
    },
    methods: {
      initPageData() {
        // 七牛上传凭证由 qiNiuUpload 组件内部获取
        this.getMalfunctionRepairList();//获取故障报修列表
        this.getMalfunctionRepairStatus();//获取所有故障报修状态
      },
      getMalfunctionRepairList() {
        let $this = this;
        $this.loadLock = true;
        this.$post('java', 'elcmMalfunctionRepair/getMalfunctionList', this.formInline).then((res) => {
          $this.loadLock = false;
          if (res.status === 200) {
            $this.tableData = res.data.malfunctionList;
            $this.pagenation.total = res.data.total;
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
      getMalfunctionRepairStatus() {
        getMalfunctionRepairStatus().then((res) => {
          if (res.status === 200) {
            this.staticTypes.status = res.data;
          }
        })
      },
      search() {
        this.formInline.pageNum = 1;
        this.pagenation.currentPage = 1;
        this.getMalfunctionRepairList();
      },
      setPageInfo(val) {
        this.formInline.pageNum = this.pagenation.currentPage; //当前条件不变 仅改变页码
        this.formInline.pageSize = this.pagenation.pageSize;
        this.getMalfunctionRepairList();
      },
      handelAdd() {
        this.addDialogVisible = true;
      },
      openDetail(row) {
        this.getMalfunctionById(row.malfunction_id);
      },
      openRepairDetail () {
        this.repairDialogVisible = true;
      },
      getMalfunctionById(malfunctionId) {
        this.loadLock = true;
        let $this = this;
        this.$post('java', 'elcmMalfunctionRepair/getMalfunction?malfunction_id=' + malfunctionId).then((res) => {
          this.loadLock = false;
          this.checkDialogVisible = true;
          if (res.status === 200) {
            //回显数据
            $this.$nextTick(function () {
              this.detailData = res.data;
              //封装设备信息
              this.selectedDevice = [];
              let {device_model, device_name, device_number, install_position} = res.data;
              this.selectedDevice.push({device_model, device_name, device_number, install_position});
            })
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
      submitForm(formName) {
        let $this = this;
        this.$refs[formName].validate((valid) => {
          if (valid) {
            if (this.selectedDevice.length === 0) {
              $this.$message({
                message: `请选择一条设备信息！`,
                type: 'warning'
              });
              return;
            }
            //添加设备id到表单中
            this.ruleForm.device_id = this.selectedDevice[0].device_id;
            //处理上传的文件
            let fileArr = [];
            //处理故障图片
            this.staticTypes.malFileList.map(each => {
              fileArr.push(each.url);
            })
            this.ruleForm.mal_url = fileArr.toString();
            //处理维修图片
            fileArr = [];
            this.staticTypes.repairFileList.map(each => {
              fileArr.push(each.url);
            })
            this.ruleForm.repair_url = fileArr.toString();
            $this.submitMalfuntion();
          } else {
            return false;
          }
        });
      },
      submitMalfuntion() {
        let $this = this;
        this.$post('java', 'elcmMalfunctionRepair/addMalfunction', this.ruleForm).then((res) => {
          if (res.status === 200) {
            $this.handleAddDialogClose();
            $this.getMalfunctionRepairList();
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
      handleAddDialogClose() {
        this.addDialogVisible = false;
        this.selectedDevice = [];
        this.$refs.ruleForm.resetFields();
        //清空文件上传中的内容
        this.$refs.malPicUpload.clearFiles();
        this.$refs.repairPicUpload.clearFiles();
      },
      handleCheckDialogClose() {
        this.checkDialogVisible = false;
        this.selectedDevice = [];
      },
      choseDevice() {
        this.deviceList.dialogVisible = true;
        this.deviceList.choseType = 'single';
        this.deviceList.selectedRow = this.selectedDevice;
      },
      getUserList () { //获取用户
        this.$post('java', 'webCommon/getUserList').then((res) => {
          this.userArr = res.data;
        })
      },
      allocationSole (val) {//分配人员弹层
        this.getUserList();
        this.allocationSoleId = val;
        this.allocationSoleDialog = true;
      },
      allocationSoleConfirm () { //单一分配人员
        this.$post('java', 'elcmMalfunctionRepair/assignUser', {'json' : JSON.stringify([this.allocationSoleId])}).then((res) => {
          if (res.status === 200) {
            this.$message.success(res.msg);
            this.allocationSoleDialog = false;
            this.repairDialogVisible = false;
            this.checkDialogVisible = false;
            this.detailData = {};
            this.getMalfunctionRepairList();
          } else {
            this.$message.error(res.msg);
          }
        })
      },
      closeDeviceDialog() {
        this.deviceList.dialogVisible = false;
      },
      confirmDeviceDialog(dialogObj) {
        this.selectedDevice = dialogObj.selectedData;
        this.deviceList.dialogVisible = false;
      },
      malFileChange(picList){
        this.staticTypes.malFileList = picList;
      },
      repairFileChange(picList){
        this.staticTypes.repairFileList = picList;
      }
    }
  }
</script>

<style scoped lang='scss'>
  .device-spareParts-In {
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
        display: inline-block;
      }
    }

    .classlink {
      margin-left: 10px;
    }

    .table-warp {
      margin-top: $box-outer-gap;
      padding: $box-inner-gap;
      background-color: $stable;

      .top-breadcrumb {
        color: $light
      }
      .top-title{
        margin-top: 7px;
      }

      .top-bar {
        margin: 0 0 10px;
        overflow: hidden;

        .el-button {
          margin: 0 5px;
        }
      }
    }

    .detail-dialog {
      .dialog-content {
        max-height: 70vh;
        overflow: auto;
        .dialog-each {
          margin-right: 10px;
          .detail-row {
            margin-top: 10px;
            .detail-hr {
              height: 1px;
              border: none;
              border-top: 1px solid #555555;
            }
            .el-form {
              text-align: left;
            }
            .small-size {
              width: 150px;
            }
            .detail-image {
              width: 100px;
              height: 100px;
              margin-right: 10px
            }
          }
        }
      }
      /deep/ .el-form-item {
        .el-upload-list--picture-card .el-upload-list__item {
          width: 100px;
          height: 100px;
        }
      }
      /deep/ .el-upload {
        width: 100px;
        height: 100px;
        position: relative;

        .el-icon-plus {
          position: absolute;
          top: 38%;
          left: 36%;
        }
      }
    }
  }
</style>
