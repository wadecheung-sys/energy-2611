<template>
  <div class="collection-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <!--地图：港区影像（离线卫星瓦片）；「平面布置图」为可切换的另一视图-->
    <div id="map" v-show="!showPlan">
      <v-map :factorys="projectFactory"></v-map>
    </div>
    <div class="count-line">
      <div class="safeDays_wrap">
        安全运行<span class='safeDays'> {{runDay}} 天</span>
      </div>

      <div class="powerConsume_wrap">
        总能耗：
        <span class="power_num">{{totalDay}} tce</span>
      </div>
      <span class="map-switch" :title="showPlan ? '切换为港区影像地图' : '切换为平面布置图'" @click="showPlan = !showPlan">{{ showPlan ? '港区影像' : '平面布置图' }}</span>
    </div>

    <!--左侧图表-->

    <div class="chart-box water-chart-box" :class="switchPanel.water.show?'left2hidden':'left2show'">
      <div class="box-title">水量占比<span class="right">单位：(%)</span></div>
      <div id="water-chart">
        <div class="left month-water-chart" id="month-water-chart"></div>
        <div class="right area-water-chart" id="area-water-chart"></div>
      </div>
      <div class="card-tab move2left" @click="onClickSwitch('water')">{{switchPanel.water.text}}</div>

    </div>
    <!--{{energyTableHeaderVal}}-->

    <!--<ul>-->
    <!--<li v-for="(item,$index) in rankData" >-->
    <!--prop:{{energyTableHeaderKey[$index]}}-->
    <!--label:{{energyTableHeaderVal[$index]}}-->
    <!--index:{{$index}}-->
    <!--</li>-->
    <!--</ul>-->

    <div class="chart-box rank-chart-box" :class="switchPanel.rank.show?'left2show':'left2hidden'">
      <div id="elec-ranking-chart">
        <el-carousel trigger="click" :interval="30000">
          <el-carousel-item key="elec">
            <p class='map_box_name alert_name_position'>用能排名</p>
            <el-table
              :data="rankData['elecData']"
              border
              max-height='300'
              style="width: 100%;" v-if="mergeDown">
              <el-table-column
                prop="index"
                label="排序">
              </el-table-column>
              <el-table-column
                prop="area"
                label="区域">
              </el-table-column>
              <el-table-column
                prop="station"
                label="二级单位">
              </el-table-column>
              <el-table-column
                prop="used"
                label="用电量">
              </el-table-column>
              <el-table-column
                prop="totalUsed"
                label="总电量">
              </el-table-column>
            </el-table>
          </el-carousel-item>

          <el-carousel-item key="water">
            <p class='map_box_name alert_name_position'>用户用水排名</p>
            <el-table
              :data="rankData['waterData']"
              border
              max-height='300'
              style="width: 100%;" v-if="mergeDown">
              <el-table-column
                prop="index"
                label="排序">
              </el-table-column>
              <el-table-column
                prop="area"
                label="区域">
              </el-table-column>
              <el-table-column
                prop="station"
                label="水泵房">
              </el-table-column>
              <el-table-column
                prop="used"
                label="用水量(t)">
              </el-table-column>
              <el-table-column
                prop="totalUsed"
                label="总用水(t)">
              </el-table-column>
            </el-table>
          </el-carousel-item>
          <!--<el-carousel-item key="gas">-->
          <!--<p class='map_box_name alert_name_position'>用户用气排名</p>-->
          <!--<el-table-->
          <!--:data="rankData['gasData']"-->
          <!--:span-method="tableSpanMethod"-->
          <!--border-->
          <!--style="width: 100%;margin-top: 40px" v-if="mergeDown">-->
          <!--<el-table-column-->
          <!--prop="index"-->
          <!--label="排序">-->
          <!--</el-table-column>-->
          <!--<el-table-column-->
          <!--prop="area"-->
          <!--label="区域">-->
          <!--</el-table-column>-->
          <!--<el-table-column-->
          <!--prop="station"-->
          <!--label="燃气调压站">-->
          <!--</el-table-column>-->
          <!--<el-table-column-->
          <!--prop="used"-->
          <!--label="用气量(m³)">-->
          <!--</el-table-column>-->
          <!--<el-table-column-->
          <!--prop="totalUsed"-->
          <!--label="总电气(m³)">-->
          <!--</el-table-column>-->
          <!--</el-table>-->
          <!--</el-carousel-item>-->
        </el-carousel>
      </div>
      <div class="card-tab move2left" @click="onClickSwitch('rank')">{{switchPanel.rank.text}}</div>
    </div>
    <!--右侧图表-->
    <div class="chart-box elec-chart-box" :class="switchPanel.elec.show?'right2show':'right2hidden'">
      <div class="box-title">能耗趋势<span class="right">单位：(tce)</span></div>
      <div id="elec-chart">

      </div>
      <div class="card-tab move2right" @click="onClickSwitch('elec')">{{switchPanel.elec.text}}</div>
    </div>

    <!--<div class="chart-box gas-chart-box">-->
    <!--<gradient-box>-->
    <!--<div class="box-title">气能趋势<span class="right">单位：(m³)</span></div>-->
    <!--<div id="gas-chart">-->

    <!--</div>-->
    <!--</gradient-box>-->
    <!--</div>-->

    <!--切换3D首页-->
 <!-- @click='changeIndex' -->
    <div class=" index_toggle" v-show="showPlan">
      <img :src="indexBg" class="bj" alt="">
      <div class="bigMap">
        <template v-for="(item, index) in mapData">
          <div >

