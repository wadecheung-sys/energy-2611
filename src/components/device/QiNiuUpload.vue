<!--选择备件列表弹框-->
<template>
  <div>
    <el-upload
      class="qiniu-upload"
      ref="picUpload"
      action="https://upload-z1.qiniup.com"
      :data='staticTypes.uploadParams'
      list-type="picture-card"
      :on-success="handlePicSuccess"
      :on-remove="handlePicRemove"
      :on-error="handelPicError"
      :on-preview="handlePicPreview"
      :before-upload="upFileBefore"
      :multiple='false'
      :file-list="staticTypes.picList"
      accept='.jpg,.png'>
      <i class="el-icon-plus"></i>
    </el-upload>
    <el-dialog append-to-body class="gg-dialog" :visible.sync="img.dialogImageVisible">
      <img width="100%" :src="img.dialogImageUrl" alt="">
    </el-dialog>
  </div>
</template>
<script>
  import { getQiNiuToken, getQiNiuHost, getQiNiuPrefix } from '@/utils/deviceTools';

  export default {
    name: 'qiNiuUpload',
    props: ['data'],
    data () {
      return {
        staticTypes: {
          uploadParams: {}, //上传七牛需要的参数
          picList: [], //上传的所有图片
        },
        img: {
          dialogImageVisible: false,
          dialogImageUrl: ''
        },
      };
    },
    watch: {
      'data': {
        handler: function (val, oldVal) {
          this.staticTypes.picList = val;
        },
        immediate:true,
      }
    },
    created () {
      this.getQiNiuToken();//获取七牛token
    },
    mounted () {
    },
    methods: {
      getQiNiuToken() {
        getQiNiuToken().then((res) => {
          if (res.code === "1000") {
            this.staticTypes.uploadParams.token = res.data.upToken;
          }
        })
      },
      handlePicRemove(file, fileList) {
        this.staticTypes.picList = fileList;
        this.$emit('fileChange',this.staticTypes.picList);
      },
      handlePicSuccess(response, file, fileList) {
        let fileUrl = getQiNiuHost() + response.key;
        this.staticTypes.picList.push({name: file.name, url: fileUrl});
        this.$emit('fileChange',this.staticTypes.picList);
      },
      handlePicPreview(file) {
        this.img.dialogImageUrl = file.url;
        this.img.dialogImageVisible = true;
      },
      handelPicError(error) {
        this.$message({
          message: '文件上传失败，文件已存在！',
          type: 'error'
        });
      },
      upFileBefore(file) {
        if (file.size / 1024 / 1024 > 3) {
          this.$message.error('文件不能大约3MB');
          //这里还可以判断是否有重名文件，如果有也可以用下面的方法禁止出现在文件列表中
          this.$refs['picUpload'].uploadFiles.splice(this.$refs.picUpload.uploadFiles.length - 1, 1)
        }
        var timestamp = Date.parse(new Date());
        let fileName = file.name.replace(/&/g, "").replace(/,/g, "");
        this.staticTypes.uploadParams.key = getQiNiuPrefix()+ timestamp + fileName;
      },
      clearFiles(){
        //清空文件上传中的内容
        this.$refs.picUpload.clearFiles();
      }
    }
  };
</script>
<style scoped lang="scss">
</style>
