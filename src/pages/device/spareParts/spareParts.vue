<!-- 备件台账 -->
<template>
  <div class="device-spareParts" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline" class="form-box">
        <el-form-item label="备件类型：">
          <el-select v-model="formInline.type_id" placeholder="请选择备件类型">
            <el-option key="0" label="全部" value=""></el-option>
            <el-option v-for="item in staticTypes.sparePartsTypes" :key="item.id" :label="item.name"
                       :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备件编号：">
          <el-input v-model="formInline.number" placeholder="请输入备件号" clearable></el-input>
        </el-form-item>
        <el-form-item label="备件名称：">
          <el-input v-model="formInline.name" placeholder="请输入备件名称" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="searchData" type="primary">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-warp">
      <el-row>
        <el-col :span="8">
          <div class="top-title">
            <el-divider direction="vertical"></el-divider>
            <span class="top-breadcrumb box-title">备件台账列表</span>
          </div>
        </el-col>
        <el-col :span="16">
          <div class="top-bar">
            <el-button type="primary" class="right" :disabled="loadLock" @click="dataExport">导出
            </el-button>
            <el-button type="primary" class="right" :disabled="loadLock" @click="visible.importDialogVisible = true">导入
            </el-button>
            <el-button type="primary" class="right" :disabled="loadLock" @click="addSpareParts">新增
            </el-button>
          </div>
        </el-col>
      </el-row>
      <el-table
        ref="multipleTable"
        :data="tableData"
        border
        tooltip-effect="dark"
        style="width: 100%"
        :cell-class-name="setAlarmCell"
        @selection-change="handleSelectionChange"
        max-height="658"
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
          prop="number"
          label="备件号">
        </el-table-column>
        <el-table-column
          prop="name"
          show-overflow-tooltip
          label="备件名称">
        </el-table-column>
        <el-table-column
          prop="model"
          show-overflow-tooltip
          label="规格型号">
        </el-table-column>
        <el-table-column
          prop="type_name"
          label="备件类型">
        </el-table-column>
        <el-table-column
          prop="inventory"
          label="库存量">
        </el-table-column>
        <el-table-column
          prop="minimum_inventory"
          label="最低库存">
        </el-table-column>
        <el-table-column
          prop="use_years"
          label="使用年限（月）">
        </el-table-column>
        <el-table-column
          prop="single_price"
          label="单价（元）">
        </el-table-column>
        <el-table-column
          prop="total_price"
          label="总价（元）">
          <template slot-scope="scope">
            <span>{{scope.row.single_price*scope.row.inventory || ''}}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="classlink" @click="openDetail(scope.row)">查看</el-link>
            <el-link type="primary" :underline="false" class="classlink" @click="edit(scope.row)">编辑</el-link>
            <el-link type="danger" :underline="false" class="classlink" @click="deleteRow(scope.row)">删除</el-link>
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
    <!--  新增备件和查看备件的弹层  -->
    <el-dialog
      :title="staticTypes.activeTagName"
      :visible.sync="visible.addDialogVisible"
      width="40%"
      class="detail-dialog gg-dialog"
      :close-on-click-modal=false
      top="100px"
      :before-close="handleAddDialogVisibleClose">
      <div class="dialog-content">
        <el-form :inline="true" label-width="100px" :disabled="editDisabled" :model="ruleForm" :rules="rules"
                 ref="ruleForm">
          <el-row class="typeRow">
            <el-col :span="8">
              <el-divider direction="vertical"></el-divider>
              <span>基本信息</span>
            </el-col>
          </el-row>
          <el-form-item label="备件号：" prop="number">
            <el-input v-model="ruleForm.number"></el-input>
          </el-form-item>
          <el-form-item label="备件名称：" prop="name">
            <el-input v-model="ruleForm.name"></el-input>
          </el-form-item>
          <el-form-item label="备件类型：" prop="type_id">
            <el-select v-model="ruleForm.type_id" placeholder="请选择">
              <el-option
                v-for="item in staticTypes.sparePartsTypes"
                :key="item.id"
                :label="item.name"
                :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="规格型号：" prop="model">
            <el-input v-model="ruleForm.model"></el-input>
          </el-form-item>
          <el-form-item label="长：" prop="length" style="width: 36%" class="small-form">
            <el-input-number v-model="ruleForm.length" :controls=false :min=0>
            </el-input-number>
          </el-form-item>
          <el-form-item label="宽：" prop="width" style="width: 23%" label-width="30px" class="small-form">
            <el-input-number v-model="ruleForm.width" :controls=false :min=0>
            </el-input-number>
          </el-form-item>
          <el-form-item label="高：" prop="high" style="width: 24%" label-width="30px" class="small-form">
            <el-input-number v-model="ruleForm.high" :controls=false :min=0>
            </el-input-number>
          </el-form-item>
          <div class="unit-div">
            <span class="light-span">cm</span>
          </div>
          <el-form-item label="生产厂家：" prop="manufacturer">
            <el-input v-model="ruleForm.manufacturer"></el-input>
          </el-form-item>
          <el-form-item label="供应商：" prop="supplier">
            <el-input v-model="ruleForm.supplier"></el-input>
          </el-form-item>
          <el-form-item label="最低库存：" prop="minimum_inventory">
            <el-input-number style="width: 100%" v-model="ruleForm.minimum_inventory" :controls=false
                             :min=0></el-input-number>
          </el-form-item>
          <el-form-item label="库存单位：" prop="inventory_unit">
            <el-input v-model="ruleForm.inventory_unit"></el-input>
          </el-form-item>
          <el-row>
            <el-col :span="22">
              <el-form-item label="适用设备：" prop="deviceIds" style="width: 100%">
                <el-select multiple clearable filterable v-model="staticTypes.deviceList" placeholder="请选择"
                           style="width: 565px" :class="editDisabled ? 'check-span' : ''">
                  <el-option
                    style="width: 100%"
                    v-for="item in staticTypes.devices"
                    :key="item.device_id"
                    :label="item.device_name"
                    :value="item.device_id">
                    <span class="selectSpanLeft">{{item.device_name }}</span>
                    <span class="selectSpanRight">{{item.device_type_name }}</span>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row class="typeRow">
            <el-col :span="8">
              <el-divider direction="vertical"></el-divider>
              <span>资产信息</span>
            </el-col>
          </el-row>
          <el-form-item label="资产类别：" prop="assets_id" style="width: 46%">
            <el-select v-model="ruleForm.assets_id" placeholder="请选择">
              <el-option
                v-for="item in staticTypes.assets"
                :key="item.assets_id"
                :label="item.assets_name"
                :value="item.assets_id">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="备件原值（元）：" prop="single_price" label-width="120px">
            <el-input-number style="width: 100%" v-model="ruleForm.single_price" :controls=false :precision="2"
                             :step="0.1" class="small-size"></el-input-number>
          </el-form-item>
          <el-form-item label="最小起订量：" prop="minimum_order_quantity" style="width: 46%">
            <el-input-number style="width: 100%" v-model="ruleForm.minimum_order_quantity" :controls=false :min=0
                             class="small-size"></el-input-number>
          </el-form-item>
          <el-form-item label="采购周期（天）：" prop="procurement_cycle" label-width="120px">
            <el-input-number style="width: 100%" v-model="ruleForm.procurement_cycle" :controls=false :min=0
                             class="small-size"></el-input-number>
          </el-form-item>
          <el-form-item label="使用年限（月）：" prop="use_years" label-width="120px">
            <el-input-number style="width: 87%" v-model="ruleForm.use_years" :controls=false :min=0
                             class="small-size"></el-input-number>
          </el-form-item>
          <el-row class="typeRow">
            <el-col :span="8">
              <el-divider direction="vertical"></el-divider>
              <span>位置信息</span>
            </el-col>
          </el-row>
          <el-form-item label="备件库位：" prop="position">
            <el-input style="width: 96%" v-model="ruleForm.position"></el-input>
          </el-form-item>
          <el-form-item label="库存量：" prop="inventory" label-width="110px">
            <el-input-number style="width: 100%" v-model="ruleForm.inventory" :controls=false :min=0
                             class="small-size"></el-input-number>
          </el-form-item>
          <el-row class="typeRow">
            <el-col :span="8">
              <el-divider direction="vertical"></el-divider>
              <span>备件图片</span>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="22">
              <el-form-item label="图片：" prop="file_url" :class="{'none-upload':editDisabled}" style="width: 100%">
                <qi-niu-upload :data="staticTypes.picList" ref="picUpload"
                               @fileChange="fileChange"></qi-niu-upload>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <span v-if="!editDisabled" slot="footer" class="dialog-footer">
        <el-button @click="handleAddDialogVisibleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm('ruleForm')">确 定</el-button>
      </span>
    </el-dialog>

    <!--  批量导入弹层  -->
    <el-dialog class="gg-dialog" title="导入" :visible.sync="visible.importDialogVisible" :close-on-click-modal=false width="20%">
      <el-form label-width="120px">
        <el-form-item label="下载模板：">
          <el-button class="print import-btn" type="primary" @click="downloadTemplate"><span
            class="iconfont">&#xe636;</span>下载
          </el-button>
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
            :file-list="staticTypes.fileList"
            :auto-upload="false">
            <el-button class="import-btn" slot="trigger" size="small" type="primary"><span
              class="iconfont">&#xe651;</span>上传
            </el-button>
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
  import {getAssets, getSparePartsTypes} from "@/utils/deviceTools.js"; //引入公共方法
  import emptyData from '@/pages/common/empty';
  import qiNiuUpload from '@/components/device/QiNiuUpload.vue';

  export default {
    name: 'spareParts',
    components: {emptyData, qiNiuUpload},
    data() {
      return {
        loadLock: false,
        staticTypes: {
          sparePartsTypes: [], //备件类型数组
          assets: [], //资产类别数组
          selectedRows: [], //选中的备件
          fileList: [], //上传的文件
          picList: [], //上传的所有图片
          devices: [], //设备选择页面所有设备
          deviceList: [], //选中的所有设备
          activeTagName: '', //弹层要展示是编辑添加还是查看
        },
        formInline: { //查询条件
          type_id: '', //备件类型ID
          number: '', //备件号
          name: '', //备件名称
          pageNum: 1, //当前页码
          pageSize: 18 //每页条数
        },
        pagenation: { //分页参数
          pageSize: 18,
          total: 0,
          currentPage: 1,
        },
        tableData: [],
        multipleSelection: [],
        editDisabled: false,
        visible: {
          addDialogVisible: false,
          importDialogVisible: false,
        },
        loading: {
          importConfigLoading: false
        },
        ruleForm: {
          spareparts_id: '',
          number: '',
          name: '',
          type_id: 1,
          model: '',
          length: undefined,
          width: undefined,
          high: undefined,
          manufacturer: '',
          supplier: '',
          minimum_inventory: '',
          inventory_unit: '',
          deviceIds: [],
          assets_id: 1,
          single_price: undefined,
          procurement_cycle: undefined,
          minimum_order_quantity: undefined,
          use_years: undefined,
          position: '',
          inventory: '',
          file_url: ''
        },
        rules: {
          name: [
            {required: true, message: '请填写备件名称', trigger: 'blur'}
          ],
          minimum_inventory: [
            {required: true, message: '请填写最低库存', trigger: 'blur'}
          ],
          position: [
            {required: true, message: '请填写库存位置', trigger: 'blur'}
          ],
          inventory: [
            {required: true, message: '请填写库存量', trigger: 'blur'}
          ],
        }
      }
    },
    mounted() {
      this.initPageData(); //初始化数据
    },
    methods: {
      initPageData() {
        this.getSparePartsList();//获取备件列表
        this.getSparePartsTypes();//获取备件类型
        this.getAssets();//获取资产类型
        this.getAllDevices();
      },
      getSparePartsList() {
        this.loadLock = true;
        this.$post('java', 'elcmSepareparts/getSeparepartsList', this.formInline).then((res) => {
          this.loadLock = false;
          if (res.status === 200) {
            this.tableData = res.data.recordList;
            this.pagenation.total = res.data.count;
          } else {
            this.$message({
              message: res.msg,
              type: 'error'
            });
          }
        }, err => {
          this.loadLock = false;
        });
      },
      getSparePartsTypes() {
        getSparePartsTypes().then((res) => {
          if (res.status === 200) {
            this.staticTypes.sparePartsTypes = res.data;
          }
        })
      },
      getAssets() {
        getAssets().then((res) => {
          if (res.status === 200) {
            this.staticTypes.assets = res.data;
          }
        })
      },
      getAllDevices() {
        this.$post('java', 'elcm/getDeviceListForSelect').then((res) => {
          if (res.status === 200) {
            this.staticTypes.devices = res.data;
          }
        })
      },
      setPageInfo(val) {
        this.formInline.pageNum = this.pagenation.currentPage; //当前条件不变 仅改变页码
        this.formInline.pageSize = this.pagenation.pageSize;
        this.getSparePartsList();
      },
      searchData() {
        this.pagenation.currentPage = 1;
        this.formInline.pageNum = 1;
        this.getSparePartsList();
      },
      setAlarmCell({row, column, rowIndex, columnIndex}) {
        let cellClassName = "";
        if (row.inventory < row.minimum_inventory && columnIndex === 6) cellClassName = "alarm-cell"
        return cellClassName;
      },
      addSpareParts() {
        //设置为可编辑状态
        this.staticTypes.activeTagName = "新增备件";
        this.editDisabled = false;
        this.visible.addDialogVisible = true;
        this.ruleForm.spareparts_id = '';
      },
      openDetail(row) {
        //查看单个备件信息
        this.staticTypes.activeTagName = "查看备件";
        this.getSparePartsById(row.spareparts_id);
        //设置为不可编辑状态
        this.editDisabled = true;
      },
      edit(row) {
        //查看单个备件信息
        this.staticTypes.activeTagName = "修改备件";
        this.getSparePartsById(row.spareparts_id);
        //设置为可编辑状态
        this.editDisabled = false;
      },
      getSparePartsById(sparePartsId) {
        this.loadLock = true;
        let $this = this;
        this.$post('java', 'elcmSepareparts/getSeparepartsById?spareparts_id=' + sparePartsId).then((res) => {
          this.loadLock = false;
          this.visible.addDialogVisible = true;
          if (res.status === 200) {
            //将单个备件的fileUrl处理为数组
            let fileUrl = res.data.file_url ? res.data.file_url.split(",") : [];
            fileUrl.map(each => {
              var obj = {}
              let index = each.lastIndexOf('\/');
              let fileName = each.substring(index + 1, each.length); //最后的文件名截取出来
              $this.$set(obj, 'name', fileName);
              $this.$set(obj, 'url', each);  //修改files里面的结构（name,url）
              $this.staticTypes.picList.push(obj);
            })
            //处理适用设备
            $this.staticTypes.deviceList = res.data.deviceIds || [];
            //处理null值转为undefined
            this.handleNull2Undefined(res.data);
            //回显数据
            $this.$nextTick(function () {
              $this.ruleForm = res.data;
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
      handleNull2Undefined(data){
        if(!data.length) data.length = undefined;
        if(!data.width) data.width = undefined;
        if(!data.high) data.high = undefined;
        if(!data.single_price) data.single_price = undefined;
        if(!data.procurement_cycle) data.procurement_cycle = undefined;
        if(!data.minimum_order_quantity) data.minimum_order_quantity = undefined;
        if(!data.use_years) data.use_years = undefined;
      },
      deleteRow(row) {
        let _this = this;
        this.$confirm('确定要删除此条目吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          this.loadLock = true;
          this.$post('java', 'elcmSepareparts/deleteSepareparts', {
            spareparts_id: row.spareparts_id,
          }).then((response) => {
            if (response.status === 200) {
              this.$message({
                message: response.msg,
                type: 'success'
              });
              _this.getSparePartsList()
            } else {
              this.loadLock = false;
              this.$message({
                message: response.msg,
                type: 'error'
              });
            }
          }, err => {

          });
        }).catch(() => {

        });
      },
      handleAddDialogVisibleClose() { //添加弹层关闭时处理事件
        //清空文件上传中的内容
        this.$refs.picUpload.clearFiles();
        this.$refs.ruleForm.resetFields();
        this.staticTypes.picList = [];
        this.staticTypes.deviceList = [];
        this.visible.addDialogVisible = false;
        this.ruleForm.spareparts_id = "";
      },
      handleSelectionChange(val) {
        let selectedRows = [];
        val.map(each => {
          selectedRows.push(each.spareparts_id);
        })
        this.staticTypes.selectedRows = selectedRows;
      },
      submitForm(formName) {
        let $this = this;
        this.$refs[formName].validate((valid) => {
          if (valid) {
            $this.submitSpareParts();
          } else {
            return false;
          }
        });
      },
      submitSpareParts() {
        let $this = this;
        let url = "addSingleSepareparts";
        if ($this.ruleForm.spareparts_id) url = "updateSepareparts";
        let fileArr = [];
        //将表单中的图片处理为字符串
        this.staticTypes.picList.map(each => {
          fileArr.push(each.url);
        })
        this.ruleForm.file_url = fileArr.toString();
        //将表单中的适用设备处理为字符串
        this.ruleForm.deviceIds = this.staticTypes.deviceList.toString();
        this.$post('java', 'elcmSepareparts/' + url, this.ruleForm).then((res) => {
          if (res.status === 200) {
            $this.handleAddDialogVisibleClose();
            $this.getSparePartsList();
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
      dataExport() {
        if (this.staticTypes.selectedRows.length === 0) {
          this.$message({
            message: '未选择任何备件',
            type: 'warning'
          });
          return;
        }
        this.loadLock = true;
        let sparepartsIds = this.staticTypes.selectedRows.toString();
        let a = document.createElement('a');
        let url = 'elcmSepareparts/exportSeparepartsList';
        a.setAttribute('href', this.javaRootUrl + url + '?sparepartsIds=' + sparepartsIds);
        a.setAttribute('download', "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadLock = false;
      },
      downloadTemplate: function () {
        let a = document.createElement("a");
        let url = "elcmSepareparts/downloadTemplate";
        a.setAttribute("href", this.javaRootUrl + url);
        a.setAttribute("download", "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
      },
      handleFileChange: function (val, files) {
        this.staticTypes.fileList = files.slice(-1);
      },
      handleFileRemove: function (val, files) {
        this.staticTypes.fileList = files.slice(-1);
      },
      cancelImportData() {
        this.staticTypes.fileList = [];
        this.visible.importDialogVisible = false;
      },
      importDataConfirm() {
        if(!this.staticTypes.fileList[0]){
          this.$message({
            message: '请上传文件！',
            type: 'warning'
          });
          return false;
        }
        let $this = this, param = {}, form = new FormData();
        $this.loadLock = true;
        $this.loading.importConfigLoading = true;
        form.append("file", this.staticTypes.fileList[0].raw);
        param.file = form;
        return this.$ajax.post(this.javaRootUrl + "elcmSepareparts/importSepareparts", form, {headers: {"Content-Type": "multipart/form-data"}}).then(function (response) {
          $this.loading.importConfigLoading = false;
          if (response.status === 200) {
            $this.$message.success(response.msg);
            $this.getSparePartsList();
            $this.visible.importDialogVisible = false;
          } else {
            $this.$message.error(response.msg);
            $this.loadLock = false;
          }
        }, err => {
          $this.loadLock = false;
          $this.loading.importConfigLoading = false;
        });
      },
      fileChange(picList){
        this.staticTypes.picList = picList;
      }
    }
  }
</script>

<style scoped lang='scss'>
  .device-spareParts {
    .el-divider {
      background: $positive-fa;
      width: 2px;
      height: 11px;
      margin: 0 2px;
    }

    .condition-warp {
      padding: $box-inner-gap;
      background-color: $stable;
      width: 100%;

      .form-box {
        display: inline-block;
      }
    }

    .typeRow {
      margin-bottom: 20px;
    }

    .table-warp {
      margin-top: $box-outer-gap;
      padding: $box-inner-gap;
      background-color: $stable;

      /deep/ .alarm-cell {
        background-color: $alerm !important;
      }

      .top-title{
        margin-top: 7px;
      }
      .top-breadcrumb {
        color: $light;
      }

      .classlink {
        margin-left: 10px;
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
        height: 70vh;
        overflow-y: auto;
        .el-form {
          text-align: left;

          .unit-div {
            float: right;
            margin-right: 57px;
            margin-top: 5px;

            .light-span {
              color: $light
            }
          }
        }
      }
      /deep/ .el-form-item {
        width: 48%;

        .el-form-item__content {
          width: 60%;

          .el-input__inner {
            width: 100%;
          }

          .el-select { // 让select框跟input一样宽
            width: 100%;
          }

          .el-upload-list--picture-card .el-upload-list__item {
            width: 100px;
            height: 100px;
          }
        }


        .check-span .el-select__tags .el-select__tags-text{
          color:#545967;
        }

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

      }

      /deep/ .none-upload {
        .el-upload {
          display: none;
        }
      }
    }
  }

  .selectSpanLeft {
    float: left
  }

  .selectSpanRight {
    float: right;
    color: #8492a6;
    font-size: 13px;
    margin-right: 20px;
  }
</style>
