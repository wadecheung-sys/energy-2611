<!-- 出库管理 -->
<template>
  <div class="device-spareParts-out-detail" v-loading="loadLock"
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
        <el-form-item label="出库单编号：">
          <el-input v-model="formInline.number" placeholder="请输入出库单编号" clearable></el-input>
        </el-form-item>
        <el-form-item label="出库人：">
          <el-input v-model="formInline.name" placeholder="请输入出库人名称" clearable></el-input>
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
            <span class="box-title">出库记录</span>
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
        max-height="618"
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
          label="出库单编号">
        </el-table-column>
        <el-table-column
          prop="out_time"
          label="出库日期">
        </el-table-column>
        <el-table-column
          prop="out_user"
          label="出库人">
        </el-table-column>
        <el-table-column
          prop="source_name"
          label="来源">
        </el-table-column>
        <el-table-column
          prop="apply_user"
          label="申请人">
        </el-table-column>
        <el-table-column
          prop="draw_user"
          label="领用人">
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
    <!-- 新增出库单弹层 -->
    <el-dialog
      :title="staticTypes.activeTagName"
      :visible.sync="dialogVisible"
      width="60%"
      class="detail-dialog gg-dialog"
      :close-on-click-modal=false
      :before-close="handleDialogClose">
      <el-form :inline="true" label-position="right" label-width="80px"  :disabled="editDisabled" :model="ruleForm" :rules="rules" ref="ruleForm">
        <el-row>
          <el-col :span="8">
            <el-form-item label="申请时间：" prop="apply_time">
              <el-date-picker
                :disabled="apply_id != null"
                style="width: 190px"
                v-model="ruleForm.apply_time"
                type="date"
                :clearable=false
                placeholder="选择申请时间"
                value-format="yyyy-MM-dd">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="来源：" prop="source_name">
              <el-input :disabled="apply_id != null" v-model="ruleForm.source_name" placeholder="请输入来源名称" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="申请人：" prop="apply_user">
              <el-select class="small-size" :disabled="apply_id != null" v-model="ruleForm.apply_user" placeholder="请选择">
                <el-option
                  v-for="item in staticTypes.applyUsers"
                  :key="item.user_id"
                  :label="item.user_name"
                  :value="item.user_id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="出库日期：" prop="out_time">
              <el-date-picker
                style="width: 190px"
                v-model="ruleForm.out_time"
                type="date"
                :clearable=false
                placeholder="选择出库时间"
                value-format="yyyy-MM-dd">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出库人：" prop="uname">
              <span class="light-span">{{uname}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="领用人：" prop="draw_user">
              <el-select class="small-size" v-model="ruleForm.draw_user" placeholder="请选择">
                <el-option
                  v-for="item in staticTypes.drawUsers"
                  :key="item.user_id"
                  :label="item.user_name"
                  :value="item.user_id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="2">
            <span class="box-title">备件清单</span>
          </el-col>
          <el-col :span="12">
            <el-link type="primary" :disabled="editDisabled || apply_id != null" :underline="false" class="classlink" @click="choseDevice">添加备件</el-link>
            <el-link type="danger" :disabled="editDisabled || apply_id != null" :underline="false" class="classlink" @click="deleteSpareParts()">移除备件</el-link>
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
              label="出库数量"
              width="150px">
              <template slot-scope="scope">
                <el-input-number :disabled="editDisabled || apply_id != null" v-model="staticTypes.sparePartsAmount[scope.row.spareparts_id]" :controls=false @change="((amount) => handleAmountChange(scope.row,amount))" :min="0"></el-input-number>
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
import {getAllUser, getUserInfo} from "@/utils/deviceTools.js"; //引入公共方法
import emptyData from '@/pages/common/empty';
import { getLastDay, getSession, formatDate } from "@/utils/tools";
import sparePartsList from '@/components/device/chosenSparePartsTemplate.vue';
export default {
  name: 'sparePartsOutDetail',
  components: {emptyData, sparePartsList},
  data: function () {
    return {
      loadLock: false,
      staticTypes: {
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
        pageSize: 16 //每页条数
      },
      tableData: [],
      editDisabled: false,
      dialogVisible: false,
      uname: '',
      ruleForm: {
        record_id: 0,
        apply_time: formatDate(new Date(), ""),
        source_name: '',
        apply_user: '',
        out_time: formatDate(new Date(), ""),
        draw_user: '',
      },
      rules: {
        source_name: [
          { required: true, message: '请输入来源名称', trigger: 'blur' },
        ],
      },
      selectedSpareParts: [], //选中的所有备件
      deviceList: {//选择备件弹框数据
        dialogVisible: false,
        choseType: 'multi',
        selectedRow: []
      },
      removeSelections: [], //要移除的备件
      apply_id: null, //如果是备件申请过来的出库信息有此值
      pagenation: { //分页参数
        pageSize: 16,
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
      this.getSparePartsOutRecordList();//获取备件出库列表
      this.getDrawUserList();//获取所有领用人
      this.getUserInfo(); //获取当前登录用户信息
    },
    getSparePartsOutRecordList () {
      let $this = this;
      $this.loadLock = true;
      this.$post('java', 'elcmSepareparts/getSeparepartsOutRecord', this.formInline).then((res) => {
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
    getDrawUserList () {
      getAllUser().then((res) => {
        if (res.status === 200) {
          this.staticTypes.drawUsers = res.data;
          this.staticTypes.applyUsers = res.data;
          this.ruleForm.draw_user = res.data[0].user_id;
          this.ruleForm.apply_user = res.data[0].user_id;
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
      this.getSparePartsOutRecordList();
    },
    search () {
      this.formInline.pageNum = 1;
      this.pagenation.currentPage = 1;
      this.getSparePartsOutRecordList();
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
          message: "请至少选择一条出库单进行打印！",
          type: 'warning'
        });
        return;
      }
      let selectedIds = this.staticTypes.selectedRows.toString();
      let routeData = this.$router.resolve({
        path: '/sparePartsOutDetailPrint',
        query: {
          selectedIds: selectedIds
        }
      });
      window.open(routeData.href, '_blank');
    },
    handelAdd () {
      this.staticTypes.activeTagName = "新增出库单"
      this.editDisabled = false;
      this.selectedSpareParts = [];
      this.apply_id = null;
      this.staticTypes.sparePartsAmount = {};
      this.dialogVisible = true;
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
      this.staticTypes.activeTagName = "查看出库单";
      this.getSparePartsOutRecordById(row.record_id);
    },
    edit (row) {
      this.editDisabled = false;
      this.staticTypes.activeTagName = "修改出库单";
      this.getSparePartsOutRecordById(row.record_id);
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
        this.$post('java', 'elcmSepareparts/deleteSeparepartsOutRecord', {
          record_id: row.record_id,
        }).then((response) => {
          if (response.status === 200) {
            this.$message({
              message: response.msg,
              type: 'success'
            });
            _this.getSparePartsOutRecordList()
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
    getSparePartsOutRecordById (recordId) {
      this.loadLock = true;
      let $this = this;
      this.$post('java', 'elcmSepareparts/getSeparepartsOutById?record_id=' + recordId).then((res) => {
        this.loadLock = false;
        this.dialogVisible = true;
        if (res.status === 200) {
          //回显数据
          $this.$nextTick(function () {
            this.staticTypes.sparePartsAmount = {};
            this.ruleForm.out_time = new Date( res.data.out_time);
            this.ruleForm.apply_time = new Date( res.data.apply_time);
            this.setAmount(res.data.separepartsOutList);
            $this.ruleForm.source_name = res.data.source_name;
            $this.ruleForm.apply_user = res.data.apply_user;
            $this.ruleForm.draw_user = res.data.draw_user;
            $this.apply_id = res.data.apply_id;
            $this.uname = res.data.out_user_name;
            $this.ruleForm.record_id = res.data.record_id;
            $this.selectedSpareParts = res.data.separepartsOutList;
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
                message: `编号为${each.number}的备件还没填写出库数量，请填写或移除该项！`,
                type: 'warning'
              });
              throw new Error("form check error")
            }
            //为修改操作时校验每行出库数量是否大于库存
            if(this.staticTypes.sparePartsAmount[sparePartsId]){
              if($this.ruleForm.record_id){
                if(each.inventory + each.amount - this.staticTypes.sparePartsAmount[sparePartsId] < 0){
                  $this.$message({
                    message: `编号为${each.number}的备件出库数量超过库存量！`,
                    type: 'warning'
                  });
                  throw new Error("Out of stock")
                }
              }else{
                if(each.inventory < this.staticTypes.sparePartsAmount[sparePartsId]){
                  $this.$message({
                    message: `编号为${each.number}的备件出库数量超过库存量！`,
                    type: 'warning'
                  });
                  throw new Error("Out of stock")
                  }
                }
            }
          })
          //处理出库时间
          if(typeof $this.ruleForm.out_time === "object")
            $this.ruleForm.out_time = formatDate($this.ruleForm.out_time, "hms");
          //处理申请时间
          if(typeof $this.ruleForm.apply_time === "object")
            $this.ruleForm.apply_time = formatDate($this.ruleForm.apply_time, "hms");
          $this.submitSparePartsOut();
        } else {
          return false;
        }
      });
    },
    submitSparePartsOut () {
      let $this = this;
      let url = "addSeparepartsOutRecord";
      if ($this.ruleForm.record_id) url = "updateSeparepartsOutRecord";
      let separeparts = [];
      //设置表单中的设备
      for(let each in this.staticTypes.sparePartsAmount){
        separeparts.push({spareparts_id: each, amount: this.staticTypes.sparePartsAmount[each]});
      }
      this.ruleForm.separeparts = JSON.stringify(separeparts);
      this.$post('java', 'elcmSepareparts/' + url, this.ruleForm).then((res) => {
        if (res.status === 200) {
          $this.handleDialogClose();
          $this.getSparePartsOutRecordList();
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
      if (this.editDisabled || this.apply_id != null) return false;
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
    handleAmountChange (row, amount) { //出库数量改变
      this.staticTypes.sparePartsAmount[row.spareparts_id] = amount;
    }
  }
}
</script>

<style scoped lang='scss'>
  .device-spareParts-out-detail{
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
    .classlink {
      margin-left: 10px;
    }
    .top-breadcrumb {
      color: $light
    }
    .table-warp {
      margin-top: $box-outer-gap;
      padding: $box-inner-gap;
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
        color: $textColor;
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
