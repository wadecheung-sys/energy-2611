<template>
  <div class="energy-info-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <el-row class="line-box" :gutter="5">
      <el-col :xs="8" :md="8">

        <div class="box-item">
            <p class="box-title">公司概况——{{ naming}}
              <el-select v-model="currentId" placeholder="请选择" @change="onChangeProject">
                <el-option
                  v-for="item in projectOptions"
                  :key="item.id"
                  :label="item.factory_name"
                  :value="item.id">
                </el-option>
              </el-select>
            </p>
            <ul class="base-info-list">
              <li class="base-info-item" v-for="item in infoItem">
                <div class="img-box">
                  <img :src="item.image" alt="" >
                </div>

                <p class="name">{{item.string }}</p>
                <h4>{{item.num}}{{item.value}}</h4>
              </li>
            </ul>
        </div>

      </el-col>
      <el-col :xs="8" :md="8">
        <div class="box-item">
            <p class="box-ltitle">
              <el-select v-model="text" placeholder="请选择" @change="getValue">
                <el-option
                  v-for="item in optionss"
                  :key="item.category_id"
                  :label="item.text"
                  :value="item.category_id">
                </el-option>
              </el-select>
            </p>
            <p class="box-title">
              <el-date-picker
                v-model="dateValue"
                type="month"
                value-format="yyyy-MM"
                :picker-options="pickerOptions"
                placeholder="选择日期" @change="onChangeProject">
              </el-date-picker>
            </p>

            <div class="table-content" style="margin-top:47px;">
              <el-table
                :data="tableData"
                border>
                <el-table-column
                  prop="type"
                  label="分类">
                </el-table-column>
                <el-table-column
                  prop="curMonth"
                  label="月度能耗">
                </el-table-column>
                <el-table-column
                  prop="curYear"
                  label="年度能耗">
                </el-table-column>
                <el-table-column
                  prop="unit"
                  label="单位">
                </el-table-column>
              </el-table>
            </div>
        </div>
      </el-col>
      <el-col :xs="8" :md="8">
        <div class="box-item">
            <div class="box-title">分类用能占比
              <div class="tool-box">
                <el-button type="reverse" @click="energyInfoDownLoad({title:'分类用能占比',selector:'#category-pie-chart'})">
                  下载
                </el-button>
                <el-button type="reverse" @click="energyInfoPrint({title:'分类用能占比',selector:'#category-pie-chart'})">打印
                </el-button>
              </div>
            </div>
            <div class="pie-chart-note"><span>*</span>该占比统一为标准煤转换计算</div>
            <div class="category-pie-chart" id="category-pie-chart">

            </div>
        </div>
      </el-col>
    </el-row>
    <el-row class="line-box box-bottom">
      <el-col :xs="24" :md="24">
        <div class="box-item">
            <div class="box-title">能耗曲线</div>
            <div class="line_switch_wrap">
              <ul class='line_option_wrap'>
                <li class="clear" :typename="item.value" v-for="item in energyType" @click="changeEnergyType(item)">
                  <div class="icon_wrap" :class="{'active':item.ischecked}">
                    <i class="iconfont" v-html="item.icon"></i>
                  </div>
                  <span class="left">{{item.name}}</span>
                </li>
              </ul>
            </div>
            <div class="tool-box">
              <el-button type="reverse" @click="energyInfoDownLoad({title:'能耗曲线',selector:'#line-chart-box'})">下载
              </el-button>
              <el-button type="reverse" @click="energyInfoPrint({title:'能耗曲线',selector:'#line-chart-box'})">打印
              </el-button>
            </div>
            <div class="y-unit">({{selectedElecRoomOptions}})</div>
            <div id="line-chart-box" class="line-chart-box"></div>
        </div>
      </el-col>
    </el-row>

  </div>