<!--            <div class="mapbj">-->
               <!-- <span></span> -->
<!--                 <h3>月能耗实时值</h3>-->
<!--               <span>{{item.text}}：{{item.amount}} tce</span>-->
<!--               <span>电：{{item.elec_amount}} Kwh</span>-->
<!--               <span>水：{{item.water_amount}} m³</span>-->
              <!-- <span>油：{{item.oil_amount}} wh</span>
               <span>气：{{item.gas_amount}} L</span> -->
<!--            </div>-->
            <!-- <p class="mapLaber"><img src="../../assets/images/map01.png" alt=""></p> -->
            <!-- <p class="mapLaber"><img src="../../assets/images/map02.png" alt=""></p> -->
<!--            <span v-if="item.text == '一公司'">-->
<!--                <p class="mapLaber" v-if="item.amount > '0.29'"><img src="../../assets/images/map03.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else-if="item.amount < '0.29'"><img src="../../assets/images/map02.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else><img src="../../assets/images/map01.png" alt=""></p>-->
<!--            </span>-->
<!--            <span v-else-if="item.text == '二公司'">-->
<!--                <p class="mapLaber" v-if="item.amount > '0.43'"><img src="../../assets/images/map03.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else-if="item.amount < '0.43'"><img src="../../assets/images/map02.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else><img src="../../assets/images/map01.png" alt=""></p>-->
<!--            </span>-->
<!--            <span v-else-if="item.text == '三公司'">-->
<!--                <p class="mapLaber" v-if="item.amount > '0.93'"><img src="../../assets/images/map03.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else-if="item.amount < '0.93'"><img src="../../assets/images/map02.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else><img src="../../assets/images/map01.png" alt=""></p>-->
<!--            </span>-->
<!--            <span v-else-if="item.text == '专煤'">-->
<!--                <p class="mapLaber" v-if="item.amount > '1.71'"><img src="../../assets/images/map03.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else-if="item.amount < '1.71'"><img src="../../assets/images/map02.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else><img src="../../assets/images/map01.png" alt=""></p>-->
<!--            </span>-->
<!--            <span v-else-if="item.text == '煤炭'">-->
<!--                <p class="mapLaber" v-if="item.amount > '1.71'"><img src="../../assets/images/map03.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else-if="item.amount < '1.71'"><img src="../../assets/images/map02.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else><img src="../../assets/images/map01.png" alt=""></p>-->
<!--            </span>-->
<!--            <span v-else-if="item.text == '集装箱'">-->
<!--                <p class="mapLaber" v-if="item.amount > '16.5'"><img src="../../assets/images/map03.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else-if="item.amount < '16.5'"><img src="../../assets/images/map02.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else><img src="../../assets/images/map01.png" alt=""></p>-->
<!--            </span>-->

