<template>
  <div class="caseIndex-container" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <img :src="indexImg" alt="" class="bg">
    <div class="btn" @click="goCases">

    </div>
  </div>
</template>
<script>
  import { getSession } from '@/utils/tools';
  import indexImg from '@/assets/images/newMenu/cases/case_index.png';

  export default {
    name: 'carrousel',
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        indexImg:indexImg
      };
    },
    mounted () {
    },
    methods: {
      goCases () {
        this.$router.push('/cases');
      },
    }
  };
</script>

<style scoped lang="scss">

  .caseIndex-container {
    width: 100%;
    height: 100%;
    position: relative;
    img {
      width: 100%;
      height: 100%;
      margin-bottom: 60px;
    }
    .btn{
      position: absolute;
      width: 200px;
      height: 100px;
      right: 3%;
      top: 26%;
      cursor: pointer;
    }
  }
</style>
