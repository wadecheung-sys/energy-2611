<template>
  <div>
    <div class="dlutu">
      <div class="table_one">
        <div ref="columnTable" class="column">
          <table class="column_table"> <!-- 渲染左侧列表 -->
            <tr>
              <td class="column_tableT"></td>
            </tr>
            <tr class="column_title" :class="column%2 !== 0 ?'even':'odd'" v-for="(item, column) in keyMap"
                :key='"column" + column'>
              <td>{{item.name}}</td>
            </tr>
          </table>
        </div>
        <div ref="mainTable" class="main">
          <table class="main_table" border="0" cellpadding="0"> <!-- 渲染右侧表格 -->
            <td class="main_table_td" v-for="(item, index) in renderTable" :key="index">
              <tr v-if="item.panel_type == 39" class="jxglptlimg">
                <img src="@/assets/images/power_monitor/highVoltage/gaoyatu1.png" alt="">

                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
              <tr v-if="item.panel_type == 2" class="jxlimg">
                <img src="@/assets/images/power_monitor/highVoltage/gaoyatu1.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <!-- <img :src="srcValue(item)" alt="" class="jantou"> -->
                <img :src="srcValueJdd(item)" alt="" class="jdd">
                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
              <tr v-if="item.panel_type == 25" class="jlglimg">
                <img src="@/assets/images/power_monitor/highVoltage/gaoyatu1.png" alt="">
                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
              <tr v-if="item.panel_type == 1" class="jxlimg">
                <img src="@/assets/images/power_monitor/highVoltage/gaoyatu1.png" alt="">
                <div @click="openSwitch(item)"  :class="fenOrHeChange(item)"></div>
                 <!-- <img :src="srcValue(item)" alt="" class="jantou"> -->
                 <img :src="srcValueJdd(item)" alt="" class="jdd">
                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
              <tr v-if="item.panel_type == 9" class="jxlimg">
                <img src="@/assets/images/power_monitor/highVoltage/gaoyatu1.png" alt="">
                <div @click="openSwitch(item)" 
                     :class="fenOrHeChange(item)"></div>
                <!-- <img :src="srcValue(item)" alt="" class="jantou"> -->
                <img :src="srcValueJdd(item)" alt="" class="jdd">
                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
                <tr v-if="item.panel_type == 43" class="jlglimg">
                <img src="@/assets/images/power_monitor/highVoltage/gaoyatu1.png" alt="">
                <div @click="openSwitch(item)" 
                     :class="fenOrHeChange(item)"></div>
                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
                <tr v-if="item.panel_type == 12" class="jxgrimg">
                <img src="@/assets/images/power_monitor/highVoltage/sky/jxg_r.png" alt="">
                <div  @click="openSwitch(item)" 
                     :class="fenOrHeChange(item)"></div>
                <img :src="srcValue(item)" alt="" class="jantou">
                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
              <tr v-if="item.panel_type == 44" class="jxglptrimg">
                <img src="@/assets/images/power_monitor/highVoltage/sky/jxglpt_r.png" alt="">
                <div  @click="openSwitch(item)" 
                     :class="fenOrHeChange(item)"></div>
                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
              <!-- ui 图问题 -->
               <tr v-if="item.panel_type == 35" class="llglimg2">
                <img src="@/assets/images/power_monitor/highVoltage/sky/llgl.png" alt="">
                <div @click="openSwitch(item)" 
                     :class="fenOrHeChange(item)"></div>
                <img :src="srcValue(item)" alt="" class="jantou">
                <div v-if="item.dsc" class="mainTop">{{item.dsc}}</div>
              </tr>
              <tr  class="main_text">
                <div>{{item.device_desc}}</div>
              </tr>
              <tr class="main_list" :class="i%2 !== 0 ?'even':'odd'" v-for="unit,i in keyMap">
                <span v-if="item[unit.key]">
                  <high-light :data="item[unit.key]"></high-light>
                </span>
                <span v-else>&nbsp;</span>
              </tr>
              <tr v-if="index+1 == 2" class="main_border"></tr>
            </td>
          </table>
        </div>
      </div>
    </div>

    <el-dialog
      :title="switchTitle"
      :visible.sync="switchDialog"
      width="30%"
      :close-on-press-escape='false'
      :show-close='false'
      class="gg-dialog"
      :close-on-click-modal='false'>
      <div class="switchDialog">
        <div>当前进行的是{{switchMsg}}操作</div>
      </div>
      <span slot="footer" class="dialog-footer">
                <el-button @click="switchCancel">取 消</el-button>
                <el-button type="primary" @click="switchConfirm">确 定</el-button>
            </span>
      <el-dialog
        width="30%"
        title="再次确认"
        :visible.sync="switchInnerDialog"
        :close-on-press-escape='false'
        :show-close='false'
        class="gg-dialog"
        append-to-body>
        <span class="fffCol">您确定进行{{switchMsg}}操作吗？</span>
        <span slot="footer" class="dialog-footer">
                    <el-button @click="switchInnerDialog = false">取 消</el-button>
                    <el-button type="primary" @click="switchInnerConfirm">确 定</el-button>
                </span>
      </el-dialog>
    </el-dialog>

  </div>
