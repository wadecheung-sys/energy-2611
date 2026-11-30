<!-- 基础信息公共组件 -->
<template>
    <div class="basicInformation" v-loading="loadLock"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)">
        <el-form :inline="true" :model="formData" :rules="rules" :class="{'none-upload':allDisbale}">
            <p class="primaryTitle">基本信息</p>
             <el-form-item label="设备编号：" prop="device_number">
               <el-input v-model="formData.device_number" class="tinyAdjust" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="设备名称：" prop="device_name">
               <el-input v-model="formData.device_name" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="设备类型：" :required='true'>
<!--               <el-select v-model="formData.device_type_id" placeholder="请选择设备类型" :disabled='allDisbale'>-->
<!--                  <el-option v-for="item in deviceTypesArr" :key="item.device_type_id" :label="item.device_type_name" :value="item.device_type_id"></el-option>-->
<!--                </el-select>-->
               <el-cascader
                 :disabled='allDisbale'
                 placeholder="请选择设备类型"
                 :options="deviceTypesArr"
                 expand-trigger="hover"
                 v-model="deviceTypeId"
                 :props="childrenProps"
                 filterable
                 clearable
               ></el-cascader>
             </el-form-item>
             <el-form-item label="所属单位：" prop="affiliated_unit">
               <el-input v-model="formData.affiliated_unit" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="使用单位：" prop="use_unit">
               <el-input v-model="formData.use_unit" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="设备位置：" prop="install_position">
               <el-input v-model="formData.install_position" :disabled='allDisbale'></el-input>
             </el-form-item>
            <p class="primaryTitle">其他信息</p>
             <el-form-item label="资产类别：">
               <el-select v-model="formData.assets_id" placeholder="请选择资产类别" :disabled='allDisbale'>
                  <el-option v-for="item in deviceMaterialArr" :key="item.assets_id" :label="item.assets_name" :value="item.assets_id"></el-option>
                </el-select>
             </el-form-item>
             <el-form-item label="品牌：">
                <label slot="label">品&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;牌：</label>
               <el-input v-model="formData.brand" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="供应商：">
                <label slot="label">&nbsp;供&nbsp;应&nbsp;商&nbsp;：</label>
               <el-input v-model="formData.supplier" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="使用年限：">
               <el-input v-model="formData.use_years" :disabled='allDisbale'>
                 <template slot="suffix">年</template>
               </el-input>
             </el-form-item>
             <el-form-item label="规格型号：" prop="device_model" id="deviceModelInput">
               <el-input v-model="formData.device_model" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="设备原值：">
               <el-input v-model="formData.price" :disabled='allDisbale'>
                 <template slot="suffix">元</template>
               </el-input>
             </el-form-item>
             <el-form-item label="数量：">
                <label slot="label">数&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;量：</label>
               <el-input v-model="formData.number" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item>
             </el-form-item>
             <el-form-item label="所属项目：">
               <el-input v-model="formData.project_name" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item :id="moduleCategory == 'add'? 'addTimer': 'compilerTimer'" label="安装时间：">
                <el-date-picker
                  v-model="formData.install_time"
                  type="date"
                  placeholder="选择日期时间"
                  align="right"
                  format="yyyy-MM-dd"
                  value-format="yyyy-MM-dd"
                  :disabled='allDisbale'>
                </el-date-picker>
             </el-form-item>
             <el-form-item label="施工单位：">
               <el-input v-model="formData.construction_unit" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="联系方式：">
               <el-input v-model="formData.contact_construction_unit" :disabled='allDisbale' placeholder="请填写施工单位的联系方式"></el-input>
             </el-form-item>
             <el-form-item label="维保单位：">
               <el-input v-model="formData.unit" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="联系方式：">
               <el-input v-model="formData.contact_unit" :disabled='allDisbale' placeholder="请填写维保单位的联系方式"></el-input>
             </el-form-item>
             <el-form-item label="生产厂家：">
               <el-input v-model="formData.manufactor" :disabled='allDisbale'></el-input>
             </el-form-item>
             <el-form-item label="联系方式：">
               <el-input v-model="formData.contact_manufactor" :disabled='allDisbale' placeholder="请填写厂家的联系方式"></el-input>
             </el-form-item>
             <el-form-item label="备注：" prop="desc">
                <label slot="label">备&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;注：</label>
                <el-input v-model="formData.remarks" type="textarea" :disabled='allDisbale'></el-input>
              </el-form-item>
              <el-form-item label="照片：">
                <label slot="label">照&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;片：</label>
                <el-upload
                  :disabled='allDisbale'
                  action="https://upload-z1.qiniup.com"
                  :data='uploadParams'
                  ref='upload'
                  list-type="picture-card"
                  :on-progress='handleProgress'
                  :on-success='handleSuccess'
                  :on-error='handleError'
                  :on-remove='handleRemove'
                  :on-preview="handlePicPreview"
                  :multiple='false'
                  :before-upload='upFileBefore'
                  :file-list="currentKeyArr"
                  accept='.jpg,.png'>
                  <i class="el-icon-plus"></i>
                </el-upload>
                <el-dialog :visible.sync="dialogVisible">
                  <img width="100%" :src="dialogImageUrl" alt="">
                </el-dialog>
              </el-form-item>
              <el-form-item v-if="moduleCategory !== 'look'">
              </el-form-item>
              <el-form-item v-if="moduleCategory == 'compile' && allDisbale">
                <el-button type="primary" @click="compileBtn">
                  编辑
                </el-button>
              </el-form-item>
              <!-- 增加的专用按钮 -->
              <el-form-item v-if="moduleCategory == 'add'">
                <el-button @click="addCancel()" type="primary">取消</el-button>
                <el-button @click="addAffirm" type="primary">确定</el-button>
              </el-form-item>
              <el-form-item v-if="moduleCategory == 'compile' && !allDisbale">
                <el-button @click="compileCancel()" type="primary">取消</el-button>
                <el-button @click="compileAffirm" type="primary">确定</el-button>
              </el-form-item>
        </el-form>
        <div @click="qrcodeIconClick" class="qrcodeIcon" v-if="moduleCategory !== 'add'">
          <svg t="1597288541018" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8795" width="40" height="40"><path d="M48.384 45.376l412.224 0 0 84.992-412.224 0 0-84.992ZM565.44 45.376l238.656 0 0 84.992-238.656 0 0-84.992ZM891.584 45.376l86.72 0 0 86.72-86.72 0 0-86.72ZM48.384 374.4l412.224 0 0 85.056-412.224 0 0-85.056ZM45.696 45.376l84.992 0 0 412.224-84.992 0 0-412.224ZM375.616 45.376l84.992 0 0 412.224-84.992 0 0-412.224ZM189.376 200.832l115.712 0 0 115.712-115.712 0 0-115.712ZM565.44 130.368l82.752 0 0 87.232-82.752 0 0-87.232ZM804.032 130.368l90.752 0 0 160.512-90.752 0 0-160.512ZM891.584 217.6l86.72 0 0 151.872-86.72 0 0-151.872ZM651.328 282.688l152.768 0 0 109.312-152.768 0 0-109.312ZM736.832 369.408l155.392 0 0 88.128-155.392 0 0-88.128ZM565.952 372.16l85.376 0 0 85.376-85.376 0 0-85.376ZM45.696 542.784l84.992 0 0 192.576-84.992 0 0-192.576ZM130.88 717.248l91.968 0 0 92.032-91.968 0 0-92.032ZM45.696 805.632l85.184 0 0 173.056-85.184 0 0-173.056ZM217.664 542.784l261.696 0 0 105.728-261.696 0 0-105.728ZM281.344 639.104l109.184 0 0 100.48-109.184 0 0-100.48ZM370.176 717.248l109.184 0 0 174.848-109.184 0 0-174.848ZM285.44 805.632l105.088 0 0 173.056-105.088 0 0-173.056ZM197.952 869.12l102.016 0 0 109.568-102.016 0 0-109.568ZM629.184 542.784l195.264 0 0 174.464-195.264 0 0-174.464ZM871.168 542.784l107.136 0 0 107.136-107.136 0 0-107.136ZM545.088 630.016l107.136 0 0 194.304-107.136 0 0-194.304ZM716.672 692.8l107.776 0 0 111.872-107.776 0 0-111.872ZM545.088 869.12l107.136 0 0 109.568-107.136 0 0-109.568ZM802.816 892.096l175.488 0 0 86.592-175.488 0 0-86.592ZM890.56 804.672l87.744 0 0 105.728-87.744 0 0-105.728Z" p-id="8796" fill="#ffffff"></path></svg>
        </div>
        <div class="qrcodeDivWrap" v-show="qrcodeFlag">
          <div class="whiterQR">
            <div @click="qrcodeFlag = false" id="qrcodeDiv"></div>
          </div>

          <div>
            <el-button class="printCode" type="primary" @click="printQrcode()">打印</el-button>
            <!-- <el-button class="qrcodeCancel" type="primary" @click="qrcodeFlag = false">取消</el-button> -->
          </div>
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
import QRcode from 'qrcodejs2'
import {getQiNiuHost, getDeviceTypesTree} from "@/utils/deviceTools.js"; //引入公共方法
import { log } from 'three';
export default {
  name: 'basicInformation',
  props: ['moduleCategory', 'currentRow'],
  data () {
    return {
      loadLock: false,
      allDisbale: false, //用来控制元素是展示 还是可编辑
      dialogImageUrl: '',
      dialogVisible: false,
      formData: {
        affiliated_unit: '', //所属单位
        device_model: '', //设备型号规格
        project_name: '', //所属项目
        number: 1, //数量
        device_name: '', //设备名称
        device_url: '', //设备图片,多个用，号分隔
        price: '', //设备原值
        install_position: '', //安装位置
        supplier: '', //供应商
        contact_manufactor: '', //联系方式-生产厂家
        qr_code: '', //设备二维码url
        use_unit: '', //使用单位
        brand: '', //品牌
        install_time: '', //安装时间
        device_type_name: '', //设备类型名称
        assets_id: 1, //资产类别id
        use_years: 1 , //使用年限
        construction_unit: '', //施工单位
        manufactor: '', //生产厂家
        contact_construction_unit: '', //施工单位-联系方式
        contact_unit: '', //联系方式-维保单位
        unit: '', //维保单位
        device_number: '', //设备编号
        device_type_id: 1, //设备类型id
        remarks: '', //备注
        assets_name: '' //资产类别名称
      },
      deviceTypesArr: [], //设备类型数组
      deviceMaterialArr: [], //获取所有资产类别
      qrcodeFlag: false,
      uploadParams: {}, //上传七牛需要的参数
      currentKeyArr: [], //当前展示的照片列表
      rules: { //给必填项加上规则
        device_number: {required: true, message: '请输入设备编号', trigger: 'blur'},
        device_name: {required: true, message: '请输入设备名称', trigger: 'blur'},
        affiliated_unit: {required: true, message: '请输入所属单位', trigger: 'blur'},
        use_unit: {required: true, message: '请输入使用单位', trigger: 'blur'},
        install_position: {required: true, message: '请输入设备位置', trigger: 'blur'},
        device_model: {required: true, message: '请输入规格型号', trigger: 'blur'}
      },
      img: {
        dialogImageVisible: false, //放大图片弹窗
        dialogImageUrl: '',// 放大图片路径
      },
      childrenProps: {
        value: 'deviceTypeId',
        children: 'childs',
        label: 'deviceTypeName'
      },
      deviceTypeId: 0
    }
  },
  watch: {
    'currentRow': {
      deep: true,
      handler: function (val) {
        this.loadLock = true;
        this.qrcodeFlag = false;
        this.query();
      }
    },
    'moduleCategory': {
      deep: true,
      handler: function (val) {
        if (val === 'add') {
          this.formData = {
            assets_id: 1,
            device_type_id: 1,
          }
          this.currentKeyArr = [];
        } else {
          this.query()
        }
      }
    },
  },
  mounted () {
    let _this = this;
    // _this.getDeviceTypes();
    _this.getDeviceTypesTree();
    _this.getDeviceMaterial();
    // _this.uploadData();
    if (_this.moduleCategory === 'look' || _this.moduleCategory === 'compile') {
      _this.allDisbale = true;
    } else {
      _this.formData = {
        assets_id: 1,
        device_type_id: 1,
      }
    }
  },
  methods: {
    handlePicPreview(file) { //图片放大
        this.img.dialogImageUrl = file.url;
        this.img.dialogImageVisible = true;
    },
    query () { //请求基础信息数据
      this.$post('java', 'elcm/getDeviceById', {
        device_id: this.currentRow.device_id
      }).then((res) => {
        this.currentKeyArr = [];
        if (res.status === 200 && this.moduleCategory !== 'add') {
          this.formData = res.data;
          this.formData.device_id = this.currentRow.device_id;
          this.deviceTypeId = res.data.deviceTypeIds.reverse();
          let fileUrl = res.data.device_url ? res.data.device_url.split(",") : [];
          fileUrl.forEach((item) => {
            var obj = {}
            let index = item.lastIndexOf('\/');
            let fileName = item.substring(index + 1, item.length); //最后的文件名截取出来
            this.$set(obj, 'name', fileName);
            this.$set(obj, 'url', item); //修改files里面的结构（name,url）
            this.currentKeyArr.push(obj);
          })
          this.loadLock = false;
          this.createQRcode();
        }
      })
    },
    // getDeviceTypes () {
    //   this.$post('java', 'elcm/getDeviceTypes').then((res) => {
    //     this.deviceTypesArr = res.data;
    //   })
    // },
    getDeviceTypesTree () {
      getDeviceTypesTree().then((res) => {
        this.deviceTypesArr = res.data;
      })
    },
    getDeviceMaterial () {
      this.$post('java', 'elcm/getDeviceMaterial').then((res) => {
        this.deviceMaterialArr = res.data;
      })
    },
    createQRcode () { //创建二维码
      //二维码
      document.getElementById("qrcodeDiv").innerHTML = ""; //解决生成多个二维码问题
      new QRcode('qrcodeDiv', {
        text: 'http://base.ove-idrip.com?device_id=' + this.currentRow.device_id + '&device_number='+ this.currentRow.device_number,
        width: 95,
        height: 95,
        colorDark: "#333333", //二维码颜色
        colorLight: "#ffffff", //二维码背景色
      })
    },
    qrcodeIconClick () { //点击出现二维码弹窗
      this.qrcodeFlag = true;
    },
    printQrcode () { //打印二维码
      let $this = this;
      let routeData = this.$router.resolve({
        path: '/qrCodePrint',
        query: {
          selectedIds: this.currentRow.device_id,
        }
      });
      window.open(routeData.href, '_blank');
    },
    addCancel () { //增加的取消按钮
      this.$emit('currentAddDialog', false);
      this.$refs.upload.clearFiles();
      this.currentKeyArr = [];
    },
    uploadData () { //文件先上传到七牛云 这里获取token
      return this.$post('java', 'qiniu/getUpToken');
    },
    async upFileBefore (file) { //上传之前做一个筛选
      if (file.size / 1024 / 1024 > 2) {
        this.$message.error('文件不能大约2MB');
        //这里还可以判断是否有重名文件，如果有也可以用下面的方法禁止出现在文件列表中
        this.$refs['upload'].uploadFiles.splice(this.$refs.upload.uploadFiles.length - 1, 1)
      } else {
        let res = await this.uploadData();
        this.uploadParams.token = res.data.upToken;
      }
    },
    handleProgress (req, file, list) { //文件上传时
      var timestamp = Date.parse(new Date());
      let fileName = file.name.replace(/&/g, "").replace(/,/g, "");
      this.uploadParams.key = fileName + timestamp;
    },
    handleError (res) { //上传失败显示失败原因
      console.log(res);
    },
    handleSuccess (req, file, list) { // 上传成功了 就给他的key加到数组里
      let fileUrl = getQiNiuHost() + req.key;
      this.currentKeyArr.push({name: file.name, url: fileUrl});
      this.getCurrentKeyArrToString();
    },
    handleRemove (file, list) { //删除图片
      this.currentKeyArr = list;
      this.getCurrentKeyArrToString();
    },
    getCurrentKeyArrToString () { //给图片路径转成字符串传给后台
      let keyArr = [];
      keyArr.push(this.currentKeyArr.map((item) => {
        return item.url
      }))
      this.formData.device_url = keyArr.toString();
    },
    addAffirm () { //新增的确定按钮
      if (!this.formData.device_number || !this.formData.install_position || !this.formData.device_name || !this.formData.affiliated_unit || !this.formData.use_unit || !this.formData.device_model) {
        this.$message.error('请补全必填项')
      } else {
        //处理所属项目字段
        if(!this.formData.project_name) this.formData.project_name = "";
        this.formData.device_type_id = this.deviceTypeId[this.deviceTypeId.length - 1];
        this.$post('java', 'elcm/addSingleDevice', this.formData).then((res) => {
          if (res.status == 200) {
            this.$message.success(res.msg);
            this.addCancel();
            this.$emit('reload', true); //添加成功刷新列表
          } else {
            this.$message.error(res.msg);
          }
        })
      }
    },
    compileBtn () { //点击编辑按钮
      this.allDisbale = false; //解开即用模式 并切换为取消确定按钮
    },
    compileCancel () { // 编辑的取消按钮
      this.allDisbale = true;
      this.query();
    },
    compileAffirm () { //编辑的确定按钮
      // if (!this.formData.device_number || !this.formData.install_position || !this.formData.device_name || !this.formData.affiliated_unit || !this.formData.use_unit || !this.formData.device_model) {
      //   this.$message.error('请补全必填项')
      // } else {
        //处理所属项目字段
        if(!this.formData.project_name) this.formData.project_name = "";
        this.formData.device_type_id = this.deviceTypeId[this.deviceTypeId.length - 1];
        this.$post('java', 'elcm/updateDevice', this.formData).then((res) => {
          if (res.status == 200) {
            this.$message.success(res.msg);
            this.compileCancel();
          } else {
            this.$message.error(res.msg);
          }
        })
      // }
    },
    judgeRequired () { //表单规则

    }
  }
}
</script>