<!--            <span v-else-if="item.text == '矿石'">-->
<!--                <p class="mapLaber" v-if="item.amount > '1.42'"><img src="../../assets/images/map03.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else-if="item.amount < '1.42'"><img src="../../assets/images/map02.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else><img src="../../assets/images/map01.png" alt=""></p>-->
<!--            </span>-->
<!--            <span v-else-if="item.text == '液化'">-->
<!--                <p class="mapLaber" v-if="item.amount > '1.71'"><img src="../../assets/images/map03.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else-if="item.amount < '1.71'"><img src="../../assets/images/map02.png" alt=""></p>-->
<!--                <p class="mapLaber" v-else><img src="../../assets/images/map01.png" alt=""></p>-->
<!--            </span>-->
                         <span style="width:40px" v-for="(item,index) in status_arr" :class="'item'+(index*1+1)" >
                              <p class="mapLaber" v-if="item.status"><img src="../../assets/images/map02.png" alt=""></p>
                              <p class="mapLaber" v-else><img src="../../assets/images/map03.png" alt=""></p>
                          </span>
          </div>
        </template>
      </div>
      <div class="tuli">
           <div class="title">能耗状态概况</div>
           <div v-for="item in info" class="item">
             <span class="text">{{item.name}}</span>
             <span class="text" style="width: 30px;margin:0">{{item.num}}台</span>
           </div>
      </div>
    </div>
  </div>
