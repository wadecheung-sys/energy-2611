<template>
    <div class="waterSupply-wrap" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <!--<h1 class="title">给排水系统</h1>-->
      <!--<video class="video-body" :src="vedioUrl" muted autoplay="autoplay" loop width="80%">-->
      <!--</video>-->
      <img :src="bg" alt="" class="bg">
    </div>
</template>
<script>
    import {getSession} from '@/utils/tools'
    import contentBg from '@/assets/images/newMenu/infrastructure/jps.png';

    export default {
        name: 'waterSupply',
        components: {},
        data() {
            return {
                loadLock: false,
                pid: getSession("projectId"),
                formInline: {
                    area: [],
                    station: []
                },
              bg: contentBg,
               // vedioUrl:'http://192.168.0.50:21112/image/gishuixitong.Ogg'
            }
        },


        mounted() {
        },
        methods: {}
    }
</script>
<style scoped lang="scss">
    .waterSupply-wrap {
      width: 100%;
      height: 100%;
      margin-bottom: 150px;

      img {
        width: 100%;
        height: 100%;
        margin-bottom: 60px;
      }

      .title{
        color: $light;
      }
    }
</style>
