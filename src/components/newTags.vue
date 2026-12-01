<template>
  <aside v-if="tagsList.length" class="tags-warp" :class="{ collapsed: collapsed }">
    <button class="collapse-btn" type="button" @click="collapsed = !collapsed"
      :title="collapsed ? '展开页面导航' : '收起页面导航'">
      <i :class="collapsed ? 'el-icon-arrow-right' : 'el-icon-arrow-left'"></i>
    </button>
    <div v-show="!collapsed" class="subnav-content">
      <div class="subnav-heading">
        <span>{{ moduleName }}</span>
        <small>{{ tagsList.length }} 个业务页面</small>
      </div>
      <div class="tag-scroll">
        <ul class="tag-list">
          <li v-for="item in tagsList" :key="item.id || item.path" class="tags-li"
            :class="{ active: isActive(item.path) }">
            <router-link :to="item.path" class="tags-li-title">
              <span class="page-dot"></span>
              <span>{{ item.meta && item.meta.title ? item.meta.title : item.name }}</span>
            </router-link>
          </li>
        </ul>
      </div>
      <div class="subnav-foot">智慧能源综合管控平台</div>
    </div>
  </aside>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'tags',
  data () {
    return {
      tagsList: [],
      moduleName: '',
      collapsed: false
    }
  },
  computed: {
    ...mapGetters(['permission_routers'])
  },
  watch: {
    $route () {
      this.refresh()
    },
    permission_routers () {
      this.refresh()
    }
  },
  created () {
    this.refresh()
  },
  methods: {
    isActive (path) {
      return path === this.$route.path
    },
    refresh () {
      const path = this.$route.path
      const mod = this.permission_routers.find(item => !item.hidden && item.children &&
        (item.path === path || item.redirect === path || item.children.some(child => child.path === path)))
      this.tagsList = mod ? mod.children : []
      this.moduleName = mod ? mod.name : ''
    }
  }
}
</script>

<style scoped lang="scss">
.tags-warp {
  position: relative;
  width: 168px;
  flex: 0 0 168px;
  height: 100%;
  box-sizing: border-box;
  background: #0c2639;
  border-right: 1px solid #26495f;
  transition: width .2s, flex-basis .2s;
  overflow: hidden;
}
.tags-warp.collapsed {
  width: 34px;
  flex-basis: 34px;
}
.collapse-btn {
  position: absolute;
  z-index: 3;
  right: 7px;
  top: 14px;
  width: 24px;
  height: 26px;
  padding: 0;
  border: 1px solid #31566c;
  border-radius: 4px;
  background: #102f43;
  color: #83bed3;
  cursor: pointer;
}
.collapse-btn:hover { color: #effbff; border-color: #4a839e; }
.collapsed .collapse-btn { right: 4px; }
.subnav-content { height: 100%; padding: 14px 10px 12px; box-sizing: border-box; }
.subnav-heading {
  height: 53px;
  padding: 0 32px 12px 5px;
  box-sizing: border-box;
  border-bottom: 1px solid #294b60;
  color: #e9f8ff;
  font-size: 15px;
  line-height: 22px;
  white-space: nowrap;
}
.subnav-heading small { display: block; color: #7298ad; font-size: 11px; line-height: 17px; }
.tag-scroll {
  height: calc(100% - 65px);
  margin-top: 12px;
  padding: 0 2px 28px 0;
  box-sizing: border-box;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #28526a transparent;
}
.tag-list { margin: 0; padding: 0; list-style: none; }
.tags-li {
  display: block;
  margin: 0 0 5px;
  border: 1px solid transparent;
  border-radius: 5px;
  overflow: hidden;
}
.tags-li:hover { background: #11374c; border-color: #28566e; }
.tags-li.active { background: #15506a; border-color: #347a98; }
.tags-li-title {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 40px;
  padding: 8px 10px;
  box-sizing: border-box;
  color: #a7c2d2;
  text-decoration: none;
  font-size: 13px;
  line-height: 20px;
}
.tags-li.active .tags-li-title { color: #f1fcff; }
.page-dot {
  width: 5px;
  height: 5px;
  flex: 0 0 5px;
  border-radius: 50%;
  background: #5b8298;
}
.tags-li.active .page-dot { background: #58d7ef; }
.subnav-foot {
  position: absolute;
  left: 15px;
  bottom: 15px;
  color: #547b91;
  font-size: 11px;
  letter-spacing: 1px;
  writing-mode: vertical-rl;
  opacity: .75;
}
</style>