</template>
<script>
  import {getLastDay,getNowFormatDate} from '../../utils/tools'
  import gradientBox from '../../components/gradientBox'

  import buildIcon from '@/assets/images/energyInfo/building.png'
  import acreageIcon from '@/assets/images/energyInfo/acreage.png'
  import elechomeIcon from '@/assets/images/energyInfo/elec-home.png'
  import machineIcon from '@/assets/images/energyInfo/machine.png'
  import gas from '@/assets/images/energyInfo/gas.png'
  import elecmeterIcon from '@/assets/images/energyInfo/elec-meter.png'
  import watermeterIcon from '@/assets/images/energyInfo/water-meter.png'
  import gasmeterIcon from '@/assets/images/energyInfo/gas-meter.png'


  export default {
    name: 'energyInfo',
    components: {
      gradientBox
    },
    data() {
      return {
        options: [{
          category_id: 0,
          text: '全部'
        }],
        optionss:[],
        text: '全部',
        category_id:0,
        loadLock: false,//整个页loading动画锁
        currentId: 0,//当前选中厂区
        currentName: '',
        dateValue: getNowFormatDate(),//当前选中的日期
        pickerOptions: {
          disabledDate: (time) => {
            if (this.dateValue != "") {
              return time.getTime() > new Date(getNowFormatDate()).getTime();
            }
          }
        },
        tableData: [],
        projectOptions: [],
        selectedProject: '',
        selectedElecRoomOptions: 'kWh',
        infoItem: [
          {
            name: '公司数量',
            num: '22',
            unit: '个',
            imgUrl: buildIcon
          },
          {
            name: '面积',
            num: '90',
            unit: '平方公里',
            imgUrl: acreageIcon
          },
          {
            name: '拖轮',
            num: '17',
            unit: '艘',
            imgUrl: elechomeIcon
          },
          {
            name: '门机',
            num: '91',
            unit: '台',
            imgUrl: machineIcon
          },
          {
            name: '岸桥',
            num: '22',
            unit: '台',
            imgUrl: gas
          },
          {
            name: '电表数量',
            num: '2630',
            unit: '个',
            imgUrl: elecmeterIcon
          },
          {
            name: '水表数量',
            num: '204',
            unit: '个',
            imgUrl: watermeterIcon
          },
          {
            name: '燃气表数量',
            num: '2',
            unit: '个',
            imgUrl: gasmeterIcon
          }
        ],
        energyType: [
          {name: '电', icon: '&#xe617;', value: 'elec', ischecked: true},
          {name: '水', icon: '&#xe627;', value: 'water', ischecked: false},
          // {name: '气', icon: '&#xe607;', value: 'gas', ischecked: false},
          {name: '油', icon: '&#xe629;', value: 'oil', ischecked: false},
        ],
        currentEnergyType: 'elec',
      }
    },
    watch: {
      //监听相同路由下参数变化的时候，从而实现异步刷新
      '$route'(to, from) {
        let curUrl = to.path;
        if (curUrl === '/energyInfo') {
          //当前选中id
          this.loadLock = true;
          this.init(this.currentEnergyType);
        }

      },
    },
    mounted() {
      //当前选中id
      this.loadLock = true;
      this.init(this.currentEnergyType);
    },
    methods: {
      init: function (type) {
        var $this = this;
        this.$post('php', 'synthesize_energy_3d/get_energy_info', this.getCondition()).then((response) => {
          $this.loadLock = false;
          $this.renderCategoryPieChart(response.data);
          $this.renderCategoryLineChart(response.data.broken_line, type);
          $this.renderTable(response.data);
          $this.currentName = response.data.selected_area_category_name;
          $this.infoItem= response.data.company_profile
          $this.infoItem.forEach((item)=>{
              // 后端返回的是带 s1 目录的相对路径时才拼接接口根地址；已是本地/完整地址的图片原样使用
              if (typeof item.image === 'string' && item.image.indexOf('s1') > -1 && !/^https?:|^\/?static\/|^data:/.test(item.image)) {
                item.image = $this.phpRootUrl + item.image.split('s1')[1]
              }
            }
          )
          console.log($this.infoItem)

          let project_factorys = response.data.project_factorys;
          $this.projectOptions=[]
          for (let item in project_factorys) {
           $this.projectOptions.push({
             id:Number(project_factorys[item].id),
             factory_name:project_factorys[item].factory_name
           })
          }
          if(this.optionss.length==0){
            $this.optionss = $this.options.concat(response.data.elec_category_tree_datas.category_tree)
          }

          $this.currentId = response.data.selected_area_category_id;

          // $this.infoItem[0].num = this.fomatStrToNumber(response.data.build_num);
          // $this.infoItem[1].num = this.fomatStrToNumber(response.data.build_acreage);
          // $this.infoItem[2].num = this.fomatStrToNumber(response.data.elec_transformerroom);
          // $this.infoItem[3].num = this.fomatStrToNumber(response.data.water_transformerroom);
          // $this.infoItem[4].num = this.fomatStrToNumber(response.data.gas_transformerroom);
          // $this.infoItem[5].num = this.fomatStrToNumber(response.data.elec_meter_num);
          // $this.infoItem[6].num = this.fomatStrToNumber(response.data.water_meter_num);
          // $this.infoItem[7].num = this.fomatStrToNumber(response.data.gas_meter_num);
        }, err => {
          $this.loadLock = false;
        })
      },
      getValue: function(v){
        this.category_id = v;
        this.init(this.currentEnergyType);
      },
      onChangeProject: function () {
        this.init(this.currentEnergyType);
      },
      energyInfoPrint: function (option) {
        this.printHtml({'htmlTitle': option.title, 'selector': option.selector, 'type': 'canvas',bgColor:'#000'});
      },
      energyInfoDownLoad: function (option) {
        this.getPdf({'htmlTitle': option.title, 'selector': option.selector,bgColor:'#000'});
      },
      changeEnergyType(item) {
        this.energyType.forEach(function (i, index) {
          i.ischecked = false;
        })
        item.ischecked = !item.ischecked;
        this.currentEnergyType = item.value;
        this.init(this.currentEnergyType);
      },
      getCondition: function () {
        var result = {};
        result.factory_id = this.currentId;
        result.date_to = this.dateValue;
        result.category_id = this.category_id;
        return result;
      },
      renderTable: function (data) {
        this.tableData = [];
        for (let index in data.all_type_energy_sum_list) {
          var obj = {};
          if (index !== 'title') {
            obj.type = data.all_type_energy_sum_list[index][0];
            obj.curMonth = data.all_type_energy_sum_list[index][1];
            obj.curYear = data.all_type_energy_sum_list[index][2];
            obj.unit = data.all_type_energy_sum_list[index][3];
            this.tableData.push(obj);
          }

        }
      },
      renderCategoryPieChart: function (data) {
        let pieContainer = this.$echarts.init(document.getElementById('category-pie-chart'));

        //格式化数据
        var result = [];
        for (let item in data.all_type_energy_year_sum) {
          result.push(data.all_type_energy_year_sum[item]);
        }

        let option = {
          tooltip: {
            trigger: 'item',
            formatter: "{b} : {c} ({d}%)"
          },
          grid: {
            x: 70,
            y: 70,
            x2: 320,
            y2: 50
          },
          color: ['#ef7184', '#db96fb', '#84cbfc', '#fac074', '#79a0fd', '#3374f6', '#ff9374', '#85d1c1'],
          series: [
            {
              type: 'pie',
              radius: ['50%', '70%'],
//              selectedMode: 'multiple',
              label: {
                normal: {
                  formatter: '{b}：{d}%',
                  borderRadius: 4,
                  rich: {
                    a: {
                      color: '#999',
                      lineHeight: 22,
                      align: 'center'
                    },
                    b: {
                      fontSize: 16,
                      lineHeight: 33
                    },
                    per: {
                      color: '#eee',
                      backgroundColor: '#334455',
                      padding: [2, 4],
                      borderRadius: 2
                    }
                  }
                }
              },
              labelLine: {
//                normal: {
//                  lineStyle: {
//                    color: 'rgba(255, 255, 255, 0.3)'
//                  },
//                  smooth: 0.2,
//                  length: this.standSize / 50,
//                  length2: this.standSize / 100,
//                }
                show: true,
              },
              avoidLabelOverlap: true,
              data: result,
              itemStyle: {
                emphasis: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: 'rgba(0, 0, 0, 0.5)'
                }
              }
            }
          ]
        };
        pieContainer.setOption(option);
      },
      renderCategoryLineChart: function (data, type) {
        let lineChart = this.$echarts.init(document.getElementById('line-chart-box'));
        this.selectedElecRoomOptions = data[type].operation_data_day_data_unit;

        //格式化x轴单位
        if(type=='gas'||type=='oil'){
          data.title=[];
          data.month_title.forEach(function (item, i) {
          data.title[i] = item + "" + data.month_title_time_unit;
          data.seriesNamePre='前年'
          data.seriesNameCur='当年'
        })
        }else{
          data.title.forEach(function (item, i) {
          data.title[i] = item + "" + data.title_time_unit;
          data.seriesNamePre='前月'
          data.seriesNameCur='当月'
        })
        }

        let option = {
          // Make gradient line here
          legend: {
            orient: 'horizontal',
            //x: 'right',
            right: "210",
            icon: "circle",
            textStyle: {//图例文字的样式
              color: '#fff',
            }
          },
          title: [{
            left: '',
            text: ''
          }],
          tooltip: {
            trigger: 'axis'
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: data.title,
            axisLabel: {
              textStyle: {
                color: '#fff'
              }
            }
          },
          grid: {
            x: 30,
            y: 36,
            left:'2%',
            right:'2%',
            bottom:'15%',
            containLabel:true
          },
          yAxis: {
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              textStyle: {
                color: '#ccc'
              }
            },
          },
          series: [
            {
            name: data.seriesNamePre,
            type: 'line',
            symbolSize: 8,
            symbol: "circle",
            smooth: true,
            itemStyle: {
              normal: {
                color: '#ef7184'
              }
            },
            data: data[type].before
          }, {
            name: data.seriesNameCur,
            type: 'line',
            symbolSize: 8,
            smooth: true,
            symbol: "circle",
            itemStyle: {
              normal: {
                color: '#39DCDE'
              }
            },
            data: data[type].current
          }
          ]
        };
        lineChart.setOption(option);
      },
      fomatStrToNumber: function (str) {
        return str ? str : 0;
      }
    },
    computed: {
      naming: function () {
        let id = this.currentId, projects = this.projectOptions;
        let name = '';

        for (let item in projects) {
          if (projects[item].id == id) {
            name = projects[item].factory_name;
          }
        }
        return name;
      },

    }
  }
