<template>
  <div class="parking-monitor-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp clear">
      <ul class="right">
        <li>总车位：<span>150</span></li>
        <li>已用：<span>120</span></li>
        <li class="gTxt">剩余：<span>30</span></li>
        <li>
          <el-select v-model="value" placeholder="请选择">
            <el-option v-for="item in list" :label="item.name">
            </el-option>
          </el-select>
        </li>
        <li>
          <el-button type="primary">导出异常占用车位</el-button>
        </li>
      </ul>

    </div>
    <div class="device-warp">
      <!--<div class="area-left"></div>-->
      <!--<div class="area-top"></div>-->
      <!--<div class="area-mid">-->
      <!--<div class="area-mid-top"></div>-->
      <!--<div class="area-mid-bottom"></div>-->
      <!--</div>-->
      <img :src="bgImg" alt="">
    </div>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'
  import bgImg from '@/assets/images/parking/parking_bg.png'

  export default {
    name: 'parking',
    components: {},
    data() {
      return {
        loadLock: false,
        bgImg: bgImg,
        pid: getSession("projectId"),
        timer: '',
        list:[{name:'地下停车场'}]
      }
    },
    //离开当前页面后执行
    destroyed: function () {
      clearInterval(this.timer);
    },
    watch: {
      $route(newValue, oldValue) {
        let $this = this;
        if (newValue.fullPath !== '/parkingMonitoring' && newValue.fullPath !== oldValue.fullPath) {
          clearInterval($this.timer);
        }
      }
    },
    mounted() {
      let $this = this;
      $this.timer = setInterval(function () {
        let no= parseInt(1 + 10 * (Math.random()));
        $this.notify = $this.$notify({
          title: 'B1-'+no+'车位空出',
          message: '',
          type: 'success',
          offset: 200
        });
      }, 10000)
    }
  }
</script>
<style scoped lang="scss">
  .parking-monitor-wrap {
    width: 100%;

    .gTxt {
      color: $normal;
    }
    .condition-warp {
      width: 100%;
      padding: $box-inner-gap;
      background-color: $stable;
      margin-top: $box-outer-gap;
      .right {
        color: $light;
        li {
          display: inline-block;
          margin-left: 10px;
        }
      }
    }
    .device-warp {
      width: 100%;
      padding: 10px;
      background-color: $stable;
      text-align: center;
      margin-top: 10px;
      height: 735px;
      img {
        width: 90%;
      }
    }
  }
</style>
