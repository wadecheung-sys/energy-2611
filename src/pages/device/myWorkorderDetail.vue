<!-- 维保_____我的工单 -->
<template>
    <div class="myWorkorderDetail">
        <div class="initMsg">
            <el-row>
                <el-col :span="8"><span>维保工单编号：{{detailDialogData.record_number}}</span></el-col>
                <el-col :span="8"><span>维保计划名称：{{detailDialogData.task_name}}</span></el-col>
                <el-col :span="8"><span>任务状态：{{detailDialogData.status_name}}</span></el-col>
            </el-row>
            <el-row>
                <el-col :span="8"><span>保养人：{{detailDialogData.user_name}}</span></el-col>
                <el-col :span="8"><span>计划维保日期：{{detailDialogData.plan_start_time}}</span></el-col>
                <el-col :span="8"><span>实际完成时间：{{detailDialogData.complete_time}}</span></el-col>
            </el-row>
        </div>
        <el-divider></el-divider>
        <div class="protectDevice">
              <div class="title"><i class="stick"></i>维保设备</div>
              <el-form :inline='true'>
                <el-col :span="12">
                    <el-form-item label="设备编号：">{{detailDialogData.maintenance_content.device_number}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="设备名称：">{{detailDialogData.maintenance_content.device_name}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="规格型号：">{{detailDialogData.maintenance_content.device_model}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="设备位置：">{{detailDialogData.maintenance_content.install_position}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="维保周期：">{{detailDialogData.maintenance_content.maintain_intervals}}</el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="任务用时：">{{detailDialogData.maintenance_content.task_work}}</el-form-item>
                </el-col>
                <el-form-item label="维保内容："><span>{{detailDialogData.maintenance_content.operation_content}}</span></el-form-item>
              </el-form>
        </div>

        <div v-if="detailDialogData.maintenance_completed && !this.changeRecordFlag" class="protectDevice">
            <el-divider></el-divider>
            <div class="title">
                <i class="stick"></i>任务完成记录
                <el-button v-if="mydetailType === 5 || (mydetailType === 3 && detailDialogData.maintenance_completed)" @click="changeRecord" class="changeRecord" type="primary">修改记录</el-button>
            </div>
            <el-form :inline='true'>
              <el-form-item>{{detailDialogData.maintenance_completed.complete_describe}}</el-form-item>
              <el-form-item>
                <div class="imgWrap">
                  <el-image
                    class="detail-image"
                    v-for="(item, index) in detailDialogData.maintenance_completed.complete_url"
                    :preview-src-list="detailDialogData.maintenance_completed.complete_url"
                    :src="item">
                  </el-image>
                </div>
              </el-form-item>
                <div v-if="detailDialogData.maintenance_completed.sparepartsRecord.length > 0" class="title">备件使用情况</div>
              <el-form-item v-if="detailDialogData.maintenance_completed.sparepartsRecord.length > 0">
                <div v-for="(item, index) in detailDialogData.maintenance_completed.sparepartsRecord" :key="index">
                  <span>备件名称：</span>{{item.spareparts_name}}
                  <span>数量：</span>{{item.use_amount}}
                </div>
              </el-form-item>
            </el-form>
        </div>
        <div v-else-if="mydetailType == 3 || mydetailType == 5" class="protectDevice">
            <el-divider></el-divider>
            <div v-if="addTaskRecord" class="hintBtn">
                <el-button type="primary" @click="hintBtn" >输入任务完成记录</el-button>
            </div>
            <div v-else>
                <div class="title"><i class="stick"></i>任务完成记录</div>
                <el-form>
                    <el-form-item>
                        <el-input type="textarea" v-model="formData.describe"></el-input>
                    </el-form-item>
                    <el-upload
                        action="https://upload-z1.qiniup.com"
                        :data='uploadParams'
                        ref='upload'
                        list-type="picture-card"
                        :on-progress='handleProgress'
                        :on-success='handleSuccess'
                        :on-remove='handleRemove'
                        :on-preview="handlePicPreview"
                        :multiple='false'
                        :before-upload='upFileBefore'
                        :file-list="currentKeyArr"
                        accept='.jpg,.png'>
                        <i class="el-icon-plus"></i>
                    </el-upload>
                </el-form>
            </div>

        </div>
        <el-divider v-if="detailDialogData.approvalRecord.length > 0"></el-divider>
        <div v-if="detailDialogData.approvalRecord.length > 0">
            <div class="title"><i class="stick"></i>审批记录</div>
            <time-Line :data='detailDialogData.approvalRecord'></time-Line>
        </div>
        <div class="rightOrNot">
          <img v-if="mydetailType === 6" :src="require('@/assets/images/device/approval_miss.png')" alt="">
          <img v-if="mydetailType === 5" :src="require('@/assets/images/device/approval_dismiss.png')" alt="">
        </div>
        <div class="operationBox">
            <el-button @click="dialogTakebill('take')" v-if="mydetailType === 2" type="primary">接单</el-button>
            <el-button @click="dialogTakebill('quit')" v-if="mydetailType === 2" type="primary">退单</el-button>
            <el-button v-if="(mydetailType == 3 && !addTaskRecord ) || this.changeRecordFlag" @click="confirmSubmit" type="primary">确认提交</el-button>
            <el-button @click="detailCancel" type="primary">关闭</el-button>
        </div>
        <el-dialog :visible.sync="img.dialogImageVisible" :append-to-body='true'>
          <img width="100%" :src="img.dialogImageUrl" alt="">
          <span slot="footer" class="dialog-footer">
            <el-button @click="img.dialogImageVisible = false">关 闭</el-button>
          </span>
        </el-dialog>
    </div>
</template>

<script>
import timeLine from '@/components/device/timeLine';
import {getQiNiuHost} from "@/utils/deviceTools.js"; //引入公共方法
export default {
  name: 'myWorkorderDetail',
  props: ['mydetailId', 'mydetailType', 'mycurrentdetailDialog', 'takeBill', 'getMyRecordList'],
  components: {
    timeLine
  },
  data () {
    return {
      detailDialogData: {}, //详细信息
      userId: 0, //用户id
      record_id: 0,
      addTaskRecord: true, //处理中的情况
      formData: {
          describe: '',
      },
      uploadParams: {}, //上传图片的参数
      currentKeyArr: [], //当前展示的数组
      changeRecordFlag: false,
      img: {
        dialogImageVisible: false, //放大图片弹窗
        dialogImageUrl: '',// 放大图片路径
      }
    }
  },
  watch: {
    'mydetailId': {
      deep: true,
      handler: function (val) {
        if (val != 0) {
          this.getRecordDetail();
        }
      }
    }
  },
  mounted () {
    let _this = this;
    _this.getRecordDetail();
  },
  methods: {
    handlePicPreview (file) {//放大图片
      this.img.dialogImageUrl = file.url;
      this.img.dialogImageVisible = true;
    },
    changeRecord () { //点击修改记录按钮
        this.changeRecordFlag = true;
        this.hintBtn();
        this.detailDialogData.maintenance_completed.complete_url.forEach((item) => {
          var obj = {}
          let index = item.lastIndexOf('\/');
          let fileName = item.substring(index + 1, item.length); //最后的文件名截取出来
          this.$set(obj, 'name', fileName);
          this.$set(obj, 'url', item); //修改files里面的结构（name,url）
          this.currentKeyArr.push(obj);
        })
        this.formData.describe = this.detailDialogData.maintenance_completed.complete_describe;
    },
    confirmSubmit () { //修改任务记录后 确定提交
        this.$post('java', 'elcmTask/complete', {
            record_id: this.mydetailId,
            complete_describe: this.formData.describe,
            complete_url: this.formData.device_url
        }).then((res) => {
          if (res.status == 200) {
            this.$message.success(res.msg);
            this.detailCancel();
            this.$emit('getMyRecordList');
          } else {
            this.$message.error(res.msg);
          }
        })
    },
    getCurrentKeyArrToString () { //给图片路径转成字符串传给后台
      let keyArr = [];
      keyArr.push(this.currentKeyArr.map((item) => {
        return item.url
      }))
      this.formData.device_url = keyArr.toString();
    },
    uploadData () { //文件先上传到七牛云 这里获取token
      this.$post('java', 'qiniu/getUpToken').then((res) => {
        this.uploadParams.token = res.data.upToken;
      })
    },
    upFileBefore (file) { //上传之前做一个筛选
      if (file.size / 1024 / 1024 > 2) {
        this.$message.error('文件不能大约2MB');
        //这里还可以判断是否有重名文件，如果有也可以用下面的方法禁止出现在文件列表中
        this.$refs['upload'].uploadFiles.splice(this.$refs.upload.uploadFiles.length - 1, 1)
      }
    },
    handleRemove (file, list) { //删除图片
      this.currentKeyArr = list;
      this.getCurrentKeyArrToString();
    },
    handleSuccess (req, file, list) { // 上传成功了 就给他的key加到数组里
      let fileUrl = getQiNiuHost() + req.key;
      this.currentKeyArr.push({name: file.name, url: fileUrl});
      this.getCurrentKeyArrToString();
    },
    handleProgress (req, file, list) { //文件上传时
      var timestamp = Date.parse(new Date());
      let fileName = file.name.replace(/&/g, "").replace(/,/g, "");
      this.uploadParams.key = fileName + timestamp;
    },
    hintBtn () { //点击输入任务完成记录按钮
        this.addTaskRecord = false;
        this.uploadData();
    },
    dialogTakebill (type) { //接退单
        this.$emit('takeBill', this.mydetailId, type);
    },
    detailCancel () { //取消按钮
      this.$emit('mycurrentdetailDialog', false);
      this.addTaskRecord = true;
      this.changeRecordFlag = false;
      this.currentKeyArr = [];
      this.formData.describe = '';
    },
    getRecordDetail () { //获取详细信息
      this.$post('java', 'elcmTask/getRecordDetail', {
        record_id: this.mydetailId
      }).then((res) => {
        this.detailDialogData = res.data;
        this.userId = res.data.user_id;
        this.record_id = res.data.record_id;
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.myWorkorderDetail {
    width: 100%;
    color: #fff;
    position: relative;
    .operationBox {
      width: 100%;
      text-align: center;
      button {
        width: 100px;
        height: 34px;
      }
    }
    .changeRecord {
        float: right;
    }
    .initMsg {
        width: 100%;
        color:#fff;
        margin-bottom: 10px;
        /deep/ .el-row {
          margin-top:10px;
        }
    }
    /deep/ .el-divider {
      background: #000000;
    }
    /deep/ .el-divider--horizontal {
      margin: 0;
    }
    /deep/ .el-table__expanded-cell {
      background: #000;
    }
    .protectDevice {
      color: #fff;
      .imgWrap {
        .detail-image {
          width: 100px;
          height: 100px;
          margin-right: 10px
        }
      }
    }
    .title {
        color:#fff;
        font-weight: 800;
        font-size: $font-size-small;
        margin: 10px 0px 5px 0px;
    }
    /deep/ .el-table__expand-icon > .el-icon {
      color: #fff;
    }
    .stick {
      width: 2px;
      height: 13px;
      display: inline-block;
      background: #7BF8FA;
      margin: 0 5px;
    }
    .rightOrNot {
      position: absolute;
      top: -3%;
      left: 82%;
    }
    .hintBtn {
        margin: 10px 0px;
    }
}
</style>

<style lang="scss">
  .myWorkorderDetail {
    .el-upload-list--picture-card .el-upload-list__item {
      width: 100px;
      height: 100px;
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
</style>
