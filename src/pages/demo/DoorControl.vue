<!-- 门禁 -->
<template>
    <div class="DoorControl">
        <!-- <el-row>
            <el-col class="select">
                <el-select v-model="value" placeholder="请选择">
                    <el-option
                    v-for="item in options"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value">
                    </el-option>
                </el-select>
            </el-col>
        </el-row> -->
                
        <el-row class="img_wrap">
            <div class="img_box"></div>
        </el-row>
    </div>
</template>

<script>
export default {
    name: 'DoorControl',
    data() {
        return {
            timer: '',
            options: [{
                value: '选项1',
                label: '切换楼层'
            }],
            value: '选项一'
        }
    },
    mounted() {
        this.open1();
    },
    destroyed() {
      clearInterval(this.timer);
    },
    methods: {
        open1() {
            const h = this.$createElement;
            let notifyFlag = false;
            let notifyColor = ''
            let notifyText = ''
            this.timer = setInterval(() => {
                if(!notifyFlag) {
                    notifyColor = '#C77612'
                    notifyText = '张三 三层西侧办公区 刷卡进去'
                } else {
                    notifyColor = '#A8332E'
                    notifyText = '三层会议室门禁 持续打开2小时 请及时确定安全情况'
                }
                notifyFlag = !notifyFlag;
                this.$notify({
                    title: '提示信息',
                    message: h('span', { style: `color: ${notifyColor}`}, notifyText),
                    duration: 3000,
                });
            }, 10000);
        },
    }
}
</script>

<style lang='scss' scoped>
    .DoorControl {
        width: 100%;
        height: 100%;
        .select {
            margin-left: 1.1%;
        }
        .img_wrap {
            width: 100%;
            height: 88%;
            .img_box {
                width: 100%;
                height: 100%;
                background: url("../../assets/images/demo/mj.png") no-repeat center;
                background-size: 98% 98%;
            }
        }
    }
</style>