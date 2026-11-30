<!-- 入库管理 -->
<template>
  <div class="device-spareParts-In" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline" class="form-box">
        <el-form-item label="时间范围：">
          <el-date-picker
            v-model="formInline.start_time"
            type="date"
            value-format="yyyy-MM-dd"
            :picker-options="staticTypes.pickerOptionsStartTime"
            placeholder="请选择开始日期"
            :clearable="true"
          >
          </el-date-picker>
          <el-date-picker
            v-model="formInline.end_time"
            value-format="yyyy-MM-dd"
            :picker-options="staticTypes.pickerOptionsEndTime"
            type="date"
            placeholder="请选择结束日期"
            :clearable="true"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="入库单编号：">
          <el-input v-model="formInline.number" placeholder="请输入入库单编号" clearable></el-input>
        </el-form-item>
        <el-form-item label="入库人：">
          <el-input v-model="formInline.name" placeholder="请输入入库人名称" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="search"  type="primary">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-warp">
      <el-row>
        <el-col :span="8" >
          <div class="top-title">
            <el-divider direction="vertical"></el-divider>
            <span class="top-breadcrumb box-title">入库记录</span>
          </div>
        </el-col>
        <el-col :span="16" >
          <div class="top-bar">
            <el-button type="primary" class="right" :disabled="loadLock" @click="printData">打印
            </el-button>
            <el-button type="primary" class="right" :disabled="loadLock" @click="handelAdd">新增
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
        max-height="658"
        @selection-change="handleSelectionChange"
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
          label="入库单编号">
        </el-table-column>
        <el-table-column
          prop="in_time"
          label="入库日期">
        </el-table-column>
        <el-table-column
          prop="user_name"
          label="入库人">
        </el-table-column>
        <el-table-column
          prop="source_name"
          label="来源">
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
    <!-- 新增入库单弹层 -->
    <el-dialog
      :title="staticTypes.activeTagName"
      :visible.sync="dialogVisible"
      width="60%"
      class="detail-dialog gg-dialog"
      :close-on-click-modal=false
      top="200px"
      :before-close="handleDialogClose">
      <el-form :inline="true" label-position="right" label-width="80px"  :disabled="editDisabled" :model="ruleForm" :rules="rules" ref="ruleForm">
        <el-row>
          <el-col :span="8">
            <el-form-item label="入库日期：" prop="in_time">
              <el-date-picker
                style="width: 160px"
                v-model="ruleForm.in_time"
                type="date"
                :clearable=false
                placeholder="选择入库时间"
                value-format="yyyy-MM-dd">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="来源：" prop="source_id">
              <el-select class="small-size" v-model="ruleForm.source_id" placeholder="请选择">
                <el-option
                  v-for="item in staticTypes.sparePartsSources"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="入库人：" prop="uname">
              <span>{{uname}}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="2">
            <el-divider direction="vertical"></el-divider>
            <span>备件清单</span>
          </el-col>
          <el-col :span="12">
            <el-link type="primary" :disabled="editDisabled" :underline="false" class="classlink" @click="choseDevice">添加备件</el-link>
            <el-link type="danger" :disabled="editDisabled" :underline="false" class="classlink" @click="deleteSpareParts()">移除备件</el-link>
          </el-col>
        </el-row>
        <el-row  style="margin-top: 10px">
          <el-table
            ref="multipleTable"
            border
            tooltip-effect="dark"
            :data="selectedSpareParts"
            style="width: 100%"
            max-height="500"
            @selection-change="selectedChange">
            <el-table-column
              type="selection"
              :selectable="selectDisabled"
              width="55">
            </el-table-column>
            <el-table-column
              type="index"
              label="序号"
              width="55">
            </el-table-column>
            <el-table-column
              prop="number"
              label="备件编号">
            </el-table-column>
            <el-table-column
              prop="name"
              label="备件名称">
            </el-table-column>
            <el-table-column
              prop="model"
              label="规格型号">
            </el-table-column>
            <el-table-column
              prop="type_name"
              label="备件类型">
            </el-table-column>
            <el-table-column
              prop="position"
              label="备件位置">
            </el-table-column>
            <el-table-column
              prop="amount"
              label="入库数量"
              width="150px">
              <template slot-scope="scope">
                <el-input-number :disabled="editDisabled" v-model="staticTypes.sparePartsAmount[scope.row.spareparts_id]" :controls=false @change="((amount) => handleAmountChange(scope.row,amount))" :min="1"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column
              prop="inventory"
              label="库存量">
            </el-table-column>
            <div slot="empty">
              <empty-data></empty-data>
            </div>
          </el-table>
        </el-row>
      </el-form>
      <span v-if="!editDisabled" slot="footer" class="dialog-footer">
        <el-button @click="handleDialogClose">取 消</el-button>
        <el-button type="primary" @click="submitForm('ruleForm')">确 定</el-button>
      </span>
    </el-dialog>

    <!--选择备件dialog-->
    <spareParts-list :data="deviceList" ref="deviceListDialog" @confirmDeviceDialog="confirmDeviceDialog"
                 @closeDeviceDialog="closeDeviceDialog"></spareParts-list>
  </div>
