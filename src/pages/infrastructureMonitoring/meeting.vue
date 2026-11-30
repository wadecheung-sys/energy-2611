<template>
  <div class="wrap meeting_warp">
    <!--会议室背景-->
    <img class="meeting-img" :src="imgUrl.bgImg" alt="会议室">
    <!--灯光'-->
    <div class="light-cover" :class="lightVal"></div>

    <!--筒灯-->
    <div class="tong-slide tong-left" :class="tongSlideStatus==='on'?'on':'close'">
      <div class="tong-light-item light1"></div>
      <div class="tong-light-item light2"></div>
      <div class="tong-light-item light3"></div>
      <div class="tong-light-item light4"></div>
    </div>
    <div class="tong-slide tong-right" :class="tongSlideStatus==='on'?'on':'close'">
      <div class="tong-light-item light1"></div>
      <div class="tong-light-item light2"></div>
      <div class="tong-light-item light3"></div>
      <div class="tong-light-item light4"></div>
    </div>
    <div class="tong-center" :class="frontScreenTongStatus==='on'?'on':'close'">
      <div class="tong-light-item light1"></div>
      <div class="tong-light-item light2"></div>
      <div class="tong-light-item light3"></div>
    </div>


    <!--射灯-->
    <div class="she-slide she-left" :class="slideSheStatus==='on'?'on':'close'">
      <div class="tong-light-item light1"></div>
      <div class="tong-light-item light2"></div>
      <div class="tong-light-item light3"></div>
      <div class="tong-light-item light4"></div>
    </div>
    <div class="she-slide she-right" :class="slideSheStatus==='on'?'on':'close'">
      <div class="tong-light-item light1"></div>
      <div class="tong-light-item light2"></div>
      <div class="tong-light-item light3"></div>
      <div class="tong-light-item light4"></div>
      <div class="tong-light-item light5"></div>
    </div>
    <div class="she-center" :class="frontScreenSheStatus==='on'?'on':'close'">
      <div class="tong-light-item light1"></div>
      <div class="tong-light-item light2"></div>
    </div>

    <!--空调电源-->
    <div class="kt-source" v-show="ktStatus"></div>

    <!--窗帘-->
    <div class="curtain-front">
      <div class="animation">
        <img :src="imgUrl.curtainFront" :class="curtainFrontVal" alt="">
      </div>
    </div>
    <div class="curtain-end">
      <div class="animation">
        <img :src="imgUrl.curtainEnd" :class="curtainEnd" alt="">
      </div>
    </div>

    <!--幕布-->
    <div class="screen">
      <img :src="imgUrl.screen" class="animation" :class="screenVal" alt="">
    </div>

    <!--空调监测数据-->
    <div class="kt-panel" v-show="ktStatus">
      <table class="fake-table kt-data-table" v-if="tableData.air_data">
        <tbody>
        <tr>
          <td>电压(V)</td>
          <td>{{tableData.air_data['c2_b1_u'].val}}</td>
          <td>电流(A)</td>
          <td>{{tableData.air_data['c2_b1_i'].val}}</td>
        </tr>
        <tr>
          <td>功率(Kw)</td>
          <td>{{tableData.air_data['c2_b1_p'].val}}</td>
          <td>总有功电度(kWh)</td>
          <td>{{tableData.air_data['c2_b1_ep'].val}}</td>
        </tr>
        <tr>
          <td>功率因数</td>
          <td>{{tableData.air_data['c2_b1_pf'].val}}</td>
          <td>总无功电度(kWh)</td>
          <td>{{tableData.air_data['c2_b1_eq'].val}}</td>
        </tr>
        <tr>
          <td>日耗电量(kWh)</td>
          <td>{{tableData.air_data['c2_b1_dailyep'].val}}</td>
          <td></td>
          <td></td>
        </tr>
        </tbody>
      </table>
      <span class="close-kt-data" @click="ktStatus = !ktStatus"></span>
    </div>

    <!--照明配置-->
    <div class="light-panel" :class="panelStatus.lightPanel?'right2show':'right2hidden'">
      <div class="content">
        <ul class="light-operator">
          <li class="general-wth">
            <div v-for="item in panel.gy" @click="switchOperator(item,'gy')" :class="{'active':item.isActive}">
              {{item.name}}
            </div>
          </li>
          <li class="general-wth">
            <div v-for="item in panel.rm" @click="switchOperator(item,'rm')" :class="{'active':item.isActive}">
              {{item.name}}
            </div>
          </li>
          <li class="mid-wth">
            <div v-for="item in panel.wqtd" @click="switchOperator(item,'wqtd')" :class="{'active':item.isActive}">
              {{item.name}}
            </div>
          </li>
          <li class="general-wth">
            <div v-for="item in panel.allLight" @click="switchOperator(item,'allLight')"
                 :class="{'active':item.isActive}">
              {{item.name}}
            </div>
          </li>
          <li class="inline-bar" v-for="item in panel.mbqtd" @click="switchOperator(item,'mbqtd')"
              :class="{'active':item.isActive}">
            {{item.name}}
          </li>
        </ul>
        <div class="light-table">
          <table class="fake-table light-data-table" v-if="tableData.lamp_data">
            <tbody>
            <tr>
              <td>幕布前筒灯(mA)</td>
              <td>{{tableData.lamp_data['c1_b3_i-td-mbq'].val}}</td>
              <td>四角筒灯(mA)</td>
              <td>{{tableData.lamp_data['c1_b4_i-td-sj'].val}}</td>
            </tr>
            <tr>
              <td>四周筒灯(mA)</td>
              <td>{{tableData.lamp_data['c1_b3_i-td-w'].val}}</td>
              <td>两侧射灯(mA)</td>
              <td>{{tableData.lamp_data['c1_b4_i-sd-w'].val}}</td>
            </tr>
            <tr>
              <td>中间射灯(mA)</td>
              <td>{{tableData.lamp_data['c1_b3_i-sd-zj'].val}}</td>
              <td>软膜灯中(mA)</td>
              <td>{{tableData.lamp_data['c1_b4_i-rmlight-zj'].val}}</td>
            </tr>
            <tr>
              <td>软膜灯前(mA)</td>
              <td>{{tableData.lamp_data['c1_b3_i-rmlight-q'].val}}</td>
              <td>软膜灯后(mA)</td>
              <td>{{tableData.lamp_data['c1_b4_i-td-h'].val}}</td>
            </tr>
            </tbody>
          </table>
        </div>
        <div class="bar-tab right" @click="switchPanel('lightPanel')">
          照明电流
        </div>
      </div>
    </div>

    <!--模式面板-->
    <div class="operate-panel" :class="panelStatus.modePanel?'right2show':'right2hidden'">
      <div class="content">
        <ul>
          <li class="mode-btns">
            <div v-for="item in panel.modeList" @click="switchMode(item)" :class="{'active':item.isActive}">
              {{item.name}}
            </div>
          </li>
          <li>
            <div v-for="item in panel.curtain" @click="switchOperator(item,'curtain')"
                 :class="{'active':item.isActive}">
              {{item.name}}
            </div>
          </li>
          <li>
            <div v-for="item in panel.screen" @click="switchOperator(item,'screen')" :class="{'active':item.isActive}">
              {{item.name}}
            </div>
          </li>
        </ul>
        <div class="bar-tab right" @click="switchPanel('modePanel')">
          场景控制
        </div>
      </div>
    </div>


    <!--空调操作面板-->
    <div class="kt-operator-panel" :class="panelStatus.ktPanel?'left2show':'left2hidden'">
      <div class="content">
        <ul class="kt-operator">
          <li v-for="item,key,$index in panel.ktswitch" @click="switchOperator(item,'ktswitch')"
              :class="{'active':item.isActive}">{{item.name}}
          </li>
          <li v-for="item,key,$index in panel.ktmode" @click="switchOperator(item,'ktmode')"
              :class="{'active':item.isActive}">{{item.name}}
          </li>
          <li v-for="item,key,$index in panel.ktspeed" @click="switchOperator(item,'ktspeed')"
              :class="{'active':item.isActive}">{{item.name}}
          </li>

        </ul>
        <ul class="kt-operator">
          <li v-for="item,key,$index in panel.kttemp" @click="switchOperator(item,'kttemp')"
              :class="{'active':item.isActive}">{{item.name}}
          </li>
        </ul>
        <div class="bar-tab left" @click="switchPanel('ktPanel')">
          空调控制
        </div>
      </div>

    </div>

  </div>