<style scoped lang='scss'>
.basicInformation {
  position: relative;
  width: 100%;
  color: $light;
  .primaryTitle {
    font-weight: 800;
    font-size: $font-size-small;
  }
  .qrcodeIcon {
    position: absolute;
    top: 0%;
    right: 0%;
    cursor: pointer;
  }
  .printCode {
    width: 98%;
    margin: 0 1%;
  }
  .qrcodeDivWrap {
    width: 135px;
    height: 180px;
    position: absolute;
    top: 0%;
    right: 0%;
    background: #000;
    .whiterQR {
      margin: 10px 10px 10px 10px;
      width: 113px;
      height: 113px;
      background: #fff;
      #qrcodeDiv{
        margin: 0 10px 10px 10px;
        padding-top: 10px;
      }
    }

    .qrcodeCancel {
      margin:0;
    }
    .printCode {
      width: 90%;
      margin: 0 5%;
    }
  }

}
</style>
<style lang='scss'>
.basicInformation {
  width: 100%;
  .el-upload-list__item {
    width: 140px;
    height: 140px;
  }

  .el-form {
    width: 100%;
  }

  #deviceModelInput {
    .el-form-item__content {
      width: 68%;
    }
  }
  .el-form-item {
    width: 48%;
  }
  .el-form-item__content {
    width: 70%;
    .el-input__inner {
      width: 100%;
    }
    .el-select  { // 让select框跟input一样宽
      width: 100%;
    }
  }
  .el-form .el-input--suffix {
    width: 100%;
  }
  #addTimer {
    .el-form-item__content {
      width: 70%;
      .el-date-editor--datetime {
        width: 100%;
        .el-input__inner {
          width: 100%;
        }
      }
    }
  }
  #compilerTimer {
    .el-form-item__content {
      width: 70%;
      .el-date-editor--datetime {
        width: 100%;
        .el-input__inner {
          width: 100%;
        }
      }
    }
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
  .el-upload-list--picture-card .el-upload-list__item {
    width: 100px;
    height: 100px;
  }

  .none-upload{
    .el-upload{
      display: none;
    }
  }
}
</style>
