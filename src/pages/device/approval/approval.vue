<!-- 备件台账 -->
<template>
  <div class="device-approval" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="tabs-warp">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <el-tab-pane class="tab-content" label="待审批" name="pendingApproval">
          <pendingApproval v-if="activeTab === 'pendingApproval'"></pendingApproval>
        </el-tab-pane>
        <el-tab-pane class="tab-content" label="已审批" name="approved">
          <approved v-if="activeTab === 'approved'"></approved>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>
<script>
import pendingApproval from '@/pages/device/approval/pendingApproval.vue';
import approved from '@/pages/device/approval/approved.vue';
export default {
  name: 'approval',
  components: {pendingApproval, approved},
  data: function () {
    return {
      loadLock: false,
      activeTab: 'pendingApproval',
    }
  },
  mounted () {
  },
  methods: {
    handleTabClick (tab, event) {
      this.activeTab = tab.name;
    }
  }
}
</script>

<style scoped lang='scss'>
  .device-approval{
    /deep/ .el-tabs__nav-wrap::after {
      position: static !important;
    }
    /deep/ .el-tabs__item  {
      color: #999999;
      font-size: $font-size-base;
    }
    /deep/ .el-tabs__item:hover {
      color: #ffffff;
    }
    /deep/ .is-active {
      color: #ffffff;
    }
  }
</style>
