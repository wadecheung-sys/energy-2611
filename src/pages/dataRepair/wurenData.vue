<template>
  <div
    class="con_wrap"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <div class="select_wrap condition-warp">
      <el-form :inline="true">
        <el-form-item label="车号：">
          <el-input placeholder="请输入车号" v-model="alias"></el-input>
        </el-form-item>
        <el-form-item label="所属单位：">
          <el-input placeholder="请输入所属单位" v-model="danwei"></el-input>
        </el-form-item>
        <el-form-item label="时间：" class="title-height">
          <el-date-picker
            class="erts"
            type="date"
            v-model="from"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd"
            :picker-options="pickerOptions0"
            placeholder="请选择"
          >
          </el-date-picker>
          <el-date-picker
            class="erts"
            type="date"
            v-model="to"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd"
            :picker-options="pickerOptions0"
            placeholder="请选择"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="list" style="margin-left: 15px"
            >查询</el-button
          >
        </el-form-item>
      </el-form>
    </div>

    <!--信息表格-->
    <div class="table_wrap">
      <div class="top-bar">
        <p>无人平板车</p>
        <p class="bar_p">
          <el-button class="el-button--drimary" @click="downloadTemplate">下载模板</el-button>
          <el-button class="el-button--drimary" @click="uploadFileData.dialogVisible = true">导入</el-button>
          <el-button class="el-button--drimary" @click="print">打印</el-button>
        </p>
      </div>
      <div id="tablebox">
      <el-table
        id="alermTable"
        :data="tableData"
        min-height="600"
        style="width: 100%"
      >
        <el-table-column prop="id" label="序号"> </el-table-column>
        <el-table-column prop="alias" label="车号"> </el-table-column>
        <el-table-column prop="danwei" label="所属单位"> </el-table-column>
        <el-table-column prop="date" label="日期"> </el-table-column>
        <el-table-column prop="power" label="能耗(kWh)" sortable> </el-table-column>
        <el-table-column prop="zuoye" label="作业量(teu)" sortable> </el-table-column>
        <el-table-column prop="dpower" label="单箱能耗(kWh/teu)" sortable> </el-table-column>
        <el-table-column prop="dzuoye" label="单箱标准值(kWh/teu)" sortable> </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
      
      <!--页码-->
      <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page.sync="pagNum" :page-size="sizeNum" layout="total, prev, pager, next, jumper" :total="total_num">
      </el-pagination>
      </div>
    </div>

    <el-dialog title="录入数据" :visible.sync="uploadFileData.dialogVisible" :before-close="uploadDialogClose" class="gg-dialog">
      <el-form label-width="120px">
        <el-form-item label="上传文件：">
          <el-upload
            class="upload-demo"
            ref="upload"
            :action="this.phpRootUrl + 'Data_entry/uploadWuren'"
            :on-preview="handlePreview"
            :on-success='handleSuccess'
            :on-remove="handleRemove"
            :before-remove="beforeRemove"
            :on-exceed='handleExceed'
            :auto-upload="false"
            :with-credentials="true"
            name="url"
            :limit='1'
            multiple
            :file-list="uploadFileData.fileList">
            <el-button slot="trigger" size="small" type="primary"
              >点击上传</el-button
            >
            <div slot="tip" class="el-upload__tip">
              只能上传.xlsx、.xls结尾的文件
            </div>
          </el-upload>
        </el-form-item>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="uploadDialogClose">取 消</el-button>
        <el-button type="primary" @click="submitUpload">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import emptyData from "@/pages/common/empty";
import {
    getLastDay,
    getNowFormatDate
  } from "@/utils/tools";

