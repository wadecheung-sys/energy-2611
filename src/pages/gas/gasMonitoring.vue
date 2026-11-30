<template>
  <div class="gas-monitor-wrap clear" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域：">
          <el-select v-model="formInline.factoryId" placeholder="请选择">
            <el-option v-for="item in formInline.factory" :key="item.id" :value="item.id" :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="调压站：">
          <el-select v-model="formInline.transformerroomId" placeholder="请选择" clearable>
            <el-option v-for="item in formInline.transformerroom" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="meter-warp">
      <div class="meter-row">
        <div class="meter-item unit" v-if="data.type === 'unit'" v-for="data,$index in mockData">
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
            <i class="iconfont">&#xe607;</i>
          </div>
          <div class="bottom">
            <ul>
              <li class="meter-val-item">{{data.name}}</li>
              <li class="meter-val-item">{{data.location}}</li>
              <li class="meter-val-item grTxt">{{data.temp}}</li>
              <li class="meter-val-item grTxt">{{data.pressure}}</li>
              <li class="meter-val-item grTxt">{{data.standardFlow}}</li>
              <li class="meter-val-item grTxt">{{data.workFlow}}</li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
  import {getSession,getFactoryList} from '@/utils/tools'

  export default {
    name: 'gasMonitoring',
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        meterColNo: 3,//一行展示几列
        unitParams: ['仪表名称', '仪表位置', '温度', '标况压力', '标况瞬时流量', '工况瞬时流量'],
        areaList: [],
        stationList: [],
        formInline: {
          factory: [],
          transformerroom:[{name:"一号调压站",id:'1'}],
          factoryId: '',
          transformerroomId: '1'
        },
        listData: {},
        mockData: [
          {type:'unit'},
          {
            name: '东耐北1',
            location: '一层',
            temp: '19.28',
            pressure: '77.3',
            standardFlow: '106',
            workFlow: '0.00',
          },
          {
            name: '东耐南2',
            location: '二层',
            temp: '21.89',
            pressure: '76.9',
            standardFlow: '0',
            workFlow: '0.00',
          },
          {
            name: '世通西超声波4',
            location: '三层',
            temp: '15.8',
            pressure: '0',
            standardFlow: '34.6',
            workFlow: '0.00',
          },
          {
            name: '福源耐火西2',
            location: '四层',
            temp: '24.8',
            pressure: '166.89',
            standardFlow: '111',
            workFlow: '9033.59',
          },
          {
            name: '红阳高温材料东',
            location: '五层',
            temp: '19',
            pressure: '78.60',
            standardFlow: '25',
            workFlow: '0.00',
          },
          {
            name: '汇通油脂北1',
            location: '六层',
            temp: '26.67',
            pressure: '12.9',
            standardFlow: '0.30',
            workFlow: '0.00',
          },{
            name: '汇通油脂南2',
            location: '七层',
            temp: '31.2',
            pressure: '12.5',
            standardFlow: '0',
            workFlow: '0.00',
            //blockLine:true,
          },
          {type:'unit'},
          {
            name: '精细化工南',
            location: '八层',
            temp: '20.7',
            pressure: '177.8',
            standardFlow: '227',
            workFlow: '0.00',
          }
        ]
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
        $this.mockData.forEach(function (item, index) {

          if(index === 0){
            arr.push({type:'unit'})
          }
          if ((index + 1) % $this.meterColNo === 0) {
            $this.listData[lineNo]=arr;
            arr = [];
            arr.push({type : 'unit'});

            arr.push(item);

          } else {
            arr.push(item);
          }
        })
      },
      onSubmit: function () {

      }
    }
  }
</script>

<style scoped lang="scss">
  .gas-monitor-wrap {
    ul{
      padding: 0;
    }
    .meter-warp{
      margin: 30px 0;
      .meter-row{
        .meter-item{
          width: 200px;
          display: inline-block;
          border-top: 2px solid $warn;
          margin-top: 10px;

          .top{
            text-align: center;
            .vertical-line{
              border-left: 2px solid $warn;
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
            margin-top: 10px;
          }

          .meter-val-item{
            text-align: center;
            color: $light;
            line-height: 30px;
            &.grTxt{
              color: $normal;
            }

            &:nth-child(odd){
            background-color: $stable;
          }

          }

          &.unit{
            border: none;
            .meter-val-item{
              text-align: right;
            }
          }
          &.block-line{
            border-right: 2px solid #fff100;
          }
        }
      }
    }

  }

</style>