</template>
<script>
  import bgImg from '@/assets/images/meeting/meeting_bg.png'
  import curtainFront from '@/assets/images/meeting/curtain_front.png'
  import curtainEnd from '@/assets/images/meeting/curtain_end.png'
  import screen from '@/assets/images/meeting/screen.png'

  export default {
    name: 'elNotify',
    data() {
      return {
        imgUrl: {
          bgImg: bgImg,
          curtainFront: curtainFront,
          curtainEnd: curtainEnd,
          screen: screen
        },
        TG_NAME: 'TG271',
        timer:null,
        tongSlideStatus: 'close',//四周筒灯状态
        frontScreenTongStatus: 'close',//幕前筒灯状态
        slideSheStatus: 'close',
        frontScreenSheStatus: 'close',
        curtainFrontVal: 'none2all',//前窗帘状态
        curtainEnd: 'none2all',//后窗帘状态
        screenVal: 'all2none',//幕布状态
        lightVal: 'on2close',//灯光状态

        ktStatus: true,//空调的开关状态

        //各个模式对应幕布、窗帘、灯相应值
        modeVale: {
          meeting: {
            curtainFrontVal: 'normal',
            curtainEnd: 'normal',
            screenVal: 'normal',
            lightVal: 'on',
            frontScreenShe: 'on',
            frontScreenTong: 'on',
            slideTong: 'close',
            slideShe: 'close',
          },
          projection: {
            curtainFrontVal: 'all',
            curtainEnd: 'all',
            screenVal: 'all',
            lightVal: 'close',
            frontScreenShe: 'on',
            frontScreenTong: 'close',
            slideTong: 'on',
            slideShe: 'close',
          },
          energySaving: {
            curtainFrontVal: 'normal',
            curtainEnd: 'normal',
            screenVal: 'normal',
            lightVal: 'close',
            frontScreenShe: 'on',
            frontScreenTong: 'on',
            slideTong: 'on',
            slideShe: 'close',
          },
          ending: {
            curtainFrontVal: 'none',
            curtainEnd: 'none',
            screenVal: 'none',
            lightVal: 'on',
            frontScreenShe: 'on',
            frontScreenTong: 'on',
            slideTong: 'close',
            slideShe: 'close',
          },
        },
        panel: {
          //模式列表
          modeList: [
            {name: '会谈模式', tag: 'c1_b1_talk-on', val: '1', type: 'meeting', isActive: false},
            {name: '投影模式', tag: 'c1_b1_tyms-on', val: '1', type: 'projection', isActive: false},
            {name: '节能模式', tag: 'c1_b1_jn-on', val: '1', type: 'energySaving', isActive: false},
            {name: '结束投影', tag: 'c1_b1_tyms-off', val: '1', type: 'ending', isActive: false}
          ],
          curtain: [
            {name: '卷帘上升', tag: 'c1_b1_cl-top', flag: 'none', val: '1', isActive: false},
            {name: '卷帘下降', tag: 'c1_b1_cl-down', flag: 'all', val: '1', isActive: false}
          ],
          screen: [
            {name: '幕布上升', tag: 'c1_b1_mb-top', flag: 'none', val: '1', isActive: false},
            {name: '幕布下降', tag: 'c1_b1_mb-down', flag: 'all', val: '1', isActive: false},
          ],
          gy: [
            {name: '感应开启', tag: 'c1_b1_gy-on', flag: 'on', val: '1', isActive: false},
            {name: '感应关闭', tag: 'c1_b1_gy-off', flag: 'close', val: '1', isActive: false}
          ],
          rm: [
            {name: '软膜开启', tag: 'c1_b1_rmlight-on', flag: 'on', val: '1', isActive: false},
            {name: '软膜关闭', tag: 'c1_b1_rmlight-off', flag: 'close', val: '1', isActive: false},
          ],
          wqtd: [
            {name: '外圈筒灯开启', tag: 'c1_b1_wqtd-on', flag: 'on', val: '1', isActive: false},
            {name: '外圈筒灯关闭', tag: 'c1_b1_wqtd-off', flag: 'close', val: '1', isActive: false},
          ],
          mbqtd: [
            {name: '幕布前筒灯开启', tag: 'c1_b1_mbqtd-on', flag: 'on', val: '1', isActive: false},
            {name: '幕布前筒灯关闭', tag: 'c1_b1_mbqtd-off', flag: 'close', val: '1', isActive: false},
          ],
          allLight: [
            {name: '照明全开', tag: 'c1_b1_light-on', flag: 'on', val: '1', isActive: false},
            {name: '照明全关', tag: 'c1_b1_light-off', flag: 'close', val: '1', isActive: false}
          ],
          ktswitch: [
            {name: '开启', tag: 'c1_b2_do1', flag: 1, val: '2', isActive: false},
            {name: '关闭', tag: 'c1_b2_do1', flag: 0, val: '1', isActive: false}
          ],
          ktmode: [
            {name: '制冷', tag: 'c1_b2_do1', val: '3', isActive: false},
            {name: '制热', tag: 'c1_b2_do1', val: '4', isActive: false},
          ],
          ktspeed: [
            {name: '低速', tag: 'c1_b2_do1', val: '5', isActive: false},
            {name: '中速', tag: 'c1_b2_do1', val: '6', isActive: false},
            {name: '高速', tag: 'c1_b2_do1', val: '7', isActive: false},
          ],
          kttemp: [
            {name: '18℃', tag: 'c1_b2_do1', val: '8', isActive: false},
            {name: '19℃', tag: 'c1_b2_do1', val: '9', isActive: false},
            {name: '20℃', tag: 'c1_b2_do1', val: '10', isActive: false},
            {name: '21℃', tag: 'c1_b2_do1', val: '11', isActive: false},
            {name: '22℃', tag: 'c1_b2_do1', val: '12', isActive: false},
            {name: '23℃', tag: 'c1_b2_do1', val: '13', isActive: false},
            {name: '24℃', tag: 'c1_b2_do1', val: '14', isActive: false},
            {name: '25℃', tag: 'c1_b2_do1', val: '15', isActive: false},
            {name: '26℃', tag: 'c1_b2_do1', val: '16', isActive: false},
            {name: '27℃', tag: 'c1_b2_do1', val: '17', isActive: false},
            {name: '28℃', tag: 'c1_b2_do1', val: '18', isActive: false},
            {name: '29℃', tag: 'c1_b2_do1', val: '19', isActive: false},
            {name: '30℃', tag: 'c1_b2_do1', val: '20', isActive: false},
          ],
        },
        tableData: {},
        panelStatus: {//各个面板展示及隐藏
          ktPanel: 1,
          modePanel: 1,
          lightPanel: 1
        },
      }
    },
    mounted() {
      this.renderTable();
      let $this = this;
      this.timer = setInterval(function () {
        $this.renderTable();
      }, 4000)
    },
    destroyed() {
      clearInterval(this.timer);
    },
    methods: {
      getData: function () {
        return this.$post('php', 'meeting_room/getData', {});
      },
      renderTable: function () {
        let $this = this;
        this.getData().then(function (response) {
          if (response.status === 200) {
            $this.tableData = response.data;
            $this.ktStatus = parseInt(response.data.air_data.c1_b2_di.val);
          }
        })
      },
      //隐藏/展示面板
      switchPanel: function (type) {
        this.panelStatus[type] = !this.panelStatus[type];
      },
      //切换情景模式
      switchMode: function (cur) {
        let $this = this;
        //样式
        this.panel.modeList.forEach(function (item) {
          item.isActive = false;
        })
        cur.isActive = true;

        //道具状态
        let curCTFront = this.curtainFrontVal.split('2')[1];
        let curCTEnd = this.curtainEnd.split('2')[1];
        let curScreen = this.screenVal.split('2')[1];
        let curLight = this.lightVal.split('2')[1];

        this.tongSlideStatus = this.modeVale[cur.type].slideTong;
        this.frontScreenTongStatus = this.modeVale[cur.type].frontScreenTong;
        this.slideSheStatus = this.modeVale[cur.type].slideShe;
        this.frontScreenSheStatus = this.modeVale[cur.type].frontScreenShe;

        if (this.modeVale[cur.type].curtainFrontVal !== 'normal' && this.modeVale[cur.type].curtainFrontVal !== curCTFront) {
          this.curtainFrontVal = curCTFront + '2' + this.modeVale[cur.type].curtainFrontVal;
        }
        if (this.modeVale[cur.type].curtainEnd !== 'normal' && this.modeVale[cur.type].curtainEnd !== curCTEnd) {
          this.curtainEnd = curCTEnd + '2' + this.modeVale[cur.type].curtainEnd;
        }
        if (this.modeVale[cur.type].screenVal !== 'normal' && this.modeVale[cur.type].screenVal !== curScreen) {
          this.screenVal = curScreen + '2' + this.modeVale[cur.type].screenVal;
        }
        if (this.modeVale[cur.type].lightVal !== 'normal' && this.modeVale[cur.type].lightVal !== curLight) {
          this.lightVal = curLight + '2' + this.modeVale[cur.type].lightVal;
        }

        this.setValues(cur)
          .then(function (response) {
            if (response.status === 200) {
              $this.$message({
                message: response.msg,
                type: 'success'
              });
            } else {
              $this.$message({
                message: response.msg,
                type: 'error'
              })
            }
          });
      },
      //切换下置位
      switchOperator: function (cur, type) {
        let $this = this;

        //样式
        this.panel[type].forEach(function (item) {
          item.isActive = false;
        })
        cur.isActive = true;

        //下置
        this.setValues(cur)
          .then(function (response) {
            if (response.status === 200) {
              $this.$message({
                message: response.msg,
                type: 'success'
              });

              //下置成功后动画展示
              //动画
              $this.animation(cur, type);
            } else {
              $this.$message({
                message: response.msg,
                type: 'error'
              })
            }
          });

      },
      //下置
      setValues: function (target) {
        let data = {};
        data.tg_name = this.TG_NAME;
        data.tag = target.tag;
        data.val = parseInt(target.val);
        //return this.$post('php', 'common/set_xuansi_val', data);
        let promise=new Promise((resolve,reject)=>{
          resolve({status:200,msg:'操作成功'});
        });

        return promise;
      },
      animation: function (cur, type) {
        //ktmode ktspeed gy此三种下置无动画效果

        //道具状态
        let curCTFront = this.curtainFrontVal.split('2')[1];
        let curCTEnd = this.curtainEnd.split('2')[1];
        let curScreen = this.screenVal.split('2')[1];
        let curLight = this.lightVal.split('2')[1];

        let curStatus = cur.flag;

        switch (type) {
          case 'ktswitch':
            this.ktStatus = curStatus;
            break;
          case 'curtain':
            this.curtainFrontVal = curCTFront + '2' + curStatus;
            this.curtainEnd = curCTEnd + '2' + curStatus;
            break;
          case 'screen':
            this.screenVal = curScreen + '2' + curStatus;
            break;
          case 'rm':
            this.lightVal = curLight + '2' + curStatus;
            break;
          case 'wqtd':
            this.tongSlideStatus = curStatus;
            break;
          case 'allLight':
            this.tongSlideStatus = curStatus;
            this.frontScreenTongStatus = curStatus;
            this.slideSheStatus = curStatus;
            this.frontScreenSheStatus = curStatus;
            this.lightVal = curLight + '2' + curStatus;
            break;
          case 'mbqtd':
            this.frontScreenTongStatus = curStatus;
            break;

        }
      }
    }
  }
