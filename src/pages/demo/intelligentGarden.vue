<!-- 智慧园区 -->
<template>
    <div class="intelligentGarden">
        <el-row class="img_wrap">
            <div class="img_box"></div>
        </el-row>
    </div>
</template>

<script>
export default {
    name: 'intelligentGarden',
    data() {
        return {
            
        }
    }
}
</script>

<style lang='scss' scoped>
    .intelligentGarden {
        width: 100%;
        height: 100%;
        .img_wrap {
            width: 100%;
            height: 100%;
            .img_box {
                width: 100%;
                height: 100%;
                background: url("../../assets/images/demo/zhyqapp.png") no-repeat center;
                background-size: 100% 102%;
            }
        }
    }
</style>