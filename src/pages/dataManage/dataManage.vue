<!-- 资料管理 -->
<template>
  <div class="dataManage" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="screen_top">
      <el-row>
        <span class="screen_text leftCol">文件名称：</span>
        <el-col :span="3"><el-input v-model="fileNameInput" placeholder="请输入文件名称"></el-input></el-col>
        <el-col :span="1"><el-button type="primary" @click="requireData">查询</el-button></el-col>
        <el-col class="rightCol" :span="1"><el-button type="primary" @click="uploadFile">上传</el-button></el-col>
      </el-row>
    </div>
    <div class="listTitle"><b>文件管理</b></div>
    <div class="show_main">
      <el-row>
        <div class="item_wrap" v-for="(item,index) in dataList" :key="'file' + index">
          <div class="img_wrap">
            <img v-if="item.file_ext === 'docx' || item.file_ext === 'doc'" :src="doc" alt="">
            <img v-else-if="item.file_ext === 'dwg'" :src="require('@/assets/images/fileManage/dwg.png')" alt="">
            <img v-else-if="item.file_ext === 'xls' || item.file_ext === 'xlsx'" :src="require('@/assets/images/fileManage/excel.png')" alt="">
            <img v-else-if="item.file_ext === 'pdf'" :src="require('@/assets/images/fileManage/pdf.png')" alt="">
            <img v-else-if="item.file_ext === 'ppt' || item.file_ext === 'pptx'" :src="require('@/assets/images/fileManage/ppt.png')" alt="">
            <img v-else :src="require('@/assets/images/fileManage/else.png')" alt="">
          </div>
          <div class="fileName">{{item.file_name}}</div>
          <div class="btn_wrpa">
            <el-link :href='item.file_url' :download='item.file_name' class="blurLink" type="primary">下载</el-link >
            <el-link @click="deleteData(item.id)" class="redLink" type="danger">删除</el-link >
          </div>
        </div>
      </el-row>
    </div>
    <el-dialog
      title="上传文件"
      :visible.sync="uploadFileData.dialogVisible"
      width="30%"
      :before-close="uploadDialogClose">
      <el-upload
        class="upload-demo"
        ref="upload"
        :action="this.phpRootUrl + 'Library/upload_one'"
        :on-preview="handlePreview"
        :on-success='handleSuccess'
        :on-remove="handleRemove"
        :before-remove="beforeRemove"
        :on-exceed='handleExceed'
        :auto-upload="false"
        name="url"
        :limit='1'
        multiple
        :file-list="uploadFileData.fileList">
        <el-button size="small" type="primary">点击上传</el-button>
      </el-upload>
      <span slot="footer" class="dialog-footer">
                <el-button @click="uploadDialogClose">取 消</el-button>
                <el-button type="primary" @click="submitUpload">确 定</el-button>
            </span>
    </el-dialog>
  </div>
</template>
<script>
  import doc from '@/assets/images/fileManage/doc.png';
  export default {
    name: 'dataManage',
    data() {
      return {
        loadLock: false,
        doc:doc,
        fileName: '',
        fileNameInput: '',
        dataList: [],
        uploadFileData: {
          dialogVisible: false,
          fileList: [],
        }
      }
    },
    created() {
      this.getInitDataList();
    },
    methods: {
      requireData(){
        this.fileName = this.fileNameInput;
        this.getInitDataList();
      },
      deleteData(id) {
        this.$confirm('确定要删除此资料吗吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          return this.$post('php', 'Library/delete_one', {
            file_id: id,
          }).then((res) => {
            if (res.status === 200) {
              this.$message.success(res.msg);
              this.getInitDataList();
            } else {
              this.$message.error(res.msg)
            }
          })
        })
      },
      getInitDataList() { //请求资料列表
        this.loadLock = true;
        this.$post('php', 'Library/get_list',{
          name: this.fileName
        }).then((res) => {
          console.log(res);
          if (res.status == 200) {
            this.dataList = res.data.list;
          } else {
            this.$message.error(res.msg);
            this.dataList = res.data;
          }
          this.loadLock = false;
        })
      },
      inquireFile() { //查询按钮

      },
      uploadFile() { //上传按钮
        this.uploadFileData.dialogVisible = true;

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
          this.getInitDataList();
        } else {
          this.$message.error(res.msg);
        }
      },
    }
  }
</script>

<style lang='scss' scoped>
  .dataManage {
    width: 100%;
    height: 100%;
    color: $light;
    font-size: $font-size-small;
    .screen_top {
      width: 100%;
      padding: $box-inner-gap;
      background: $stable;
      .screen_text {
        display: inline-block;
        margin-left: 10px;
      }
      /deep/ .el-row {
        height: 44px;
        line-height: 44px;
        .el-col {
          margin-left: 10px;
        }
      }
    }
    .listTitle {
      margin-top: $box-outer-gap;
      padding: $box-inner-gap;
      background: $stable;
    }
    .show_main {
      width: 100%;
      max-height: 699px;
      padding: $box-inner-gap;
      background: $stable;
      padding-top: 0;
      overflow: auto;
      .item_wrap {
        padding: 10px;
        width: 12%;
        margin: 0 40px;
        display: inline-block;
        /deep/ .el-row {
          margin: 5px;
        }
        .img_wrap {
          width: 100%;
          img {
            width: 100%;
          }
        }
        .fileName {
          margin-top: 5px;
          margin-bottom: 10px;
          white-space:nowrap;
          overflow:hidden;
          text-align: center;
          text-overflow:ellipsis;
        }
        .btn_wrpa {
          a {
            padding: 5px 15px;
            text-align: center;
            display: inline-block;
            margin: 0 10px;
          }
          .blurLink {
            border:1px solid #376BF1;
            margin-left: 20px;
          }
          .redLink {
            border:1px solid #FF0000;
          }
        }
      }

    }
    .rightCol {
      float: right;
    }
    .leftCol {
      float: left;
    }
  }
</style>
