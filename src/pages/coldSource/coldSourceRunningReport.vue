<template>
  <div class="running-report-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="日期：">
          <el-date-picker value-format="yyyy-MM-dd" format="yyyy-MM-dd" type="date" placeholder="开始日期"
                          v-model="formInline.startDate"
                          :picker-options="formInline.pickerOptionsMonthTo"
                          style="width: 100%;"></el-date-picker>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
      <div class="tool-box">
        <ul class="tool-list">
          <!--<el-button-->
            <!--class="tool-item download"-->
            <!--type="primary"-->
            <!--@click="dialogFormVisible = true"-->
          <!--&gt;数据导入-->
          <!--</el-button>-->
          <!--<el-button-->
            <!--class="tool-item download"-->
            <!--type="primary"-->
            <!--:loading="loadingBtnFlag === '2'"-->
            <!--@click="download()"-->
          <!--&gt;下载-->
          <!--</el-button>-->
          <!--<el-button-->
            <!--class="tool-item print"-->
            <!--:loading="loadingBtnFlag === '3'"-->
            <!--type="primary"-->
            <!--@click="print()"-->
          <!--&gt;打印-->
          <!--</el-button>-->
        </ul>
      </div>
    </div>
    <div class="table-warp">
      <div class="top-bar">
        <el-button
          class="right download"
          type="primary"
          @click="dialogFormVisible = true"
        >数据导入
        </el-button>
      </div>
      <el-table
        :data="tableData"
        border
        style="width: 100%">
        <el-table-column
          prop="date"
          label="日期"
          width="100">
        </el-table-column>
        <el-table-column
          prop="hour"
          label="小时">
        </el-table-column>
        <el-table-column
          prop="air_conditioner_number"
          label="空调机组编号" width="120">
        </el-table-column>
        <el-table-column
          prop="mainframe_number"
          label="主机配电柜编号" width="120">
        </el-table-column>
        <el-table-column
          prop="water_number"
          label="冷水泵编号"
          width="100">
        </el-table-column>
        <!--<el-table-column-->
          <!--prop="start_time"-->
          <!--label="开始时间"-->
          <!--width="100">-->
        <!--</el-table-column>-->
        <!--<el-table-column-->
          <!--prop="end_time"-->
          <!--label="结束时间"-->
          <!--width="100">-->
        <!--</el-table-column>-->
        <!--<el-table-column-->
          <!--prop="cumulant"-->
          <!--label="累计运行时间"-->
          <!--width="120">-->
        <!--</el-table-column>-->
        <el-table-column
          prop="eva_water_in_temp"
          label="蒸发器水温-进水"
          width="120">
        </el-table-column>
        <el-table-column
          prop="eva_water_out_temp"
          label="蒸发器水温-出水"
          width="120">
        </el-table-column>
        <el-table-column
          prop="eva_temp"
          label="蒸发温度">
        </el-table-column>
        <el-table-column
          prop="eva_pres"
          label="蒸发压力">
        </el-table-column>
        <el-table-column
          prop="cond_water_in_temp"
          label="冷凝器水温-进水"
          width="120">
        </el-table-column>
        <el-table-column
          prop="cond_water_out_temp"
          label="冷凝器水温-出水"
          width="120">
        </el-table-column>
        <el-table-column
          prop="cond_temp"
          label="冷凝温度">
        </el-table-column>
        <el-table-column
          prop="cond_pres"
          label="冷凝压力">
        </el-table-column>
        <el-table-column
          prop="lube_temp"
          label="润滑油-油温" width="120">
        </el-table-column>
        <el-table-column
          prop="lube_level"
          label="润滑油-油压差" width="120">
        </el-table-column>
        <el-table-column
          prop="lube_pres"
          label="润滑油-油位" width="120">
        </el-table-column>
        <el-table-column
          prop="water_seg_temp"
          label="分水器-温度" width="120">
        </el-table-column>
        <el-table-column
          prop="water_seg_pres"
          label="分水器-压力" width="120">
        </el-table-column>
        <el-table-column
          prop="water_collector_temp"
          label="集水器-温度" width="120">
        </el-table-column>
        <el-table-column
          prop="water_collector_pres"
          label="集水器-压力" width="120">
        </el-table-column>
        <el-table-column
          prop="frozen_pump_pres_in"
          label="冷冻泵号泵压力-进水" width="140">
        </el-table-column>
        <el-table-column
          prop="frozen_pump_pres_out"
          label="冷冻泵号泵压力-出水" width="140">
        </el-table-column>
        <el-table-column
          prop="frozen_temp_pres_in"
          label="冷冻泵冷冻水温度-进水" width="160">
        </el-table-column>
        <el-table-column
          prop="frozen_temp_pres_out"
          label="冷冻泵冷冻水温度-出水" width="160">
        </el-table-column>
        <el-table-column
          prop="cooling_pump_pres_in"
          label="冷却泵号泵压力-进水" width="160">
        </el-table-column>
        <el-table-column
          prop="cooling_pump_pres_out"
          label="冷却泵号泵压力-出水" width="160">
        </el-table-column>
        <el-table-column
          prop="cooling_temp_pres_in"
          label="冷却泵冷冻水温度-进水" width="160">
        </el-table-column>
        <el-table-column
          prop="cooling_temp_pres_out"
          label="冷却泵冷冻水温度-出水" width="160">
        </el-table-column>
        <el-table-column
          prop="mainframe_vol"
          label="主机配电柜电压" width="120">
        </el-table-column>
        <el-table-column
          prop="mainframe_elec"
          label="主机配电柜电流" width="120">
        </el-table-column>

        <el-table-column
          prop="unit_load"
          label="机组负荷">
        </el-table-column>
        <el-table-column
          prop="out_temp"
          label="室外温度">
        </el-table-column>
        <el-table-column
          prop="deliver"
          label="交班人">
        </el-table-column>
        <el-table-column
          prop="receiver"
          label="接班人">
        </el-table-column>
        <el-table-column
          prop="charger"
          label="负责人">
        </el-table-column>
        <el-table-column
          prop="remark"
          label="备注">
        </el-table-column>


        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
    </div>

    <el-dialog class="gg-dialog" title="录入数据" :visible.sync="dialogFormVisible">
      <el-form label-width="120px">
        <el-form-item label="导入数据类型：">
          <!--<el-select v-model="form.region" placeholder="请选择">-->
          <!--<el-option :label="item.name" :value="item.value" v-for="item in types"></el-option>-->
          <!--</el-select>-->
          <el-button class="tool-item print" type="primary" @click="downloadTemplate">下载模板</el-button>
        </el-form-item>
        <el-form-item label="上传文件：">
          <el-upload
            class="upload-demo"
            ref="upload"
            action=""
            :on-change="handleFileChange"
            :on-remove="handleFileChange"
            :multiple="false"
            :accept="'.xls,.xlsx'"
            :file-list="dialog.fileList"
            :auto-upload="false">
            <el-button slot="trigger" size="small" type="primary">点击上传</el-button>
            <div slot="tip" class="el-upload__tip">只能上传.xlsx、.xls结尾的文件，且不超过500kbb</div>
          </el-upload>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="onConfirmClick">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'
  import emptyData from '@/pages/common/empty'
  import {getLastDay, getNowFormatDate, formatDate} from '../../utils/tools'

  export default {
    name: 'coldSourceRunning',
    components: {emptyData},
    data() {
      return {
        loadLock: false,
        loadingBtnFlag: '',
        dialogFormVisible: false,
        pid: getSession("projectId"),
        formInline: {
          startDate: getNowFormatDate(),
          pickerOptionsMonthTo: {
            disabledDate: (time) => {
              if (this.formInline.startDate != "") {
                return time.getTime() > new Date().getTime();
              }
            }
          },
        },
        tableData: [],
        dialog: {
          fileList: []
        },
      }
    },


    mounted() {
      this.getData();
    },
    methods: {
      buildCondition: function () {
        let obj = {};
        obj.sheetNo = '4';
        obj.startDate = this.formInline.startDate;
        return obj;
      },
      getData: function () {
        this.loadLock = true;
        let $this = this;
        return this.$post('php', 'report/queryv3', this.buildCondition()).then(function (response) {
          $this.loadLock = false;
          if (response.status === 200) {
            $this.tableData = response.data;
            //$this.renderPage(response.data);
          } else {
            $this.$message.error(response.msg);
          }
        }, err => {
          $this.loadLock = false;
        });
      },
      onSubmit: function () {
        this.getData();
      },
      onConfirmClick: function () {
        let $this = this, param = {};
        let form = new FormData();
        form.append('file', this.dialog.fileList[0].raw);
        param.file = form;
        return this.$ajax.post("s1/report/import", form, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          $this.loadLock = false;
          if (response.status === 200) {
            $this.$message.success(response.msg);
            $this.getData();
            $this.dialogFormVisible = false;
          } else {
            $this.$message.error(response.msg);
          }
        }, err => {
          $this.loadLock = false;
        });
      },
      handleFileChange: function (val, files) {
        this.dialog.fileList = files.slice(-1);
      },
      downloadTemplate: function () {
        let a = document.createElement('a');
        a.setAttribute('href', 's1/report/download?type=2');
        a.setAttribute('download', "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
      },
      print: function (option) {
        this.loadingBtnFlag = "3";
        this.printHtml({'htmlTitle': '运行记录表', 'selector': '.table-warp', 'type': 'canvas',bgColor:'#000'});
        this.loadingBtnFlag = "";
      },
      download: function (option) {
        this.loadingBtnFlag = "2";
        this.getPdf({'htmlTitle': '运行记录表',bgColor:'#000', 'selector': '.table-warp','style':'body{zoom: 0.5;} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;}'});
        this.loadingBtnFlag = "";
      },
    }
  }
</script>
<style scoped lang="scss">
  .running-report-wrap {
    width: 100%;
    padding: $box-inner-gap;
    background-color: $stable;

    .empty-warp {
      padding: 5.9%;
    }
    .condition-warp {
      width: 100%;
      position: relative;

      .tool-box {
        position: absolute;
        top: 0;
        right: 0;
      }
    }
    .table-warp{
      .top-bar {
        margin: 0 0 10px;
        overflow: hidden;

        .el-button {
          margin: 0 5px;
        }
      }
    }
  }
</style>
