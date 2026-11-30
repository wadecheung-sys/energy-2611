<template>
  <div v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="dlutu" v-for="(table, tableIndex) in render_table" :key="'table' + tableIndex">
      <div class="table_one">
        <div ref="columnTable" class="column">
          <table class="column_table"> <!-- 渲染左侧列表 -->
            <tr>
              <td :class="[tableIndex !== 0 ?'column_line':'column_tableP']"></td>
            </tr>
            <tr>
              <td class="column_tableT"></td>
            </tr>

            <tr class="column_title" :class="column%2 !== 0 ?'even':'odd'"
                v-for="(item, column) in funMapKey(message.category_type_id)"
                :key='"column" + column'>
              <td class="left_title bottom_border">{{item.name}}</td>
            </tr>
          </table>
        </div>
        <div v-if="(tableIndex+1) % 2 == 0 && tableIndex+1 !== render_table_length" ref="leftLine"
             class="tielineWrapAbove"> <!-- 渲染左侧连接线 -->
          <div class="titleLeft"></div>
          <div class="tielineTop"></div>
          <div class="tieline"></div>
        </div>
        <!-- 低压页面A座不做下置，剩余楼进线和母联做下置功能 -->
        <div ref="mainTable" class="main">
          <table class="main_table" border="0" cellpadding="0"> <!-- 渲染右侧表格 -->
            <td class="main_table_td" v-for="(item, index) in table" :key="index">
              <tr v-if="item.panel_type == 0" class="normalimg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/normal.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <!-- item.di&&item.di.val?'duanluqi_red':'duanluqi_green' -->
                <div v-if="item.is_title" class="mainTop">{{item.is_title}}</div>
              </tr>
              <tr v-if="item.panel_type == 1" class="jxgimg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/jxg.png" alt="">
                <div @click="openSwitch(item)" class="temperature" :class="fenOrHeChange(item)"> <!-- 温度 -->
                  <ul>
                    <li>ta：<span class="temp-item"> <span v-if="item.ta">{{item.ta.val}} °C</span></span></li>
                    <li>tb：<span class="temp-item"> <span v-if="item.tb">{{item.tb.val}} °C</span></span></li>
                    <li>tc：<span class="temp-item"> <span v-if="item.tc">{{item.tc.val}} °C</span></span></li>
                    <!-- <li>td：<span class="temp-item"> <span v-if="item.td">{{item.ta.val}}</span></span></li> -->
                  </ul>
                </div>
              </tr>
              <!-- 点击文本显示对应的温度 -->
              <tr v-if="item.panel_type == 3" class="byjxgimg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/byjxg.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <div v-if="item.is_title" class="mainTop">{{item.is_title}}</div>
              </tr>

              <tr v-if="item.panel_type == 8" class="drgimg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/drg.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <div class="drg_text" v-if="drgText !== ''">引至{{drgText}}</div>
                <div v-if="item.is_title" class="mainTop">{{item.is_title}}</div>

              </tr>
              <tr v-if="item.panel_type == 46" class="drfgimg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/drfg.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <div v-if="item.is_title" class="mainTop">{{item.is_title}}</div>
              </tr>
              <tr v-if="item.panel_type == 4" class="drgimg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/dianronggui.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)" style="top:16px;left:46px"></div>
                <div v-if="item.is_title" class="mainTop" style="top:-25px;left:33px">{{item.is_title}}</div>
              </tr>
              <tr v-if="item.panel_type == 6" class="mlgimg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/mlg.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <div class="mlg_text" v-if="mlgText !== ''">引至{{mlgText}}</div>
                <div v-if="item.is_title" class="mainTop">{{item.is_title}}</div>
              </tr>
              <tr v-if="item.panel_type == 16" class="sdjximg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/sdjx.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <div class="sdjx_text">柴油发电机</div>
                <div v-if="item.is_title" class="mainTop">{{item.is_title}}</div>
              </tr>
              <tr v-if="item.panel_type == 15" class="fdjjximg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/fdjjx.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <span class="fdjjxText">至重要回路</span>
                <div v-if="item.is_title" class="mainTop">{{item.is_title}}</div>
              </tr>
              <tr v-if="item.panel_type == 27" class="llgimg">
                <img src="@/assets/images/power_monitor/circuitDiagramConfig/drfg.png" alt="">
                <div @click="openSwitch(item)" :class="fenOrHeChange(item)"></div>
                <div v-if="item.is_title" class="mainTop">{{item.is_title}}</div>
              </tr>
              <tr class="main_text">
                <div @click="showJxTem(item)">{{item.device_desc}}</div>
              </tr>

              <tr :class="i%2 !== 0 ?'even':'odd'" v-for="unit,i in  funMapKey(message.category_type_id)"
                  class="main_list">
                <span v-if="item[unit.key]">
                  <high-light :data="item[unit.key]"></high-light>
                </span>
                <span v-else>&nbsp;</span>
              </tr>

              <tr v-if="index+1 !== table.length && item.dsc !== table[index+1].dsc" class="main_border"></tr>
            </td>
          </table>
        </div>
      </div>
      <div ref="rightLine"
           v-if="render_table_length !== 1 && (tableIndex+1) % 2 == 1 && tableIndex+1 !== render_table_length"
           class="tielineWrapBelow"> <!-- 渲染右侧连接线 -->
        <div class="tielineTop"></div>
        <div class="tieline2" v-if="message.category_type_id=='117' || message.category_type_id=='118'"></div>
        <div class="tieline" v-else></div>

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
        <!-- <span>请输入密码：</span> -->
        <!-- <el-input type="passWord" v-model="switchIpt"></el-input> -->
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
    <!-- 显示热力楼进线或者是母联柜的温度 -->
    <el-dialog title="无线测温"
               :visible.sync="show_route_info"
               :show-close="false"
               width="30%">
      <ul class="info_list clear" v-if="temp_list_info.length>0">
        <li v-for="item in temp_list_info" class="alerm_item">
          <span class="alerm_item_name">{{item.name}}:</span>
          <span class="alerm_item_val">{{item.val}}</span>
        </li>
      </ul>

      <div class="info_list empty_wrap" v-else>
        暂无数据
      </div>
      <el-button type="primary" @click="checkData" class="check_btn">确 定</el-button>
    </el-dialog>


  </div>
