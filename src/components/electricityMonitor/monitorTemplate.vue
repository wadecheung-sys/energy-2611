<template>
  <div class="monitor-template-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="monitor-warp">
      <div v-if="deviceArr.length > 0 " class="monitor-item" v-for="rowData,i in newMonitorData">

        <div class="monitor-row" ref="monitorRow">
          <!--左侧参数列-->
          <div class="monitor-box left-param">
            <div class="title"></div>
            <div class="img-box">
            </div>
            <div class="name-box">
            </div>
            <ul class="param-box">
              <li class="param-item" :class="i%2 !== 0 ?'even':'odd'" v-for="unit,index in keyMap">{{unit.name}}
              </li>
            </ul>
          </div>

          <!--左侧连接线[偶行]-->
          <div class="line left-line left" v-if="i%2 !== 0" :style="lineStyle"></div>
          <!--补位-->
          <div class="gain right-gain" v-if="i>0&&i%2 === 0"></div>
          <!--电路数据-->
          <div class="monitor-box" v-for="(item,rowIndex) in rowData" :class="'type'+item.panel_type" :key="rowIndex">

            <!--柜名-->
            <div class="title">{{item.is_title}}</div>

            <div class="bottom-box">
              <!--图片-->
              <div class="img-box">
                <img :src="imgUrl[item.panel_type]" alt=""/>
              </div>

              <!--去分变压器[变压器仅有温湿度]和普通进线-->
              <ul v-if="item.panel_type === '1'" class="temp-box">
                <li>ta：<span class="temp-item"> <span v-if="item.ta">{{item.ta.val}}</span></span></li>
                <li>tb：<span class="temp-item"> <span v-if="item.tb">{{item.ta.val}}</span></span></li>
                <li>tc：<span class="temp-item"> <span v-if="item.tc">{{item.ta.val}}</span></span></li>
                <!-- <li>td：<span class="temp-item"> <span v-if="item.td">{{item.ta.val}}</span></span></li> -->
              </ul>
              <div v-else>
                  <div   :class="item.di_info.val.di7?'switch-red':'switch-green'" class="switch-wrap" v-if="item.di_info && item.di_info.val"></div>
                <!--断路器-->
                <div :class="item.di_info.val.di5?'duanluqi-red':'duanluqi-green'" class="duanluqi-wrap" v-if="item.di_info && item.di_info.val"></div>
                <!--接地刀-->
                   <!-- <div v-if="item.di_info.val.di5" style="color:red;width:100px;height:100px">{{item.di_info.val.di5}}</div> -->
                <div :class="item.di_info.val.di9?'jdd-red':'jdd-green'" class="jdd-wrap"  v-if="item.di_info && item.di_info.val"></div>

                <!--分合闸-->
                <div class="switch-box" :class="item.di === open?'open':'close'" @click="openDialog(item)" v-if="!item.di_info">
                  <div class="num" v-if="switchShowFlag">{{item.switch_no}}</div>
                </div>
              </div>
              <!--回路名-->
              <div class="name-box">
                {{item.device_desc}}
              </div>

              <!--参数-->
              <ul class="param-box">

                <li class="param-item" :class="index%2 !== 0 ?'even':'odd'" v-for="unit,index in keyMap">
                  <span class="val-box" v-if="item[unit.key] && item[unit.key].val">
                     <high-light :data="item[unit.key]"></high-light>
                  </span>

                </li>
              </ul>

              <!--分割线[变压器无分割线]-->
              <div v-if="item.panel_type !== '1'"
                   :class="{'cut-line':rowIndex+1 !== rowData.length && item.dsc !== rowData[rowIndex+1].dsc}"></div>
            </div>
          </div>

          <!--右侧连接线[奇行]-->
          <div class="line right-line left" v-if="i%2 === 0 && deviceArr.length>12" :style="lineStyle"></div>
          <!--补位-->
          <div class="gain left-gain" v-if="i>0 && i%2 !== 0"></div>

        </div>
      </div>
      <div v-if="deviceArr.length === 0 ">
        <empty-data></empty-data>
      </div>

    </div>
    <!--开关下置-->
    <el-dialog :title="switchDialog.title" :visible.sync="switchDialogFlag" width="20%">
      <el-form ref="pswForm" :model="pswForm" label-width="80px" :rules="rules">
        <el-form-item>
          <span class="label_name">您正在进行的操作是：{{switchDialog.type}} 操作</span>
        </el-form-item>
        <el-form-item label="密码：" prop="pwd" class="label_name">
          <el-input v-model="pswForm.pwd" type="password"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
          <el-button @click="clear_form">取消</el-button>
          <el-button type="primary" @click="submitSwitchVal">确定</el-button>
       </span>
    </el-dialog>
  </div>
