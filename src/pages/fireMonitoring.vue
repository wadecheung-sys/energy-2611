<!-- 火灾监测 -->
<template>
  <div class="fire-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域">
          <el-select v-model="formInline.factory" placeholder="请选择" @change="changeFactory">
            <el-option v-for="item in factoryOptions" :key="item.id" :value="item.id" :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="配电室">
          <el-select v-model="formInline.transformer" placeholder="请选择">
            <el-option v-for="item in transformerOptions" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="device-warp">
      <div class="device-list clear">
        <div class="device-item" :class="$index%2 === 0?'even':'odd'" v-for="(obj,key,$index) in deviceList">
          <div class="titles" v-if="key === 'titles'">
            <p class="top-bar">&nbsp;</p>
            <ul>
              <li class="title-item" v-for="item in obj">{{item}}</li>
            </ul>
          </div>
          <div v-if="key !== 'titles'">
            <p class="top-bar">{{key}}</p>
            <div class="item" :class="items.type" v-for="items in obj">
              <ul v-if="items.type === 'whole'">
                <li v-for="item in items.device">
                  <div class="left">{{item.name}}</div>
                  <span class="status-bar" :class="item.status===1?'normal':'warn'"></span>
                  <span class="val">{{item.value}}</span>
                </li>
              </ul>
              <div v-else>
                <div class="top">
                  <ul>
                    <li v-for="item in items.deviceTop">
                      <div class="left">{{item.name}}</div>
                      <span class="status-bar" :class="item.status===1?'normal':'warn'"></span>
                      <span class="val">{{item.value}}</span>
                    </li>
                  </ul>
                </div>
                <div class="bottom">
                  <ul>
                    <li v-for="item in items.deviceBottom">
                      <div class="left">{{item.name}}</div>
                      <span class="status-bar" :class="item.status===1?'normal':'warn'"></span>
                      <span class="val">{{item.value}}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
    <div class="device-warp">
      <div class="device-list clear">
        <div class="device-item" :class="$index%2 === 0?'even':'odd'" v-for="(obj,key,$index) in deviceList">
          <div class="titles" v-if="key === 'titles'">
            <p class="top-bar">&nbsp;</p>
            <ul>
              <li class="title-item" v-for="item in obj">{{item}}</li>
            </ul>
          </div>
          <div v-if="key !== 'titles'">
            <p class="top-bar">{{key}}</p>
            <div class="item" :class="items.type" v-for="items in obj">
              <ul v-if="items.type === 'whole'">
                <li v-for="item in items.device">
                  <div class="left">{{item.name}}</div>
                  <span class="status-bar" :class="item.status===1?'normal':'warn'"></span>
                  <span class="val">{{item.value}}</span>
                </li>
              </ul>
              <div v-else>
                <div class="top">
                  <ul>
                    <li v-for="item in items.deviceTop">
                      <div class="left">{{item.name}}</div>
                      <span class="status-bar" :class="item.status===1?'normal':'warn'"></span>
                      <span class="val">{{item.value}}</span>
                    </li>
                  </ul>
                </div>
                <div class="bottom">
                  <ul>
                    <li v-for="item in items.deviceBottom">
                      <div class="left">{{item.name}}</div>
                      <span class="status-bar" :class="item.status===1?'normal':'warn'"></span>
                      <span class="val">{{item.value}}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'

  export default {
    name: 'fireMonitoring',
    components: {},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        formInline: {
          factory: '',
          transformer: ''
        },
        factoryOptions: [],
        transformerOptions: [],
        deviceList: {
          'titles':['l1(mA)','l2(mA)','l3(mA)','l4(mA)','T1(℃)','T2(℃)','T3(℃)','T4(℃)','低压柜号'],
          '1AA4': [
            {
              name: 'c1_b1_1',
              location: '地址（1）',
              type: 'whole',//
              device: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 702,
                  status: 0
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 602,
                  status: 1
                },
                {
                  name: '一楼办公室',
                  type: 'l3',
                  value: 530,
                  status: 1
                },
              ]
            },
            {
              name: 'c1_b1_2',
              location: '地址（2）',
              type: 'half',
              deviceTop: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 613.5,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 610.6,
                  status: 1
                },
              ],
              deviceBottom: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 26.5,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 25.8,
                  status: 1
                },
              ]
            },
          ],
          '1AA5': [
            {
              name: 'c1_b1_1',
              location: '地址（1）',
              type: 'whole',//
              device: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 620.6,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 520,
                  status: 1
                },
                {
                  name: '一楼办公室',
                  type: 'l3',
                  value: 468.9,
                  status: 1
                },
              ]
            },
            {
              name: 'c1_b1_2',
              location: '地址（2）',
              type: 'half',
              deviceTop: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 520.78,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 378.09,
                  status: 1
                },
              ],
              deviceBottom: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 25.8,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 27.2,
                  status: 1
                },
              ]
            },
          ],
          '1AA6': [
            {
              name: 'c1_b1_1',
              location: '地址（1）',
              type: 'whole',//
              device: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 531.5,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 512.67,
                  status: 1
                },
                {
                  name: '一楼办公室',
                  type: 'l3',
                  value: 613.6,
                  status: 1
                },
              ]
            },
            {
              name: 'c1_b1_2',
              location: '地址（2）',
              type: 'half',
              deviceTop: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 672.5,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 467.9,
                  status: 1
                },
              ],
              deviceBottom: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 25.8,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 26.5,
                  status: 1
                },
              ]
            },
          ],
          '1AA7': [
            {
              name: 'c1_b1_2',
              location: '地址（2）',
              type: 'half',
              deviceTop: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 348.1,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 467.9,
                  status: 1
                },
              ],
              deviceBottom: [
                {
                  name: '备用',
                  type: 'l1',
                  value: 26.05,
                  status: 1
                },
                {
                  name: '二楼办公照明',
                  type: 'l2',
                  value: 25.6,
                  status: 1
                },
              ]
            },
          ]
        }
      }
    },

    mounted() {
      let $this = this;
      this.getFactoryList().then(function () {
        $this.getTransformerroomListByFid().then(function () {
          $this.renderPage();
        })
      });
    },
    methods: {
      renderPage: function () {
        let $this = this;
        this.getData().then(function (response) {
          response
        })
      },
      getData: function () {
        return this.$post('php', 'fire/fireMonitorv3', this.buildCondition());
      },
      buildCondition: function () {
        let obj = {};
        obj.factory_id = this.formInline.factory;
        obj.transformerroom_id = this.formInline.transformer;
        return obj;
      },
      onSubmit: function () {
        this.renderPage();
      },
      getFactoryList: function () {
        let $this = this;
        return this.$post('php', 'common/get_factory_by_project', {}).then((response) => {
          $this.factoryOptions = response.data.data_list;
          $this.formInline.factory = response.data.data_list[0].id;
        })
      },
      getTransformerroomListByFid: function () {
        let $this = this;
        var param = {
          room_type: 1,
          is_all:1,
        }
        return this.$post('php', 'common/get_room_by_factory', param).then((response) => {
          $this.transformerOptions = response.data.data_list;
          $this.formInline.transformer = response.data.data_list[0].id;
        })
      },
      changeFactory:function () {
        this.getTransformerroomListByFid();
      }
    }
  }
