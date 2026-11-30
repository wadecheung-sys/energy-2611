<template>
  <div class="warp login-warp" :style="{backgroundImage: 'url(' + imgUrl + ')' }">
    <h1 style="margin:10px 0;">{{title}}</h1>
    <div class="logo"><img :src="logo" alt=""></div>
    <h2 style="margin:10px 0;font-size:36px;">{{subTitle}}</h2>

    <form class='form-box' action="">
      <dv-border-box-1>
      <div class="row-cell">
        <i class="iconfont">&#xe6b3;</i>
        <input type="text" v-model="username">
      </div>
      <div class="row-cell">
        <i class="iconfont">&#xe62a;</i>
        <input type="password" v-model="psw">
      </div>
      <div class="row-cell">
        <!-- <el-form-item :prop="verifycode" style="line-height:0px;"> -->
          <!-- <el-input
          v-model="loginForm.verifycode"
          :ref="verifycode"
          placeholder="验证码"
          class="identifyinput"
          style="width:230px;"></el-input> -->

        <!-- </el-form-item> -->
        <input type="text" v-model="yzm" @keyup.enter="submit" placeholder="验证码">
        <!-- <div class="identifybox" @click="refreshCode"> -->
          <img class="identifybox" :src="identifyImgSrc" alt="" title="看不清？点击刷新" @click="updateIdentifyCode">
          <!-- <sidentify :identifyCode="identifyCode"></sidentify> -->
        <!-- </div> -->
      </div>
      <div class="row-cell submit-cell" @click="submit">
        登录
      </div>
    </dv-border-box-1>
    </form>
    <shooting-star class="shooting-star-bg" width="2000" height="1000"></shooting-star>
  </div>
</template>
<script>
  import shootingStar from '@/components/shootingStar'
  // import loginBg from "@/assets/images/bg111.png";
  import loginBg from "@/assets/images/bg1.jpg";
  import logo from "@/assets/images/logo1.png";
  import { setSession } from '@/utils/tools'
  import sidentify from '@/components/sidentify'
  import axios from 'axios'
  export default {
    name: 'login',
    components: {
      shootingStar,
      sidentify
    },
    // //规则验证
    // verifycode:[
    //   { required: true, trigger: 'blur', validator: validateVerifycode }
    // ]
    data() {
      return {
        logo,
       title: '津唐国际集装箱码头有限公司',
       subTitle: '数据可视化平台',
        username: "",
        identifyImgSrc:'',
        psw: "",
        imgUrl:'',
        loginForm: {
          verifycode: ''
        },

        identifyCodes: "1234567890", //验证码的数字库
        identifyCode: "",  // 验证码组件传值
        yzm: '',
      }
    },
    created(){
      this.updateIdentifyCode();
      this.init();
    },
    mounted() {
      // 验证码初始化
      this.identifyCode = '';
      this.makeCode(this.identifyCodes, 4);
    },
    methods: {
      //获取当前域名相关信息
      init: function () {
        let $this = this;
        //当前域名
        let curHost = window.location.href;

       let param = {'hostname': curHost};
       // let param = {'hostname': "http://base.ove-idrip.com/login/loginpage"};

        //获取当前域名相关信息
        this.$post('php', 'login/loginpage', param
        ).then((response) => {
          $this.imgUrl = response.data.pic?response.data.pic:loginBg;
        })
      },
      submit: function () {

        let userName = this.username;
        if(!userName){
          this.$message.error('请输入用户名');
          this.identifyCode = "";
        this.makeCode(this.identifyCodes, 4);
          return false;
        }
        let psw = this.psw ? this.$md5(this.psw) : "";
        if(!psw){
          this.$message.error('请输入密码');
          this.identifyCode = "";
        this.makeCode(this.identifyCodes, 4);
          return false;
        }
        // 数字验证码
        if(!this.yzm){
          this.$message.error('请输入验证码');
          return false;
        }

        // 结束
        let data = {uname: userName,pwd:psw,captcha:this.yzm};
        this.$post('php', 'login/login', data
        ).then((response) => {
          if(response.status === 200){
            setSession("projectId",response.data.pid);
            setSession("uname",response.data.uname);
            setSession("ove_session",response.data.ove_session);
            setSession("isPersistUser",response.data.is_persist_pwd);
            setSession("company_name",response.data.company_name);

            this.$router.push('/summarySituation').catch(err => err);

          }else if(response.status === 205){
            this.$message.error(response.msg);
            this.identifyCode = "";
            this.updateIdentifyCode();
          }
          else{
            this.$message.error(response.msg);
            this.identifyCode = "";
          }

        })
      },

      updateIdentifyCode(){
        //获取验证码图片
        axios.request({
        // url:"http://ove-idrip.com/login/yzm",  //这里是你的请求url
          url: process.env.P_API + "login/yzm",  //原为写死的测试服务器地址，改为随环境配置（与 api.js 同源）
        responseType:'blob',  //这里最重要,不要去掉
        method:'post'    //请求方式,看后台的需求,可能是get,post等方式
        }).then(res => {
               let blob = new Blob([res],{type: "image/png"});
                let url = window.URL.createObjectURL(blob);
                this.identifyImgSrc=url;
        }).catch(() => {
          this.identifyImgSrc = '';
        })
      },
      //验证码----start
      randomNum(min, max) {
        return Math.floor(Math.random() * (max - min) + min);
      },
      refreshCode() {
        this.identifyCode = "";
        this.makeCode(this.identifyCodes, 4);
      },
      makeCode(o, l) {
        for (let i = 0; i < l; i++) {
          this.identifyCode += this.identifyCodes[
            this.randomNum(0, this.identifyCodes.length)
          ];
        }
        console.log("this.identifyCode:", this.identifyCode);
      },
      //验证码----end
    }
  }