</template>

<script>
  import countTo from 'vue-count-to';
  import highLight from '@/components/electricityMonitor/highlightCountTo';
  import jianTouRed from '@/assets/images/power_monitor/highVoltage/sky/arrowred.png'
  import jianTouGreen from '@/assets/images/power_monitor/highVoltage/sky/arrowgreen.png'
  import jddRed from '@/assets/images/power_monitor/highVoltage/sky/jdd_close.png'
  import jddGreen from '@/assets/images/power_monitor/highVoltage/sky/jdd_open.png'
  import globalfooter from "@/utils/globalfooter";
  export default {
    name: 'wxjttal',
    props: ['message'],
    components: {
      countTo,
      highLight
    },
    data () {
      return {
        main_text_list: [],
        table_data: [],
        data_name: [],
        renderTable: [],
        render_table_length: '',
        initFlag: true,
        ruleWidth: '',
        //左侧参数列名称
        keyMap: [
          // {name: 'Ia(A)', key: 'ia'},
          // {name: 'Ic(A)', key: 'ic'},
          // {name: 'Ua(kV)', key: 'ua'},
          // {name: 'Uc(kV)', key: 'uc'},


          // {name: 'P(kW)', key: 'p'},
          // {name: 'Ep(kWh)', key: 'ep'},
          {name: 'Uab(V)', key: 'uab'},
          {name: 'Ubc(V)', key: 'ubc'},
          {name: 'Uca(V)', key: 'uca'},
          {name: 'Ia(A)', key: 'ia'},
          {name: 'Ib(A)', key: 'ib'},
          {name: 'Ic(A)', key: 'ic'},
          {name: 'Ep(kWh)', key: 'ep'},
          {name: 'P(kW)', key: 'p'},
          {name: 'Q(kVar)', key: 'q'}


        ],
        temperature: [],
        timer:null,
      };
    },
    created:function () {
      globalfooter.set_status(1)
        },
        destroyed() {
          globalfooter.set_status(0)
    },
    mounted () {
      this.query();
       this.timer = setInterval(() => {
           this.query();
           // this.$forceUpdate();
       }, 5000)
      this.$once('hook:beforeDestory',()=>{
        clearInterval(this.timer)
      })

    },
    beforeDestroy() {
      clearInterval(this.timer)
    },
    watch: {
      'message.category_type_id': {
        handler (val) {
          this.query();
        }
      },
    },
    methods: {
      fenOrHeChange (item) {
        if(item.di)
        {
          if (item.di == 1) {
            return 'duanluqi_red';
          } else if (item.di == 0) {
            return 'duanluqi_green';
          }else {
            return 'duanluqi_green';
          }
        }
        if(item.di1)
        {
          if (item.di1 == 1) {
            return 'duanluqi_red';
          } else if (item.di1 == 0) {
            return 'duanluqi_green';
          }else {
            return 'duanluqi_green';
          }
        }
        return 'duanluqi_green';
      },
      srcValue(item) {
       // debugger  //手车  kr2
       if( item.kr5){
          if(item.kr5.val==0) {
            return jianTouGreen
          }else if(item.kr5.val==1) {
            return jianTouRed
          }
       }else{
          return jianTouRed
       }
      },
      srcValueJdd(item) {   //接地刀
         if( item.di_info&&JSON.stringify("item.di_info")!=='{}' &&item.di_info.kr5){
          if(item.di_info.kr5==0) {
            return jddGreen
          }else {
            return jddRed
          }
       }else{
          return jddRed
       }
      },
      setDlq(item) {

        if(item.di){
          if(item.di.val==0){
            //分闸 绿色
            return 0
          }else if(item.di.val==1){
            return 1
          }
        } else if(item.di1){
          if(item.di1.val==0){
            //分闸 绿色
            return 0
          }else if(item.di1.val==1){
            return 1
          }
        }
       else{
         return 0
       }
      },
      query () {
        this.$post('php', 'power/getDeviceMonitor', {
          factory_id: this.message.factory_id,
          room_id: this.message.room_id,
          room_type:1,
          category_type_id: this.message.category_type_id
        })
          .then((res) => {
            this.renderTable = res.data.device;
          });
      },
      // 交换位置
      interchange (arr, one, two) {
        let inter = arr[one];
        arr[one] = arr[two];
        arr[two] = inter;
        return arr;
      },
      // 去重
      killrepetition (arr) {
        return Array.from(new Set(arr));
      },
      openDetail (item, title) {
        let jiaColor = 'green';
        this.$alert(`
            <div style='color:#fff'>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>断路器位置：</div>
                    <div style='width:100px;text-align:left'><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;margin-right:3px'></i>工作位置</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;margin:0 5px 0 5px'></i>实验位置</div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>弹簧储能状态：</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;'></i></div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>自动/手动状态：</div>
                    <div style='width:100px;text-align:left;line-height: 35px;'><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;margin-right:3px'></i>自动</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;margin:0 5px 0 5px'></i>手动</div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>开门跳闸：</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;'></i></div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>超温跳闸：</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;'></i></div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>高温跳闸：</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;'></i></div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>Uab(V)：</div>
                    <div>${item.uab}</div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>Ubc(V)：</div>
                    <div>${item.ubc}</div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:130px;text-align:right'>Uca(V)：</div>
                    <div>${item.uca}</div>
                </div>
            </div>
            `, `${title}`, {
          dangerouslyUseHTMLString: true, //为true就会当做html判断
        });
      },

      openSwitchOri (item) { //点击断路器

        if(item.device_id=="2660"||item.device_id=="2684"||item.device_id=="2721"||item.device_id=="2722"||item.device_id=="2745" ){
          return false
        }
        this.switchDialog = true;
        let msg = '';
        if (item.di1) {
          if (item.di1) {
            msg = '分闸';
            this.switchType = '开';
            this.switchVal = 1
          } else {
            msg = '合闸';
            this.switchType = '关';
            this.switchVal = 0
          }

          } else {
            msg = '合闸';
            this.switchType = '关';
            this.switchVal  =0

          }
          this.switchTitle = item.device_desc;
          this.switchMsg = msg;
          this.switchTagId = item.tg_id;
          this.switchTagName = item.device_name;
          // this.switchVal = item.di.val;
        },
      openSwitch (item) { //点击断路器
      this.switchDialog = true;
      let msg = '';
      if (item.di1) {
        if (item.di1) {
          msg = '分闸';
          this.switchType = '开';
          this.switchVal = 0
        } else {
          msg = '合闸';
          this.switchType = '关';
          this.switchVal = 1
        }

      } else {
        msg = '合闸';
        this.switchType = '关';
        this.switchVal = 1

    }
    this.switchTitle = item.device_desc;
    this.switchMsg = msg;
    this.switchTagId = item.tg_id;
    this.switchTagName = item.device_name;
    // this.switchVal = item.di.val;
    },
    switchCancel () {
    this.switchDialog = false;
    this.switchIpt = '';
    },
    switchConfirm () {
//         checkPwd(this.switchIpt).then((res) => {
//           if (res.status === 200) {
// //            this.switchInnerDialog = true;
// //            this.$message.success(res.msg);
//             this.importStr = res.data.data_list.verify_str;
//             this.switchInnerConfirm();
//           } else {
//             this.$message.error(res.msg);
//           }
//         });
    this.switchInnerConfirm1();

  },
  switchInnerConfirm1 () {
    this.$post('php', 'common/set_redis_val1', {
      // verify_str: this.importStr,
      factory_id: this.message.factory_id,
      tg_name: this.switchTagId,
      tag: this.switchTagName,
      val: this.switchVal,
      // behavior_type: 'elec_control',
      // detailed_type: this.switchType
    }).then((res) => {
      if (res.status === 200) {
        this.switchInnerDialog = false;
        this.switchDialog = false;
        this.importStr = '';
        this.switchIpt = '';
        this.$message.success(res.msg);
      } else {
        this.switchDialog = false;
        this.switchInnerDialog = false;
        this.$message.error(res.msg);
      }
    });
  },
    }
  };