</template>
<script>
  import vMap from '../../components/map';
  import gradientBox from '../../components/gradientBox';
  import indexBg from '@/assets/images/map1.png';
  // import indexBg from '@/assets/images/three/3d_index1x.png';

  export default {
    name: 'colligationEnergy',
    components: {
      vMap,
      gradientBox
    },
    data () {
      return {
        timer:'',
        mapData: '',
        status_arr:[],
        info:[],
        runDay: 30,
        totalDay: 3000,
        loadLock: false,//整个页loading动画锁
        projectFactory: [],//地图的厂区位置
        indexBg: indexBg,
        showPlan: false, //false = 港区影像地图；true = 平面布置图
        rankData: {
          gasData: [],
          waterData: [],
          elecData: [],
        },

        formatTable: {},
        start: 0,//从第几行开始不同
        mergeDown: false,
        energyTableHeaderKey: ['index', 'area', 'station', 'used', 'totalUsed'],//用能排名表title
        energyTableHeaderVal: {
          gasData: [],
          waterData: [],
          elecData: []
        },
        switchPanel: {
          'water': {warp: 'water-chart-box', show: 1, text: '水量', wellText: '收起'},
          'rank': {warp: 'rank-chart-box', show: 1, text: '收起', wellText: '排名'},
          'elec': {warp: 'elec-chart-box', show: 1, text: '收起', wellText: '电能'}
        },
        ruleTable: {
          gas: {
            'index': [],
            'area': [],
            'totalUsed': []
          },
          water: {
            'index': [],
            'area': [],
            'totalUsed': []
          },
          elec: {
            'index': [],
            'area': [],
            'totalUsed': []
          }
        },
        ruleObj: {
          gas: {
            'index': {},
            'area': {},
            'totalUsed': {}
          },
          water: {
            'index': {},
            'area': {},
            'totalUsed': {}
          },
          elec: {
            'index': {},
            'area': {},
            'totalUsed': {}
          }
        },
        newGasRowRule: {
          gas: {
            'index': [],
            'area': [],
            'totalUsed': []
          },
          water: {
            'index': [],
            'area': [],
            'totalUsed': []
          },
          elec: {
            'index': [],
            'area': [],
            'totalUsed': []
          }
        }
      };
    },
    mounted () {
      this.loadLock = true;
      let $this = this;
      $this.init();
      // this.getData().then(function () {
//        let column = ['index', 'area', 'totalUsed'];
//        $this.jsonUnique($this.rankData.gasData, 'gas');
//        $this.jsonUnique($this.rankData.waterData, 'water');
//        $this.jsonUnique($this.rankData.elecData, 'elec');
//        $this.buildRuleTableData($this.rankData.gasData, 'gas');
//        $this.buildRuleTableData($this.rankData.waterData, 'water');
//        $this.buildRuleTableData($this.rankData.elecData, 'elec');
      //   $this.mergeDown = true;
      // });
       this.timer= setInterval( ()=> {
        this.init();
      },60000)

    },
    beforeDestroy() {
      clearInterval(this.timer)
    },
    created () {
    },
    filters: {
      //排名title过滤器
      formatTitle: function (val) {
        var result = '';
        switch (val) {
          case 'elecData':
            result = '用电';
            break;
          case 'waterData':
            result = '用水';
            break;
          case 'gasData':
            result = '用气';
            break;
          default:
            result = '用能';
        }
        return result;
      },
    },
    methods: {
      init() {
        let $this = this, param = {};
        $this.$post('php', 'Tsg_map/getmapdata', param)
        .then((response) => {
          //console.log(response);
          this.loadLock = false;
          $this.mapData = response.data;
          $this.info = response.data_list.info;
          $this.status_arr = response.data_list.status_arr;
        })
      },
      //json把相同的数据放到一个对象中
      jsonUnique: function (tableData, tableType) {
//        this.ruleObj = {};
        let $this = this;
        let arr = ['index', 'area', 'totalUsed'];
        arr.forEach(function (item, $index) {

          tableData.forEach(function (obj, index) {
            $this.ruleObj[tableType][item][obj[item]] = $this.ruleObj[tableType][item][obj[item]] ? $this.ruleObj[tableType][item][obj[item]] += 1 : 1;
          });
        });
      },
      onClickSwitch: function (type) {
        let showTxt = '';
        showTxt = this.switchPanel[type].wellText;
        this.switchPanel[type].wellText = this.switchPanel[type].text;
        this.switchPanel[type].text = showTxt;
//        this.switchPanel[type].text = this.switchPanel[type].text === '收起' ? '展示' : '收起';
        this.switchPanel[type].show = this.switchPanel[type].show ? 0 : 1;
      },
      buildRuleTableData: function (tableData, tableType) {
        let colArr = ['index', 'area', 'totalUsed'];
        let $this = this;

        colArr.forEach(function (col) {
          $this.buildTableData(0, col, tableData, tableType);
        });
      },
      buildTableData: function (start, col, tableData, tableType) {
        let $this = this;
        if (start < tableData.length) {
          let index = start;
          for (start in tableData) {
            let key = tableData[index][col];//1
            let val = $this.ruleObj[tableType][col];//{1:2,2:1}
            let no = val[key];//2

            if (no) {
              $this.newGasRowRule[tableType][col].push(no);

              for (let i = 0; i < no - 1; i++) {
                $this.newGasRowRule[tableType][col].push(0);
              }
              $this.buildTableData(parseInt(index) + no, col, tableData, tableType);
              break;
            }

          }
        }

      },
      getData: function () {
        let $this = this;
        return new Promise(function (resolve, reject) {
          let param = {};
          $this.$post('php', 'synthesize_energy_3d/index/', param).then((response) => {
            $this.loadLock = false;

            $this.runDay = response.data.project_safe_run_day;
            $this.totalDay = response.data.all_type_energy_sum;

            $this.projectFactory = response.data.fe_factory_list || [];

            $this.energyTableHeaderVal.gasData = response.data.gasDataTitle;
            $this.energyTableHeaderVal.waterData = response.data.waterDataTitle;
            $this.energyTableHeaderVal.elecData = response.data.elecDataTitle;

            //用电排名
            response.data.elecData.forEach(function (item, i) {
              item.type = 'elec';
            });
            $this.rankData.elecData = response.data.elecData;
            //用气排名
            response.data.gasData.forEach(function (item, i) {
              item.type = 'gas';
            });
            $this.rankData.gasData = response.data.gasData;
            //用水排名
            response.data.waterData.forEach(function (item, i) {
              item.type = 'water';
            });
            $this.rankData.waterData = response.data.waterData;

            //用水能耗
            $this.initWater(response.data);
            //用能排名
            $this.rankChart(response.data);
            //用电能耗
            $this.elecChart(response.data);
            //用气能耗
            // $this.gasChart(response.data);

            resolve();
          }, err => {
            $this.loadLock = false;
          });
        });
      },

      initWater: function (data) {
        let leftChart = this.$echarts.init(document.getElementById('month-water-chart'));
        let rightChart = this.$echarts.init(document.getElementById('area-water-chart'));

        let mon = [];
        data.water_chart.title.forEach(function (item, index) {
          var obj = {};
          obj.name = item;
          obj.value = data.water_chart.value[index];
          mon.push(obj);
        });

        let area = [];

        data.water_area_chart.title.forEach(function (item, index) {
          var obj = {};
          obj.name = item;
          obj.value = data.water_area_chart.value[index];
          area.push(obj);
        });
//        for (let item in data.project_factorys) {
//          var obj = {};
//          obj.name = data.project_factorys[item].factory_name;
//          let key = data.project_factorys[item].id;
//          obj.value = data.factory_water_operation_data.factory_type_sum[key] ?
//            data.factory_water_operation_data.factory_type_sum[key].factory_sum : 0;
//          area.push(obj);
//        }

        leftChart.setOption({
          title: {
            text: '各月份用水量占比',
            x: 'center',
            y: 'bottom',
            padding: [8, 0, 10, 0],
            textStyle: {
              //文字颜色
              color: '#fff',
              fontSize: 14,
              fontWeight: 300,
            }
          },
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}月: {c}m³ ({d}%)',
            confine: true
          },
          grid: {       //控制图形位置
            top: 25,
            bottom: 30,
            left: 85,
            right: 10
          },
          color: ['#ef7184', '#db96fb', '#84cbfc', '#fac074', '#79a0fd', '#3374f6', '#ff9374', '#85d1c1'],
          series: [
            {
              name: '用水量',
              type: 'pie',
              radius: ['50%', '70%'],
              center: ['50%', '50%'],
              avoidLabelOverlap: false,
              label: {
                normal: {
                  show: false,
                  position: 'center'
                },
                emphasis: {
                  show: true,
                  textStyle: {
                    fontSize: '24',
                    // fontWeight: 'bold'
                  }
                }
              },
              labelLine: {
                normal: {
                  show: false
                }
              },
              data: mon
            }
          ]
        });
        rightChart.setOption({
          chart: {
            type: 'variablepie'
          },
          title: {
            text: '各区域用水量占比',

            x: 'center',
            y: 'bottom',
            padding: [8, 0, 10, 0],
            textStyle: {
              //文字颜色
              color: '#fff',
              fontSize: 14,
              fontWeight: 300
            }
          },
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c}m³ ({d}%)',
          },
          grid: {       //控制图形位置
            top: 45,
            bottom: 30,
            left: 95,
            right: 10
          },
          color: ['#ef7184', '#db96fb', '#84cbfc', '#fac074', '#79a0fd', '#3374f6', '#ff9374', '#85d1c1'],
          series: [
            {
              name: '用水量',
              type: 'pie',
              radius: ['50%', '70%'],
              avoidLabelOverlap: false,
              label: {
                normal: {
                  show: false,
                  position: 'center'
                },
                emphasis: {
                  show: true,
                  textStyle: {
                    fontSize: '24',
                    // fontWeight: 'bold'
                  }
                }
              },
              labelLine: {
                normal: {
                  show: false
                }
              },
              data: area
            }
          ]
        });
      },
      rankChart: function () {

      },
      formatTableRuleByColumn: function (typeDta, type, arr) {
        let $this = this;
        $this.formatTable[type] = {};
        arr.forEach(function (column, colIndex) {
          $this.formatTable[type][column] = {};

          for (let item in typeDta) {
            //计算index列的规则
            $this.formatTable[type][column][typeDta[item][column]] = $this.formatTable[type][column][typeDta[item][column]] ? 1 : 0;
            $this.formatTable[type][column][typeDta[item][column]] += 1;
          }

        });
      },
      tableSpanMethod: function ({row, column, rowIndex, columnIndex}) {
        //第一列
        if (columnIndex === 0) {
          let rowspan = this.newGasRowRule[row.type]['index'][rowIndex];
          return {
            rowspan: rowspan,
            colspan: 1
          };
        }

        //第二列
        if (columnIndex === 1) {
          let rowspan = this.newGasRowRule[row.type]['area'][rowIndex];
          return {
            rowspan: rowspan,
            colspan: 1
          };
        }

        //第五列
        if (columnIndex === 4) {
          let rowspan = this.newGasRowRule[row.type]['totalUsed'][rowIndex];
          return {
            rowspan: rowspan,
            colspan: 1
          };
        }

      },
      elecChart: function (data) {
        let $this = this;
        let elecChart = this.$echarts.init(document.getElementById('elec-chart'));
        let title = [];
        data.elec_chart.title.forEach(function (item, i) {
          title.push(item + '月');
        });
        // 绘制图表
        elecChart.setOption({
          tooltip: {
            trigger: 'axis'
          },
          grid: {
            top: 10,
            bottom: 40,
            left: 70,
            right: 30
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: title,
            axisLine: {
              lineStyle: {
                color: '#fff',
                width: 1,
              }
            }
          },
          yAxis: {
            type: 'value',
            boundaryGap: false,   //坐标轴两边留白策略
            splitLine: {show: false},
            axisLine: {
              lineStyle: {
                color: '#fff',
                width: 1,
              }
            }
          },
          series: [
            {
              name: '用电量',
              type: 'line',
              smooth: true,
              symbol: 'none',
              sampling: 'average',
              itemStyle: {
                normal: {
                  color: 'rgb(255, 70, 131)'
                }
              },
              areaStyle: {
                normal: {
                  color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                    offset: 0,
                    color: 'rgb(255, 158, 68)'
                  }, {
                    offset: 1,
                    color: 'rgb(255, 70, 131)'
                  }])
                }
              },
              data: data.elec_chart.value,
            }
          ]
        });
      },
      gasChart: function (data) {
        let gasChart = this.$echarts.init(document.getElementById('gas-chart'));
        // 绘制图表

        let $this = this;
        //let dataAxis = ['点', '击', '柱', '子', '或', '者', '两', '指', '在', '触', '屏', '2'];
//        var json = [];
//        data.gas_chart.title.forEach(function (item,index) {
//          var obj = {};
//          obj.name = item;
//          obj.value = data.gas_chart.value[index];
//          json.push(obj);
//        })
        let option = {

          legend: {
            data: ['昨日', '今日'],
          },
          grid: {
            top: 10,
            bottom: 40,
            left: 50,
            right: 30
          },
          tooltip: {
            trigger: 'item',
            formatter: '{b}月: {c}m³'
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: data.gas_chart.title,
            axisLine: {
              lineStyle: {
                color: '#fff',
                width: 1,
              }
            }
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
                color: '#fff'
              }
            }
          },
          dataZoom: [
            {
              type: 'inside'
            }
          ],
          series: [
            {
              type: 'bar',
              barWidth: 8,
//              barGap:'80%',
              itemStyle: {
                normal: {
                  color: new $this.$echarts.graphic.LinearGradient(
                    0, 0, 0, 1,
                    [
                      {offset: 0, color: '#39dcde'},
                      {offset: 1, color: '#49b4f0'}
                    ]
                  )
                },
                emphasis: {
                  color: new $this.$echarts.graphic.LinearGradient(
                    0, 0, 0, 1,
                    [
                      {offset: 0, color: '#39dcde'},
                      {offset: 1, color: '#49b4f0'}
                    ]
                  )
                }
              },
              data: data.gas_chart.value
            }
          ]
        };
        gasChart.setOption(option);
      },
      changeIndex () {
        let close_btn = document.querySelectorAll('.tag-list .tags-li a');
        for (let i = 0; i <= close_btn.length - 1; i++) {
          if (close_btn[i].innerText == '综合能耗') {
            document.querySelectorAll('.tags-li .close-current-tag')[i].click();
          }
        }
        this.$router.push('/threeOperator');
      }
    }
  };