</template>
<script>
import {getSparePartsSources, getUserInfo} from "@/utils/deviceTools.js"; //引入公共方法
import emptyData from '@/pages/common/empty';
import { getLastDay, getSession, formatDate } from "@/utils/tools";
import sparePartsList from '@/components/device/chosenSparePartsTemplate.vue';
export default {
  name: 'sparePartsIn',
  components: {emptyData, sparePartsList},
  data: function () {
    return {
      loadLock: false,
      staticTypes: {
        sparePartsSources: [],
        selectedRows: [],
        pickerOptionsStartTime: {
          disabledDate: (time) => {
            if (this.formInline.start_time !== "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        pickerOptionsEndTime: {
          disabledDate: (time) => {
            if (this.formInline.end_time !== "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        activeTagName: '', //弹层要展示是编辑添加还是查看
        sparePartsAmount: {}, //要保存的备件和备件对应的数量
      },
      formInline: { //查询条件
        number: '', //入库单编号
        name: '', //入库人
        start_time: "", //开始时间
        end_time: "", //结束时间
        pageNum: 1, //当前页码
        pageSize: 18 //每页条数
      },
      tableData: [],
      editDisabled: false,
      dialogVisible: false,
      uname: '',
      ruleForm: {
        record_id: 0,
        in_time: '',
        source_id: 1
      },
      rules: {},
      selectedSpareParts: [], //选中的所有备件
      deviceList: {//选择备件弹框数据
        dialogVisible: false,
        choseType: 'multi',
        selectedRow: []
      },
      removeSelections: [], //要移除的备件
      pagenation: { //分页参数
        pageSize: 18,
        total: 0,
        currentPage: 1,
      },
    }
  },
  mounted () {
    this.initPageData(); //初始化数据
  },
  methods: {
    initPageData () {
      this.getSparePartsInRecordList();//获取备件列表
      this.getSparePartsSources();//获取备件入库来源
      this.getUserInfo(); //获取当前登录用户信息
      //设定入库日期
      this.ruleForm.in_time = new Date();
    },
    getSparePartsInRecordList () {
      let $this = this;
      $this.loadLock = true;
      this.$post('java', 'elcmSepareparts/getSeparepartsInRecord', this.formInline).then((res) => {
        $this.loadLock = false;
        if (res.status === 200) {
          $this.tableData = res.data.recordList;
          $this.pagenation.total = res.data.count;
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
    getSparePartsSources () {
      getSparePartsSources().then((res) => {
        if (res.status === 200) {
          this.staticTypes.sparePartsSources = res.data;
        }
      })
    },
    getUserInfo () {
      getUserInfo().then((res) => {
        if (res.status === 200) {
          this.uname = res.data.user_info.name;
        }
      })
    },
    setPageInfo(val) {
      this.formInline.pageNum = this.pagenation.currentPage; //当前条件不变 仅改变页码
      this.formInline.pageSize = this.pagenation.pageSize;
      this.getSparePartsInRecordList();
    },
    search () {
      this.formInline.pageNum = 1;
      this.pagenation.currentPage = 1;
      this.getSparePartsInRecordList();
    },
    setAmount (spareParts) {
      spareParts.forEach(each => {
        this.staticTypes.sparePartsAmount[each.spareparts_id] = each.amount;
      })
    },
    printData () {
      let $this = this;
      if(this.staticTypes.selectedRows.length == 0){
        this.$message({
          message: "请至少选择一条入库单进行打印！",
          type: 'warning'
        });
        return;
      }
      let selectedIds = this.staticTypes.selectedRows.toString();
      let routeData = this.$router.resolve({
        path: '/sparePartsInPrint',
        query: {
          selectedIds: selectedIds
        }
      });
      window.open(routeData.href, '_blank');
    },
    handelAdd () {
      this.staticTypes.activeTagName = "新增入库单"
      this.dialogVisible = true;
      this.editDisabled = false;
      this.selectedSpareParts = [];
      this.staticTypes.sparePartsAmount = {};
    },
    handleSelectionChange (val) {
      let selectedRows = [];
      val.forEach(each => {
        selectedRows.push(each.record_id);
      })
      this.staticTypes.selectedRows = selectedRows;
    },
    openDetail (row) {
      this.editDisabled = true;
      this.staticTypes.activeTagName = "查看入库单";
      this.getSparePartsInRecordById(row.record_id);
    },
    edit (row) {
      this.editDisabled = false;
      this.staticTypes.activeTagName = "修改入库单";
      this.getSparePartsInRecordById(row.record_id);
    },
    deleteRow (row) {
      let _this = this;
      this.$confirm('确定要删除此条目吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass:'gg-dialog',//classname
      }).then(() => {
        this.loadLock = true;
        this.$post('java', 'elcmSepareparts/deleteSeparepartsInRecord', {
          record_id: row.record_id,
        }).then((response) => {
          if (response.status === 200) {
            this.$message({
              message: response.msg,
              type: 'success'
            });
            _this.getSparePartsInRecordList()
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
    getSparePartsInRecordById (recordId) {
      this.loadLock = true;
      let $this = this;
      this.$post('java', 'elcmSepareparts/getSeparepartsInById?record_id=' + recordId).then((res) => {
        this.loadLock = false;
        this.dialogVisible = true;
        if (res.status === 200) {
          //回显数据
          $this.$nextTick(function () {
            this.staticTypes.sparePartsAmount = {};
            this.ruleForm.in_time = new Date( res.data.in_time);
            this.setAmount(res.data.separepartsInList);
            $this.ruleForm.source_id = res.data.source_id;
            $this.uname = res.data.user_name;
            $this.ruleForm.record_id = res.data.record_id;
            $this.selectedSpareParts = res.data.separepartsInList;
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
    submitForm (formName) {
      let $this = this;
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if(this.selectedSpareParts.length == 0){
            $this.$message({
              message: `请添加备件信息！`,
              type: 'warning'
            });
            return ;
          }
          //校验备件数量是否每行都填写了
          this.selectedSpareParts.forEach(each => {
            let sparePartsId = each.spareparts_id;
            if(!this.staticTypes.sparePartsAmount[sparePartsId]){
              $this.$message({
                message: `编号为${each.number}的备件还没填写入库数量，请填写或移除该项！`,
                type: 'warning'
              });
              throw new Error("form check error")
            }
          })
          //处理入库时间
          if(typeof $this.ruleForm.in_time === "object")
            $this.ruleForm.in_time = formatDate($this.ruleForm.in_time, "");
          $this.submitSparePartsIn();
        } else {
          return false;
        }
      });
    },
    submitSparePartsIn () {
      let $this = this;
      let url = "addSeparepartsInRecord";
      if ($this.ruleForm.record_id) url = "updateSeparepartsInRecord";
      let separeparts = [];
      //设置表单中的设备
      for(let each in this.staticTypes.sparePartsAmount){
        separeparts.push({spareparts_id: each, amount: this.staticTypes.sparePartsAmount[each]});
      }
      this.ruleForm.separeparts = JSON.stringify(separeparts);
      this.$post('java', 'elcmSepareparts/' + url, this.ruleForm).then((res) => {
        if (res.status === 200) {
          $this.handleDialogClose();
          $this.getSparePartsInRecordList();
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
      this.staticTypes.sparePartsAmount = {};
      this.ruleForm.record_id = 0;
    },
    selectDisabled () {
      if (this.editDisabled) return false;
      return true;
    },
    deleteSpareParts () {
      let removeIds = this.removeSelections.map(each => each.spareparts_id);
      removeIds.forEach(each => {
        this.$delete(this.staticTypes.sparePartsAmount, each);
      });
      this.selectedSpareParts = this.selectedSpareParts.filter(each => removeIds.indexOf(each.spareparts_id) < 0)
    },
    choseDevice () {
      this.deviceList.dialogVisible = true;
      this.deviceList.choseType = 'multi';
      this.deviceList.selectedRow = this.selectedSpareParts;
    },
    closeDeviceDialog () {
      this.deviceList.dialogVisible = false;
    },
    confirmDeviceDialog (dialogObj) {
      this.selectedSpareParts = dialogObj.selectedData;
      this.deviceList.dialogVisible = false;
    },
    selectedChange (selections) {
      this.removeSelections = selections;
    },
    handleAmountChange (row, amount) { //入库数量改变
      this.staticTypes.sparePartsAmount[row.spareparts_id] = amount;
    }
  }
}
</script>

<style scoped lang='scss'>
  .device-spareParts-In{
    .el-divider {
      background: $positive-fa;
      width: 2px;
      height: 11px;
      margin: 0 2px;
    }
    .top-breadcrumb {
      color: $light
    }
    .condition-warp {
      padding: $box-inner-gap;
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
      padding:$box-inner-gap;
      background-color: $stable;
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
    .detail-dialog{
      .el-form{
        text-align: left;
      }
      .small-size{
        width: 150px;
      }
      .light-span{
        color: $light
      }

      /deep/ .el-dialog__body .el-form .el-row .el-table .el-table__body .el-table__row{
        td:nth-last-child(2){
          .cell{
            text-overflow: unset;
          }
        }
      }
    }
  }
</style>
