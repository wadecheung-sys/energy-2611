<template>
    <div class="con_wrap clear" v-loading="loadLock"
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
        <span class="select_name">ATS开关柜：</span>
        <el-select v-model="d_id">
          <el-option v-for="item in d_list" :key="item.id" :value="item.id" :label="item.name"></el-option>
        </el-select>
        <el-button type="primary" @click="changeVal">查询</el-button>
      </div>
      <div class="bottom_wrap">
        <div class="left img_wrap">
          <h3>ATS开关柜监测</h3>
          <img src="../../assets/images/infrastructureMonitoring/ats.png" alt="">
        </div>
        <div class="mid_wrap left">
          <h4>1#输入电压</h4>
          <ul class="data_wrap">
            <li class="clear">
              <span class="item_name left">1#市电相电压 L1</span>
              <span class="right">V</span>
              <span class="item_value right">{{v_val1}}</span>
            </li>
            <li class="clear">
              <span class="item_name left">1#市电相电压 L2</span>
              <span class="right">V</span>
              <span class="item_value right">{{v_val2}}</span>
            </li>
            <li class="clear">
              <span class="item_name left">1#市电相电压 L3</span>
              <span class="right">V</span>
              <span class="item_value right">{{v_val3}}</span>
            </li>
          </ul>
          <h4>2#输入电压</h4>
          <ul class="data_wrap">
            <li class="clear">
              <span class="item_name left">2#市电相电压 L1</span>
              <span class="right">V</span>
              <span class="item_value right">{{v_val21}}</span>
            </li>
            <li class="clear">
              <span class="item_name left">2#市电相电压 L2</span>
              <span class="right">V</span>
              <span class="item_value right">{{v_val22}}</span>
            </li>
            <li class="clear">
              <span class="item_name left">2#市电相电压 L3</span>
              <span class="right">V</span>
              <span class="item_value right">{{v_val23}}</span>
            </li>
          </ul>
          <h4>设备使用时长</h4>
          <ul class="data_wrap">
            <li class="clear">
              <span class="item_name left">设备使用时长</span>
              <span class="right">h</span>
              <span class="item_value right">{{life_time}}</span>
            </li>
          </ul>
        </div>
        <div class="right_wrap left">
          <div class="status_wrap">
            自动切换状态：
            <el-switch v-model="swicth_status" inactive-color="#0C1424" :width="80" inactive-text="off" active-text="on" style="height: 40px;"></el-switch><!--inactive-text="off" active-text="on"-->
          </div>
          <div class="slider_wrap clear">
            <div class="slider_box left slider1">
              <p class="item_name">1#输入</p>
              <div class="slider_bar">
                <span class="slider_local"></span>
              </div>
            </div>
            <div class="slider_box left slider2">
              <p class="item_name">2#输入</p>
              <div class="slider_bar">
                <span class="slider_local"></span>
              </div>
            </div>
            <div class="slider_box slider3">
              <p class="item_name">输出电流</p>
              <div class="slider_bar">
                <span class="slider_local"></span>
              </div>
              <span class="i_value">{{iVal}}A</span>
            </div>
          </div>
        </div>
      </div>
    </div>
</template>

<script>
    export default {
        name: 'atsMonitoring',
        data() {
            return {
              f_id: '',
              f_list: [],
              r_id: '',
              r_list: [],
              room_data: [],
              d_id: 1,
              d_list: [
                {
                  id: 1,
                  name: '1#ATS柜'
                },
                {
                  id: 2,
                    name: '2#ATS柜'
                }
              ],
              swicth_status: 0,
              slider1: 100,
              slider2: 0,
              slider3: 50,
              iVal: 77.9,
              v_val1: 222,
              v_val2: 224,
              v_val3: 218,
              v_val21: 226,
              v_val22: 217,
              v_val23: 215,
              life_time: 11366,
              loadLock: false,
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
          changeVal() {
            if(this.d_id === 1){
              this.v_val1 = 222;
              this.v_val2 = 224;
              this.v_val3 = 218;
              this.v_val21 = 226;
              this.v_val22 = 217;
              this.v_val23 = 215;
              this.iVal = 87;
              this.life_time = 11366;
            }else{
              this.v_val1 = 218;
              this.v_val2 = 226;
              this.v_val3 = 220;
              this.v_val21 = 222;
              this.v_val22 = 215;
              this.v_val23 = 227;
              this.iVal = 79;
              this.life_time = 10569;
            }
          }
        }

    }
</script>

<style scoped lang="scss">
    .con_wrap {
      width: 100%;
      .top_wrap{
        padding: $box-inner-gap;
        background-color: $stable;
        width: 100%;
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
        width: 100%;
        margin-top: $box-outer-gap;
        background-color: $stable;
        overflow: hidden;
        .img_wrap{
          width: 35%;
          text-align: center;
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
        .mid_wrap{
          margin-top: 20px;
          width: 30%;
          h4{
            color: #15D262;
            line-height: 35px;
            margin: 0 0 10px;
            font-size: 16px;
            font-weight: normal;
            letter-spacing: 2px;
          }
          .data_wrap{
            width: 352px;
            padding: 0;
            margin-bottom: 45px;
            li{
              height: 45px;
              line-height: 45px;
              color: $light;
              width: 100%;
              font-size: 14px;
              padding: 0 15px;
              .item_value{
                color: #15D262;
                margin-right: 15px;
              }
              &:nth-child(2n+1){
                background: #0A162E;
              }
            }
          }
        }
        .right_wrap{
          width: 35%;
          .status_wrap{
            width:100%;
            height: 250px;
            line-height: 250px;
            text-align: center;
            color: $light;
            font-size: 16px;

          }
          .slider_wrap{
            width: 100%;
            .slider_box{
              width: 40%;
              margin-right: 40px;
              position: relative;
              .item_name{
                color: $light;
                height: 30px;
                line-height: 30px;
                text-align: right;
                margin: 0;
                padding: 0 10px;
              }
              .i_value{
                position: absolute;
                background: #376cf2;
                color: #ffffff;
                left: 240px;
                top: 24px;
                width: 50px;
                height: 30px;
                line-height: 30px;
                border-radius: 3px;
                text-align: center;
              }
              .slider_bar{
                height: 4px;
                width: 100%;
                background: rgba(55, 108, 242, 0.5);
                position: relative;
                .slider_local{
                  width: 16px;
                  height: 16px;
                  position: absolute;
                  top: -6px;
                  right: -6px;
                  background: #376CF2;
                  border-radius: 50%;
                }
              }
              &.slider2{
                .item_name{
                  text-align: left;
                }
                .slider_bar{
                  .slider_local{
                    left: -6px;
                  }
                }
              }
              &.slider3{
                position: relative;
                .item_name{
                  position: absolute;
                  top: -14px;
                  left: 222px;
                  width: 75px;
                }
                .slider_bar{
                  transform: rotate(90deg);
                  margin-top: 160px;
                  margin-left: 122px;
                  .slider_local{
                    left:46%;
                  }
                }
              }
            }
          }
        }
      }
    }
</style>
