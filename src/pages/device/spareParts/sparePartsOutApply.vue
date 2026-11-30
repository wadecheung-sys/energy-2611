<!-- 备件台账 -->
<template>
  <div class="device-spareParts-out-apply" v-loading="loadLock"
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
        <el-form-item label="申请人：">
          <el-input v-model="formInline.name" placeholder="请输入申请人名称" clearable></el-input>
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
            <span class="box-title">备件申请列表</span>
          </div>
        </el-col>
        <el-col :span="16" >
          <div class="top-bar">
            <el-button type="primary" class="right" :disabled="loadLock" @click="printData">打印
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
          prop="type_name"
          label="来源">
        </el-table-column>
        <el-table-column
          prop="apply_time"
          label="申请日期">
        </el-table-column>
        <el-table-column
          prop="user_name"
          label="申请人">
        </el-table-column>
        <el-table-column label="操作" width="180">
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
    <!-- 查看备件申请弹层 -->
    <el-dialog
      title="查看备件申请"
      :visible.sync="dialogVisible"
      width="60%"
      class="detail-dialog gg-dialog"
      :close-on-click-modal=false
      :before-close="handleDialogClose">
      <el-form :inline="true" label-position="right" label-width="80px" :model="ruleForm" :rules="rules" ref="ruleForm">
        <el-row>
          <el-col :span="8">
            <el-form-item label="申请时间：" prop="apply_time">
              <span class="light-span">{{ruleForm.apply_time}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="来源：" prop="source_name">
              <span class="light-span">{{ruleForm.source_name}}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="入库人：" prop="user_name">
              <span class="light-span">{{ruleForm.user_name}}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="领用人：" prop="draw_user" label-width="66px">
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
        </el-row>
        <el-row  style="margin-top: 10px">
          <el-table
            border
            tooltip-effect="dark"
            :data="sparePartsOutList"
            style="width: 100%"
            max-height="500">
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
              prop="inventory"
              label="库存量">
            </el-table-column>
            <el-table-column
              prop="amount"
              label="申请数量"
              width="150px">
            </el-table-column>
            <el-table-column
              prop="amount"
              label="出库数量"
              width="150px">
              <template slot-scope="scope">
                <el-input-number v-model="staticTypes.sparePartsAmount[scope.row.spareparts_id]" :controls=false @change="((amount) => handleAmountChange(scope.row,amount))" :min="0"></el-input-number>
              </template>
            </el-table-column>
            <el-table-column
              prop="out_amount"
              label="已出库数量">
            </el-table-column>
            <div slot="empty">
              <empty-data></empty-data>
            </div>
          </el-table>
        </el-row>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleDialogClose">取 消</el-button>
        <el-button type="primary" @click="submitForm('ruleForm')">确定出库</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import {getAllUser} from "@/utils/deviceTools.js"; //引入公共方法
import emptyData from '@/pages/common/empty';
import { getLastDay, getSession, formatDate } from "@/utils/tools";
export default {
  name: 'sparePartsOutApply',
  components: {emptyData},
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
        sparePartsAmount: {}, //要保存的备件和备件对应的数量
        drawUsers: [] //所有领用人
      },
      formInline: { //查询条件
        name: '', //申请人
        start_time: "", //开始时间
        end_time: "", //结束时间
        pageNum: 1, //当前页码
        pageSize: 16 //每页条数
      },
      tableData: [],
      dialogVisible: false,
      sparePartsOutList: [],  //备件申请下的备件列表
      ruleForm: {
        apply_id: 0,
        apply_time: '',
        user_name: '',
        source_name: '',
        draw_user: '',
        apply_user: 0,
        out_time: formatDate(new Date(), "hms")
      },
      rules: {},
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
      this.getSparePartsOutApplyList();//获取备件申请列表
      this.getDrawUserList();//获取所有领用人
    },
    getSparePartsOutApplyList () {
      let $this = this;
      $this.loadLock = true;
      this.$post('java', 'elcmSepareparts/getSeparepartsApply', this.formInline).then((res) => {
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
          this.ruleForm.draw_user = res.data[0].user_id;
        }
      })
    },
    setPageInfo(val) {
      this.formInline.pageNum = this.pagenation.currentPage; //当前条件不变 仅改变页码
      this.formInline.pageSize = this.pagenation.pageSize;
      this.getSparePartsOutApplyList();
    },
    search () {
      this.formInline.pageNum = 1
      this.pagenation.currentPage = 1;
      this.getSparePartsOutApplyList();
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
          message: "请至少选择一条申请单进行打印！",
          type: 'warning'
        });
        return;
      }
      let selectedIds = this.staticTypes.selectedRows.toString();
      let routeData = this.$router.resolve({
        path: '/sparePartsOutApplyPrint',
        query: {
          selectedIds: selectedIds
        }
      });
      window.open(routeData.href, '_blank');
    },
    handleSelectionChange (val) {
      let selectedRows = [];
      val.forEach(each => {
        selectedRows.push(each.apply_id);
      })
      this.staticTypes.selectedRows = selectedRows;
    },
    openDetail (row) {
      this.getSparePartsInRecordById(row.apply_id);
    },
    getSparePartsInRecordById (applyId) {
      this.loadLock = true;
      let $this = this;
      this.$post('java', 'elcmSepareparts/getSeparepartsApplyOut?apply_id=' + applyId).then((res) => {
        this.loadLock = false;
        this.dialogVisible = true;
        if (res.status === 200) {
          //回显数据
          $this.$nextTick(function () {
            this.ruleForm.apply_time = res.data.apply_time;
            $this.ruleForm.source_name = `${res.data.type_name}(${res.data.apply_number})`;
            $this.ruleForm.user_name = res.data.user_name;
            $this.ruleForm.apply_user = res.data.apply_user;
            $this.ruleForm.apply_id = res.data.apply_id;
            $this.sparePartsOutList = res.data.separepartsOutList;
            $this.staticTypes.sparePartsAmount = {};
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
          //检查是否有填写出库数量，最少填写一个才能保存
          let count = 0;
          for(let each in $this.staticTypes.sparePartsAmount){
            if($this.staticTypes.sparePartsAmount[each] && $this.staticTypes.sparePartsAmount[each] != 0)
              count ++;
          }
          if(count === 0){
            this.$message({
              message: "请至少填写一个备件的出库数量！",
              type: 'warning'
            });
            return;
          }
          //校验输入的出库数量和已出库数量是否小于申请数量
          this.sparePartsOutList.forEach(each => {
            let sparePartsId = each.spareparts_id;
            if(this.staticTypes.sparePartsAmount[sparePartsId]){
              let applyCount = each.amount;
              let outCount = each.out_amount + this.staticTypes.sparePartsAmount[sparePartsId];
              if(outCount > applyCount){
                $this.$message({
                  message: `编号为${each.number}的备件出库数量过多，请重新填写！`,
                  type: 'warning'
                });
                throw new Error("form check error")
              }
            }else{//如果没填写数量则设置0
              this.staticTypes.sparePartsAmount[sparePartsId] = 0;
            }
          })
          $this.submitSparePartsApplyOut();
        } else {
          return false;
        }
      });
    },
    submitSparePartsApplyOut () {
      let $this = this;
      let sparePartsAmount = this.staticTypes.sparePartsAmount;
      let separeparts = [];
      //设置表单中的设备
      for(let each in sparePartsAmount){
          separeparts.push({spareparts_id: each, amount: sparePartsAmount[each]});
      }
      this.ruleForm.separeparts = JSON.stringify(separeparts);
      this.$post('java', 'elcmSepareparts/addSeparepartsOutRecord', this.ruleForm).then((res) => {
        if (res.status === 200) {
          $this.handleDialogClose();
          $this.getSparePartsOutApplyList();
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
    },
    handleAmountChange (row, amount) { //数量改变
      this.staticTypes.sparePartsAmount[row.spareparts_id] = amount;
    }
  }
}
</script>

<style scoped lang='scss'>
  .device-spareParts-out-apply{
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
