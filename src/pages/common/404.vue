<template>
  <div class="error-warp">
    <div class="error-code">4<span>0</span>4</div>
    {{desc}}
  <img :src="src" alt="">
    <el-button class="error-btn" type="primary" size="small" @click="goBack">返回上一页</el-button>
  </div>
</template>

<script>
  import error404 from '@/assets/images/logo.png'
  export default {
    name: 'error_404',
    data () {
      return {
        src: error404,
        desc:"Oh~~您的页面好像飞走了~"
      }
    },
    methods: {
      goBack(){
        this.$router.go(-1);
      }
    }
  }
</script>
<style scoped lang="scss">
  .error-warp{
    padding-top: 10%;
    .error-code{
      line-height: 1;
      font-size: 250px;
      font-weight: bolder;
      color: #2d8cf0;
      span{
        color: #00a854;
      }
    }
  }
</style>
