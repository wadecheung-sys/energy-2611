<!-- 设备台账 -->
<template>
    <div class="deviceLedgerManage" v-loading="loadLock"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)">
          <div class="deviceLedgerForm">
            <el-form :inline="true" :model="formInline">
              <el-form-item label="设备类型：">
                <!-- <el-select v-model="formInline.deviceTypesId" placeholder="请选择设备类型">-->
                  <!-- <el-option v-for="item in formInline.deviceTypesArr" :key="item.device_type_id" :label="item.device_type_name" :value="item.device_type_id"></el-option>-->
                <!-- </el-select>-->
                <el-cascader
                  placeholder="请选择设备类型"
                  :options="formInline.deviceTypesArr"
                  expand-trigger="hover"
                  v-model="formInline.deviceTypesId"
                  :props="childrenProps"
                  filterable
                  clearable
                ></el-cascader>
              </el-form-item>
              <el-form-item label="设备状态：">
                  <el-select v-model="formInline.deviceStatuId" placeholder="请选择设备状态">
                      <el-option v-for="item in formInline.deviceStatusArr" :key="item.status_id" :label="item.status_name" :value="item.status_id"></el-option>
                  </el-select>
              </el-form-item>
              <el-form-item label="设备编号：">
                <el-input v-model="formInline.deviceNum" placeholder="请输入设备编号"></el-input>
              </el-form-item>
              <el-form-item label="设备名称：">
                <el-input v-model="formInline.deviceName" placeholder="请输入设备名称"></el-input>
              </el-form-item>
              <el-form-item>
                  <el-button @click="inquire" type="primary">查询</el-button>
              </el-form-item>
            </el-form>
          </div>
          <div class="deviceMain">
            <el-row :gutter="20">
              <el-col :span='10' class="deviceList">
                <el-row class="deviceListTop">
                  <el-col :span="6"><div>
                    <i class="blueRod"></i>
                    <span class="box-title">设备列表</span>
                    </div></el-col>
                    <div class="deviceListTopDiv">
                      <el-button type="primary" @click="printDeviceQRcode">打印设备二维码</el-button>
                      <el-button @click="exportData" type="primary">导出</el-button>
                      <el-button @click="addDevice" type="primary">新增</el-button>
                      <el-button @click="batchLead" type="primary">批量导入</el-button>
                    </div>
                </el-row>
                <el-table
                  ref="singleTable"
                  :data="tableData"
                  tooltip-effect="dark"
                  highlight-current-row
                  @current-change='rowChange'
                  @selection-change="handleSelectionChange"
                  border
                  type='index'
                  style="width: 98%">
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
                    prop="device_number"
                    label="设备编号"
                    show-overflow-tooltip
                    sortable
                    width="120">
                  </el-table-column>
                  <el-table-column
                    prop="device_name"
                    label="设备名称"
                    show-overflow-tooltip
                    width="120">
                  </el-table-column>
                  <el-table-column
                    prop="device_model"
                    label="规格型号"
                    show-overflow-tooltip>
                  </el-table-column>
                  <el-table-column
                    prop="status_name"
                    label="状态"
                    sortable
                    show-overflow-tooltip>
                  </el-table-column>
                </el-table>
                <el-pagination
                  background
                  layout="prev, pager, next"
                  :page-size='pagenation.pageSize'
                  :current-page.sync='pagenation.currentPage'
                  @current-change='currentChange'
                  :total="pagenation.total">
                </el-pagination>
              </el-col>
              <el-col :span='14' class="deviceDatum">
                <!-- moduleCategory 是判断当前查看 还是可编辑 当前是查看操作传look -->
                  <DeviceFile :moduleCategory='moduleCategory' :currentRow='currentRow'></DeviceFile>
              </el-col>
            </el-row>
          </div>
          <el-dialog
            class="gg-dialog"
            title="新增设备"
            :visible.sync="addDeviceDialog"
            :close-on-click-modal='false'
            :close-on-press-escape='false'
            :show-close='false'
            width="50%">
            <BasicInformation :moduleCategory='moduleCategory' :currentRow='currentRow' @currentAddDialog='currentAddDialog' @reload='getDeviceList()'></BasicInformation>
          </el-dialog>
          <!--  批量导入弹层  -->
          <el-dialog title="导入" :visible.sync="batchToLead" width="20%">
            <el-form label-width="120px">
              <el-form-item label="下载模板：">
                <el-button class="print import-btn" type="primary" @click="downloadTemplate"><span class="iconfont">&#xe636;</span>下载</el-button>
              </el-form-item>
              <el-form-item label="数据导入：">
                <el-upload
                  class="upload-demo"
                  ref="upload"
                  action=""
                  :on-change="handleFileChange"
                  :on-remove="handleFileRemove"
                  :multiple="false"
                  :accept="'.xls,.xlsx'"
                  :file-list="fileList"
                  :auto-upload="false">
                  <el-button class="import-btn" slot="trigger" size="small" type="primary"> <span class="iconfont">&#xe651;</span>上传</el-button>
                  <div slot="tip" class="el-upload__tip">只能上传.xlsx、.xls结尾的文件，且不超过500kb</div>
                </el-upload>
              </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
              <el-button @click="cancelImportData">取 消</el-button>
              <el-button type="primary" @click="importDataConfirm">确 定</el-button>
            </span>
          </el-dialog>
    </div>
