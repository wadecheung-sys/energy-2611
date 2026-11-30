<template>
  <div class="PUE-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域">
          <el-select v-model="formInline.factoryId" placeholder="请选择">
            <el-option v-for="item in formInline.factory" :key="item.id" :value="item.id" :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="配电室">
          <el-select v-model="formInline.transformerroomId" placeholder="请选择" clearable>
            <el-option v-for="item in formInline.transformerroom" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!--列表区-->
    <div class="device-list">
      <ul v-if="deviceList.length>0">
        <li class="device-item" :class="{'active':item.active}" :data-tag="item.light_id+'_'+item.tag_name" v-for="item in deviceList" @click="onClickDevice(item)">
          <i class="iconfont close">&#xe605;</i>
          <span class="name">{{item.device_alias}}</span>
        </li>
      </ul>
      <div class="empty-data-warp" v-else>
        <empty-data></empty-data>
      </div>
    </div>

    <!--设置区-->
    <div class="config-warp">
      <el-form :inline="true" status-icon ref="configForm" :model="configForm" :rules="rules">
        <el-form-item label="选择日期">
          <el-col :span="11">
            <el-form-item prop="bdate">
              <el-date-picker type="date" value-format="yyyy-MM-dd" format="yyyy-MM-dd" placeholder="选择开灯开始日期"
                              v-model="configForm.bdate"
                              style="width: 100%;"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col class="line" :span="1">-</el-col>
          <el-col :span="11">
            <el-form-item prop="edate">
              <el-date-picker type="date" value-format="yyyy-MM-dd" format="yyyy-MM-dd" placeholder="选择开灯结束日期"
                              v-model="configForm.edate"
                              style="width: 100%;"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item label="选择时间段">
          <el-col :span="11">
            <el-form-item prop="btime">
              <el-time-picker format="HH:mm:ss" value-format="HH:mm"
                              placeholder="选择开始时间" v-model="configForm.btime"
                              style="width: 100%;"></el-time-picker>
            </el-form-item>
          </el-col>
          <el-col class="line" :span="1">-</el-col>
          <el-col :span="11">
            <el-form-item prop="etime">
              <el-time-picker format="HH:mm:ss" value-format="HH:mm" placeholder="选择结束时间"
                              v-model="configForm.etime"
                              style="width: 100%;"></el-time-picker>

            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSetClick">提交</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>
<script>
  import emptyData from '@/pages/common/empty'
  import {getSession,getFactoryList,getTransformmerroomListByFid,getNowFormatDate} from '@/utils/tools'

  export default {
    name: 'lightingConfig',
    components: {emptyData},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        formInline: {
          factory: [],
          transformerroom:[],
          factoryId: '',
          transformerroomId: ''
        },
        configForm: {
          bdate: getNowFormatDate(),
          edate: getNowFormatDate(),
          etime: '',
          btime: ''
        },
        deviceList: [],
        selectedDevice:[],
        rules: {
          btime: [
            { type: 'string', required: true, message: '请选择开始时间', trigger: 'change' }
          ],
          etime: [
            { type: 'string', required: true, message: '请选择结束时间', trigger: 'change' }
          ],
        }
      }
    },


    mounted() {
      let $this = this;
      this.getDeviceList();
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
      onClickDevice: function (e) {
        this.$set(e,'active',!e.active)
      },
      getDeviceList: function () {
        let $this = this;
        return this.$post('php', 'light/getLightControlList', $this.buildQueryCondition()).then(function (response) {
          if (response.status === 200) {
            $this.deviceList = response.data;
          }else{
            $this.$message.error(response.msg);
            $this.deviceList = [];
            console.log('错误');
          }
        })
      },
      buildQueryCondition: function () {
        let obj = {};
        obj.factory_id = this.formInline.factoryId;
        obj.transformerroom_id = this.formInline.transformerroomId;
        return obj;
      },
      buildConfigCondition: function () {
        let obj = {};
        let arr = [];
        this.deviceList.forEach(function (item) {
           if(item.active){
             arr.push(item.light_id+'_'+item.tag_name)
           }
        })
        obj.lightIdAndTag = arr.join(',');
        obj.bdate = this.configForm.bdate;
        obj.edate = this.configForm.edate;
        obj.btime = this.configForm.btime;
        obj.etime = this.configForm.etime;
        return obj;
      },
      setTimer:function () {
        let $this = this;
        return this.$post('php', 'light/setLightControlTime', $this.buildConfigCondition()).then(function (response) {
          if (response.status === 200) {
            $this.$message({
              message: response.msg,
              type: 'success'
            });
          }else{
            $this.$message.error(response.msg);
          }
        })
      },
      onSetClick:function () {
        let $this = this;
        //判断是否选择灯
        $this.deviceList.forEach(function (item) {
          if(item.active){
            $this.selectedDevice.push(item.light_id+''+item.tag_name);
          }
        })

        if($this.selectedDevice.length === 0){
          $this.$message.error('请先选择要设置的设备');
          return false;
        }

        this.$refs['configForm'].validate((valid) => {
          if (valid) {
            this.setTimer();
          } else {
            return false;
          }
        });

      },
      onSubmit: function () {
        this.getDeviceList();
      }
    }
  }
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;
    padding: 20px;
    .condition-warp {
      width: 100%;
      padding: $box-inner-gap;
      background-color: $stable;
      /deep/ .el-form-item__label{
        padding-right:15px;
      }
    }
    ul {
      padding: 0;
    }
    .line {
      color: $light;
    }
    .empty-warp {
      padding: 5%;
    }
    .device-list {
      background-color: $stable;
      margin-top: $box-outer-gap;
      .device-item {
        width: 120px;
        display: inline-block;
        line-height: 36px;
        margin: 10px 30px;
        padding: 0 15px;
        color: $light;
        cursor: pointer;
        font-size: $font-size-small;

        .iconfont {
          color: #FFCC00;
          font-size: 26px;
        }
        &.active {
          background-color: $positive;
          border-radius: 4px;
          .iconfont {
            color: $light;
          }
        }
      }
    }
    .config-warp{
      background-color: $stable;
      padding: $box-inner-gap;
       /deep/ .el-form .el-form-item__label{
        padding-right:15px;
      }
    }
  }
</style>
