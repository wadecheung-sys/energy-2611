<!-- 视频监控 -->
<template>
    <div class="videoSurveillance">
        <el-row class="img_wrap">
            <div class="img_box"></div>
        </el-row>
    </div>
</template>

<script>
export default {
    name: 'videoSurveillance',
    data() {
        return {
            
        }
    }
}
</script>

<style lang='scss' scoped>
    .videoSurveillance {
        width: 100%;
        height: 100%;
        .img_wrap {
            width: 100%;
            height: 100%;
            .img_box {
                width: 100%;
                height: 100%;
                background: url("../../assets/images/demo/spjk.png") no-repeat center;
                background-size: 98% 98%;
            }
        }
    }
</style>