</script>

<style scoped lang="scss">
  @font-face{
    font-family: 'YouSheBiaoTiHei';
    src: url('../assets/font/YouSheBiaoTiHei-2.ttf');
  }
  .logo{
    position: fixed;
    top: 20px;
    left: 20px;
    img{
      width: 300px;
    }
  }
  .login-warp {
    background-repeat: no-repeat;
    background-position: center;
    background-size: 100% 100%;
    position: absolute;
    width: 100%;
    height: 100%;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    padding-top: 50px;

    h1, h2 {
      color: #fff;
      text-align: center;
      font-weight: 500;
      font-family: 'YouSheBiaoTiHei';
      //@include gradual-blue-to-bottom($boder-gradual-blue)
    }
    h1 {
      font-size: 44px;
    }
    h2 {
      font-size: 28px;
    }
    .form-box {
      width: 540px;
      margin: 0 auto;
      margin-top: 80px;
      color: #fff;
      z-index: 100;
      position: absolute;
      left: 0;
      right: 0;
      background: #000000a8;
      border-radius: 10px;

      .row-cell {
        position: relative;
        background: url('../assets/images/login_input_bg.png') no-repeat center;
        height: 100px;
        margin: 5px 0;
        line-height: 120px;

        input {
          width: 208px;
          height: 42px;
          line-height: 42px;
          border: none;
          outline: none;
          background-color: transparent !important;
          z-index: 1000;
          padding-left: 2px;
          color: #fff;
          font-size: 18px;
          font-weight: lighter;
          &:-webkit-autofill {
            -webkit-text-fill-color: #fff !important;
            -webkit-box-shadow: 0 0 0px 1000px transparent  inset !important;
            background-color:transparent;
            background-image: none;
            transition: background-color 50000s ease-in-out 0s;

          }
          &::-webkit-input-placeholder{
            color: #fff;
          }
          &::-moz-placeholder{
            color: #fff;
          }
          &::-ms-input-placeholder{
            color: #fff;
          }
        }
        position: relative;
        .identifybox{
          position: absolute;
          right: 88px;
          top: 36px;
          width: 120px;
          height: 44px;
          background-color: #2760D3;
        }
      }

      .submit-cell {
        background-image: url('../assets/images/login_btn_bg.png');
        cursor: pointer;
      }
    }

    .iconfont {
      color: $light;
    }
    .shooting-star-bg {
      position: absolute;
      top: 45%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 100%;
      max-width: 1500px;
    }
  }
</style>
