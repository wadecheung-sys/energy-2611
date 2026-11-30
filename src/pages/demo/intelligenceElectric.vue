<!-- 智慧电力 -->
<template>
    <div class="intelligenceElectric">
        <el-row>
            <el-col class="back_col" :span="2">
                <div class="tab_title">智慧设备</div>
                <div @click="changeItem(item)" class="tab_item" :class="{'activeIcon':itemFlag == item}" v-for="(item, index) in tabArr" :key="'tab1'+index">{{item}}</div>
                <!-- <div class="tab_title">智慧系统</div> -->
                <!-- <div @click="changeItem(item)" class="tab_item" :class="{'activeIcon':itemFlag == item}" v-for="(item, index) in tabArr2" :key="'tab2'+index">{{item}}</div> -->
            </el-col>
            <el-col :span="22" class="img_wrap">
                <div class="img_box" v-if="itemFlag == '中压柜'" :class="{'zygImg':itemFlag == '中压柜'}"></div>
                <div class="img_box" v-if="itemFlag == '低压柜'" :class="{'dygImg':itemFlag == '低压柜'}"></div>
                <div class="img_box" v-if="itemFlag == '断路器'" :class="{'dlqImg':itemFlag == '断路器'}"></div>
                <!-- <div class="img_box" v-if="itemFlag == 'UPS'">
                    
                </div> -->
                <div class="img_box" v-if="itemFlag == '电力检测'" :class="{'dljcImg':itemFlag == '电力检测'}"></div>
                <div class="img_box" v-if="itemFlag == '智慧运维'" :class="{'zhywImg':itemFlag == '智慧运维'}"></div>
                <div class="img_box" v-if="itemFlag == '电气安全'" :class="{'dqaqImg':itemFlag == '电气安全'}"></div>
                <div class="img_box" v-if="itemFlag == '资产管理'" :class="{'zcglImg':itemFlag == '资产管理'}"></div>
            </el-col>
        </el-row>
    </div>
</template>

<script>
export default {
    name: 'intelligenceElectric',
    data() {
        return {
            tabArr: ['中压柜','低压柜','断路器'],
            tabArr2: ['电力检测','智慧运维','电气安全','资产管理'],
            itemFlag: '中压柜',
        }
    },
    methods: {
        changeItem(item) {
            console.log(item);
            this.itemFlag = item;
        }
    }
}
</script>

<style lang='scss' scoped>
    .intelligenceElectric {
        width: 100%;
        height: 100%;
        .el-row {
            width: 100%;
            height: 100%;
            .back_col {
                background: rgba($color: #0C1423, $alpha: 0.6);
            }
            .el-col {
                height: 100%;
                color: #fff;
                .tab_title {
                    margin-top: 10px;
                    margin-left: 5px;
                    font-size: 16px;
                    font-weight: 800;
                    text-align: left;
                }
                .tab_item {
                    width: 70%;
                    height: 44px;
                    line-height: 44px;
                    font-size: 16px;
                    margin-top: 10px;
                    margin-left: 15%;
                    text-align: center;
                }
                .activeIcon {
                    background:url("../../assets/images/demo/zhdlIcon.png") no-repeat center;
                }
            }
        }
        .img_wrap {
            height: 100%;
            .img_box {
                width: 100%;
                height: 100%;   
            }
            .zygImg {
                background: url("../../assets/images/demo/zyg.png") no-repeat center;
                background-size: 99% 100%;
            }
            .dygImg {
                background: url("../../assets/images/demo/dyg.png") no-repeat center;
                background-size: 99% 100%;
            }
            .dlqImg {
                background: url("../../assets/images/demo/dlq.png") no-repeat center;
                background-size: 99% 100%;
            }
            .dljcImg { 
                background: url("../../assets/images/demo/dljcimg.png") no-repeat center;
                background-size: 99% 100%;
            }
            .zhywImg {
                background: url("../../assets/images/demo/zhyw.png") no-repeat center;
                background-size: 99% 100%;
            }
            .dqaqImg {
                background: url("../../assets/images/demo/dqaq.png") no-repeat center;
                background-size: 99% 100%;
            }
            .zcglImg {
                background: url("../../assets/images/demo/zcgl.png") no-repeat center;
                background-size: 99% 100%;
            }
        }
    }
</style>