</script>
<style scoped lang="scss">
  .meeting_warp {
    width: 100%;
    height: 100%;
    overflow: hidden;
    position: relative;
    margin: 0 auto;
    ul {
      padding: 0;

      li {
        cursor: pointer;
      }
    }
    .kt-source{
      width: 3px;
      height: 3px;
      position: absolute;
      top: 48%;
      right: 32.6%;
      border-radius: 50%;
      background-color: $normal;
      box-shadow: 0 0 5px $normal;
    }
    .right2show {
      transform: translateX(0px);
    }
    .right2hidden {
      transform: translateX(465px);
    }
    .left2show {
      transform: translateX(0px);
    }
    .left2hidden {
      transform: translateX(-369px);
    }

    .content {
      position: relative;

      .bar-tab {
        background-size: 100% 100%;
        position: absolute;
        color: #ffffff;
        width: 33px;
        height: 120px;
        padding: 24px 7px;
        z-index: 999;
        text-align: center;
        cursor: pointer;
        background-position: center;

        &.right {
          padding: 24px 5px 24px 12px;
          background: url('../../assets/images/meeting/4xright_bar.png') center 100% no-repeat;
        }
        &.left {
          padding: 24px 12px 24px 5px;
          background: url('../../assets/images/meeting/4xleft_bar.png') center 100% no-repeat;
        }
      }
    }

    .kt-operator-panel {
      width: 359px;
      height: 292px;
      position: absolute;
      bottom: 22%;
      left: 20px;
      background: url('../../assets/images/meeting/kt_o_panel.png') center 100% no-repeat;
      background-size: 100% 100%;
      padding: 20px;
      transition: transform .5s;

      .kt-operator {
        li {
          display: inline-block;
          line-height: 34px;
          text-align: center;
          color: $light;
          cursor: pointer;
          background-color: #43525C;
          margin: 8px;
          border-radius: 4px;
          padding: 0 10px;
          &.active {
            background-color: $positive;
          }
          &:hover {
            background-color: $positive;
          }
        }
      }

      .bar-tab {
        right: -53px;
        top: 68px;
      }
    }

    .kt-panel {
      width: 455px;
      height: 194px;
      position: absolute;
      bottom: 72%;
      right: 20px;
      background: url('../../assets/images/meeting/kt_data_panel.png') center 100% no-repeat;
      background-size: 100% 100%;
      padding: 20px;

      .close-kt-data {
        width: 20px;
        height: 20px;
        display: inline-block;
        position: relative;
        top: -144px;
        right: -396px;
        cursor: pointer;
      }
    }

    .light-panel {
      width: 455px;
      height: 321px;
      position: absolute;
      bottom: 32.3%;
      right: 20px;
      background: url('../../assets/images/meeting/mid_panel.png') center 100% no-repeat;
      background-size: 100% 100%;
      padding: 20px;
      transition: transform .5s;

      .light-operator {
        li {
          display: inline-block;

          div {
            display: inline-block;
            line-height: 34px;
            text-align: center;
            color: $light;
            cursor: pointer;
            background-color: #43525C;
            margin: 8px;
            border-radius: 4px;
            padding: 0 10px;
            &.active {
              background-color: $positive;
            }
            &:hover {
              background-color: $positive;
            }
          }
          &.general-wth {
            width: 90px;
          }
          &.mid-wth {
            width: 115px;
          }

          &.inline-bar {
            width: 150px;
            display: inline-block;
            line-height: 34px;
            text-align: center;
            color: $light;
            cursor: pointer;
            background-color: #43525C;
            margin: 8px;
            border-radius: 4px;
            padding: 0 10px;
            &.active {
              background-color: $positive;
            }
            &:hover {
              background-color: $positive;
            }
          }
        }
      }

      .light-table {
        margin-top: -10px;
      }

      .bar-tab {
        right: 434px;
        top: 68px;
      }
    }

    .operate-panel {
      width: 455px;
      height: 169px;
      position: absolute;
      bottom: 11%;
      right: 20px;
      background: url('../../assets/images/meeting/mode_panel.png') center 100% no-repeat;
      background-size: 100% 100%;
      padding: 20px;
      transition: transform .5s;

      ul {
        padding: 0;
        li {
          width: 90px;
          display: inline-block;

          div {
            display: inline-block;
            margin: 8px;
            padding: 0 10px;
            line-height: 34px;
            text-align: center;
            color: $light;
            cursor: pointer;
            background-color: #43525C;
            border-radius: 4px;

            &.active {
              background-color: $positive;
            }
            &:hover {
              background-color: $positive;
            }
          }
          &.mode-btns {
            width: 170px;
          }
        }

      }
      .bar-tab {
        right: 434px;
        top: 19px;
      }
    }

    .meeting-img {
      width: 100%;
      height: 100%;
    }

    .tong-light-item {
      width: 20px;
      height: 10px;
      border-radius: 50%;
      position: absolute;
      border: 1px solid #999;
      box-shadow: 0 0 5px #fff;
    }
    @mixin light-status {
      &.on {
        .tong-light-item {
          background-color: rgba(255, 255, 255, 0.9);
        }
      }
      &.close {
        .tong-light-item {
          background-color: rgba(206, 205, 205, 0.9);
        }
      }
    }
    /*筒灯*/
    .tong-left {
      .tong-light-item {
        &.light1 {
          width: 25px;
          height: 15px;
          top: 10%;
          left: 6%;
        }
        &.light2 {
          width: 23px;
          height: 13px;
          top: 21%;
          left: 18%;
        }
        &.light3 {
          top: 29%;
          left: 27%;
        }
        &.light4 {
          width: 18px;
          height: 8px;
          top: 36%;
          left: 35%;
        }
      }
      @include light-status;
    }

    .tong-right {
      .tong-light-item {
        &.light1 {
          width: 25px;
          height: 15px;
          top: 10%;
          right: 6%;
        }
        &.light2 {
          width: 23px;
          height: 13px;
          top: 21%;
          right: 18%;
        }
        &.light3 {
          top: 29%;
          right: 27%;
        }
        &.light4 {
          width: 18px;
          height: 8px;
          top: 36%;
          right: 35%;
        }
      }
      @include light-status;
    }

    .tong-center {
      .tong-light-item {
        width: 15px;
        height: 8px;
        top: 37.4%;
        &.light1 {
          right: 60%;
        }
        &.light2 {
          right: 48.9%;
        }
        &.light3 {
          right: 38.5%;
        }
      }
      @include light-status;
    }

    .she-left {
      .tong-light-item {
        width: 15px;
        height: 8px;
        &.light1 {
          top: 18%;
          left: 10%;
        }
        &.light2 {
          top: 24.3%;
          left: 18%;
        }
        &.light3 {
          top: 30%;
          left: 25%;
        }
        &.light4 {
          top: 35%;
          left: 31%;
        }
      }
      @include light-status;
    }
    .she-right {
      .tong-light-item {
        width: 15px;
        height: 8px;
        &.light1 {
          top: 18%;
          right: 9.3%;
        }
        &.light2 {
          top: 24.3%;
          right: 17.3%;
        }
        &.light3 {
          top: 29%;
          right: 22.9%;
        }
        &.light4 {
          top: 33.8%;
          right: 29.33%;
        }
        &.light5 {
          top: 37%;
          right: 34%;
        }
      }
      @include light-status;
    }
    .she-center {
      .tong-light-item {
        width: 10px;
        height: 5px;
        &.light1 {
          top: 37%;
          right: 50%;
        }
        &.light2 {
          top: 37%;
          right: 48%;
        }
      }
      @include light-status;
    }

    .curtain-front {
      position: absolute;
      top: 32.8%;
      left: 5.5%;
      width: 19.4%;
      height: 25.2%;
      overflow: hidden;
      transform: rotate(19deg);
      text-align: center;

      .animation {
        transform: rotate(-19deg);
        width: 51%;
        margin: 0 auto;
        height: 100%;
        position: relative;
        top: -15px;

        img {
          width: 100%;
          height: 100%;
          position: relative;
          top: -20px;
          transition: all 3s;

          /*窗帘动画状态*/
          /*默认*/
          &.all2none {
            transform: translateY(-102%);
          }
          &.none2all {
            transform: translateY(-1%);
          }
        }
      }

    }

    .curtain-end {
      position: absolute;
      top: 39.4%;
      left: 24.8%;
      width: 10%;
      height: 14.2%;
      transform: rotate(20deg);
      text-align: center;
      overflow: hidden;
      .animation {
        transition: all 1s;
        transform: rotate(-20deg);
        width: 37%;
        margin: 0 auto;
        height: 100%;
        position: relative;
        top: 8px;
        img {
          width: 100%;
          height: 100%;
          position: relative;
          top: -20px;
          transition: all 3s;

          /*窗帘动画状态*/
          /*默认*/
          &.all2none {
            transform: translateY(-106%);
          }
          &.none2all {
            transform: translateY(-1%);
          }
        }
      }

    }

    /*幕布*/
    .screen {
      position: absolute;
      top: 39%;
      width: 12%;
      height: 11.4%;
      left: 44.5%;
      overflow: hidden;

      .animation {
        width: 100%;
        height: 100%;
        transition: all 4s;
        &.all2none {
          transform: translateY(-106%);
        }
        &.none2all {
          transform: translateY(-1%);
        }
      }
    }

    /*灯光*/
    .light-cover {
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      &.close2close, &.on2close, &.none2all {
        background-color: rgba(0, 0, 0, .3);
      }
      &.on2on, &.close2on {
        background-color: inherit;
      }
    }

    /*"表格"*/
    table, table tr th, table tr td {
      border: 1px solid $positive;
      text-align: center
    }
    .fake-table {
      width: 400px;
      min-height: 25px;
      line-height: 25px;
      text-align: center;
      border-collapse: collapse;
      padding: 2px;
      color: $light;
      margin: 25px auto 0;
    }

  }
</style>




