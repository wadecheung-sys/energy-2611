<template>
  <div class="gas-monitor-wrap clear" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <div class="meter-warp">
      <div class="meter-row">
        <div class="meter-item unit" v-if="data.type === 'unit'" v-for="data,$index in listData">
          <div class="top"></div>
          <div class="bottom">
            <ul>
              <li class="meter-val-item" v-for="item in unitParams">{{item}}</li>
            </ul>
          </div>
        </div>
        <div class="meter-item" v-else :class="{'block-line':data.blockLine}" >
          <div class="top">
            <span class="vertical-line"></span>
            <img :src="backurl" alt="" class="backurl">
          </div>
          <div class="bottom">
            <ul>
              <li class="meter-val-item descText">表号：  {{data.code}}</li>
              <li class="meter-val-item grTxt">电池电压： {{data.Data.voltage}}</li>
              <li class="meter-val-item grTxt">读数： {{data.Data.readNumber}} 吨</li>
              <li class="meter-val-item grTxt grDesc">{{data.desc}}</li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
  import {getSession,getFactoryList} from '@/utils/tools'
  import backurl from "@/assets/images/waterm/watericon.jpg";
  export default {
    name: 'waterMonitoring',
    data() {
      return {
        backurl,
        loadLock: false,
        pid: getSession("projectId"),
        meterColNo: 3,//一行展示几列
        unitParams: [ '表号', '电池电压', '瞬时流量', '累计流量', '通讯状态', '位置',],
        areaList: [],
        stationList: [],
        formInline: {
          factory: [],
          transformerroom:[{name:"一号调压站",id:'1'}],
          factoryId: '',
          transformerroomId: '1'
        },
        listData: {},
        // mockData: [
        //   {type:'unit'},
        //   {
        //     name: 'JY10202310000006Y',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //     location: '生产服务楼1楼卫生间',
        //   },
        //   {
        //     name: 'JY10202310000019Y',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //     location: '技术维修楼1楼卫生间',
        //   },
        //   {
        //     name: 'JY10202310000020Y',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //     location: '机修间',
        //   },
        //   {
        //     name: 'JY10202310000018Y',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //     location: '供水调节站',
        //   },
        //   {
        //     name: 'JY10202310000004Y',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //     location: '九层办公楼1楼东侧卫生间男',
        //   },
        //   {
        //     name: 'JY10202310000010Y',
        //     location: '九层办公楼1楼东侧卫生间女',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //   },{
        //     location: '九层办公楼1楼西侧卫生间1',
        //     name: 'JY10202310000007Y',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //     //blockLine:true,
        //   },
        //   {
        //     location: '九层办公楼1楼西侧卫生间2',
        //     name: 'JY10202310000005Y',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //   },
        //   {type:'unit'},
        //   {
        //     location: '生活污水处理站',
        //     name: 'JY10202310000001Y',
        //     temp: '0',
        //     pressure: '0',
        //     standardFlow: '0',
        //     workFlow: '0',
        //   },
        //   {
        //     location: '26#大门口东侧卫生间',
        //     name: 'JY10202310000012Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '26#大门口西侧卫生间',
        //     name: 'JY10202310000011Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '消防水池顶部东侧1',
        //     name: 'JY10202310004032Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '消防水池顶部东侧2',
        //     name: 'JY10202310000003Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '消防水池顶部西侧1',
        //     name: 'JY10202310004031Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '消防水池顶部西侧2',
        //     name: 'JY10202310004033Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
          
        //   {
        //     location: '九层办公楼西北侧绿化带给水井内',
        //     name: 'JY10202310004035Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {type:'unit'},
        //   {
        //     location: '生产服务楼西北侧绿化带给水井内',
        //     name: 'JY10202310004025Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '经三路纬二路西北侧绿化带给水井内',
        //     name: 'JY10202310004023Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '洗车平台南侧围网外绿化带给水井内',
        //     name: 'xxx',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '智慧楼西南角绿化带给水井内',
        //     name: 'JY10202310000022Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '智慧楼一楼东侧供水箱处1',
        //     name: 'JY10202310000024Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   }
        //   ,
        //   {
        //     location: '智慧楼一楼东侧供水箱处2',
        //     name: '2021060042',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '生产服务楼1楼泵房',
        //     name: '2021060019',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '海关平台',
        //     name: 'JY10202310000008Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {type:'unit'},
        //   {
        //     location: '1#变电所',
        //     name: 'JY10202310000015Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '2#变电所',
        //     name: 'JY10202310000016Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '集装箱卡口西',
        //     name: 'JY10202310000013Y',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   },
        //   {
        //     location: '集装箱海港卡口',
        //     name: 'xx',
        //     temp: '20.7',
        //     pressure: '177.8',
        //     standardFlow: '227',
        //     workFlow: '0.00',
        //   }
        // ]
      }
    },
    mounted() {
      this.getData();
      let $this = this;
      //厂区列表
      getFactoryList().then(function (response) {
        if(response.status === 200){
          $this.formInline.factory = response.data.data_list;
          $this.formInline.factoryId = $this.formInline.factory[0].id;
        }else{
          $this.$message.error(response.msg);
        }
      });

    },
    methods: {
      getData: function () {
        let $this = this;

        //处理数据
        let lineNo=1;
        let arr =[];
        $this.loadLock = true;
        return this.$post('php', 'WaterMonitor/get_jzx_data').then(function (json) {
          $this.loadLock = false;
          if(json.status === 200){
            $this.listData = json.data.data_list
          }
        });

      
      },
      onSubmit: function () {

      }
    }
  }
</script>

<style scoped lang="scss">
.backurl {
  width: 150px;
}
  .gas-monitor-wrap {
    ul{
      padding: 0;
    }
    .meter-warp{
      margin: 30px 0;
      .meter-row{
        .meter-item{
          width: 250px;
          display: inline-block;
          border-top: 2px solid #376cf2;
          margin-top: 10px;

          .top{
            text-align: center;
            .vertical-line{
              border-left: 2px solid #376cf2;
              display: block;
              height: 50px;
              position: relative;
              left: 50%;
              margin: 0 auto;
            }
            .iconfont{
              width: 40px;
              height: 40px;
              display: inline-block;
              border: 1px solid #376cf2;
              border-radius: 50%;
              font-size: 26px;
              color: $positive;
            }
          }

          .bottom{
            // margin-top: -245px;
          }

          .meter-val-item{
            text-align: center;
            color: $light;
            line-height: 35px;
            &.grTxt{
              // color: $normal;
            }

            &.grDesc {
              color: $normal;
            }

            &.descText{
              // color: #000;
            }

            &:nth-child(odd){
            // background-color: $stable;
          }

          }

          &.unit{
            border: none;
            .meter-val-item{
              text-align: right;
            }
          }
          &.block-line{
            border-right: 2px solid #376cf2;
          }
        }
      }
    }

  }

</style>
