<template>
  <div class="PUE-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
    </div>
    <div class="box-warp">
      <div>
        <ul class="parks">
          <li class="item">
            <div class="title">总车位（180）</div>
            <div class="vals">
              <div class="left">已用：<span>132</span></div>
              <div class="left"><div class="greenBg">剩余：48</div></div>
            </div>
          </li>
          <li class="item">
            <div class="title">15楼旁（80）</div>
            <div class="vals">
              <div class="left">已用：<span>67</span></div>
              <div class="left"><div class="greenBg">剩余：13</div></div>
            </div>
          </li>
          <li class="item">
            <div class="title">地下停车场（100）</div>
            <div class="vals">
              <div class="left">已用：<span>65</span></div>
              <div class="left"><div class="greenBg">剩余：35</div></div>
            </div>
          </li>
        </ul>
      </div>
      <div class="map-warp">
        <img :src="bgImg" alt="">
      </div>
    </div>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'
  import bgImg from '@/assets/images/parking/parking_map.png'

  export default {
    name: 'parkingMap',
    components: {},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        bgImg: bgImg
      }
    },


    mounted() {
    },
    methods: {}
  }
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;
    background-color: $stable;
    padding: 20px;
      ul{
        padding: 0;
      }
    .condition-warp {
      width: 100%;
    }
    .box-warp {
      position: relative;
      width: 100%;
      text-align: center;
      img {
        width: 100%;
      }
      .parks{
        width: 52%;
        position: absolute;
        color: $light;
        margin-top: 2%;
        .item{
          width: 29%;
          display: inline-block;
          background-color: $balanced;
          margin: 0 5px;
          .title{
            line-height: 30px;
          }
          .vals{
            .left{
              width: 50%;
              line-height: 40px;

              .greenBg{
                background-color: $available;
                width: 80%;
                line-height: 31px;
                margin: 4px auto;
                border-radius: 4px;
              }
            }
          }
        }
      }
    }
  }
</style>