</template>
<script>
  import { getSession } from '@/utils/tools';
  import emptyData from '@/pages/common/empty';
  import highLight from '@/components/electricityMonitor/highlightCountTo';

  //图片引入
  import imgUrl0 from '@/assets/images/power_monitor/circuitDiagramConfig/wk.png';
  import imgUrl1 from '@/assets/images/power_monitor/circuitDiagramConfig/jxg.png';   //
  import imgUrl3 from '@/assets/images/power_monitor/circuitDiagramConfig/normal.png';
  // import imgUrl6 from '@/assets/images/power_monitor/circuitDiagramConfig/mlg.png';
  import imgUrl7 from '@/assets/images/power_monitor/circuitDiagramConfig/drg.png';
  import imgUrl8 from '@/assets/images/power_monitor/circuitDiagramConfig/drfg.png';
  // import imgUrl16 from '@/assets/images/power_monitor/circuitDiagramConfig/sdjx.png';
  // import imgUrl15 from '@/assets/images/power_monitor/circuitDiagramConfig/fdjjx.png';

  import imgUrl9 from '@/assets/images/power_monitor/highVoltage/cx.png';
  import imgUrl27 from '@/assets/images/power_monitor/highVoltage/llg.png';
  import imgUrl32 from '@/assets/images/power_monitor/highVoltage/zgjxjl.png';
  import imgUrl33 from '@/assets/images/power_monitor/highVoltage/zgms.png';
  import imgUrl34 from '@/assets/images/power_monitor/highVoltage/zgzkg.png';
  import imgUrl35 from '@/assets/images/power_monitor/highVoltage/llgl.png';
  import imgUrl36 from '@/assets/images/power_monitor/highVoltage/bgzkg.png';
  import imgUrl37 from '@/assets/images/power_monitor/highVoltage/bgms.png';
  import imgUrl38 from '@/assets/images/power_monitor/highVoltage/bgjx.png';

  export default {
    name: '',
    components: {
      emptyData,
      highLight
    },
    props: {
      'data': Object,
      //左右线的样式可以通过传参改变
      lineStyle: {
        type: String,
        default: 'min-height: 690px;top:30px;background-color:#ffff04'
      }
    },
    data () {
      return {
        //以下为可配置参数
        open: 0,//分闸
        close: 1,//合闸
        //左侧参数列名称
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
        //类型对应图片
        imgUrl: {
          '1': imgUrl0,
          '3': imgUrl1,
          '0': imgUrl3,
          // '6': imgUrl6,
          '7': imgUrl7,
          '8': imgUrl8,
          // '15': imgUrl15,
          // '16': imgUrl16,
               '9': imgUrl9,
          '27': imgUrl27,
          '32': imgUrl32,
          '33': imgUrl33,
          '34': imgUrl34,
          '35': imgUrl35,
          '36': imgUrl36,
          '37': imgUrl37,
          '38': imgUrl38,
        },
        setXuansi: true,//是否开启分合闸下置，默认-开启
        switchShowFlag: false,//是否展示断路器编号，默认-不展示

        loadLock: false,
        pid: getSession('projectId'),
        //格式化后的监测数据
        newMonitorData: {},
        switchDialogFlag: false,
        switchDialog: {
          title: '',
          type: '',
          item: {},
        },
        pswForm: {
          pwd: ''
        },
        rules: {
          pwd: [
            {required: true, message: '请输入操作密码'},
          ],
        },
        oldData: {},//用来做数值比较
        freshFlag: 0,
        container: {},//暂时存放上次数据,
        curFid: '',//当前选中厂区
        deviceArr: [],
        route_type:""
      };
    },
    watch: {
      'data': {
        handler (Newdata) {
          this.loadLock = true;

          //所有device
          let device = Newdata.device;
          this.deviceArr = device;
          //this.accessNum = parseInt(Newdata.num_per_line) || 12;
          this.accessNum = 13;//todo

          //无数据
          if (device.length === 0) {
            this.loadLock = false;
            return false;
          }
          //处理数据
          //新的数据结构
          //分为几行？

          let rowNum = Math.ceil(device.length / this.accessNum);

          let start = 0, end = 0;
          if (rowNum > 1) {
            this.newMonitorData = {};
            for (let i = 0; i < rowNum; i++) {
              start = i * this.accessNum;
              end = ((i + 1) * this.accessNum);

              if ((i + 1) % 2 !== 0) {//奇数行
                this.newMonitorData[i] = device.slice(start, end);
              } else {//偶数行反转
                this.newMonitorData[i] = device.slice(start, end).reverse();
              }
            }

          } else {
            this.newMonitorData = {};
            this.newMonitorData[0] = device;
            this.$set(this.newMonitorData, 0, device);
          }

          //当前选中厂区id
          this.curFid = Newdata.factory_id;
          this.route_type = Newdata.route_type;

          this.$nextTick(() => {
            if (this.$refs.monitorRow) {
              this.setRowWidth();
            }

          });

          this.loadLock = false;
        },
        deep: true
      }

    },
    created () {
    },
    mounted () {
    },
    methods: {
      openDialog (item) {
        this.switchDialogFlag = true;
        this.switchDialog.title = item.device_desc;
        this.switchDialog.type = item.di === this.open ? '分闸' : '合闸';
        this.switchDialog.item = item;
      },
      removeHighlight () {
        this.$refs.highlight.forEach((item) => {
          item.removeAttribute('class');
        });
      },
      //设置每行宽度
      setRowWidth () {
        let len = this.$refs.monitorRow.length;
        this.$refs.monitorRow.forEach((item, i) => {

          let styleText = '';
          let curWidth = ((this.accessNum + 1) * 115) + 4;
          styleText += 'width: ' + curWidth + 'px;';

          //最后一行做特殊处理
          if (i === len - 1) {
            let curLen = item.querySelectorAll('.monitor-box').length;
            let offsetRight = (curLen - (this.accessNum + 1)) * 115;
            styleText += 'position:relative;';
            //奇数向左，偶数向右
            if ((i + 1) % 2 === 0) {
              styleText += 'right:' + offsetRight + 'px;';
            } else {
              styleText += 'left:0;';
            }

          }
          item.setAttribute('style', styleText);
        });
      },
      clear_form () {
        this.pswForm.psd = '';
        this.switchDialogFlag = false;
      },
      submitSwitchVal () {
        let $this = this;
        this.$refs['pswForm'].validate((valid) => {
          if (valid) {
            $this.checkPwd().then(function (json) {
                if (json.status === 200) {
                  let verify_str = json.data.data_list.verify_str;
                  $this.setXuanSi(verify_str);
                }
              }
            );
          }
        });
      },
      buildSetCondition: function (verifyStr) {
        let curItem = this.switchDialog.item;
        let obj = {};
        if (verifyStr) {
          obj.verify_str = verifyStr;
        }
        obj.factory_id = this.curFid;
        obj.tg_name = curItem.tg_id;
        obj.tag = curItem.device_name + '_' + curItem.device_name;
        obj.val = curItem.di === 0 ? 1 : 0;
        obj.bahavior_type = 'elec_control';
        obj.detailed_type = curItem.di === this.open ? 'open' : 'close';//todo
        return obj;
      },
      setXuanSi: function (verifyStr) {
        let $this = this;
        return this.$post('php', 'common/set_xuansi_val', $this.buildSetCondition(verifyStr)).then((response) => {
          if (response.status === 200) {
            this.clear_form();
            this.$message({
              message: response.msg,
              type: 'success'
            });
          } else {
            $this.$message.error(response.msg);
          }
        });
      },
      checkPwd: function () {
        let pwd = this.$md5(this.pswForm.pwd);
        return this.$post('php', 'common/verify_pwd', {oper_pwd: pwd});
      },
    }
  };
