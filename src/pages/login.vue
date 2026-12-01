<template>
  <div class="warp login-warp" :style="{ backgroundImage: 'url(' + imgUrl + ')' }">
    <main class="login-shell">
      <header class="login-heading">
        <h1>{{ title }}</h1>
        <div class="title-rule" aria-hidden="true"><span></span></div>
      </header>

      <form class="form-box" action="" @submit.prevent="submit">
        <div class="form-heading">
          <h2>账号登录</h2>
          <p>请使用平台账号登录</p>
        </div>

        <div class="form-field">
          <label for="login-username">用户名</label>
          <div class="input-control">
            <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5"></circle>
              <path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6"></path>
            </svg>
            <input
              id="login-username"
              v-model.trim="username"
              type="text"
              name="username"
              autocomplete="username"
              placeholder="请输入用户名"
              autofocus
            >
          </div>
        </div>

        <div class="form-field">
          <label for="login-password">密码</label>
          <div class="input-control">
            <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="5" y="10" width="14" height="10" rx="2"></rect>
              <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"></path>
            </svg>
            <input
              id="login-password"
              v-model="psw"
              type="password"
              name="password"
              autocomplete="current-password"
              placeholder="请输入密码"
            >
          </div>
        </div>

        <div class="form-field">
          <label for="login-captcha">验证码</label>
          <div class="captcha-control">
            <div class="input-control">
              <svg class="field-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 3 5 6v5c0 4.5 2.5 8 7 10 4.5-2 7-5.5 7-10V6l-7-3Z"></path>
                <path d="m9 12 2 2 4-4"></path>
              </svg>
              <input
                id="login-captcha"
                v-model.trim="yzm"
                type="text"
                name="captcha"
                inputmode="numeric"
                autocomplete="off"
                maxlength="4"
                placeholder="请输入验证码"
              >
            </div>
            <button
              class="captcha-refresh"
              type="button"
              title="看不清？点击刷新"
              aria-label="刷新验证码"
              @click="updateIdentifyCode"
            >
              <img class="identifybox" :src="identifyImgSrc" alt="验证码，点击刷新">
            </button>
          </div>
        </div>

        <button class="submit-cell" type="submit" :disabled="submitting">
          <span>{{ submitting ? '登录中…' : '登录' }}</span>
          <svg v-if="!submitting" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h13M14 7l5 5-5 5"></path>
          </svg>
        </button>
      </form>
    </main>
  </div>
</template>

<script>
import loginBg from '@/assets/images/bg1.jpg'
import { setSession } from '@/utils/tools'
import axios from 'axios'

export default {
  name: 'login',
  data () {
    return {
      title: '智慧能源综合管控平台',
      username: '',
      psw: '',
      yzm: '',
      identifyImgSrc: '',
      imgUrl: loginBg,
      submitting: false
    }
  },
  created () {
    this.updateIdentifyCode()
    this.init()
  },
  beforeDestroy () {
    if (this.identifyImgSrc.indexOf('blob:') === 0) {
      window.URL.revokeObjectURL(this.identifyImgSrc)
    }
  },
  methods: {
    init () {
      this.$post('php', 'login/loginpage', { hostname: window.location.href }).then((response) => {
        this.imgUrl = response.data.pic ? response.data.pic : loginBg
      })
    },
    submit () {
      if (this.submitting) return false
      if (!this.username) {
        this.$message.error('请输入用户名')
        return false
      }
      if (!this.psw) {
        this.$message.error('请输入密码')
        return false
      }
      if (!this.yzm) {
        this.$message.error('请输入验证码')
        return false
      }

      this.submitting = true
      const data = { uname: this.username, pwd: this.$md5(this.psw), captcha: this.yzm }
      return this.$post('php', 'login/login', data).then((response) => {
        if (response.status === 200) {
          setSession('projectId', response.data.pid)
          setSession('uname', response.data.uname)
          setSession('ove_session', response.data.ove_session)
          setSession('isPersistUser', response.data.is_persist_pwd)
          setSession('company_name', response.data.company_name)
          this.$router.push('/summarySituation').catch(err => err)
        } else {
          this.$message.error(response.msg || '登录失败，请检查账号信息')
          this.yzm = ''
          this.updateIdentifyCode()
        }
      }).catch(() => {
        this.$message.error('登录服务暂时不可用，请稍后重试')
        this.yzm = ''
        this.updateIdentifyCode()
      }).then(() => {
        this.submitting = false
      })
    },
    updateIdentifyCode () {
      return axios.request({
        url: process.env.P_API + 'login/yzm',
        responseType: 'blob',
        method: 'post'
      }).then(res => {
        if (this.identifyImgSrc.indexOf('blob:') === 0) {
          window.URL.revokeObjectURL(this.identifyImgSrc)
        }
        const blob = new Blob([res], { type: 'image/png' })
        this.identifyImgSrc = window.URL.createObjectURL(blob)
      }).catch(() => {
        this.identifyImgSrc = ''
      })
    }
  }
}
</script>

