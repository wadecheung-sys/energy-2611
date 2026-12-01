<template>
  <div class="warp header-warp">
    <div class="platform-brand" @click="goHome">
      <span class="brand-mark"><i class="el-icon-data-analysis"></i></span>
      <div class="brand-copy">
        <strong>智慧能源综合管控平台</strong>
        <small>ENERGY MANAGEMENT PLATFORM</small>
      </div>
    </div>
    <div class="rt-bar">
      <div class="setting-btn energy-screen-btn" @click="openEnergyScreen" title="打开能源大屏">
        <i class="el-icon-data-analysis"></i><span>能源大屏</span>
      </div>
      <div class="setting-btn all-screen" @click="goAllScreen" title="全屏">
        <i class="el-icon-full-screen" :style="isAllScreen ? 'color:#55d9b0' : 'color:#b9d7e5'"></i>
      </div>
      <div class="setting-btn user-btn">
        <el-dropdown :hide-on-click="false" @command="onSettingBtn" trigger="click">
          <span class="el-dropdown-link">
            <span class="user-avatar"><i class="el-icon-user-solid"></i></span>
            <span class="uname">{{ uname }}</span>
            <i class="el-icon-arrow-down el-icon--right"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="updatePwd">修改密码</el-dropdown-item>
            <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>
    <change-pwd :showFlag="showFlag" @onShowFlag="onShowFlag"></change-pwd>
  </div>
</template>

<script>
import { getSession, clearSession } from '@/utils/tools'
import changePwd from '@/pages/common/changePwd'
import store from '@/store'
import globalval from '@/utils/globalval'
import screenfull from 'screenfull'

export default {
  name: 'vHeader',
  components: { changePwd },
  data () {
    return {
      showFlag: false,
      uname: getSession('uname'),
      isAllScreen: false
    }
  },
  mounted () {
    this.screenFull()
  },
  methods: {
    screenFull () {
      window.addEventListener('keydown', (e) => {
        if (e.keyCode === 112) {
          globalval.set_status(this.isAllScreen)
          this.isAllScreen = !this.isAllScreen
        }
      }, true)
      document.addEventListener('fullscreenchange', () => {
        this.isAllScreen = !this.isAllScreen
        globalval.set_status(this.isAllScreen)
      })
    },
    onShowFlag (data) {
      this.showFlag = data
    },
    goHome () {
      this.$router.push('/summarySituation').catch(() => {})
    },
    goAllScreen () {
      screenfull.toggle()
    },
    openEnergyScreen () {
      this.$router.push('/energyScreen').catch(() => {})
    },
    onSettingBtn (val) {
      if (val === 'updatePwd') this.showFlag = true
      if (val === 'logout') this.quitConfirm()
    },
    quitConfirm () {
      this.$confirm('确定要退出吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'gg-dialog'
      }).then(() => {
        this.$get('php', 'login/logout').then(() => {
          clearSession()
          store.dispatch('setLoadMenu', false)
          this.$router.push('/login')
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped lang="scss">
.header-warp {
  position: absolute;
  z-index: 10;
  left: 0;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 60px;
  padding: 0 18px;
  box-sizing: border-box;
  background: #0a2133;
  border-bottom: 1px solid #284b61;
}
.platform-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  cursor: pointer;
}
.brand-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  color: #76def1;
  background: #10384d;
  border: 1px solid #36728d;
  border-radius: 7px;
  font-size: 20px;
}
.brand-copy { min-width: 0; }
.brand-copy strong {
  display: block;
  color: #eefaff;
  font-size: 18px;
  line-height: 24px;
  font-weight: 500;
  letter-spacing: 2px;
  white-space: nowrap;
}
.brand-copy small {
  display: block;
  color: #608ca3;
  font-size: 10px;
  line-height: 14px;
  letter-spacing: 1.5px;
}
.rt-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex: 0 0 auto;
  height: 60px;
  margin-left: auto;
}
.setting-btn { color: #a9c7d7; cursor: pointer; }
.energy-screen-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  margin-right: 17px;
  padding: 0 12px;
  color: #8edcf5;
  border: 1px solid #2d607a;
  border-radius: 5px;
  font-size: 13px;
}
.energy-screen-btn:hover { color: #effcff; background: #10364b; border-color: #4685a1; }
.energy-screen-btn i { font-size: 17px; }
.all-screen { padding: 8px; font-size: 20px; }
.user-btn { margin-left: 9px; margin-right: 2px; }
.el-dropdown-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #c2dce8;
  cursor: pointer;
  font-size: 13px;
}
.user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 29px;
  height: 29px;
  color: #8edcf5;
  background: #15384d;
  border: 1px solid #315b72;
  border-radius: 50%;
}
.el-icon-arrow-down { color: #7399ad; font-size: 12px; }
@media (max-width: 900px) {
  .brand-copy strong { font-size: 15px; letter-spacing: 1px; }
  .brand-copy small { display: none; }
  .energy-screen-btn { margin-right: 8px; padding: 0 8px; }
}
</style>
