<template>
    <div class="con_wrap" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <div class="top_wrap clear">
        <span class="select_name">区域：</span>
        <el-select v-model="f_id" @change="changeFactory">
          <el-option v-for="item in f_list" :key="item.factory_id" :label="item.factory_name"
                     :value="item.factory_id">
          </el-option>
        </el-select>
        <span class="select_name">配电室：</span>
        <el-select v-model="r_id">
          <el-option v-for="item in r_list" :key="item.id" :value="item.id" :label="item.name"></el-option>
        </el-select>
        <span class="select_name">列头柜：</span>
        <el-select v-model="d_id" @change="changeVal">
          <el-option v-for="item in d_list" :key="item.id" :value="item.id" :label="item.name"></el-option>
        </el-select>
        <el-button type="primary" @click="query(current_page)">查询</el-button>
      </div>
      <div class="bottom_wrap">
        <div class="img_wrap left">
          <h3>列头柜</h3>
          <img src="../../assets/images/infrastructureMonitoring/headerCabinet.png" alt="">
        </div>
        <div class="right_wrap left">
          <h4>主要电参数</h4>
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="parameter_name" label="" width="180"></el-table-column>
            <el-table-column prop="parameter_a" label="A/ab" width="180"></el-table-column>
            <el-table-column prop="parameter_b" label="B/bc" width="180"></el-table-column>
            <el-table-column prop="parameter_c" label="C/ac" width="180"></el-table-column>
            <el-table-column prop="sum" label="总" width="180"></el-table-column>
            <el-table-column prop="unit" label="单位" width="180"></el-table-column>
          </el-table>
          <h4>支路电参数</h4>
          <div class="clear">
            <ul class="monitor_wrap left">
              <li class="name">相电流A/A</li>
              <li class="con"></li>
            </ul>
            <ul class="monitor_wrap left">
              <li class="name">相电流B/A</li>
              <li class="con"></li>
            </ul>
            <ul class="monitor_wrap left">
              <li class="name">相电流C/A</li>
              <li class="con"></li>
            </ul>
            <ul class="monitor_wrap left">
              <li class="name">频率/Hz</li>
              <li class="con"></li>
            </ul>
            <ul class="monitor_wrap left">
              <li class="name">零地电压/V</li>
              <li class="con"></li>
            </ul>
            <ul class="monitor_wrap left">
              <li class="name">零序电流/A</li>
              <li class="con"></li>
            </ul>
            <ul class="monitor_wrap left">
              <li class="name">漏电电流/A</li>
              <li class="con"></li>
            </ul>
            <ul class="monitor_wrap left">
              <li class="name">环境温度/℃</li>
              <li class="con"></li>
            </ul>
          </div>
          <div class="table_wrap">
            <el-table :data="monitorData" style="width: 100%">
              <el-table-column prop="order" label="相序"></el-table-column>
              <el-table-column prop="name" label="负载名称"></el-table-column>
              <el-table-column prop="status" label="开关状态"></el-table-column>
              <el-table-column prop="electricCurren" label="电流/A"></el-table-column>
              <el-table-column prop="activePower" label="有功功率/kW"></el-table-column>
              <el-table-column prop="electricEnergy" label="电能/kWh"></el-table-column>
              <el-table-column prop="harmonicContent" label="电流谐波含量/%"></el-table-column>
              <el-table-column prop="loadStatus" label="负载状态" >
                <template slot-scope="scope">
                  <div :class="['loadStatus_btn',scope.row.loadStatus == 1 ? 'alerm_bg' : 'normal_bg']"></div>
                </template>
              </el-table-column>
            </el-table>
          </div>

        </div>
      </div>
    </div>
</template>