<style scoped lang="scss">
.login-warp {
  position: fixed;
  inset: 0;
  overflow: auto;
  background-color: #06162c;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;

  &::before {
    position: fixed;
    inset: 0;
    background: linear-gradient(180deg, rgba(3, 24, 48, .42) 0%, rgba(3, 22, 46, .52) 42%, rgba(2, 14, 32, .88) 100%);
    content: '';
    pointer-events: none;
  }
}

.login-shell {
  position: relative;
  z-index: 1;
  display: flex;
  box-sizing: border-box;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: clamp(54px, 9vh, 96px) 24px 40px;
}

.login-heading {
  color: #fff;
  text-align: center;
  text-shadow: 0 2px 14px rgba(0, 21, 45, .72);

  h1 {
    margin: 0;
    font-size: clamp(30px, 3.1vw, 46px);
    font-weight: 500;
    letter-spacing: .14em;
    line-height: 1.35;
  }
}

.title-rule {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 220px;
  height: 1px;
  margin: 22px auto 0;
  background: linear-gradient(90deg, transparent, rgba(134, 214, 255, .75), transparent);

  span {
    width: 42px;
    height: 3px;
    background: #62c8ff;
    box-shadow: 0 0 12px rgba(64, 182, 255, .7);
  }
}

.form-box {
  box-sizing: border-box;
  width: 400px;
  margin-top: clamp(44px, 7vh, 74px);
  padding: 30px 32px 32px;
  border: 1px solid rgba(122, 196, 244, .3);
  border-radius: 6px;
  background: rgba(4, 27, 55, .84);
  box-shadow: 0 20px 60px rgba(0, 10, 28, .36), inset 0 1px 0 rgba(255, 255, 255, .04);
  backdrop-filter: blur(12px);
}

.form-heading {
  margin-bottom: 26px;

  h2 {
    margin: 0;
    color: #f2f8fd;
    font-size: 21px;
    font-weight: 500;
    letter-spacing: .08em;
  }

  p {
    margin: 8px 0 0;
    color: #91a9c1;
    font-size: 13px;
  }
}

.form-field {
  margin-top: 19px;

  label {
    display: block;
    margin-bottom: 8px;
    color: #bfd1e2;
    font-size: 13px;
  }
}

.input-control {
  position: relative;

  input {
    box-sizing: border-box;
    width: 100%;
    height: 46px;
    padding: 0 14px 0 42px;
    border: 1px solid rgba(130, 174, 209, .34);
    border-radius: 4px;
    outline: none;
    background: rgba(6, 24, 47, .68);
    color: #eef7ff;
    font-size: 15px;
    transition: border-color .2s, box-shadow .2s, background .2s;

    &::placeholder {
      color: #738da6;
    }

    &:focus {
      border-color: #45b7ef;
      background: rgba(7, 30, 57, .9);
      box-shadow: 0 0 0 3px rgba(47, 166, 227, .12);
    }

    &:-webkit-autofill {
      -webkit-text-fill-color: #eef7ff;
      transition: background-color 50000s ease-in-out 0s;
    }
  }
}

.field-icon {
  position: absolute;
  z-index: 1;
  top: 13px;
  left: 13px;
  width: 20px;
  height: 20px;
  color: #75a4c8;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.6;
  pointer-events: none;
}

.captcha-control {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 112px;
  gap: 10px;
}

.captcha-refresh {
  box-sizing: border-box;
  width: 112px;
  height: 46px;
  padding: 0;
  overflow: hidden;
  border: 1px solid rgba(130, 174, 209, .34);
  border-radius: 4px;
  background: #fff;
  cursor: pointer;

  &:focus {
    outline: 2px solid rgba(69, 183, 239, .65);
    outline-offset: 2px;
  }
}

.identifybox {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.submit-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 46px;
  margin-top: 27px;
  border: 0;
  border-radius: 4px;
  background: linear-gradient(90deg, #176fd0, #159bdc);
  box-shadow: 0 8px 22px rgba(9, 111, 191, .25);
  color: #fff;
  cursor: pointer;
  font-size: 16px;
  letter-spacing: .35em;
  transition: filter .2s, transform .2s;

  span {
    transform: translateX(.18em);
  }

  svg {
    width: 20px;
    height: 20px;
    margin-left: 12px;
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.8;
  }

  &:hover:not(:disabled) {
    filter: brightness(1.1);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:focus {
    outline: 2px solid rgba(116, 211, 255, .8);
    outline-offset: 3px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: .7;
  }
}

@media (max-width: 600px) {
  .login-shell {
    padding: 48px 18px 28px;
  }

  .login-heading h1 {
    font-size: 28px;
    letter-spacing: .06em;
  }

  .title-rule {
    width: 180px;
    margin-top: 18px;
  }

  .form-box {
    width: 100%;
    max-width: 400px;
    margin-top: 42px;
    padding: 26px 22px 28px;
  }
}

@media (max-height: 720px) and (min-width: 601px) {
  .login-shell {
    padding-top: 34px;
  }

  .form-box {
    margin-top: 30px;
    padding-top: 24px;
    padding-bottom: 26px;
  }

  .form-heading {
    margin-bottom: 18px;
  }

  .form-field {
    margin-top: 14px;
  }
}
</style>
