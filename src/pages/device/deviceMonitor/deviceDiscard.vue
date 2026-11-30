<template>
  <div class="PUE-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="状态：">
          <el-select v-model="formInline.status" placeholder="请选择" clearable>
            <el-option :label="item.status_name" :value="item.status"
                       v-for="item in statusList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="设备编号：">
          <el-input v-model="formInline.device_number" placeholder="请输入设备编号" clearable></el-input>
        </el-form-item>
        <el-form-item label="申请人：">
          <el-input v-model="formInline.apply_user" placeholder="请输入申请人" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-warp">
      <div class="box-title">
        设备报废申请列表
        <div class="right">
          <el-button type="primary" @click="add">新增</el-button>
        </div>
      </div>
      <el-table
        :data="tableData"
        border
        max-height="658"
        style="width: 100%">
        <el-table-column
          prop="row_no"
          label="序号"
          width="80">
        </el-table-column>
        <el-table-column
          prop="scrap_number"
          label="设备报废单编号"
          width="130">
          <template slot-scope="scope">
            <span>{{scope.row.scrap_number}}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="device_number"
          label="设备编号"
          show-overflow-tooltip
          width="130">
          <template slot-scope="scope">
            <span>{{scope.row.device.device_number}}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="device_name"
          label="设备名称" width="130">
          <template slot-scope="scope">
            <span>{{scope.row.device.device_name}}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="install_position"
          label="设备位置" show-overflow-tooltip>
          <template slot-scope="scope">
            <span>{{scope.row.device.install_position}}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="apply_reason"
          label="申请原因" width="350" show-overflow-tooltip>
        </el-table-column>
        <el-table-column
          prop="apply_user"
          label="申请人" width="130">
        </el-table-column>
        <el-table-column
          prop="apply_time"
          label="申请时间">
        </el-table-column>
        <el-table-column
          prop="status_name"
          label="状态" width="130">
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="btn" @click="detail(scope.row)">查看</el-link>
            <el-link type="primary"
                     :disabled="(scope.row.status === 2 || scope.row.status === 1)?false:true" :underline="false" class="btn"
                     @click="edit(scope.row)">编辑
            </el-link>
            <el-link type="primary" :disabled="(scope.row.status === 1)?false:true" :underline="false" class="btn" @click="revocation(scope.row)">撤销
            </el-link>
            <!--<el-link type="danger"-->
                     <!--:disabled="(scope.row.status !== 2&&scope.row.status !== 4)?false:true" :underline="false"-->
                     <!--@click="del(scope.row)">删除-->
            <!--</el-link>-->
          </template>
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>

      <div class="page-warp">
        <el-pagination
          background
          :current-page.sync="page.currentPage"
          :page-size="page.size"
          @current-change="handleCurrentChange"
          layout="prev, pager, next"
          :total="page.total">
        </el-pagination>
      </div>
    </div>

    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="30%"
      class="add-dialog gg-dialog"
      :before-close="handleClose">
      <div>
        <div class="box-title">
          设备列表
          <div class="right">
            <el-link type='primary' :underline="false" @click="choseDevice">选择设备</el-link>
          </div>
        </div>
        <el-table
          :data="addTableData"
          border
          class="add-table"
          style="width: 100%">
          <el-table-column
            prop="assets_name"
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
        <el-form :model="addForm" ref="addForm" label-width="90px" :rules="addRules">
          <el-form-item label="申请原因：" prop="apply_reason">
            <el-input
              type="textarea"
              :rows="2"
              placeholder="请输入申请原因"
              v-model="addForm.apply_reason">
            </el-input>
          </el-form-item>
          <el-form-item label="处置方式：" prop="disposal_mode">
            <el-input v-model="addForm.disposal_mode" placeholder="请输入处置方式"></el-input>
          </el-form-item>
          <el-form-item label="处置金额：" prop="disposal_amount">
            <el-input placeholder="请输入处置金额" v-model="addForm.disposal_amount">
              <template slot="append">元</template>
            </el-input>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
          <el-button @click="handleClose">取 消</el-button>
          <el-button type="primary" @click="confirmAdd" :loading="loadingBtnFlag === '1'">确定申请</el-button>
        </span>
    </el-dialog>

    <!--选择设备dialog-->
    <device-list :data="deviceList" ref="deviceListDialog" @confirmDeviceDialog="confirmDeviceDialog"
                 @closeDeviceDialog="closeDeviceDialog"></device-list>

    <!--报废设备详情-->
    <device-discard-info :data="curDeviceInfo"
                         @closeDeviceDiscardInfoDialog="closeDeviceDiscardInfoDialog"></device-discard-info>
  </div>
