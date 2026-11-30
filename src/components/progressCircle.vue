<template>
    <div class="progress-scale">
      <!--加载中的进度条-todo-->
      <el-progress :percentage="progressNum" :color="progressColor"></el-progress>
    </div>
</template>
<script>

    export default {
        name: 'progressCircle',
        components: {},
        data() {
            return {
              progressNum:0,
              progressColor:[
                {color: '#f56c6c', percentage: 20},
                {color: '#e6a23c', percentage: 40},
                {color: '#5cb87a', percentage: 60},
                {color: '#1989fa', percentage: 80},
                {color: '#6f7ad3', percentage: 100}
              ]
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
        padding: 20px;
        .condition-warp {
            width: 100%;
        }
    }
</style>