</template>

<script>
import DeviceFile from "@/components/device/deviceFile";
import BasicInformation from "@/components/device/basicInformation";
import { getDeviceStatus, getDeviceTypes, getDeviceTypesTree } from "@/utils/deviceTools.js"; //引入公共方法
import QRcode from 'qrcodejs2';

export default {
  name: 'deviceLedgerManage',
  components: {
    DeviceFile,
    BasicInformation
  },
  data () {
    return {
      loadLock: false,
      initFlag: true,
      formInline: { //筛选条件
        deviceStatusArr: [], //设备状态数组
        deviceStatuId: '', //设备状态ID
        deviceTypesArr: [], //设备类型数组
        deviceTypesId: '', //设备类型ID
        deviceNum: '', //设备编号
        deviceName: '', //设备名称
      },
      pagenation: { //分页参数
        pageSize: 15,
        total: 0,
        currentPage: 1,
      },
      tableData: [],
      multipleSelection: [], //select选中的数组
      getDeviceListData: {}, //获取左侧列表的接口数据
      currentRow: {},
      moduleCategory: 'compile', //状态
      addDeviceDialog: false, //新增的弹窗
      batchToLead: false, //批量导入的弹窗
      fileList: [], //上传文件的数组
      lightRowData: {}, //高亮的数据
      printIds: [], //
      childrenProps: {
        value: 'deviceTypeId',
        children: 'childs',
        label: 'deviceTypeName'
      }
    }
  },
  mounted () {
    let _this = this;
    _this.getDeviceStatusArr(); //获取设备状态
  },
  methods: {
    getDeviceList () { //获取左侧列表数据
      this.$post('java', 'elcm/getDeviceList', this.getDeviceListData).then((res) => {
        this.tableData = res.data.recordList;
        this.pagenation.total = res.data.count;
        if (this.initFlag) {
          this.initFlag = false;
          // this.rowChange(this.tableData[0]);
          this.lightRowData = this.tableData[0];
        }
        this.setCurrent()
      })
    },
    getDeviceStatusArr () { //获取设备状态
      getDeviceStatus().then((res) => {
        if (res.status === 200) {
          this.formInline.deviceStatusArr = res.data;
          this.formInline.deviceStatusArr.unshift({status_id: 0, status_name: "全部状态"}) // 自己做的全部状态
          this.formInline.deviceStatuId = 0; // 默认全部状态
          this.getDeviceTypesTreeArr();
        }
      })
    },
    // getDeviceTypesArr () { //获取设备类型
    //   getDeviceTypes().then((res) => {
    //     if (res.status === 200) {
    //       this.formInline.deviceTypesArr = res.data;
    //       this.formInline.deviceTypesArr.unshift({device_type_name: "全部类型", device_type_id: 0}) // 自己做的全部类型
    //       this.formInline.deviceTypesId = 0; // 默认全部类型
    //     }
    //   })
    //   this.inquire();
    // },
    getDeviceTypesTreeArr () { //获取设备类型
      getDeviceTypesTree().then((res) => {
        if (res.status === 200) {
          this.formInline.deviceTypesArr = res.data;
          this.formInline.deviceTypesId = 0; // 默认全部类型
        }
      })
      this.inquire();
    },
    handleSelectionChange (val) { //当前多选框选中的数组
      this.multipleSelection = val;
      this.printIds = val.map((item) => {
        return item.device_id;
      });
    },
    currentChange (val) { //页码改变的时候
      this.getDeviceListData.pageNum = this.pagenation.currentPage; //当前条件不变 仅改变页码
      this.getDeviceList();
      if (this.lightRowData.device_name !== undefined) {
        this.rowChange(this.lightRowData);
      }
    },
    inquire () { //点击查询
      this.pagenation.currentPage = 1; //每次查询都初始化到1
      this.getDeviceListData = { //防止没有点击查询的情况下 改变筛选条件就影响内容
        status_id: this.formInline.deviceStatuId,
        device_type_id: this.formInline.deviceTypesId[this.formInline.deviceTypesId.length - 1],
        device_number: this.formInline.deviceNum,
        device_name: this.formInline.deviceName,
        pageNum: this.pagenation.currentPage,
        pageSize: this.pagenation.pageSize
      }
      this.currentChange(1);
    },
    rowChange (currentRow) { // 当选中的行改变时触发
      if (Object.keys(currentRow).length > 0) {
        this.currentRow = currentRow;
        this.lightRowData = currentRow;
      }
    },
    setCurrent () { //设置当前行高亮
      let lightRowData = {};
      this.tableData.forEach(item => {
        if(item.device_id === this.lightRowData.device_id)
          lightRowData = item;
      })
      this.$refs.singleTable.setCurrentRow(lightRowData);
    },
    exportData () { //导出
      let deviceIdArr = [];
      if (this.multipleSelection.length > 0) {
        deviceIdArr.push(this.multipleSelection.map((item) => { //对数据进行整理
          return item.device_id
        }))
        let deviceIdStr = '&deviceIds='
        deviceIdArr.forEach((item, index) => {
          deviceIdStr += item
        })
        let a = document.createElement('a');
        let url = 'elcm/exportDeviceList';
        a.setAttribute('href', this.javaRootUrl + url + '?' + deviceIdStr);
        a.setAttribute('download', "");
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        this.$message.error('至少选中一条数据');
      }
    },
    printDeviceQRcode () { //打印二维码
      let $this = this;
      if(this.printIds.length == 0){
        this.$message({
          message: "“请至少选择一条设备进行打印！",
          type: 'warning'
        });
        return;
      }
      let selectedIds = this.printIds.toString();
      let routeData = this.$router.resolve({
        path: '/qrCodePrint',
        query: {
          selectedIds: selectedIds
        }
      });
      window.open(routeData.href, '_blank');
    },

    addDevice () { //点击新增设备按钮
      this.addDeviceDialog = true;
      this.moduleCategory = 'add';
    },
    currentAddDialog (val) { //子组件穿过来的数据 用处为关闭dialog
      this.addDeviceDialog = val;
      this.moduleCategory = 'compile'
    },
    batchLead () {
      this.batchToLead = true;
    },
    downloadTemplate () {
      let a = document.createElement("a");
      let url = "elcm/downloadTemplate";
      a.setAttribute("href", this.javaRootUrl + url);
      a.setAttribute("download", "");
      //以下代码为下载此图片功能
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    handleFileChange: function (val, files) {
      this.fileList = files.slice(-1);
    },
    handleFileRemove: function (val, files) {
      this.fileList = files.slice(-1);
    },
    cancelImportData () {
      this.fileList = [];
      this.batchToLead = false;
    },
    importDataConfirm () {
      let $this = this, param = {}, form = new FormData();
      $this.loadLock = true;
      form.append("file", this.fileList[0].raw);
      param.file = form;
      return this.$ajax.post(this.javaRootUrl + "elcm/importDevices", form, {headers: {"Content-Type": "multipart/form-data"}}).then(function (response) {
        $this.loadLock = false;
        if (response.status === 200) {
          $this.$message.success(response.msg);
          $this.getDeviceList();
          $this.batchToLead = false;
        } else {
          $this.$message.error(response.msg);
        }
      }, err => {
        $this.loadLock = false;
      });
    },
  }
}
</script>


<style scoped lang='scss'>
.deviceLedgerManage {
  width: 100%;
  color: $light;
  /deep/ .el-table thead .el-checkbox__input.is-focus .el-checkbox__inner {
    border-color: #fff !important;
  }
  .deviceLedgerForm {
    background: $stable;
  }
  .deviceMain {
    margin-top: $box-outer-gap;
  }
  .deviceList {
    background: $stable;
    .deviceListTop {
      height: 50px;
      line-height: 50px;
      margin: 0  10px !important;
      .deviceListTopDiv {
        float: right;
      }
    }
    /deep/ .el-table {
      margin: 0 10px;
    }
  }
  .deviceDatum {
    background: $stable;
    height: 755px;
    overflow: auto;
    overflow-x:hidden
  }
}
/deep/ .el-cascader--small {
  width: 100%;
}
.blueRod {
  background: #7BF8FA;
  display: inline-block;
  width: 2px;
  height: 12px;
}
</style>
<style lang='scss'>
.deviceLedgerManage {
  .el-table .el-table__body tr.current-row>td {
    background: #405eab;
  }
  .deviceLedgerForm {
    .el-form-item {
      padding: $box-inner-gap;
    }
    .el-form--inline .el-form-item {
      margin: 0px;
    }
  }
}
</style>