</template>
<script>
  import { getDeviceScrapList } from '@/utils/deviceTools';
  import { deepClone } from '@/utils/tools';
  import emptyData from '@/pages/common/empty';
  import deviceList from '@/components/device/chosenDeviceTemplate';
  import deviceDiscardInfo from '@/components/device/deviceDiscardInfoDialog';

  export default {
    name: 'deviceDiscard',
    components: {emptyData, deviceList, deviceDiscardInfo},
    data () {
      return {
        loadLock: false,
        statusList: [],//报废列表
        formInline: {
          status: '',
          device_number: '',
          apply_user: ''
        },
        tableData: [],
        page: {
          currentPage: 1,
          size: 18,
          total: 0
        },
        dialogVisible: false,
        addTableData: [],
        addForm: {//新增报废表单
          apply_reason: '',
          disposal_mode: '',
          disposal_amount: ''
        },
        addRules: {
          apply_reason: [
            {required: true, message: '请填写申请原因', trigger: 'blur'}
          ],
          disposal_mode: [
            {required: true, message: '请填写处置方式', trigger: 'blur'}
          ],
          disposal_amount: [
            {required: true, message: '请填写处置金额', trigger: 'blur'}
          ]
        },
        loadingBtnFlag: '0',
        deviceList: {//选择设备弹框数据
          dialogVisible: false,
          choseType: 'single',
          selectedRow: []
        },
        curDeviceInfo: {//报废设备详情数据
          id: '',
          dialogVisible: false,
        },

        //编辑
        curDialogStatus: 'add',
        dialogTitle: '新增设备报废申请',
        curEditScrapId: '',
      };
    },
    created () {
      getDeviceScrapList().then((json) => {
        if (json.status === 200) {
          this.statusList = json.data;
        }
      });
    },
    mounted () {
      this.getData();
    },
    methods: {
      getData () {
        this.loadLock = true;
        let obj = {};
        obj = deepClone(this.formInline);
        obj.pageSize = this.page.size;
        obj.pageNum = this.page.currentPage;
        this.$post('java', 'elcmDeviceScrap/getScrapList', obj).then((response) => {
          if (response.status === 200) {
            this.loadLock = false;
            let json = response.data;
            this.page.total = parseInt(json.total);
            this.tableData = json.scrapList;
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
      handleCurrentChange () {
        this.getData();
      },
      onSearch () {
        this.page.currentPage = 1;
        this.getData();
      },
      choseDevice () {
        this.deviceList.dialogVisible = true;
        this.deviceList.choseType = 'single';
        this.deviceList.selectedRow = this.addTableData;
      },
      revocation (item) {
        this.$confirm('确定要撤销申请吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          this.$post('java', 'elcmDeviceScrap/revokeApply', {scrap_id: item.scrap_id}).then((response) => {
            if (response.status === 200) {
              this.$message({
                message: response.msg,
                type: 'success'
              });
              this.getData();
            } else {
              this.$message({
                message: response.msg,
                type: 'error'
              });
            }
          });

        }).catch(() => {

        });
      },
      edit (item) {
        this.dialogTitle = '编辑设备报废申请';
        this.dialogVisible = true;
        this.curDialogStatus = 'edit';
        this.curEditScrapId = item.scrap_id;

        this.addForm.apply_reason = item.apply_reason;
        this.addForm.disposal_mode = item.disposal_mode;
        this.addForm.disposal_amount = item.disposal_amount;

        this.addTableData = [];
        this.addTableData.push(item.device);
      },
      del (item) {
        this.$confirm('确定要删除此条目吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          this.$post('java', 'elcmDeviceScrap/deleteScrap', {scrap_id: item.scrap_id}).then((response) => {
            if (response.status === 200) {
              this.$message({
                message: response.msg,
                type: 'success'
              });
              this.getData();
            } else {
              this.$message({
                message: response.msg,
                type: 'error'
              });
            }
          });

        }).catch(() => {

        });
      },
      add () {
        this.dialogTitle = '新增设备报废申请';
        this.dialogVisible = true;
        this.curDialogStatus = 'add';
        this.addForm.apply_reason = '';
        this.addForm.disposal_mode = '';
        this.addForm.disposal_amount = '';
      },
      detail (item) {
        this.curDeviceInfo.id = item.scrap_id;
        this.curDeviceInfo.dialogVisible = true;
      },
      confirmAdd () {
        this.loadingBtnFlag = '1';
        this.$refs['addForm'].validate((valid) => {
          if (valid) {
            let url = 'elcmDeviceScrap/addScrap';
            if (this.curDialogStatus === 'edit') {
              url = 'elcmDeviceScrap/updateScrap';
            }

            this.$post('java', url, this.buildAddCondition()).then((response) => {
              this.loadingBtnFlag = '0';
              if (response.status === 200) {
                this.$message({
                  message: response.msg,
                  type: 'success'
                });
                this.handleClose();
                this.getData();
              } else {
                this.$message({
                  message: response.msg,
                  type: 'error'
                });
              }

            }, err => {
              this.loadLock = false;
            });
          } else {
            this.loadingBtnFlag = '0';
            return false;
          }

        });
      },
      buildAddCondition () {
        let obj = {};
        if (this.curDialogStatus === 'edit') {
          obj.scrap_id = this.curEditScrapId;
        }

        if(!this.addTableData[0]||this.addTableData[0].device_id === ''){
          this.loadingBtnFlag = '0';
        }else{
          obj.device_id = this.addTableData[0].device_id;
        }

        obj.apply_reason = this.addForm.apply_reason;
        obj.disposal_mode = this.addForm.disposal_mode;
        obj.disposal_amount = this.addForm.disposal_amount;
        return obj;
      },
      handleClose () {
        this.dialogVisible = false;
        this.cancel();
        this.addTableData = [];
      },
      closeDeviceDialog () {
        this.deviceList.dialogVisible = false;
      },
      confirmDeviceDialog (dialogObj) {
        this.addTableData = dialogObj.selectedData;
        this.deviceList.dialogVisible = false;
      },
      cancel () {
        this.$refs['addForm'].resetFields();
      },
      closeDeviceDiscardInfoDialog () {
        this.curDeviceInfo.dialogVisible = false;
      },
    }
  }
  ;
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;

    .condition-warp {
      padding: $box-inner-gap;
      background-color: $stable;
    }

    /deep/ .el-textarea__inner {
      margin-bottom: 0;
    }
    .detail-btn {
      color: $text-link;
      cursor: pointer;
    }

    .table-warp {
      margin-top: $box-outer-gap;
      padding: 10px;
      background-color: $stable;

      .el-button {
        position: relative;
        top: -7px;
      }

      .el-link {
        margin-left: 10px;
      }
    }

    .add-dialog {

      .el-form {
        margin-top: 15px;
      }

      .add-table {
        margin-top: 10px;
      }
    }

  }
</style>