export default {
  name: "wurenData",
  components: {
    emptyData,
  },
  data: function () {
    return {
      loadLock: false,
      tableData: [],
      pickerOptions0: {
        disabledDate: (time) => {
          return time.getTime() > Date.now();
        },
      },
      from: "",
      to: "",
      alias:"",
      danwei:"",
      uploadFileData: {
        dialogVisible: false,
        fileList: [],
      },
      pagSize:12,
      pagNum:1,
      sizeNum:10,
      total_num:0
    };
  },
  created() {
    this.loadLock = true;
    this.from = getNowFormatDate();
    this.to = getNowFormatDate();
    this.list();
  },
  methods: {
    handleSizeChange(val) {
      this.sizeNum = val;
      this.pagNum = 1;
      this.list();
    },
    handleCurrentChange(val) {
      this.pagNum = val
      this.list();
    },
    //列表
    list() {
      this.$post("php", "Data_entry/index_wuren", {
        from: this.from,
        to: this.to,
        alias: this.alias,
        danwei: this.danwei,
        pagNum:this.pagNum,
        pagSize:this.pagSize
      })
        .then((response) => {
          this.loadLock = false;
          this.tableData = response.data;
        })
        .catch((response) => {
          console.log(response);
        });
    },
    downloadTemplate: function () {
      let a = document.createElement("a");
      a.setAttribute("href", this.phpRootUrl+"/uploadfile/download/wurendata.xlsx");
      a.setAttribute("download", "");
      //以下代码为下载此图片功能
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    print () {
      let content = document.querySelector('#tablebox').innerHTML;

      let mywindow = window.open('', '_blank');
      let postConditionStr = '无人平板车能耗作业表';
      mywindow.document.write('<html><head><title>' + postConditionStr + '</title>');
      mywindow.document.write('</head><style> body{zoom: 0.5;} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;} th{color:#fff;}' +
        '</style><body>');
      mywindow.document.write('<table style="width: 100%">' + content + '</table>');
      mywindow.document.write('</body></html>');
      mywindow.document.close(); // necessary for IE >= 10
      mywindow.focus(); // necessary for IE >= 10*/
      mywindow.print();
    },
    uploadDialogClose() { //关闭dialog调用的函数
      this.uploadFileData.dialogVisible = false
      this.uploadFileData.fileList = [];
    },
    handleRemove(file, fileList) {
      console.log(file, fileList);
    },
    handlePreview(file) {
      console.log(file);
    },
    beforeRemove(file, fileList) { //移除询问弹窗
      return this.$confirm(`确定移除 ${ file.name }？`);
    },
    handleExceed() { //超出最大上传数
      this.$message.error('一次只能上传一条资料')
    },
    submitUpload() { //上传弹窗的确定按钮
      this.uploadFileData.dialogVisible = true;
      this.$refs.upload.submit();
    },
    handleSuccess(res) { //上传成功的时候
      console.log(res);
      if(res.status == 200) {
        this.$message.success(res.msg);
        this.uploadFileData.dialogVisible = false;
        this.uploadFileData.fileList = [];
        this.list();
      } else {
        this.$message.error(res.msg);
      }
    },
  },
};
</script>
<style scoped>

>>>.el-table td.el-table__cell{
  border: 1px solid #fff !important;
  text-align: center !important;
}

>>>.el-table .typecss .cell{
  overflow: auto;
  white-space: nowrap;
  text-overflow: clip;
}

>>>.el-table th.el-table__cell{
  border: 1px solid #fff !important;
}
>>>.el-table tr.row1{
  background-color: #3556a3cf;
}
>>>.el-table tr.row2{
  background-color: #445d9886;
}
>>>.el-table tr.row3{
  background-color: #1787a0;
}
>>>.el-table tr.row4{
  background-color: #116a8b;
}
>>>.el-table tr.row5{
  background-color: #0e4677;
}
>>>.el-table tr.row6{
  background-color: #0d3a87;
}
>>>.el-table tr.rowother{
  background-color: #1942a3b5;
}
>>>.el-table tr.borderbottom{
  border-bottom: 3px solid #fff;
}
>>>.el-table .el-table__body{
  border-collapse: collapse;
}
</style>
<style scoped lang="scss">


.el-form-item {
  margin-bottom: 0;
}

.handlebtns {
  background: none;
  border: 1px solid #d50000;
  color: #d50000;
}

.title-height {
  display: inline-block;
}

.el-form .el-form-item__label {
  margin-left: 10px;
}

.lintits .el-form-item__label {
  margin-right: 10px;
}

.el-button--drimary {
  background: #243360;
  border: 1px solid #243360;
  color: white;
}

.meunModel {
  span {
    display: inline-block;
    width: 82px;
    height: 34px;
    line-height: 34px;
    text-align: center;
    background: #243360;
    color: #ffffff;
    margin-left: 8px;
    border-radius: 2px;
  }
}

.warning-row {
  background: #1b294f !important;
}

.con_wrap {
  height: 820px;

  .select_wrap {
    padding: $box-inner-gap;
    background: $stable;

    .select_name {
      color: $light;
      font-size: 14px;
      width: 71px;
      text-align: right;
      margin-left: 5px;
    }

    .area-select-box {
      margin-left: 10px;
      background: none;
      max-width: 150px;
    }
  }

  /*按钮样式*/
  .btn {
    margin-left: 5px;
  }

  .is_deal,
  .is_register {
    background: #121e33;
    border-color: #494646;
  }

  .table_wrap {
    background: $stable;
    margin-top: $box-outer-gap;
    padding: $box-inner-gap;

    
    .top-bar {
      padding: 0 10px;
      color: #ffffff;
      font-size: 15px;
      display: flex;

      .bar_p {
        margin-left: auto;
      }
    }

    .el-table__body-wrapper {
      background: $stable;
    }

    .connect_line {
      color: #ddd;
    }

    .el-link.el-link--primary {
      margin: 0 7.5px;
    }
  }

  .detail_name,
  .detail_con {
    color: $light;
  }

  .el-table--striped .el-table__body tr.el-table__row--striped td,
  .el-table {
    background: none;
    td.el-table__cell{
      // border: 1px solid #174CB0;
      border: 1px solid #fff;
    }
  }
}

.BoxWrap {
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
  position: fixed;
  left: 0;
  top: 0;

  .contentModel {
    width: 935px;
    // height: 402px;
    background: #555e7f;
    position: absolute;
    left: 50%;
    top: 50%;
    color: #000;
    transform: translate(-50%, -50%);
    z-index: 99999;

    .title {
      font-size: 16px;
      margin: 0;
      padding: 13px 0;
      border-bottom: 1px solid #e5e5e5;
      text-indent: 20px;
    }

    .contWarp {
      padding: 0 46px 0 40px;
      margin-top: 10px;

      .inner_con {
        > .el-input__inner {
          background: none;
          border: 1px solid #e5e5e5;
          border-radius: 0;
          color: black;
          box-shadow: inset 0 0 0px $border-color;
          // width: 136px;
          height: 33px;
          // line-height: 33px;
        }
      }

      span {
        &:nth-child(1) {
          margin-right: 5px;
        }
      }

      input {
        width: 136px;
        height: 33px;
        line-height: 33px;
        margin-right: 5px;
        border: 1px solid #e5e5e5;
        padding: 0 5px;
      }
    }

    .spanwarp {
      padding: 10px 46px 10px 40px;

      span {
        width: 190px;
        display: inline-block;
        text-align: center;
        margin-right: 5px;
        font-size: 16px;
        font-weight: 600;
      }

      .span1 {
        width: 200px;
      }
    }

    .btnpad {
      padding: 10px 64px;
      text-align: right;
      border-top: 1px solid #e5e5e5;
      margin: 0;

      .quit {
        color: #999999;
      }

      .quedin {
        background-color: #555e7f;
      }
    }
  }
}
</style>
