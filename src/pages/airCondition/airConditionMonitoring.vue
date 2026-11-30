<template>
  <div class="airCondition-monitor-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域：">
          <el-select v-model="formInline.factoryId" placeholder="请选择">
            <el-option v-for="item in formInline.factory" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <!--<el-form-item label="楼东">-->
        <!--<el-select v-model="formInline.station" placeholder="请选择" clearable>-->
        <!--<el-option></el-option>-->
        <!--</el-select>-->
        <!--</el-form-item>-->

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="device-warp">
      <div class="device-row">
        <div class="device-item" v-for="item in deviceList" v-if="deviceList.length >0">
          <div class="main-box open" v-if="item.di1 !== 0">
            <div class="box-row clear">
              <div class="left">
                <span class="pblk">FAN</span>
                <span class="level" :class="item.level+'-level'" v-if="item.di1"></span>
              </div>
              <div class="right">
                <span class="pblk">AUTO</span>
                <span class="pTxt" v-if="item.di1">自动</span>
              </div>
            </div>
            <div class="box-row clear boderT">
              <div class="left">
                <span class="tem-title left">设定温度</span>
                <span class="pTxt tem-val left" v-if="item.di1">{{item.setT}}℃</span>
              </div>
              <div class="right">
                <span class="tem-title left">室内温度</span>
                <span class="pTxt tem-val left" v-if="item.di1">{{item.t2}}℃</span>
              </div>
            </div>
            <div class="box-row clear boderT mode">
              <div class="left">
                <span class="pblk">MODE</span>
                <span class="pTxt" v-if="item.di1">模式</span>
              </div>
              <div class="left">
                <span class="pblk">COOL</span>
                <span class="pTxt" v-if="item.di1">冷风</span>
              </div>
            </div>
          </div>
          <div class="main-box close" v-if="item.di1 === 0">
              已关闭
          </div>
          <ul class="operate-bar">
            <li class="operate-btn"><span class="icon iconfont">&#xe65b;</span></li>
            <li class="operate-btn"><span class="icon mode-btn">M</span></li>
            <li class="operate-btn"><span class="icon iconfont">&#xe7e8;</span></li>
            <li class="operate-btn" @click="setTemperature(item,'add')"><span class="icon iconfont">&#xe62b;</span></li>
            <li class="operate-btn" @click="setTemperature(item,'subtract')"><span class="icon iconfont">&#xe62c;</span>
            </li>
          </ul>
          <div class="sub-box">
            {{item.device_desc}}
          </div>
        </div>
        <div class="empty-data-warp" v-if="deviceList.length ===0">
          <empty-data></empty-data>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import { getSession } from '@/utils/tools';
  import emptyData from '@/pages/common/empty';
  import { getFactoryList } from '@/utils/tools';

  export default {
    name: 'gasMonitoring',
    components: {emptyData},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        formInline: {
          factoryId: '',
          factory: []
        },
        deviceList: []
      };
    },
    mounted () {
      let $this = this;
      this.getData();
      //厂区列表
      getFactoryList().then(function (response) {
        if (response.status === 200) {
          $this.formInline.factory = response.data.data_list;
          $this.formInline.factoryId = $this.formInline.factory[0].id;
        } else {
          $this.$message.error(response.msg);
        }
      });
    },
    methods: {
      getData: function () {
        let $this = this;
        return this.$post('php', 'airConditioner/getData', this.buildListCondition()).then(function (response) {
          if (response.status === 200) {
            let list = response.data.device;
            list.forEach(function (item) {
              item.setT = item.t2;
            });
            $this.deviceList = list;
          } else {
            $this.$message.error(response.msg);
          }
        });

      },
      buildListCondition: function () {
        let obj = {};
        obj.factory_id = this.formInline.factoryId;
        return obj;
      },
      onSubmit: function () {
        this.getData();
      },
      setTemperature: function (e, type) {
        let curT = parseInt((e.setT+'').split('.')[0]),digit=parseInt((e.setT+'').split('.')[1]);
        if (type === 'add') {
          e.setT = ((curT+1)+'')+'.'+digit;
        } else {
          e.setT = ((curT-1)+'')+'.'+digit;
        }
      }
    }
  };
</script>

<style scoped lang="scss">
  .airCondition-monitor-wrap {
    width: 100%;
    ul {
      padding: 0;
    }

    .condition-warp {
      padding: $box-inner-gap;
      background-color: $stable;
    }
    .device-warp {
      background-color: $stable;
      margin-top: $box-outer-gap;
      color: $light;
      .empty-data-warp {
        .empty-warp {
          padding-top: 4%;
        }
      }

      .device-row {
        padding: 10px 30px;
        .device-item {
          margin: 10px;
          width: 260px;
          display: inline-block;
          border: 1px solid $light;
          border-radius: 4px;

          .pTxt {
            color: $positive-fa;
          }
          .pblk {
            display: block;
          }
          .boderT {
            border-top: 1px solid #3F4F6E;
          }

          .main-box {
            padding: 10px 10px 0;
            margin: 5px;
            border-radius: 3px;

            &.open {
              background-color: #253047;
            }
            &.close {
              background-color: #414244;
              height: 155px;
              line-height: 155px;
              text-align: center;
              font-size: $font-size-large;
              color: #ADADAD;

            }

            .box-row {
              width: 100%;
              padding: 10px;
              .level {
                background-image: url('../../assets/images/airCondition/level.png');
                background-repeat: no-repeat;
                background-size: 26px 8px;

                width: 20px;
                height: 8px;
                display: inline-block;

                &.one-level {
                  background-position: 11px;
                }
                &.two-level {
                  background-position: 2px;
                }
                &.three-level {
                  background-position: center;
                }
              }

              .left {
                width: 50%;
                height: 30px;
              }
              .right {
                width: 50%;
                height: 30px;
              }
              .tem-title {
                width: 30px;
                display: inline-block;
              }
              .tem-val {
                display: inline-block;
                line-height: 30px;
                font-size: 18px;
                margin-left: 5px;
              }

              &.mode {
                padding: 6px;
                height: 43px;
                .left {
                  width: auto;
                  margin: 0 5px;
                }
              }

            }
          }

          .operate-bar {
            user-select: none;
            .operate-btn {
              display: inline-block;
              margin: 15px 12px;
              cursor: pointer;
              .icon {
                border: 1px solid #ffffff;
                border-radius: 50%;
                padding: 2px;
                width: 24px;
                height: 24px;
                display: inline-block;
                line-height: 17px;
                text-align: center;
                &.mode-btn {
                  font-style: normal;
                  padding: 4px 6px;
                  position: relative;
                  top: -2px;
                }
              }
            }
          }

          .sub-box {
            border-top: 1px solid #fff;
            line-height: 30px;
            text-align: center;
          }
        }
      }
    }
  }

</style>