</script>
<style scoped lang="scss">
  .fire-wrap {
    width: 100%;
    height: 101vh;
    padding-right: $box-inner-gap;
    margin-bottom: 100px;
    .condition-warp {
      width: 100%;
      background-color: $stable;
      padding: $box-inner-gap;
      /deep/ .el-form-item__label{
        padding-right:15px;
      }
    }
    ul {
      padding: 0;
    }

    .device-warp{
      background-color: $stable;
      padding: $box-inner-gap;
      margin-top: $box-outer-gap;
      .device-list {
        .device-item {
          float: left;
          color: $light;
          text-align: center;
          margin: 10px 0;

          .top-bar{
            padding: 11px;
            margin: 0;
          }

          .titles{
            float: left;
            border: 1px solid $positive;
            border-top:none;
            color: #999;
            .title-item{
              line-height: 27px;
              margin-top: 11px;
              padding: 0 10px;
            }
          }

          .item {
            width: 215px;
            height: 343px;
            border-right: 1px solid $positive;
            border-bottom: 1px solid $positive;
            float: left;
            li {
              line-height: 27px;
              margin-top: 10px;

              .left {
                width: 47%;
              }

              .status-bar {
                width: 13px;
                height: 13px;
                display: inline-block;
                border-radius: 50%;
                margin-right: 5px;

                &.normal {
                  background-color: $normal;
                }
                &.warn {
                  background-color: $alerm;
                }
              }

              .val {
                width: 70px;
                display: inline-block;
                border: 1px solid $positive;
                text-align: center;
                height: 27px;
              }
            }

            &.half {
              .top{
                padding-bottom: 75px;
                border-bottom: 1px solid $positive;
              }
            }
          }

          &.even{
            .top-bar{
              background-color: $positive;
            }
          }
          &.odd{
            .top-bar{
              background-color: #275CE1;
            }
          }

        }
      }
    }

  }
</style>
