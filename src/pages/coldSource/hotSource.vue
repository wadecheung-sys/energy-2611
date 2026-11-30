<template>
    <div class="con_wrap" v-loading="loadLock"
         element-loading-text="正在加载中.................."
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
        <el-row class="img_wrap">
            <el-col><img :src="require('@/assets/images/hot_source.png')" alt=""></el-col>
        </el-row>
    </div>
</template>

<script>
export default {
  name: 'hotSource',
  data () {
    return {
      loadLock: false
    }
  },
}
</script>

<style lang="scss" scoped>
    .con_wrap {
      width: 100%;
      position: relative;
      .img_wrap {
          width: 1550px;
          img {
              width: inherit;
          }
      }
    }
</style>