</script>
<style scoped lang="scss">
  .monitor-template-wrap {
    padding: 10px;

    ul {
      margin: 0;
      padding: 0;
    }

    .monitor-warp {
      color: $light;
      padding-bottom: 50px;
      margin-top: 30px;
      /*overflow-x: auto;*/

      .monitor-item {

        .monitor-row {
          overflow: hidden;
          width: 100%;

          .monitor-box {
            float: left;
            width: 115px;
            position: relative;

            .title {
              position: absolute;
              left: 0;
              right: 0;
            }
          }
        }

        .bottom-box {
          position: relative;

          .cut-line {
            height: 96%;
            border-right: 1px dashed #5d6269;
            position: absolute;
            top: 28px;
            right: 0;
          }

          .temp-box {
            position: absolute;
            top: 40px;
            left: -100px;

            li {
              margin-bottom: 3px;
              overflow: hidden;
            }

            .temp-item {
              border: 1px solid #376cf2;
              display: inline-block;
              float: right;
              width: 80px;
              padding: 3px;
              height: 20px;
              line-height: 1.3;
            }
          }
        }

        .title {
          height: 30px;
          line-height: 30px;
          text-align: center;
        }

        .name-box {
          margin: 10px auto;
          max-width: 155px;
          height: 58px;
          line-height: 1.5;
          word-wrap: break-word;
          word-break: break-all;
          overflow: hidden;
          text-align: center;
          padding: 0 5px;
        }

        .img-box {
          height: 181px;
          width: 115px;
          text-align: center;
          img {
            width: 100%;
            height: 100%;
          }
        }

        .param-box {
          text-align: center;
          .param-item {
            height: 44px;
            line-height: 44px;
            color: $normal;
            &.odd {
              background-color: $bg;
            }

            .val-box {
              display: block;
              &.highlight {
                @include highlight;
              }
            }

          }
        }

        //左侧参数列特殊
        .left-param {
          .param-box {
            text-align: right;
            padding-right: 5px;
            .param-item {
              color: $light;
              background-color: $stable;
            }

          }
        }

        .line {
          width: 2px;
          background-color: $normal;
          position: relative;

          &.right-line {
            right: 0;
          }
          &.left-line {
            left: 0px;
          }
        }
        .gain {
          position: relative;
          float: left;
          height: 30px;
          width: 2px;
          right:10px;
          background-color:#eaeb08;

          &.right-gain {
            right: 0;
          }
          &.left-gain {
            left: -2px;
          }
        }
        //不同类型设备展示不同分合闸样式
        .switch-box {
          position: absolute;
          width: 10px;
          height: 24px;
          margin: 0 auto;
          left: 13px;
          right: 0;
          top: 80px;

          &.open {
            background-color: $normal;
          }

          &.close {
            background-color: $alerm;
          }
        }

      }

    }

    .label_name {
      color: $light;
    }
  }

  @import "../../assets/scss/elecMonitor.scss";
</style>
