<template>
  <div class="slider-warp" v-if="globalval.isAllScreen == false">
    <ul class="menu-list">
      <li class="menu-item" @click="goHome" :class="{ selected: isHome }">
        <div class="home menu-icon"></div>
        <div class="title-bar">首页</div>
      </li>
      <li v-for="item in modules" :key="item.id" class="menu-item"
        @click="goPage(item)" :class="{ selected: activeModule && activeModule.id === item.id }">
        <div class="menu-item-box">
          <img :src="menuImgs[item.icon] || menuImgs.moren" :alt="item.name">
        </div>
        <div class="title-bar">{{ item.name }}</div>
      </li>
    </ul>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { getSession, setSession } from '@/utils/tools'
import globalval from '@/utils/globalval'
import gongsiyongneng from '@/assets/images/newMenu/gongsiyongneng.png'
import shuilijiance from '@/assets/images/newMenu/shuilijiance.png'
import jiayouchejiance from '@/assets/images/newMenu/jiayouchejiance.png'
import dianlijiankong from '@/assets/images/newMenu/dianlijiankong.png'
import yongnengkaohe from '@/assets/images/newMenu/yongnengkaohe.png'
import xitongguanli from '@/assets/images/newMenu/xitongguanli.png'
import shujubulu from '@/assets/images/newMenu/shujubulu.png'
import moren from '@/assets/images/newMenu/moren.jpg'
import nenghaobaobiao from '@/assets/images/newMenu/nenghaobaobiao.png'
import jienengfenxi from '@/assets/images/newMenu/jienengfenxi.png'
import shuangtan from '@/assets/images/newMenu/shuangtan.png'
import jiliangbiaoji from '@/assets/images/newMenu/jiliangbiaoji.png'
import shujuduijie from '@/assets/images/newMenu/shujuduijie.png'
import lvdian from '@/assets/images/newMenu/lvdian.png'
import nengyuancaiji from '@/assets/images/newMenu/nengyuancaiji.png'

export default {
  name: 'slider',
  data () {
    return {
      menuImgs: {
        gongsiyongneng, shuilijiance, jiayouchejiance, dianlijiankong,
        yongnengkaohe, xitongguanli, shujubulu, nenghaobaobiao,
        jienengfenxi, shuangtan, jiliangbiaoji, shujuduijie, lvdian,
        nengyuancaiji, moren
      },
      globalval
    }
  },
  computed: {
    ...mapGetters(['permission_routers']),
    modules () {
      return this.permission_routers.filter(item => !item.hidden && item.id && item.children && item.children.length)
    },
    isHome () {
      return this.$route.path === '/summarySituation'
    },
    activeModule () {
      const path = this.$route.path
      const current = this.modules.find(item => item.path === path || item.redirect === path ||
        item.children.some(child => child.path === path))
      if (current) return current
      const cachedId = String(getSession('curModelId') || '')
      return this.modules.find(item => String(item.id) === cachedId) || null
    }
  },
  watch: {
    activeModule (mod) {
      if (mod) this.setContext(mod)
    }
  },
  methods: {
    setContext (mod) {
      setSession('curModelId', mod.id)
      setSession('curActiveMenuId', mod.id)
      setSession('curModelChildren', JSON.stringify(mod.children || []))
    },
    goHome () {
      setSession('curModelId', 'home')
      setSession('curActiveMenuId', '')
      setSession('curModelChildren', '[]')
      this.$store.state.tagsView.visitedViews = []
      this.$store.state.tagsView.cachedViews = []
      this.$router.push('/summarySituation').catch(() => {})
      this.$addStorageEvent(2, 'bgType', 'operation')
    },
    goPage (mod) {
      if (!mod.has_auth) {
        this.$message.warning('您还没有开通此模块权限，请联系管理员开通')
        return
      }
      const target = mod.redirect || (mod.children[0] && mod.children[0].path) || mod.path
      if (!target || target === '/') {
        this.$message.warning('此模块正在开发中，敬请期待')
        return
      }
      this.setContext(mod)
      this.$router.push(target).catch(() => {})
    }
  },
  created () {
    this.$emit('stateCollapse', !this.stateCollapse)
  }
}
</script>

<style scoped lang="scss">
.slider-warp {
  width: 104px;
  flex: 0 0 104px;
  height: 100%;
  background: #091d2d;
  border-right: 1px solid #23465b;
  overflow: hidden;
  z-index: 2;
}
.menu-list {
  height: 100%;
  margin: 0;
  padding: 8px 6px 14px;
  overflow-y: auto;
  overflow-x: hidden;
  box-sizing: border-box;
  list-style: none;
  scrollbar-width: thin;
  scrollbar-color: #28526a transparent;
}
.menu-item {
  position: relative;
  width: 100%;
  min-height: 58px;
  margin: 0 0 4px;
  padding: 6px 2px 5px;
  box-sizing: border-box;
  text-align: center;
  color: #91adbf;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color .18s, border-color .18s, color .18s;
}
.menu-item:hover {
  color: #e7f8ff;
  background: #102f43;
  border-color: #28536b;
}
.menu-item.selected {
  color: #f2fcff;
  background: #123e55;
  border-color: #32718e;
}
.menu-item.selected::before {
  content: '';
  position: absolute;
  left: -7px;
  top: 11px;
  bottom: 11px;
  width: 3px;
  border-radius: 0 2px 2px 0;
  background: #4bd0ed;
}
.menu-item-box, .menu-icon {
  width: 38px;
  height: 38px;
  margin: 0 auto 3px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.menu-item-box img {
  width: 36px;
  height: 36px;
  object-fit: contain;
}
.home {
  background: url(../assets/images/newMenu/shouye.png) center / contain no-repeat;
}
.title-bar {
  font-size: 13px;
  line-height: 17px;
  color: inherit;
  white-space: nowrap;
}
@media (max-height: 820px) {
  .menu-item { min-height: 52px; padding-top: 3px; }
  .menu-item-box, .menu-icon { width: 32px; height: 32px; margin-bottom: 2px; }
  .menu-item-box img { width: 31px; height: 31px; }
}
</style>
