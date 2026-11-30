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
        <el-form-item label="统计时间 年：" class="title-height">
          <el-date-picker
            class="erts"
            type="year"
            v-model="year"
            format="yyyy"
            value-format="yyyy"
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
        <p>协力单位能源数据统计表</p>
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
        border
        min-height="600"
        :span-method="objectSpanMethod"
        style="width: 100%"
        :header-row-class-name="'tableheader'"
        :header-cell-style="{ background: '#1B294F' }"
        :row-class-name="tableRowClassName"
        :cell-class-name="tableCellClassName"
      >
        <el-table-column prop="title" label="名称"> </el-table-column>
        <el-table-column prop="type" label="数据"> </el-table-column>
        <el-table-column prop="data1" label="1月"> </el-table-column>
        <el-table-column prop="data2" label="2月"> </el-table-column>
        <el-table-column prop="data3" label="3月"> </el-table-column>
        <el-table-column prop="data4" label="4月"> </el-table-column>
        <el-table-column prop="data5" label="5月"> </el-table-column>
        <el-table-column prop="data6" label="6月"> </el-table-column>
        <el-table-column prop="data7" label="7月"> </el-table-column>
        <el-table-column prop="data8" label="8月"> </el-table-column>
        <el-table-column prop="data9" label="9月"> </el-table-column>
        <el-table-column prop="data10" label="10月"> </el-table-column>
        <el-table-column prop="data11" label="11月"> </el-table-column>
        <el-table-column prop="data12" label="12月"> </el-table-column>
        <el-table-column prop="sum" label="合计"> </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
      </div>
    </div>

    <el-dialog title="录入数据" :visible.sync="uploadFileData.dialogVisible" :before-close="uploadDialogClose" class="gg-dialog">
      <el-form label-width="120px">
        <el-form-item label="上传文件：">
          <el-upload
            class="upload-demo"
            ref="upload"
            :action="this.phpRootUrl + 'Data_entry/uploadXieli'"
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

export default {
  name: "xieliData",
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
      year: "",
      uploadFileData: {
        dialogVisible: false,
        fileList: [],
      }
    };
  },
  created() {
    this.loadLock = true;
    this.list();
  },
  methods: {
    tableCellClassName({ row, column, rowIndex, columnIndex }) {
      // if (column.property === 'type') {
      //   return `typecss`;
      // }
      return ''
    },
    tableRowClassName({row, rowIndex}) {
      let cla = 'rowother'
      if (row.title === '德益板车') {
        cla = 'row1';
      }
      if (row.title === '航润板车') {
        cla = 'row2';
      }
      if (row.title === '飞恒板车') {
        cla = 'row1';
      }
      if (row.title === '荣辉板车') {
        cla = 'row2';
      }
      if(rowIndex%6==5){
        cla += ' borderbottom'
      }
      return cla
    },
    //列表
    list() {
      this.$post("php", "Data_entry/index_xieli", {
        year: this.year,
      })
        .then((response) => {
          this.loadLock = false;
          this.tableData = response.data;
        })
        .catch((response) => {
          console.log(response);
        });
    },
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      // 最下面的合并
      if (columnIndex === 0&&row.title=='能耗总量 ( tce ) ') {
        return [1, 2];
      }
      if (columnIndex === 0&&row.title=='综合能耗 ( tce/万TEU ) ') {
        return [1, 2];
      }
      if (columnIndex === 0&&row.title=='二氧化碳减排量 ( 吨 ) ') {
        return [1, 2];
      }
      if (columnIndex === 0&&row.title=='二氧化碳排放强度 ( 吨/万TEU ) ') {
        return [1, 2];
      }
      // 第二列没有的话  不显示
      if (columnIndex === 1&&row.type=='') {
        return [0, 0];
      }

      if (columnIndex === 0) {
        if (rowIndex % 6 === 0) {
          return {
            rowspan: 6,
            colspan: 1
          };
        } else {
          return {
            rowspan: 0,
            colspan: 0
          };
        }
      }
    },
    downloadTemplate: function () {
      let a = document.createElement("a");
      a.setAttribute("href", this.phpRootUrl+"/uploadfile/download/xielidata.xlsx");
      a.setAttribute("download", "");
      //以下代码为下载此图片功能
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    print () {
      let content = document.querySelector('#tablebox').innerHTML;

      let mywindow = window.open('', '_blank');
      let postConditionStr = '协力单位能源数据统计表';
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
