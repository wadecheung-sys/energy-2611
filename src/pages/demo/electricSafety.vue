<!-- 电气安全 -->
<template>
    <div class="electricSafety">
        <el-row class="img_wrap">
            <div class="img_box"></div>
        </el-row>
    </div>
</template>

<script>
export default {
    name: 'electricSafety',
    data() {
        return {
            
        }
    }
}
</script>

<style lang='scss' scoped>
    .electricSafety {
        width: 100%;
        height: 100%;
        .img_wrap {
            width: 100%;
            height: 100%;
            .img_box {
                width: 100%;
                height: 100%;
                background: url("../../assets/images/demo/dqaq.png") no-repeat center;
                background-size: 100% 100%;
            }
        }
    }
</style>