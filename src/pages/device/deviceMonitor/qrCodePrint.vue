<template>
  <!-- 二维码打印模板数据 -->
  <div class="print_con_wrap" ref="printTemplate"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <!-- <div v-for="(item,index) in printData" v-show="true" class="print_wrap">
      <div class="print_row">
        <div class="print_col_three">维修单编号：{{item.repair_number}}</div>
        <div class="print_col_three">维修人：{{item.repair_user}}</div>
        <div class="print_col_three">任务状态：{{item.status_name}}</div>
      </div>
    </div> -->
    <div class="print_row" v-for="(item,index) in printData" v-show="true" :key="`${index}row`">
        <div class="print_title line">{{item.use_unit || '&nbsp;'}}</div>
        <div class="print_col line">设备名称：{{item.device_name}}</div>
        <div class="print_col line">设备编号：{{item.device_number}}</div>
        <div class="print_col">规格型号：{{item.device_model}}</div>
        <div class="print_qrcode" :id="`qrcode${item.device_id}`"></div>
    </div>
  </div>
</template>

<script>
import { formatDate } from "@/utils/tools";
import QRcode from 'qrcodejs2';
export default {
  name: 'sparePartsOutApplyPrint',
  data () {
    return {
      printData: [], //需要打印的数据
    }
  },
  created () {
    this.initData();
  },
  methods: {
    initData () {
      let selectedIds = this.$route.query.selectedIds;
      this.$post('java', 'elcm/getPrintDataList', {
        deviceIds: selectedIds,
      })
        .then((response) => {
            response.data.forEach(item => {
            item.out_time = formatDate(new Date(item.out_time), "");
            item.apply_time = formatDate(new Date(item.apply_time), "");
          })
          this.printData = response.data;
          this.$nextTick(() => {
              this.creatrManyQRcode();
          })

          setTimeout(function () {
            window.print();
          }, 1000);
        }).catch((response) => {
          console.log(response);
        });
    },
    creatrManyQRcode () { //创建多个二维码
        this.printData.forEach((item, index) => {
          document.getElementById("qrcode" + item.device_id).innerHTML = ""; //解决生成多个二维码问题
          new QRcode('qrcode' + item.device_id, {
            text: 'http://base.ove-idrip.com?device_id=' + item.device_id + '&device_number='+ item.device_number,
            width: 85,
            height: 85,
            colorDark: "#333333", //二维码颜色
            colorLight: "#ffffff", //二维码背景色
            zIndex:999
          })
        })
    },
  },
  watch: {
      '$route': 'initData'
  }
  }
</script>
<style scoped lang="scss">
  .print_con_wrap{
    overflow: auto;
    height: 100%;
    .print_row {
        width: 320px;
        margin-left: 30px;
        margin-top: 10px;
        text-align: left;
        display: inline-block;
        border: 2px solid #000000;
        position: relative;
        .print_qrcode {
            width: 30px;
            height: 76px;
            position: absolute;
            top: 27px;
            left: 226px;
        }
        .print_title {
            font-weight: 800;
            /*width: 96%;*/
            height: 96%;
            margin: 3.5% 2% 1% 2%;
            @include single-line(96%);
        }
        .print_col {
            /*width: 96%;*/
            height: 96%;
            margin: 3.5% 2% 1% 2%;
            @include single-line(69%);
        }
        .line {
            border-bottom: 2px solid #000000;
        }
    }
    /deep/ td{
      color:#000;
      border: 1px solid $positive;
      div{
        color:$light
      }
    }
    /deep/ th{
      color:#000;
      border: 1px solid $positive;
      div{
        color:$light
      }
    }
  }
</style>

