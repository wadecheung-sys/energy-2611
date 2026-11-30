<!-- 物业管理 -->
<template>
    <div class="estateManagement">
        <el-row class="img_wrap">
            <div class="img_box"></div>
        </el-row>
    </div>
</template>

<script>
export default {
    name: 'estateManagement',
    data() {
        return {
            
        }
    }
}
</script>

<style lang='scss' scoped>
    .estateManagement {
        width: 100%;
        height: 100%;
        .img_wrap {
            width: 100%;
            height: 88%;
            .img_box {
                width: 100%;
                height: 100%;
                background: url("../../assets/images/demo/wygl.png") no-repeat center;
                background-size: 98% 98%;
            }
        }
    }
</style>