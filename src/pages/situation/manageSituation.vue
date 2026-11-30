<template>
  <div class="energy-info-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
       <el-row class="line-box box-top" :gutter="5">
      <el-col :xs="24" :md="24">
        
                  <div class="box-item">
                    <el-form label-width="70px" label-position="left" :inline="true" :model="formInline" class="demo-form-inline">
            <el-form-item label="单位名称">
              <el-select v-model="text" placeholder="请选择" @change="getValue">
                <el-option
                  v-for="item in optionss"
                  :key="item.category_id"
                  :label="item.text"
                  :value="item.category_id">
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="选择年份">
              <el-date-picker
                v-model="dateValue"
                type="month"
                value-format="yyyy-MM"
                :picker-options="pickerOptions"
                placeholder="选择日期" @change="onChangeProject">
              </el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-button type="primary">查询</el-button>
            </el-form-item>
          </el-form>
            </div>

      </el-col>
    </el-row>
    <el-row class="line-box" :gutter="5">
      <el-col :xs="8" :md="8">
        <div class="box-item">
        <div class="content-box" style="height:268px">
           <div class="imgWrap">
              <el-row>
                <el-col :span="24">
                  <img :src="require('@/assets/images/font277.png')" alt="">
                </el-col>
              </el-row>
            </div>

            <div class="consume">
              
              <el-row :gutter="20">
                <el-col :span="12" >
                  <div class="consumeItem" >
                    <p>年总耗电</p>
                    <p class="blueclo">{{energyData.ep_year_total_sum}}万Kwh</p>
                    <p>环比: {{energyData.ep_chain_ratio}}% <i class="el-icon-top red"></i></p>
                  </div>
                </el-col>
                <el-col :span="12" >
                  <div class="consumeItem" >
                    <p>年总耗水</p>
                    <p class="blueclo">{{energyData.qf_year_total_sum}}t</p>
                    <p>环比: {{energyData.qf_chain_ratio}}%<i class="el-icon-bottom blueclo"></i></p>
                  </div>
                </el-col>
              </el-row>
            </div>
            <div class="consume">
              <el-row :gutter="20">
                
                <el-col :span="12">
                  <div class="consumeItem"  >
                    <p>年总耗油</p>
                    <p class="blueclo">{{energyData.oil_year_total_sum}}L</p>
                    <p>环比: {{energyData.oil_chain_ratio}}% <i class="el-icon-top red"></i></p>
                  </div>
                </el-col>
                <el-col :span="12" >
                  <div class="consumeItem"   >
                    <p>年总耗气</p>
                    <p class="blueclo">{{energyData.gqf_year_total_sum}}m³</p>
                    <p>环比: {{energyData.gqf_chain_ratio}}%<i class="el-icon-bottom blueclo"></i></p>
                  </div>
                </el-col>
              </el-row>
            </div>
            </div>
        </div>

      </el-col>
      <el-col :xs="8" :md="8">
        <div class="box-item">
            <div class="content-box" style="height:268px">
              <div class="imgWrap">
                <el-row>
                  <el-col :span="24">
                    <img :src="require('@/assets/images/imgs1.png')" alt="">
                  </el-col>
                </el-row>
              </div>
              <div class="cakeShape">
                <el-row>
                  <el-col :span="24">
                    <linegraph class='chart' :id="'cakeShape'" :data="option" style="width: 100%;height:200px;"></linegraph>
                    <!-- <div id="cakeShape" ></div> -->
                  </el-col>
                </el-row>
              </div>
            </div>
        </div>
      </el-col>
      <el-col :xs="8" :md="8">
        <div class="box-item">
            <div class="content-box" style="height:268px">
              <div class="imgWrap">
                <el-row>
                  <el-col :span="24">
                    <img :src="require('@/assets/images/imgs2.png')" alt="">
                  </el-col>
                </el-row>
              </div>
              <div class="cakeShape">
                <el-row>
                  <el-col :span="24">
                    <div class='wrapper'>
                      <div class="inner">
                        <div class='chart' id="chart"></div>
                        <div class="btm">
                          <p>计划值：<span>20000Kwh</span></p>
                          <p>实际值：<span>13200Kwh</span></p>
                        </div>
                      </div>
                    </div>
                  </el-col>
                </el-row>
              </div>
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
// import echartsLiquidfill from 'echarts-liquidfill'
  import linegraph from '@/components/linegraph.vue';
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
      linegraph,
      gradientBox
    },
    data() {
      return {
        energyData: '',
        options: [{
          category_id: 0,
          text: '全部'
        }],
        formInline:{
          orgName:'',
          year:''
        },
         option: {
          title: {
            text: '公司年能耗占比',
            x: '60%',
            y: '18%',
            textStyle: {
              fontFamily: 'Arial, Verdana, sans...',
              fontSize: 12,
              fontStyle: 'normal',
              fontWeight: 'normal',
              color: '#ffffff',
            },
          },
          legend: {
            orient: 'vertical',
            x: '60%',
            y: '30%',
            textStyle: { //图例文字的样式
              color: '#fff',
              fontSize: 16
            },
            itemWidth: 10, // 设置宽度
            itemHeight: 10, // 设置高度
            data: ['水', '电', '气', '油']
          },
          toolbox: {
            show: true,
            feature: {
              mark: {
                show: false
              },
              dataView: {
                show: false,
                readOnly: false
              },
              restore: {
                show: false
              },
              saveAsImage: {
                show: false
              }
            }
          },
          series: [{
            type: 'pie',
            radius: [20, 100],
            center: ['20%', '50%'],
            roseType: 'area',
            itemStyle: {
              borderRadius: 5
            },
            label: {
              show: false
            },
            data: [{
                value: 0,
                name: '水',
                itemStyle: {
                  color: '#1941FA'
                }
              },
              {
                value: 0,
                name: '电',
                itemStyle: {
                  color: '#5C08DB'
                }
              },
              {
                value: 0,
                name: '气',
                itemStyle: {
                  color: '#06B5B6'
                }
              },
              {
                value: 0,
                name: '油',
                itemStyle: {
                  color: '#EAA640'
                }
              }
            ]
          }]
        },
        optionss:[],
        text: '全部',
        category_id:0,
        loadLock: false,//整个页loading动画锁
        currentId: this.$route.params.id,//当前选中厂区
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
            unit: '万平方公里',
            imgUrl: acreageIcon
          },
          {
            name: '拖轮',
            num: '17',
            unit: '个',
            imgUrl: elechomeIcon
          },
          {
            name: '门机',
            num: '9',
            unit: '个',
            imgUrl: machineIcon
          },
          {
            name: '岸桥',
            num: '22',
            unit: '个',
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
          {name: '气', icon: '&#xe607;', value: 'gas', ischecked: false},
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
          this.currentId = this.$route.query.id;
          this.loadLock = true;
          this.init(this.currentEnergyType);
        }

      },
    },
    mounted() {
      //当前选中id
      this.currentId = this.$route.query.id;
      this.loadLock = true;
      this.init(this.currentEnergyType);
      this.initFn()
      this.waterPolo();
    },
    methods: {
      init: function (type) {
        var $this = this;
        this.$post('php', 'synthesize_energy_3d/get_energy_info', this.getCondition()).then((response) => {
          $this.loadLock = false;
          // $this.renderCategoryPieChart(response.data);
          $this.renderCategoryLineChart(response.data.broken_line, type);
          $this.renderTable(response.data);
          $this.currentName = response.data.selected_area_category_name;
          $this.projectOptions = response.data.project_factorys;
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
      initFn() {
        let $this = this,
          param = {};
        $this.$post('php', 'Tsg_company_trend/index', param)
          .then((response) => {
            $this.energyData = response.data;
            this.energyLineData=response.data;
            let datas = response.data.energy_data; //公司能耗占比
            console.log(datas.data.water)
            let optionData=$this.option.series[0].data
            optionData[0].value = datas.rate.water ? datas.rate.water : 0;
            optionData[1].value = datas.rate.elec ? datas.rate.elec : 0;
            optionData[2].value = datas.rate.gas ? datas.rate.gas : 0;
            optionData[3].value = datas.rate.oil ? datas.rate.oil : 0;
            $this.$emit('data', $this.option);
            let datas1 = response.data.ep_month_echart;
            console.log("datas1===>",datas1);
            $this.consumePower = response.data.ep_month_echart;
            $this.$emit('data', $this.option1);
			      $this.$forceUpdate();
          })
      },
      getValue: function(v){
        console.log(v)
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
      waterPolo() {
        debugger
        // alert(11)
        // 基于准备好的dom，初始化echarts实例
        let chart = this.$echarts.init(document.getElementById('chart'))
        // 监听屏幕变化自动缩放图表
        window.addEventListener('resize', function() {
          chart.resize()
        })
        // 绘制图表
        chart.setOption({
          // 提示框组件
          tooltip: {
            trigger: 'item', // 触发类型, 数据项图形触发，主要在散点图，饼图等无类目轴的图表中使用。
            textStyle: {
              color: '#fff' // 文字颜色
            },
            // 提示框浮层内容格式器，支持字符串模板和回调函数两种形式
            // 水球图: {a}（系列名称），{b}（无），{c}（数值）
            // 使用函数模板   传入的数据值 -> value: number|Array,
            formatter: function(value) {
              return value.seriesName + ': ' + value.data * 100 + '%'
            }
          },
          series: [{
            type: 'liquidFill',
            name: '电能考核', // 系列名称，用于tooltip的显示，legend 的图例筛选
            radius: '75%', // 水球图的半径
            center: ['45%', '38%'], // 水球图的中心（圆心）坐标，数组的第一项是横坐标，第二项是纵坐标
            // 水填充图的形状 circle 默认圆形  rect 圆角矩形  triangle 三角形
            // diamond 菱形  pin 水滴状 arrow 箭头状  还可以是svg的path
            shape: 'circle',
            phase: 0, // 波的相位弧度 不设置  默认自动
            direction: 'right', // 波浪移动的速度  两个参数  left 从右往左 right 从左往右
            outline: {
              show: true,
              borderDistance: 0, // 边框线与图表的距离 数字
              itemStyle: {
                opacity: 1, // 边框的透明度   默认为 1
                borderWidth: 1, // 边框的宽度
                shadowBlur: 1, // 边框的阴影范围 一旦设置了内外都有阴影
                shadowColor: '#fff', // 边框的阴影颜色,
                borderColor: '#41dcd8' // 边框颜色
              }
            },
            // 图形样式
            itemStyle: {
              color: '#02BDE4', // 水球显示的背景颜色
              opacity: 0.8, // 波浪的透明度
              shadowBlur: 10 // 波浪的阴影范围
            },
            backgroundStyle: {
              color: '#20314F', // 水球未到的背景颜色
              opacity: 0.6
            },
            // 图形的高亮样式
            emphasis: {
              itemStyle: {
                opacity: 0.8 // 鼠标经过波浪颜色的透明度
              }
            },
            // 图形上的文本标签
            label: {
              fontSize: 45,
              fontWeight: 400,
              color: '#fff'
            },
            data: [0.62] // 系列中的数据内容数组
          }]
        })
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
          data.seriesNamePre='去年'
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
          if (projects[item].id === id) {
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
      .content-box {
        
          // background-image: url('../../assets/images/newMenu/situation/bar_bg_left.png');
          background-size: cover;
          background-position: center;
          height: 478px;
          padding: 13px;
          .consume {
            margin-top: 10px;
            padding-left: 10px;

            .consumeItem {
              font-size: 14px;
              height: 90px;
              background: #090F23;
              color: #FFFFFF;
              padding: 8px 0;
              line-height: 25px;

              p {
                margin: 0;
                text-align: center;
              }
            }
          }
            .wrapper {
    width: 100%;
  }

  .wrapper .inner .chart {
    width: 50%;
    height: 200px;
    margin-top: 10px;
  }

  .wrapper .inner {
    display: flex;
    color: #FFFFFF;

    .btm {
      padding: 40px 40px;
      font-size: 14px;

      span {
        color: #0D9DC2;
      }
    }
  }
        }
       .imgWrap {
        width: 100%;
        height: 4.1%;
        padding: 10px 0;
        margin-bottom: 25px;

        img {
          width: 100%;
          height: 100%;
        }
      }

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
          .red {
                   color: #FF2F00;
                 }

                 .blueclo {
                   color: #52CEFE;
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
      &.box-top {
        position: relative;
        margin-bottom: $box-outer-gap;


        .tool-box {
          position: absolute;
          right: 30px;
          top: 80px;
        }
      }
    }
  }
</style>