</script>
<style scoped lang="scss">
  .collection-warp {
    position: relative;
    overflow: hidden;
    min-height: 100%;

    // 地图层在底，平面布置图居中，统计条与图表面板在最上
    #map {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
    }
    .map-switch {
      position: absolute;
      right: 60px;
      top: 0;
      padding: 4px 14px;
      font-size: 14px;
      line-height: 20px;
      color: #eaf9ff;
      border: 1px solid #015B99;
      border-radius: 2px;
      background: rgba(9, 20, 37, 0.75);
      cursor: pointer;
      &:hover {
        color: #7bf8fa;
        border-color: #7bf8fa;
      }
    }

    .safeDays, .power_num {
      color: $positive-fa;
    }

    .count-line, .chart-box {
      position: absolute;
      width: 100%;
      z-index: 3;
    }
    .count-line {
      top: 15px;
      color: #fff;
      text-align: left;
      font-size: 24px;
      padding-left: 15px;
    }
    .chart-box {
      /*background-color: rgba(21, 30, 49, .58);*/
      //border: 1px solid $positive-fa;
      width: 500px;
      transition: transform .5s;

      &.left2show {
        transform: translateX(0px);
      }
      &.left2hidden {
        transform: translateX(-500px);
      }
      &.right2show {
        transform: translateX(0px);
      }
      &.right2hidden {
        transform: translateX(500px);
      }

      .card-tab {
        position: absolute;
        color: $light;
        width: 33px;
        height: 80px;
        padding: 24px 7px;
        z-index: 999;
        text-align: center;
        cursor: pointer;
        background-size: 100%;
        background-position: center;

        &.move2left {
          border-radius: 0 4px 4px 0;
          padding-left: 3px;
          background-image: url('../../assets/images/colligationEnergy/shou-left.png');
        }
        &.move2right {
          border-radius: 4px 0 0 4px;
          padding-right: 3px;
          background-image: url('../../assets/images/colligationEnergy/shou-right.png');
        }
      }

      &.water-chart-box {
        top: 205px;
        left: 0;
        background-color: $stable;
        #water-chart {
          height: 220px;
          margin-bottom: 20px;
          position: relative;
          .month-water-chart, .area-water-chart {
            height: 100%;
            width: 50%;
          }
        }

        .card-tab {
          right: -33px;
          top: 37%;
        }
      }

      &.rank-chart-box {
        top: 502px;
        left: 0;
        background-color: $stable;
        .card-tab {
          right: -33px;
          top: 37%;
        }
      }
      &.elec-chart-box {
        top: 130px;
        right: 0;
        background-color: $stable;
        #elec-chart {
          height: 200px;
        }
        .card-tab {
          left: -34px;
          top: 33%;
        }
      }
      &.gas-chart-box {
        right: 0;
        top: 505px;
        #gas-chart {
          height: 200px;
        }
        .card-tab {
          left: -33px;
          top: 33%;
        }
      }


      .box-title {
        margin: 8px 10px;
      }

      #elec-ranking-chart {
        padding: 10px 20px;
        height: 225px;
        overflow-y: auto;
        .el-carousel__item h3 {
          color: #475669;
          font-size: 14px;
          opacity: 0.75;
          line-height: 200px;
          margin: 0;
        }


        .map_box_name {
          width: 100%;
          margin: 0;
          color: white;
          font-size: 16px;
          z-index: 15;
          text-align: center;
          letter-spacing: 2px;
          background: url(../../assets/images/rank_title.png) center no-repeat;
        }
        .el-table {
          border-top: 1px solid $positive;
          color: $positive-fa;
          margin-top: 10px;
        }
        table {
          margin: 60px auto 10px;
          border: none;

          tr {
            td {
              text-align: center;
              padding: 5px 6px;
              border: 1px solid $positive;
              color: $positive-fa;
            }
          }
        }

        /deep/ .el-table thead tr th {
          background-color: initial;
        }

        /deep/ .el-carousel__button {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #7BF8FA;
        }
        /deep/ .el-table thead {
          color: $positive-fa;
        }

      }
      &.right {
        right: 0;
      }
      &.left {
        left: 0;
      }
    }
    .index_toggle {
        width: 100%;
        height: 100%;
        position: relative;
        z-index: 2;
        overflow: hidden;
      .tuli{
        width: 200px;
        height: 200px;
        border: 1px solid black;
        position: absolute;
        bottom: 0;
        left: 0;
        .title{
          width: 100%;
          text-align: center;
          font-size: 18px;
          margin: 5px;
        }
        .item{
          height: 30px;
          font-size: 16px;
          line-height: 30px;
        }
        .text{
          display: inline-block;
          width: 100px;
          margin-left: 20px;
        }
      }
        .bigMap{
          width: 100%;
          height: 100%;
          position: absolute;
          left: 0;
          top: 0;

          .mapModel{
             position: absolute;
            .mapLaber{
              width: 40px;
              text-align: center;
              }

             .mapbj{
              width: 206px;
              height: 142px;
              background: url(../../assets/images/map04.png)no-repeat;
              background-size: 100% 100%;
              padding:1px 20px;
              h3{
                 color: #FFFFFF;
              }

              span{
                display: block;
                color: #FFFFFF;
                padding: 3px 0px;
              }

            }

          }
          // 一公司
          .mapop1{left: 9.49%;top: 42.2%;}
          // 三公司
          .mapop2{left: 6.67%;top: 74.2%;}
          // 专煤
          .mapop3{left: 44.67%;top: 25.2%;}
          // 二公司
          .mapop4{left: 17.4%;bottom: 47.42%;}
          // 液化
          // .mapop5{right: 57.64%;top: 56.572%;}
          .mapop5{right: 74.35%;top: 77%;}
          // 煤炭
          .mapop6{right: 57.35%;top: 56%;}
          // 矿石
          .mapop7{right: 20.64%;top: -0.428%;}
          // 集装箱
          .mapop8{right: 70.64%;top: 65.572%;}
          // .mapop8{left: 8.67%;top: 78.2%;}
          .item1 { position: absolute;left: 39.94%;bottom: 6.572%;}
          .item2 { position: absolute;left: 46.94%;bottom: 6.572%;}
          .item3 { position: absolute;left: 53%;bottom: 6.572%;}
          .item4 { position: absolute;left: 70.2%;bottom: 6.572%;}
          .item5 { position: absolute;left: 76.94%;bottom: 6.572%;}
          .item6 { position: absolute;left: 83.94%;bottom: 6.572%;}
          .item7 { position: absolute;left: 40.94%;bottom: 53.572%;}
          .item8 { position: absolute;left: 50.94%;bottom: 53.572%;}
          .item9 { position: absolute;left: 60.94%;bottom: 53.572%;}
          .item10 { position: absolute;left: 71.24%;bottom:53.572%;}
          .item11 { position: absolute;left: 81.4%;bottom:53.572%;}
          .item12 { position: absolute;left: 91.4%;bottom:53.572%;}


        }
        .bj {
          width: 100%;
          height:816px;
          overflow: hidden;
        }
      }
  }
</style>