</script>

<style lang="scss" scoped>

  .dlutu {
    width: 100%;
    height: 100%;
    color: #ffffff;
    text-align: center;
    display: flex;
    position: relative;
    .table_one {
      width: 100%;
      height: 100%;
      max-width: 1786px;
      display: flex;
      overflow: scroll;
      .column {
        flex: 0 0 80px;
        .column_table {
          width: 100%;
          .column_tableP {
            height: 58px;
          }
          .column_tableT {
            height: 321px;
          }
          .column_title {
            height: 44px;
          }
        }
      }
      .main {
        display: flex;
        .main_table {
          width: 100%;
          margin-top: 20px;
          .main_table_td {
            position: relative;
            border: none;

            .jxglptlimg {
              position: relative;
              .mainTop {
                position: absolute;
                top: 10px;
                left: 39px;
              }
              .duanluqi_red {
                position: absolute;
                left: 216px;
                top: 43px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                left: 216px;
                top: 43px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
            }
            .jxgrimg {
              position: relative;
              .jantou {
                position:absolute;
                left: 43px;
                top: 50px;
              }
              .mainTop {
                position: absolute;
                top: 10px;
                left: 39px;
              }
              .duanluqi_red {
                position: absolute;
                left: 45px;
                top: 79px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                left: 45px;
                top: 79px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
            }
            .jxglptrimg{
              position: relative;
              .mainTop {
                position: absolute;
                top: 10px;
                left: 39px;
              }
            }
            .jxlimg{
              position: relative;
              .jantou {
                position:absolute;
                left: 53px;
                top: 50px;
              }
              .mainTop {
                position: absolute;
                top: -20px;
                left: 39px;
              }
              .jdd {
                position: absolute;
                left: 89px;
                top: 165px;
              }
              .duanluqi_red {
                position: absolute;
                left: 51px;
                top: 44px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                left: 51px;
                top: 44px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
            }
            .kxgimg {
              position: relative;
              .jantou {
                position:absolute;
                left: 49px;
                top: 50px;
              }
              .jdd{
                position:absolute;
                left: -6px;
                top: 180px;
              }
              .mainTop {
                position: absolute;
                top: 10px;
                left: 39px;
              }
              .duanluqi_red {
                position: absolute;
                left: 53px;
                top: 76px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                left: 53px;
                top: 76px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
            }
            .llgl{
              position: relative;
              .mainTop {
                position: absolute;
                top: 10px;
                left: 39px;
              }
              .duanluqi_red {
                position: absolute;
                left: 69px;
                top: 43px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                left: 69px;
                top: 43px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
            }
            .llglimg, .llglimg2 {
              position: relative;
              .jantou {
                position:absolute;
                left: 40px;
                top: 50px;
              }
              .mainTop {
                position: absolute;
                top: 10px;
                left: 39px;
              }
              .duanluqi_red {
                position: absolute;
                left: 43px;
                top: 77px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                left: 43px;
                top: 77px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
            }
            .jlglimg {
              position: relative;
              .mainTop {
                position: absolute;
                top: 10px;
                left: 39px;
              }
            }
            .main_list {
              width: 102px;
              height: 44px;
              line-height: 44px;
              color: $normal;

              &.odd {
                background-color: $bg;
              }

              span{
                display: block;
              }
            }
            .main_text {
              width: 100%;
              height: 80px;
              position: relative;
              cursor: pointer;
              div {
                position: absolute;
                // top: 227px;
                left: 10px;
              }
            }
            .main_border {
              position: absolute;
              top: 37px;
              right: 0;
              height: 94%;
              border-right: 1px dashed #5D6269;
            }
          }
        }
      }
    }
    .table_one::-webkit-scrollbar {
      width: 0px;
    }
    .table_one::-webkit-scrollbar-track {
      background: #151E31;
    }
    .tielineWrapAbove {
      width: 0px;
      position: absolute;
      top: 0;
      left: 0;
      .tielineTop {
        height: 54px;
      }
      .tieline {
        height: 725px;
        border-left: 2px solid #00D200;
      }
    }
    .tielineWrapBelow {
      width: 1px;
      position: absolute;
      .tielineTop {
        height: 54px;
      }
      .tieline {
        height: 725px;
        border-left: 2px solid #00D200;
      }
    }

  }


</style>