</template>

<script>
  import countTo from 'vue-count-to';
  import highLight from '@/components/electricityMonitor/highlightCountTo';
  import { checkPwd } from '@/utils/tools.js';

  export default {
    name: 'wxjttal',
    props: ['message'],
    components: {
      countTo,
      highLight
    },
    data () {
      return {
        loadLock: false,
        main_text_list: [],
        table_data: [],
        data_name: [],
        render_table: [],
        render_table_length: '',
        initFlag: true,
        ruleWidth: '',
        keyMap: [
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
        keyMap2: [
          {name: 'Uab(V)', key: 'uab'},
          {name: 'Ubc(V)', key: 'ubc'},
          {name: 'Uca(V)', key: 'uca'},
          {name: 'Ia(A)', key: 'ia'},
          {name: 'Ib(A)', key: 'ib'},
          {name: 'Ic(A)', key: 'ic'},
          {name: 'Ep(kWh)', key: 'ep'},
          {name: 'P(kW)', key: 'p'},
          {name: 'Q(kVar)', key: 'q'},
          {name: 'T(°C)', key: 't'}
        ],

        temperature: [],
        drgText: '',
        mlgText: '',
        switchDialog: false,
        switchTitle: '',
        switchMsg: '',
        switchIpt: '',
        switchInnerDialog: false,
        importStr: '', //密码正确返回的字符串
        switchTagId: '',
        switchTagName: '',
        switchVal: '',
        switchType: '',
        temp_list_info: [],
        show_route_info: false,
        timer: null
      };
    },
    mounted () {
      this.loadLock = true;
      this.query();
      this.timer = setInterval(() => {
        this.query();
        this.$forceUpdate();
      }, 5000);
      this.$once('hook:beforeDestory', () => {
        clearInterval(this.timer);
      });

    },
    beforeDestroy () {
      clearInterval(this.timer);
    },
    watch: {
      'message.category_type_id': {
        handler (val) {
          if (this.message.route_type == 1) {
            this.loadLock = true;
            this.query();
          }
        }
      },
    },
    methods: {
      funMapKey (id) {
        if (id === '117' || id == '118') {
          return this.keyMap2;
        } else {
          return this.keyMap;
        }
      },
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
      showJxTem (item) {
        this.temp_list_info = [];
        //
        if ((item.panel_type == '3' || item.panel_type == '6') && (this.message.category_type_id == '117' || this.message.category_type_id == '118')) {
          this.show_route_info = true;
          //处理进线的文本框点击显示对应的温度
          if (item.t_obj) {
            item.t_obj.val.forEach((obj) => {
              this.temp_list_info.push({name: obj.name, val: obj.val});
            });
          }

        }
      },
      checkData () {
        this.show_route_info = false;
      },
      query () {
        this.$post('php', 'power/getDeviceMonitor', {
          factory_id: this.message.factory_id,
          room_id: this.message.room_id,
          room_type: 1,
          category_type_id: this.message.category_type_id
        })
          .then((res) => {
            // console.log(res.data.device[1], this.render_table[0]);
            this.render_table = this.renderTable(res.data.device, res.data.num_per_line);
            this.render_table_length = this.render_table.length;
            this.main_text_list = res.data.device.map((item) => item.device_desc);
            if (res.data.to_panel) {
              this.drgText = res.data.to_panel.cap ? res.data.to_panel.cap.to : '';
              this.mlgText = res.data.to_panel.union ? res.data.to_panel.union.to : '';
            }
            this.temperature = [];
            res.data.device.map((item) => {
              if (item.device_type === 'elec_transformer') {
                this.temperature.push(item.ta, item.tb, item.tc);
              }
            });
            this.settingPosition(); //设置绿线位置
            if (this.initFlag) {
              this.initFlag = false;
              this.query();
            }
            this.loadLock = false;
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
      renderTable (array, size) { // 对数据进行一个截取
        let length = array.length;
        size = parseInt(size);
        if (!length || !size || size < 1) {
          return [];
        }
        let index = 0;
        let resIndex = 0;
        let result = new Array(Math.ceil(length / size));
        while (index < length) {
          result[resIndex++] = array.slice(index, (index += size));
        }
        result.forEach((item, index) => { //对偶数行进行翻转处理
          if ((index + 1) % 2 == 0) {
            item.reverse();
          }
        });
        return result;
      },
      openDetail (item, title) { //打开详情
        let jiaColor = 'green';
        this.$alert(`
            <div style='color:#fff'>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:200px;text-align:right'>断路器状态信号：</div>
                    <div style='width:100px;text-align:left'><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;margin-right:3px'></i>工作位置</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;margin:0 5px 0 5px'></i>实验位置</div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:200px;text-align:right'>故障跳闸信号：</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;'></i></div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:200px;text-align:right'>电容投切控制器故障信号：</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;'></i></div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:200px;text-align:right'>自动/手动状态信号：</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;'></i></div>
                </div>
                <div style='display:flex;height:35px;line-height: 35px;'>
                    <div style='width:200px;text-align:right'>电容投切接触器的状态信号：</div>
                    <div style='width:100px;text-align:left;line-height: 35px;'><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;margin-right:3px'></i>自动</div>
                    <div><i style='display:inline-block;background:${jiaColor};width:15px;height:15px;border-radius: 50%;margin:0 5px 0 5px'></i>手动</div>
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
        if (item.di) {
          if (item.di) {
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
          this.switchVal = 0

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
    
      settingPosition () { // 设置绿线
        this.$nextTick(() => {
          this.$refs.mainTable.forEach((item, index) => {
            if (index == 0) {
              if (item.offsetWidth < 1520) {
                this.ruleWidth = item.offsetWidth;
              } else {
                this.ruleWidth = 1520;
              }
            }
            if ((index + 1) % 2 == 1) { // 对单双行进行分别处理
              if (item.offsetWidth < this.ruleWidth) {
                // let marginLeft = this.ruleWidth - item.offsetWidth;
                //this.$refs.columnTable[index].style.marginLeft = marginLeft + 'px'; //这里是因为操作column表格的padding就可以做到向右移动
              }
            } else {
              if (item.offsetWidth < this.ruleWidth) {
                let marginLeft = this.ruleWidth - item.offsetWidth;
                this.$refs.columnTable[index].style.marginLeft = marginLeft + 'px';
                // item.style.marginLeft = marginLeft+'px';
              }
              this.$refs.rightLine[(index - 1) / 2].style.top = 0;
              this.$refs.rightLine[(index - 1) / 2].style.left = this.ruleWidth + 80 + 'px';
              // this.$refs.leftLine[(index - 1) / 2].style.top = 0 + 'px';
              // this.$refs.leftLine[(index - 1) / 2].style.left = marginLeft + 'px';
            }
          });

        });
      },//nextend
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
      max-width: 1600px;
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
            height: 261px;
          }
          .column_title {
            height: 44px;
          }
          .column_line {
            height: 55px;
            border-bottom: 2px solid #00D200;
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

            .jxgimg {
              position: relative;
              .temperature {
                width: 150px;
                position: absolute;
                // left: -45px;
                top: 123px;
                color: #fff;
                display: flex;
                ul {
                  padding: 0;
                  li {
                    height: 16px;
                    line-height: 16px;
                  }
                }
              }
            }
            .llgimg {
              position: relative;
              .duanluqi_red {
                position: absolute;
                cursor: pointer;
                left: 54px;
                top: 78px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                cursor: pointer;
                left: 54px;
                top: 78px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
              .mainTop {
                position: absolute;
                top: 12px;
                left: 48px;
              }
            }
            .byjxgimg {
              position: relative;
              .duanluqi_red {
                position: absolute;
                cursor: pointer;
                left: 24px;
                top: 124px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                cursor: pointer;
                left: 24px;
                top: 124px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
              .mainTop {
                position: absolute;
                top: 12px;
                left: 8px;
              }
            }
            .normalimg {
              position: relative;
              .duanluqi_red {
                position: absolute;
                cursor: pointer;
                left: 32px;
                top: 78px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                cursor: pointer;
                left: 31px;
                top: 78px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
              .mainTop {
                position: absolute;
                top: 10px;
                left: 25px;
              }
            }
            .drgimg {
              position: relative;
              .duanluqi_red {
                position: absolute;
                cursor: pointer;
                left: 55px;
                top: 78px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                cursor: pointer;
                left: 55px;
                top: 78px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
              .drg_text {
                position: absolute;
                font-size: 10px;
                top: -10px;
                left: 23px;
                z-index: 1;
              }
              .drg_text_right {
                position: absolute;
                font-size: 10px;
                top: -5px;
                left: 48px;
                z-index: 1;
              }
              .mainTop {
                position: absolute;
                top: 10px;
                left: 45px;
              }
            }
            .drfgimg {
              position: relative;
              .duanluqi_red {
                position: absolute;
                cursor: pointer;
                left: 54px;
                top: 78px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                cursor: pointer;
                left: 54px;
                top: 78px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
              .mainTop {
                position: absolute;
                top: 10px;
                left: 49px;
              }
            }
            .mlgimg {
              position: relative;
              width: 125.99px;
              .duanluqi_red {
                position: absolute;
                cursor: pointer;
                left: 34px;
                top: 88px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                cursor: pointer;
                left: 34px;
                top: 88px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
              .mlg_text {
                position: absolute;
                top: -11px;
                left: 55px;
              }
              .mainTop {
                position: absolute;
                top: 10px;
                left: 48px;
              }
            }
            .sdjximg {
              position: relative;
              .duanluqi_red {
                position: absolute;
                cursor: pointer;
                left: 63px;
                top: 83px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                cursor: pointer;
                left: 63px;
                top: 83px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
              .sdjx_text {
                position: absolute;
                top: -14px;
                left: 48px;
              }
              .mainTop {
                position: absolute;
                top: -12px;
                left: 120px;
              }
            }
            .fdjjximg {
              position: relative;
              .duanluqi_red {
                position: absolute;
                cursor: pointer;
                left: 28px;
                top: 83px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: red;
              }
              .duanluqi_green {
                position: absolute;
                cursor: pointer;
                left: 29px;
                top: 83px;
                z-index: 1;
                width: 10px;
                height: 20px;
                background: #00D200;
              }
              .fdjjxText {
                color: #ffffff;
                position: absolute;
                top: 195px;
                right: 16px;
              }
              .mainTop {
                position: absolute;
                top: -12px;
                left: 8px;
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

              span {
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
      width: 100%;
      background: #151E31;
    }
    .tielineWrapAbove {
      width: 0px;
      position: absolute;
      top: 0;
      left: 0;
      .titleLeft {
        width: 100px;
        height: 2px;
        background: #00D200;
        position: absolute;

        left: 0;
        top: 54px;

      }
      .tielineTop {
        height: 54px;
      }
      .tieline {
        height: 718px;

        border-left: 2px solid #00D200;
      }
      .tieline2 {
        height: 742px;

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
        height: 720px;
        border-left: 2px solid #00D200;
      }
      .tieline2 {
        height: 771px;
        border-left: 2px solid #00D200;
      }
    }

  }

  .switchDialog {
    div {
      margin: 5px 0;
    }
  }

  .el-button {
    // display: inline;
    // margin-left:450px
  }

  .info_list {

    height: 80px;
    padding: 0;
    .alerm_item {
      height: 25px;
      width: 100%;
      line-height: 25px;
      font-size: 14px;
      color: white;
      text-align: center;
      .alerm_item_name {
        margin-left: 100px;
      }
      .alerm_item_val {
        margin-left: 30px;
      }
    }

  }

  .check_btn {
    margin-left: 450px;
  }

  .iconfont {
    display: inline-block;
    margin-left: 379px;
    cursor: pointer;
    color: #376cf2
  }

  .empty_wrap {
    text-align: center;
    color: $light;
    font-size: $font-size-small;
  }

  .fffCol {
    color: #fff;
  }


</style>