<script>
    export default {
        name: 'headerCabinet',
        data() {
            return {
              loadLock: false,
              f_id: '',
              f_list: [],
              r_id: '',
              r_list: [],
              room_data: [],
              d_id: 1,
              d_list: [
                {
                  id: 1,
                  name: '1#列头柜'
                }
              ],
              tableData: [
                {
                  parameter_name: '相电压',
                  parameter_a: 12.9,
                  parameter_b: 12.9,
                  parameter_c: 11.7,
                  sum: 12.7,
                  unit: 'V'
                },
                {
                  parameter_name: '线电压',
                  parameter_a: 12.9,
                  parameter_b: 12.9,
                  parameter_c: 11.7,
                  sum: 12.7,
                  unit: 'V'
                },
                {
                  parameter_name: '有功功率',
                  parameter_a: 12.9,
                  parameter_b: 12.9,
                  parameter_c: 11.7,
                  sum: 12.7,
                  unit: 'kW'
                },
                {
                  parameter_name: '无功功率',
                  parameter_a: 12.9,
                  parameter_b: 12.9,
                  parameter_c: 11.7,
                  sum: 12.7,
                  unit: 'kVar'
                },
                {
                  parameter_name: '视在功率',
                  parameter_a: 12.9,
                  parameter_b: 12.9,
                  parameter_c: 11.7,
                  sum: 12.7,
                  unit: 'kVa'
                },
                {
                  parameter_name: '功率因数',
                  parameter_a: 12.9,
                  parameter_b: 12.9,
                  parameter_c: 11.7,
                  sum: 12.7,
                  unit: '/'
                },
                {
                  parameter_name: '有功电度',
                  parameter_a: 12.9,
                  parameter_b: 12.9,
                  parameter_c: 11.7,
                  sum: 12.7,
                  unit: 'kWh'
                },
                {
                  parameter_name: '无功电度',
                  parameter_a: 12.6,
                  parameter_b: 12.6,
                  parameter_c: 13.4,
                  sum: 12.2,
                  unit: 'kVar'
                }
              ],
              monitorData: [
                {
                  order: 'A',
                  name: '1WC1',
                  status: '断开',
                  electricCurren: 0,
                  activePower: 0,
                  harmonicContent: 0,
                  electricEnergy: 0,
                  loadStatus: 0
                },
                {
                  order: 'B',
                  name: '1WC2',
                  status: '断开',
                  electricCurren: 0,
                  activePower: 0,
                  harmonicContent: 0,
                  electricEnergy: 0,
                  loadStatus: 1
                },
                {
                  order: 'C',
                  name: '1WC3',
                  status: '断开',
                  electricCurren: 0,
                  activePower: 0,
                  harmonicContent: 0,
                  electricEnergy: 0,
                  loadStatus: 0
                },
                {
                  order: 'A',
                  name: '1WC4',
                  status: '断开',
                  electricCurren: 0,
                  activePower: 0,
                  harmonicContent: 0,
                  electricEnergy: 0,
                  loadStatus: 0
                },
                {
                  order: 'B',
                  name: '1WC5',
                  status: '断开',
                  electricCurren: 0,
                  activePower: 0,
                  harmonicContent: 0,
                  electricEnergy: 0,
                  loadStatus: 0
                }
              ]
            }
        },
        mounted() {
          this.loadLock = true;
          this.initSelect();
        },
        methods: {
          initSelect() {
            this.$post('php', 'power/getSelectsData', {
              factory_id: this.f_id,
              transformerroom_id: this.r_id
            })
              .then((response) => {
                this.loadLock = false;
                this.f_list = response.data.factorys;
                this.f_id = response.data.factorys[0].factory_id;

                this.room_data = response.data.transformerrooms;
                this.changeFactory(this.f_id);

              }).catch((response) => {
              console.log(response);
            });
          },
          //根据厂区生成配电室
          changeFactory(val) {
            this.r_list = [];
            let data = this.room_data;
            for (let i in data) {
              if (data[i].factory_id == val) {
                this.r_list.push({name: data[i].room_name, id: data[i].room_id});
              }
            }
            if (this.r_list.length != 0) {
              this.r_id = this.r_list[0].id
            } else {
              this.r_id = ''
            }
//            this.changeRoom(this.room_id)
          },
          changeVal(val){

          }
        }
    }
</script>

<style scoped lang="scss">
    .con_wrap {
      .top_wrap{
        padding: $box-inner-gap;
        width: 100%;
        background-color: $stable;
        span{
          color: $light;
          height: 32px;
          line-height: 32px;
        }
        .el-select{
          margin-right: 30px;
        }
      }
      .bottom_wrap{
        background-color: $stable;
        overflow: hidden;
        margin-top: $box-outer-gap;
        .img_wrap{
          width: 35%;
          display: inline-block;
          h3{
            color: $light;
            font-size: 22px;
            text-align: center;
            height: 35px;
            line-height: 35px;
            letter-spacing: 2px;
            font-weight: normal;
          }
        }
        .right_wrap{
          width: 65%;
          display: inline-block;
          padding: $box-inner-gap;
          h4{
            color: #15D262;
            line-height: 35px;
            margin:0;
            font-size: 16px;
            font-weight: normal;
            letter-spacing: 2px;
          }
          .monitor_wrap{
            color: #3374F6;
            padding: 0;
            width: 116px;
            margin-left:17px;
            li{
              height: 30px;
              line-height: 30px;
              text-align: center;
              &.name{
                margin: 0;
              }
              &.con{
                border: 1px solid #3374F6;
                margin-bottom: 15px;
                color: $light;
              }
            }
          }
          .table_wrap{
            height: 240px;
            display: block;
            overflow-y: auto;
          }
        }
      }
    }
    .el-table--small{
      margin-bottom: 10px;
      tr{
        &:nth-child(2n){
          td{
            background: #f00;
          }

        }
        th{
          padding: 2px 0!important;
        }
        td{
          padding: 2px 0!important;
          .loadStatus_btn{
            width: 15px;
            height: 15px;
            border-radius: 50%;
            margin: 0 auto;
          }
        }
      }
    }
</style>
