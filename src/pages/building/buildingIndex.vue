<!-- 楼控总览 -->
<template>
    <div class="buildingIndex">
        <el-row class="img_wrap">
            <div class="img_box"></div>
        </el-row>
    </div>
</template>

<script>
export default {
    name: 'buildingIndex',
    data() {
        return {
            
        }
    }
}
</script>

<style lang='scss' scoped>
    .buildingIndex {
        width: 100%;
        height: 100%;
        .img_wrap {
            width: 100%;
            height: 88%;
            .img_box {
                width: 100%;
                height: 100%;
                background: url("../../assets/images/demo/lkzl.png") no-repeat center;
                background-size: 98% 98%;
            }
        }
    }
</style>