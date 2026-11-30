<template>
  <div class="UPS-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域：">
          <el-select v-model="formInline.factoryId" placeholder="请选择">
            <el-option v-for="item in formInline.factory" :key="item.id" :value="item.id" :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="配电室：">
          <el-select v-model="formInline.transformerroomId" placeholder="请选择" clearable>
            <el-option v-for="item in formInline.transformerroom" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="UPS柜：">
          <el-select v-model="formInline.deviceId" placeholder="请选择" clearable>
            <el-option v-for="item in formInline.list" :key="item.id" :value="item.id"
            :label="item.name"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="device-warp">
      <el-row  :gutter="40">
        <el-col :span="10" class="ups">
          <p class="title">UPS监测</p>
          <img src="../../assets/images/ups/ups.png" alt="">
        </el-col>
        <el-col :span="7">
          <div class="block-bar">
            <span class="block-title">旁路电压</span>
            <ul class="data-box">
              <li><span class="param">旁路输入市电相电压A相</span><span class="paramVal">221 v</span></li>
              <li><span class="param">旁路输入市电相电压B相</span><span class="paramVal">223 v</span></li>
              <li><span class="param">旁路输入市电相电压C相</span><span class="paramVal">219 v</span></li>
            </ul>
          </div>
          <div class="block-bar">
            <span class="block-title">输入电压</span>
            <ul class="data-box">
              <li><span class="param">主输入市电电压AB线</span><span class="paramVal">337 v</span></li>
              <li><span class="param">主输入市电电压BC线</span><span class="paramVal">376 v</span></li>
              <li><span class="param">主输入市电电压CA线</span><span class="paramVal">376 v</span></li>
            </ul>
          </div>
          <div class="block-bar">
            <span class="block-title">输出电压</span>
            <ul class="data-box">
              <li><span class="param">负载电压A相</span><span class="paramVal">228 v</span></li>
              <li><span class="param">负载电压B相</span><span class="paramVal">229 v</span></li>
              <li><span class="param">负载电压C相</span><span class="paramVal">210 v</span></li>
            </ul>
          </div>
          <div class="block-bar">
            <span class="block-title">设备使用时长</span>
            <ul class="data-box">
              <li><span class="param">设备使用时长</span><span class="paramVal">11366 h</span></li>
            </ul>
          </div>
        </el-col>
        <el-col :span="7">
          <div class="block-bar">
            <span class="block-title">电池</span>
            <ul class="data-box">
              <li><span class="param">电池电压</span><span class="paramVal">219 v</span></li>
              <li><span class="param">电池电流</span><span class="paramVal">12.6 v</span></li>
              <li><span class="param">电池室温度</span><span class="paramVal">37 ℃</span></li>
            </ul>
          </div>
          <div class="block-bar">
            <span class="block-title">输出电流</span>
            <ul class="data-box">
              <li><span class="param">负载电流A相</span><span class="paramVal">27.1 A</span></li>
              <li><span class="param">负载电流B相</span><span class="paramVal">14 A</span></li>
              <li><span class="param">负载电流C相</span><span class="paramVal">27.7 v</span></li>
              <li><span class="param">输出A相负载率</span><span class="paramVal">0.6 </span></li>
              <li><span class="param">输出B相负载率</span><span class="paramVal">0.3 </span></li>
            </ul>
          </div>
          <div class="block-bar">
            <div class="left identify-panel">
              <img src="../../assets/images/ups/yuan_yellow.png" alt="">
              <div class="val">50.08<span class="unit">Hz</span></div>
              <div class="title">旁路频率</div>
            </div>
            <div class="left identify-panel">
              <img src="../../assets/images/ups/yuan_blue.png" alt="">
              <div class="val">50.05<span class="unit">Hz</span></div>
              <div class="title">输出频率</div>
            </div>
          </div>
        </el-col>
      </el-row>

    </div>
  </div>
</template>
<script>
  import {getSession,getFactoryList,getTransformmerroomListByFid} from '@/utils/tools'

  export default {
    name: 'UPSMonitoring',
    components: {},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        formInline: {
          factory: [],
          factoryId: '',
          transformerroom:[],
          transformerroomId: '',
          list:[{name:'一号ups',id:'1'}],
          deviceId:'1',
        },
      }
    },


    mounted() {
      let $this = this;
      //厂区列表
      getFactoryList().then(function (response) {
        if(response.status === 200){
          $this.formInline.factory = response.data.data_list;
          $this.formInline.factoryId = $this.formInline.factory[0].id;
        }else{
          $this.$message.error(response.msg);
        }
      });

      //配电室列表
      getTransformmerroomListByFid(1,1).then(function (response) {
        if(response.status === 200){
          $this.formInline.transformerroom = response.data.data_list;
          $this.formInline.transformerroomId = $this.formInline.transformerroom [0].id;
        }else{
          $this.$message.error(response.msg);
        }
      });
    },
    methods: {
      onSubmit:function () {

      }
    }
  }
</script>
<style scoped lang="scss">
  .UPS-wrap {
    width: 100%;
    padding: 20px;
    background-color: $stable;
    .condition-warp {
      width: 100%;
    }
    ul{
      padding: 0;
    }

    .device-warp{
      margin-top: 30px;

      .ups{
        text-align: center;
        img{
          width: 70%;
        }
        .title{
          color: $light;
          font-size: $font-size-base;
        }

      }

      .block-bar{
        overflow: hidden;

        .block-title{
          color: #15D262;
        }

        .data-box{
          color: $light;
          margin: 10px 0 30px;
          li{
            line-height: 2.5;
            padding: 0 10px;
            &:nth-child(odd){
              background-color: $bg;
            }
          }
          .paramVal{
            float: right;
            color: #15D262;
          }
        }
        .identify-panel{
          position: relative;
          margin: 5px;
          color: $light;

          .val{
            position: absolute;
            top:40px;
            font-size:$font-size-big;
            margin: 0 auto;
            width: 100%;
            text-align: center;

            span{
              font-size: $font-size-mini;
            }
          }
          .title{
            position: absolute;
            top:70px;
            margin: 0 auto;
            width: 100%;
            text-align: center;
          }
        }
      }
    }
  }
</style>
