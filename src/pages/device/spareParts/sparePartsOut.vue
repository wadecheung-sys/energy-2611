<!-- 备件台账 -->
<template>
  <div class="device-spareParts-Out" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="tabs-warp">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <el-tab-pane class="tab-content" label="备件申请" name="sparePartsOutApply">
          <sparePartsOutApply v-if="activeTab === 'sparePartsOutApply'"></sparePartsOutApply>
        </el-tab-pane>
        <el-tab-pane class="tab-content" label="出库明细" name="sparePartsOutDetail">
          <sparePartsDetail v-if="activeTab === 'sparePartsOutDetail'"></sparePartsDetail>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>
<script>
import sparePartsDetail from '@/pages/device/spareParts/sparePartsOutDetail.vue';
import sparePartsOutApply from '@/pages/device/spareParts/sparePartsOutApply.vue';
export default {
  name: 'sparePartsOut',
  components: {sparePartsDetail, sparePartsOutApply},
  data: function () {
    return {
      loadLock: false,
      activeTab: 'sparePartsOutApply',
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
  .device-spareParts-Out{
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
