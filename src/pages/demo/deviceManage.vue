<!-- 设备管理 -->
<template>
    <div class="deviceManage">
        <el-row class="img_wrap">
            <div class="img_box"></div>
        </el-row>
    </div>
</template>

<script>
export default {
    name: 'deviceManage',
    data() {
        return {
            
        }
    }
}
</script>

<style lang='scss' scoped>
    .deviceManage {
        width: 100%;
        height: 100%;
        .img_wrap {
            width: 100%;
            height: 100%;
            .img_box {
                width: 100%;
                height: 100%;
                background: url("../../assets/images/elevator/list_bg.png") no-repeat center;
                background-size: 98% 98%;
            }
        }
    }
</style>