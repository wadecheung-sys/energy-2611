<template>
  <div class="changePwd-wrap">
    <el-dialog
      title="修改密码"
      class="gg-dialog"
      :visible.sync="showDialogFlag"
      :append-to-body='true'
      @close="onClosed"
      width="360px">
      <el-form :model="ruleForm" status-icon :rules="rules" ref="ruleForm" label-width="100px" class="demo-ruleForm">
        <el-form-item label="原密码：" prop="pass">
          <el-input type="password" v-model="ruleForm.pass" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="新密码：" prop="newPass">
          <el-input type="password" v-model="ruleForm.newPass" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="确认密码：" prop="checkPass">
          <el-input type="password" v-model="ruleForm.checkPass"></el-input>
        </el-form-item>
        <!-- <el-form-item label="密码有效时间：" prop="expire_time" v-if="timeFlag">
          <el-date-picker
            v-model="ruleForm.expire_time"
            type="datetime"
            placeholder="选择日期时间"
            format="yyyy-MM-dd HH:mm:ss"
            value-format="yyyy-MM-dd HH:mm"
            :picker-options="pickerOptions"
            :clearable="false">
          </el-date-picker>
        </el-form-item> -->
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showDialogFlag = false">取 消</el-button>
        <el-button type="primary" @click="updateData">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
  import { getSession,clearSession,getNowFormatDate,getLastDay } from "@/utils/tools";

  export default {
    name: "changePwd",
    components: {},
    props: {
      showFlag: {
        value: Boolean,
        default () {
          return false;
        }
      },
    },
    data () {
      //原始密码
      var validatePass = (rule, value, callback) => {
        if (value === "") {
          callback(new Error("请输入原始密码"));
        } else {
          callback();
        }
      };
      //新密码
      var validateNewPass = (rule, value, callback) => {
        if (value === "") {
          callback(new Error("请输入密码"));
        } else {
          if (this.ruleForm.checkPass !== "") {
            this.$refs.ruleForm.validateField("checkPass");
          }
          callback();
        }
      };
      //确认新密码
      var validatePass2 = (rule, value, callback) => {
        if (value === "") {
          callback(new Error("请再次输入密码"));
        } else if (value !== this.ruleForm.newPass) {
          callback(new Error("两次输入密码不一致!"));
        } else {
          callback();
        }
      };
      return {
        loadLock: false,
        pid: getSession("projectId"),
        timeFlag:getSession("isPersistUser"),
        showDialogFlag: false,
        ruleForm: {
          pass: "",
          newPass: "",
          checkPass: "",
          // expire_time:getNowFormatDate('hms')
        },
        pickerOptions: {
          disabledDate: (time) => {
            // if (this.expire_time != "") {
            //   return time.getTime() < new Date().getTime() - 8.64e7;
            // }
          }
        },
        rules: {
          pass: [
            {required: true, validator: validatePass, trigger: "blur"},
            {min: 6, message: "长度在6个字符以上", trigger: "blur"}
          ],
          newPass: [
            {required: true, validator: validateNewPass, trigger: "blur"},
            {min: 6, message: "长度在6个字符以上", trigger: "blur"}
          ],
          checkPass: [
            {required: true, validator: validatePass2, trigger: "blur"},
            {min: 6, message: "长度在6个字符以上", trigger: "blur"}
          ],

        },
      };
    },
    watch: {
      showFlag: function () {
        this.isShowDialog();
      }
    },
    mounted () {
      this.isShowDialog();
    },
    methods: {
      isShowDialog: function () {
        this.showDialogFlag =this.showFlag;
      },
      updateData: function () {
        this.$refs["ruleForm"].validate((valid) => {
          if (valid) {
            this.$post("php", "login/update_pwd", this.buildCondition()).then(
              response => {
                if (response.status === 200) {
                  this.$message({
                    message: response.msg,
                    type: "success"
                  });
                  //清空session
                  clearSession();
                  this.showFlag = false;
                  this.$get("php", "login/logout").then((response) => {
                    this.$router.push("/login");
                  });
                }else{
                  this.$message.error( response.msg);
                }
              }
            );
          } else {
            return false;
          }
        });
      },
      buildCondition: function () {
        let obj = {};
        // obj.expire_time=this.ruleForm.expire_time;
        obj.uname = getSession("uname");
        obj.pwd = this.$md5(this.ruleForm.checkPass);
        obj.old_pwd = this.$md5(this.ruleForm.pass);
        return obj;
      },
      onClosed: function () {
//        this.showFlag = false;
        this.$emit("onShowFlag", false);
        this.resetForm('ruleForm');
      },
      resetForm(formName) {
        this.$refs[formName].resetFields();
      }
    }
  };
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;
    padding: 20px;
    .condition-warp {
      width: 100%;
    }
  }
</style>