</script>
<style scoped lang="scss">
  .energy-info-warp {
    .line-box {

      .el-col {

        .box-item {
          background-color: $stable;
          padding: $box-inner-gap;

          .box-title {
            div {
              float: right;
              width: 178px;
              padding-right: 10px;
              top: -7px;
            }
          }
          .box-ltitle {
            div {
              float: left;
              width: 178px;
              padding-right: 10px;
              top: -7px;
            }
          }

          .pie-chart-note {
            position: absolute;
            left: 23px;
            top: 45px;
            color: #999;
            z-index: 999;
            span {
              color: #FD6D90;
            }
          }

          .tool-box {
            z-index: 999;
          }
          .line_option_wrap {
            display: inline-block;
            li {
              display: inline-block;
              cursor: pointer;
              vertical-align: middle;
              & > .icon_wrap {
                width: 32px;
                height: 32px;
                border-radius: 5px;
                background: #091425;
                display: table;
                text-align: center;
                float: left;
                margin-right: 10px;
              }

              & > span {
                color: white;
                height: 32px;
                line-height: 32px;
                margin-right: 25px;
              }
              & > .active {
                background: #ff9374;
              }
            }
            .iconfont {
              color: white !important;
              display: table-cell;
              vertical-align: middle;
            }
          }

          .unit_des {
            color: white;
            line-height: 32px;
            margin-right: 25px;
            display: inline-block;
            margin-bottom: 0;
          }

          .base-info-list {
            padding-left: 0;
            padding-top: 34px;
            margin: 0;
            width: 100%;
            overflow: hidden;
            .base-info-item {
              height: 113px;
              display: inline-block;
              float: left;
              width: 25%;
              color: $light;
              font-size: 14px;

              .img-box {
                width: 35px;
                height: 35px;
                margin: 0 auto;
                img {
                  height: 100%;
                }
              }
              .name {
                margin: 5px 0;
                text-align: center;
              }

              h4 {
                margin: 0;
                font-weight: 300;
                text-align: center;
              }
            }
          }

          .table-content {
            height: 260px;
          }

          .category-pie-chart {
            height: 287px;
          }

          .line_switch_wrap {
            margin-top: 20px;
            text-align: center;
          }
          .line-chart-box {
            height: 350px;
          }
        }

        .y-unit {
          position: absolute;
          top: 88px;
          left: 8px;
          color: #fff;
          z-index: 999;
        }

      }
      &.box-bottom {
        position: relative;
        margin-top: $box-outer-gap;


        .tool-box {
          position: absolute;
          right: 30px;
          top: 80px;
        }
      }
    }
  }
</style>
