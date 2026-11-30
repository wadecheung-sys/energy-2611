<!--水电气用能分析tamplate-->
<template>
  <div class="elec-analysis-warp" v-loading="loadLock" element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading" element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="top-bar">

      <!--厂区-->
      <div class="area-select-box">
        <span>区域：集装箱</span>
        <!-- <el-select v-model="currentSelectedDis" placeholder="请选择" @change="onChangeCondition()">
          <el-option
            v-for="item in options"
            :key="item.id"
            :label="item.name"
            :value="item.id">
          </el-option>
        </el-select> -->
      </div>

      <div class="time-choose-box">
        <span>选择时间：</span>
        <ul class="time-choose-options">
          <li class="time-choose-option" :class="{ 'active': item.checked }" @click="clickTimeType(item)"
            v-for="item in timeType">
            <span>{{ item.name }}</span>
          </li>
        </ul>
      </div>

      <!--配电室-->
      <div class="area-select-box" v-show="loadedDataComplate && showLoadChart && type == '1'">
        <el-select v-model="currentSelectedElecRoom" placeholder="请选择" @change="onChangeRoom()">
          <el-option v-for="(item, index) in selectedElecRoomOptions" :key="item.id" :label="item.name" :value="item.id"
            track-by="index">
          </el-option>
        </el-select>
      </div>

      <div class="time-select-box">
        <span>选择日期：</span>
        <el-date-picker v-model="currentSelectedTime" :value-format="dategeshi" :type="data_type" placeholder="选择日期"
          :picker-options="pickerOptions" @change="onChangeCondition()" :clearable=false>
        </el-date-picker>
      </div>

      <!--分类用能切换-->
      <!-- <div class="type-choose-box right">
        <ul class="type-choose-options">
          <li class="type-choose-option" @click="clickCategoryType(item)" :class="{'active':item.checked}"
              v-for="item in categoryType" v-show="!(type === 'gas' && item.value === 'branch')">
            <span>{{item.name}}</span>
          </li>
        </ul>
      </div> -->
    </div>

    <el-row class="mid-box" :gutter="10">
      <el-col :xs="8" :md="8" class="pie-warp">
        <div class="box-title">
          总能耗
          <div class="tool-box">
            <el-button type="reverse" @click="elecDownLoad({ title: '总能耗', selector: '#pie-chart-box' })">下载</el-button>
            <el-button type="reverse" @click="elecPrint({ title: '总能耗', selector: '#pie-chart-box' })">打印</el-button>
          </div>
          <div class="back_btn" v-if="showBackBtn" @click="getBeforePie">
            <i class="ggiconfont">&#xe62f;</i>
          </div>
        </div>
        <div class="pie-chart-box left" id="pie-chart-box" v-if="pieData"></div>
        <div class="empty-data-warp pie-data" v-else>
          <empty-data></empty-data>
        </div>
        <div class="pie-chart-note"><span>*</span>点击饼图，可查看对应下级分类详情</div>
      </el-col>

      <el-col :xs="16" :md="16">
        <div class="table-box right" id="table-box">

          <div style="float:right">
            <el-button type="reverse" @click="tableDownload">下载</el-button>
            <el-button type="reverse" @click="print">打印</el-button>
          </div>
          <el-table id="elTable" :data="tableData" border max-height="310" style="width: 100%"
            :span-method="tableSpanMethod">
            <el-table-column :prop="item.prop" :label="item.label" v-for="(item, $index) in tableHeader">
            </el-table-column>
            <div slot="empty">
              <empty-data></empty-data>
            </div>
          </el-table>
        </div>
      </el-col>
    </el-row>

    <el-row class="chart-box" :gutter="5">
      <el-col :xs="12" :md="12">
        <div class="panel-bg">
          <div class="box-title">能耗同比</div>
          <div class="y-unit">({{ lineYUnit }})</div>
          <div class="tool-box">
            <el-button type="reverse" @click="elecDownLoad({ title: '能耗同比柱状图', selector: '#bar-chart-box' })">下载</el-button>
            <el-button type="reverse" @click="elecPrint({ title: '能耗同比柱状图', selector: '#bar-chart-box' })">打印</el-button>
          </div>
          <div class="bar-chart-box" id="bar-chart-box" v-if="barChartData"></div>
          <div class="empty-data-warp bar-data" v-else>
            <empty-data></empty-data>
          </div>
        </div>
      </el-col>

      <el-col :xs="12" :md="12" v-show="!showLoadChart || type !== '1'">
        <div class="panel-bg">
          <div class="box-title">能耗同比</div>
          <div class="y-unit">({{ lineYUnit }})</div>
          <div class="tool-box">
            <el-button type="reverse" @click="elecDownLoad({ title: '能耗同比曲线', selector: '#line-chart-box' })">下载</el-button>
            <el-button type="reverse" @click="elecPrint({ title: '能耗同比曲线', selector: '#line-chart-box' })">打印</el-button>
          </div>
          <div class="line-chart-box" id="line-chart-box" v-if="lineData"></div>
          <div class="empty-data-warp line-data" v-else>
            <empty-data></empty-data>
          </div>
        </div>
      </el-col>

      <el-col :xs="12" :md="12" v-show="showLoadChart && type === '1'">
        <div class="panel-bg">

          <div class="box-title">负载率曲线</div>
          <div class="load-data-chart" v-show="loadChartData.length > 0">
            <div id="load-panel">
              <ul class="load-panel-list">
                <li class="load-panel-item">有功功率：<span class="active-power">{{ activePower }}</span></li>
                <li class="load-panel-item">无功功率：<span class="reactive-power">{{ reactivePower }}</span></li>
                <li class="load-panel-item">电压等级：<span class="voltage-level">{{ voltageLevel }}</span></li>
              </ul>
            </div>
            <div class="load_option_wrap">
              <el-select v-model="currentSelectedTrans" placeholder="请选择" @change="onChangeCondition">
                <el-option v-for="item in loadOption" :key="item.id" :label="item.transformer_name" :value="item.id">
                </el-option>
              </el-select>
            </div>
            <div class="tool-box">
              <el-button type="reverse" @click="elecDownLoad({ title: '负载率曲线', selector: '#load-chart-box' })">下载</el-button>
              <el-button type="reverse" @click="elecPrint({ title: '负载率曲线', selector: '#load-chart-box' })">打印</el-button>
            </div>
            <div class="y-unit">({{ loadLineYUnit }})</div>
            <div class="load-chart-box" id="load-chart-box" v-if="loadChartData"></div>
            <div class="empty-data-warp load-data" v-else>
              <empty-data></empty-data>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

  </div>
</template>
<script>
import {
  getLastDay,
  getNowFormatDate,
  getFactoryList,
  getRoomListByFid,
  getTransformerListByRoomId,
  formatUnitByType
} from '../utils/tools';
import emptyData from '@/pages/common/empty';

export default {
  name: 'analysisPage',
  props: [
    'type',
  ],
  components: {
    emptyData
  },
  watch: {
    type: {
      immediate: true,//很重要！！
      handler(type) {
        if (type == 2) {
          this.timeType = [
            { name: '月', value: 'month_data', checked: true, data_type: 'month' },
            // {name: '年', value: 'year_data', checked: false,data_type:'year'}
          ]
          this.data_type = 'month'
          this.dategeshi = 'yyyy-MM'
          this.currentSelectedTime = getNowFormatDate('month')
          console.log(this.currentSelectedTime);
          return
        }
        if (type == 3) {
          this.timeType = [
            { name: '日', value: 'day_data', checked: true, data_type: 'date' },
            { name: '月', value: 'month_data', checked: false, data_type: 'month' },
            // {name: '年', value: 'year_data', checked: false,data_type:'year'}
          ]

        } else if (type == 4) {
          this.timeType = [
            { name: '月', value: 'month_data', checked: true, data_type: 'month' },
          ]
        } else {
          this.timeType = [
            { name: '日', value: 'day_data', checked: true, data_type: 'date' },
            { name: '月', value: 'month_data', checked: false, data_type: 'month' },
            // {name: '年', value: 'year_data', checked: false,data_type:'year'}
          ]
        }
        console.log('this.timeType==>', type, this.timeType)
      }
    },

  },
  data() {
    return {
      dategeshi: 'yyyy-MM-dd',
      data_type: 'date',
      pieData: '1',
      barChartData: '1',
      lineData: '1',
      loadChartData: '1',
      currentSelectedTime: getLastDay(),//当前选中的日期
      pickerOptions: {
        disabledDate: (time) => {
          if (this.currentSelectedTime != '') {
            return time.getTime() > new Date().getTime();
          }
        }
      },
      currentSelectedDis: '',
      currentSelectedTrans: '',
      pieParentId: 0,
      curCateId: '',
      curParentId: '',
      showLoadChart: false,
      showBackBtn: false,
      lineYUnit: 'kWh',//折线图y轴单位
      loadLineYUnit: '%',
      timeType: [
        // {name: '日', value: 'day_data', checked: false},
        // {name: '月', value: 'month_data', checked: true},
        // {name: '年', value: 'year_data', checked: false}
      ],
      categoryType: [
        { name: '分类用能', value: '1', checked: true },
        { name: '区域用能', value: '2', checked: false },
        { name: '支路用能', value: '3', checked: false }
      ],//用能类型
      options: [],//厂区
      selectedElecRoomOptions: [],//配电室选项
      currentSelectedElecRoom: '',//选中得配电室
      loadOption: [],//负载率
      loadChartData: [],//负载率图表数据
      emptyTxt: '请选择一个配电室',
      loadLock: false,//整个页loading动画锁
      activePower: '',//有功功率
      reactivePower: '',//无功功率
      voltageLevel: '',//电压等级
      tableData: [],//用电table数据
      tableHeader: [],//table表头数据
      pieClickNo: 0,//饼图下钻click点击次数
      loadedDataComplate: false,
    };
  },
  computed: {},
  created() {
    console.log('=============', this.$route.query.code);

    getFactoryList().then((res) => {
      if (res.status === 200) {
        this.options = res.data.data_list;
        this.currentSelectedDis = this.options[0].id;

        getRoomListByFid(this.currentSelectedDis, 1, 1).then((r) => {
          this.selectedElecRoomOptions = r.data.data_list;
          this.currentSelectedElecRoom = this.selectedElecRoomOptions[0].id;

          this.init();
        });

      }

    });
  },
  mounted() {

  },
  methods: {
    tableSpanMethod: function () {
    },
    //初始化
    init: function () {
      this.loadLock = true;
      this.getData(this.getCondition('init'));
    },
    getData: function (param) {
      let $this = this;
      let url = 'elec_analysis/index';

      this.$post('php', url, param).then((response) => {
        $this.loadingEnd();
        if (response.status === 200) {
          //是否显示饼图返回按钮
          if ($this.pieParentId) {
            $this.showBackBtn = true;
          } else {
            $this.showBackBtn = false;
          }
          $this.curCateId = response.data.pie.category_id;
          $this.curParentId = response.data.pie.parent_category_id,

            $this.loadedDataComplate = true;

          $this.tableData = [];
          $this.tableData = response.data.table.content;
          $this.tableHeader = response.data.table.title;
          //根据company_name判断饼图是否可以下钻
          // response.data.pie.data.forEach((item)=>{
          // if(response.data.company_name=='all'||item.name==response.data.company_name||item.parent_category_id=='3886'){

          // }else{
          //   item.childLen=false
          // }

          // })
          console.log('heeeehhehe==>', response.data.pie.data)
          $this.renderPieChart(response.data);

          $this.lineYUnit = formatUnitByType(this.type);
          $this.renderBarChart(response.data);
          $this.renderlineChart(response.data);
        } else {
          $this.$message({
            showClose: true,
            message: response.msg
          });
        }

      }, err => {
        $this.loadingEnd();
      });
    },
    getBeforePie() {
      this.pieParentId = this.curParentId;
      this.getData(this.getCondition());
    },
    getLoadLineData() {
      let url = '/elec_analysis/get_load_rate';
      let param = {};
      param.room_type = this.type;
      param.room_id = this.currentSelectedElecRoom;
      param.transformer_id = this.currentSelectedTrans;
      param.date = this.currentSelectedTime;

      this.$post('php', url, param).then((response) => {
        if (response.status === 200) {
          this.renderLoadChart(response);

        } else {
          this.$message({
            showClose: true,
            message: response.msg
          });
        }

      }, err => {
        this.loadingEnd();
      });
    },
    renderLoadData() {
      if (this.currentSelectedElecRoom === '0') {
        this.loadChartData = '1';
        return false;
      }
      getTransformerListByRoomId({ room_type: 1, room_id: this.currentSelectedElecRoom }).then((json) => {
        if (json.status === 200) {
          this.loadOption = json.data || [];
          this.currentSelectedTrans = this.currentSelectedTrans ? this.currentSelectedTrans : this.loadOption[0].id;

          this.getLoadLineData();
        }

      });
    },
    getCondition: function (type) {
      let params = {};
      this.categoryType.forEach(function (item) {
        if (item.checked) {
          params.category_type = item.value;
        }
      });
      this.timeType.forEach(function (item) {
        if (item.checked) {
          params.date_type = item.value;

        }
      });

      params.date = this.currentSelectedTime;

      if (type && type === 'init') {
        this.currentSelectedElecRoom = '0';
        this.pieParentId = 0;
      }

      if (params.category_type !== '1') {
        this.showLoadChart = true;
        this.renderLoadData();
      } else {
        this.showLoadChart = false;
      }

      params.room_id = this.currentSelectedElecRoom;

      params.room_type = this.type;

      params.category_id = this.pieParentId;

      params.factory_id = this.currentSelectedDis;

      params.code = this.$route.query.code

      return params;
    },
    clickTimeType: function (item) {
      this.timeType.forEach(function (i, index) {
        i.checked = false;
      });
      item.checked = !item.checked;
      this.data_type = item.data_type
      this.getData(this.getCondition());
    },
    clickCategoryType: function (item) {
      this.categoryType.forEach(function (i, index) {
        i.checked = false;
      });
      item.checked = !item.checked;

      this.pieParentId = '';

      this.getData(this.getCondition('init'));

    },
    elecPrint: function (option) {
      this.printHtml({ 'htmlTitle': option.title, 'selector': option.selector, 'type': 'canvas', bgColor: '#000' });
    },
    elecDownLoad: function (option) {
      this.getPdf({ 'htmlTitle': option.title, 'selector': option.selector, bgColor: '#000' });
    },
    tableDownload() {
      let conditionObj = this.getCondition(), conditionStr = '';
      for (let index in conditionObj) {
        conditionStr += '&';
        conditionStr += index;
        conditionStr += '=';
        conditionStr += conditionObj[index];
      }

      let a = document.createElement('a');
      console.log('href', this.phpRootUrl + 'elec_analysis/download_report' + '?' + conditionStr)
      a.setAttribute('href', this.phpRootUrl + 'elec_analysis/download_report' + '?' + conditionStr);
      a.setAttribute('download', "");
      //以下代码为下载此图片功能
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    print() {

      let content = document.querySelector('#elTable').innerHTML;

      let mywindow = window.open('', '_blank');
      let postConditionStr = '用电分析表格';
      mywindow.document.write('<html><head><title>' + postConditionStr + '</title>');
      mywindow.document.write('</head><style> body{zoom: 0.5;} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;}' +
        '</style><body>');
      mywindow.document.write('<table style="width: 100%">' + content + '</table>');
      mywindow.document.write('</body></html>');
      //          content.style.width = '100%';
      mywindow.document.close(); // necessary for IE >= 10
      mywindow.focus(); // necessary for IE >= 10*/

      mywindow.print();
    },
    onChangeCondition: function () {
      this.getData(this.getCondition());
    },
    onChangeRoom() {
      this.currentSelectedTrans = '';
      this.getData(this.getCondition());
    },
    loadingEnd: function () {
      this.loadLock = false;
    },
    renderPieChart: function (json) {
      let pieChart = this.$echarts.init(document.getElementById('pie-chart-box')), $this = this;

      pieChart.off('click');

      let data = [];
      //处理数据
      json.pie.data.forEach((item) => {
        let obj = {};
        obj.name = item.name;
        obj.curId = item.category_id;
        obj.childLen = item.childLen;
        obj.pid = item.parent_category_id;
        obj.value = item.value;
        if (item.number) {
          obj.number = item.number;
        }
        data.push(obj);
      });

      this.pieData = data;

      let option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b} : {c} ({d}%)'
        },
        title: {
          text: '',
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
        grid: {
          x: 70,
          y: 70,
          x2: 320,
          y2: 50
        },
        legend: {
          type: 'scroll',
          orient: 'vertical',
          left: 350,
          top: 10,
          icon: 'circle',
          textStyle: {//图例文字的样式
            color: '#fff',
          },
          formatter: function (name) {
            console.log("name==>", name)
            console.log("data==>", data)
            let target = '0', sum = 0;
            for (var i = 0, lens = data.length; i < lens; i++) {
              sum += Number(data[i].value);
              console.log("data[i].value==>", data[i].value)
            }
            console.log("sum==>", sum)
            for (var $i = 0, $lens = data.length; $i < $lens; $i++) {
              //if(parseFloat(data[$i].value * 100).toFixed(2) < parseFloat(0.01)){
              //  target = " (<0.01"
              //  break;
              //}
              if (sum !== 0 && name == data[$i].name) {
                console.log("data[$i] ", data[$i])
                // let val = $this.formatDecimal(( data[$i].value/ sum),4);
                target = (Math.round(data[$i].value / sum * 10000) / 100.00) + '';
                break;
              }
            }
            var arr = [
              '' + name + ':(' + target + '%)',
            ];
            return arr.join('\n');
          }
        },
        //          color: ['#ef7184', '#db96fb', '#84cbfc', '#fac074', '#79a0fd', '#3374f6', '#ff9374', '#85d1c1'],
        series: [
          {
            //name: ,
            type: 'pie',
            radius: ['50%', '70%'],
            center: ['30%', '50%'],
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
            data: data
          }
        ]
      };
      pieChart.setOption(option);
      //点击事件

      pieChart.on('click', function (e) {
        //如果有子集
        if (e.data.childLen) {
          $this.pieClickNo++;
          $this.pieParentId = e.data.curId;
          var data = $this.getCondition();
          console.log('e==>', e)
          if (data.category_id == 3886) {
            data.number = e.data.number
          }
          $this.getData(data);
        } else {
          $this.$message({
            showClose: true,
            message: '没有更多数据了哦'
          });
        }
      });

    },
    formatDecimal: function (num, decimal) {
      num = num.toString();
      let index = num.indexOf('.');
      if (index !== -1) {
        num = num.substring(0, decimal + index + 1);
      } else {
        num = num.substring(0);
      }
      return parseFloat(num).toFixed(decimal);
    },
    renderBarChart: function (json, type) {
      let barChart = this.$echarts.init(document.getElementById('bar-chart-box'));
      let $this = this;

      this.barChartData = json.compare.now.data;
      let option = {
        title: {
          text: '',
          subtext: ''
        },
        tooltip: {
          trigger: 'axis',
        },
        legend: {
          orient: 'horizontal',
          icon: 'circle',
          textStyle: {//图例文字的样式
            color: '#fff',
          },
          //data:[data.power_before_each_name,data.power_each_name]
        },
        xAxis: {
          type: 'category',
          boundaryGap: true,
          data: json.compare.now.xAxis,
          axisLabel: {
            textStyle: {
              color: '#fff'
            }
          }
        },
        grid: {
          left: 50,
          top: 70,
          right: 40,
          bottom: 40
        },
        yAxis: {
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            formatter: '{value}',
            textStyle: {
              color: '#fff',
              align: 'center',
            }
          },
          splitLine: {
            show: true,
            lineStyle: {
              //设置刻度线粗度(粗的宽度)
              width: 1,
              //颜色数组，数组数量要比刻度线数量大才能不循环使用
              color: '#222A44'
            }
          },
        },
        dataZoom: [
          {
            type: 'inside'
          }
        ],
        series: [
          { // For shadow
            type: 'bar',
            barWidth: 8,
            name: json.compare.now.name,
            itemStyle: {
              normal: {
                color: new $this.$echarts.graphic.LinearGradient(
                  0, 0, 0, 1,
                  [
                    { offset: 0, color: '#ff9275' },
                    { offset: 1, color: '#fd6d90' }
                  ]
                ),
                barBorderRadius: [5, 5, 0, 0]
              },
              emphasis: {
                color: new $this.$echarts.graphic.LinearGradient(
                  0, 0, 0, 1,
                  [
                    { offset: 0, color: '#ff9275' },
                    { offset: 1, color: '#fd6d90' }
                  ]
                ),
                barBorderRadius: [5, 5, 0, 0]
              },

            },
            data: json.compare.now.data,
            animation: false
          },
          {
            name: json.compare.last.name,
            type: 'bar',
            barWidth: 8,
            barCategoryGap: '10%',
            itemStyle: {
              normal: {
                color: new $this.$echarts.graphic.LinearGradient(
                  0, 0, 0, 1,
                  [
                    { offset: 0, color: '#39dcde' },
                    { offset: 1, color: '#49b4f0' }
                  ]
                ),
                barBorderRadius: [5, 5, 0, 0],
              },

              emphasis: {
                color: new $this.$echarts.graphic.LinearGradient(
                  0, 0, 0, 1,
                  [
                    { offset: 0, color: '#39dcde' },
                    { offset: 1, color: '#49b4f0' }
                  ]
                ),
                barBorderRadius: [5, 5, 0, 0],
              }
            },
            data: json.compare.last.data
          }
        ]
      };

      barChart.setOption(option);
    },
    renderlineChart: function (json) {
      let lineChart = this.$echarts.init(document.getElementById('line-chart-box'));

      this.lineData = json.compare.now.data;
      let option = {
        // Make gradient line here
        legend: {
          orient: 'horizontal',
          icon: 'circle',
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
          data: json.compare.now.xAxis,
          axisLabel: {
            textStyle: {
              color: '#fff'
            }
          }
        },
        grid: {
          left: 80,
          top: 70,
          right: 40,
          bottom: 40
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
          splitLine: {
            show: true,
            lineStyle: {
              //设置刻度线粗度(粗的宽度)
              width: 1,
              //颜色数组，数组数量要比刻度线数量大才能不循环使用
              color: '#222A44'
            }
          },
        },
        series: [{
          name: json.compare.now.name,
          type: 'line',
          smooth: true,
          symbolSize: 8,
          symbol: 'circle',
          itemStyle: {
            normal: {
              color: '#ef7184'
            }
          },
          data: json.compare.now.data
        }, {
          name: json.compare.last.name,
          type: 'line',
          symbolSize: 8,
          smooth: true,
          symbol: 'circle',
          itemStyle: {
            normal: {
              color: '#39DCDE'
            }
          },
          data: json.compare.last.data
        }]
      };
      lineChart.setOption(option);
    },
    renderLoadChart: function (json) {
      //功率列表
      //        this.activePower = json.active_power + 'KW';
      //        this.reactivePower = json.reactive_power + 'KW';
      //        this.voltageLevel = json.voltage_level;

      this.loadLineYUnit = '%';

      let loadChart = this.$echarts.init(document.getElementById('load-chart-box'));
      let newXData = json.data.xAxis;

      let option = {
        // Make gradient line here
        legend: {
          orient: 'horizontal',
          icon: 'circle',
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
          data: newXData,
          axisLabel: {
            textStyle: {
              color: '#fff'
            }
          }
        },
        grid: {
          left: 50,
          top: 70,
          right: 40,
          bottom: 40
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
          }, splitLine: {
            show: true,
            lineStyle: {
              //设置刻度线粗度(粗的宽度)
              width: 1,
              //颜色数组，数组数量要比刻度线数量大才能不循环使用
              color: '#222A44'
            }
          },
        },
        series: [{
          name: '昨日负载率',
          type: 'line',
          smooth: true,
          symbolSize: 8,
          symbol: 'circle',
          itemStyle: {
            normal: {
              color: '#ef7184'
            }
          },
          data: json.data.series[1].data,
        }, {
          name: '当日负载率',
          type: 'line',
          smooth: true,
          symbolSize: 8,
          symbol: 'circle',
          itemStyle: {
            normal: {
              color: '#39DCDE'
            }
          },
          data: json.data.series[0].data,
        }]
      };
      loadChart.setOption(option);
    },
  }
};


</script>
<style scoped lang="scss">
.elec-analysis-warp {

  .empty-data-warp {
    &.pie-data {
      .empty-warp {
        padding: 15.9%;
      }
    }
  }

  .top-bar {
    color: $light;
    text-align: left;
    background-color: $stable;
    padding: $box-inner-gap;

    .time-choose-box,
    .time-select-box,
    .area-select-box {
      display: inline-block;
    }

    .time-choose-box {
      .time-choose-options {
        display: inline-block;
        line-style: none;
        padding-left: 0px;

        .time-choose-option {
          border-radius: 4px;
          cursor: pointer;
          list-style-type: none;
          display: inline-block;
          padding: 9px 15px;
          font-size: 12px;
          border-radius: 3px;
          margin-right: 8px;
          background-color: $bg;

          &.active,
          &:hover {
            background-color: $positive;
          }
        }
      }
    }

    .time-select-box {
      margin-left: 20px;

      .el-date-editor {
        border: 1px solid $positive;
        border-radius: 4px;

        .input {
          background-color: $bg;
        }

      }
    }

    .area-select-box {
      margin-right: 20px;

      .el-select {
        border: 1px solid $positive;
        border-radius: 4px;
      }
    }

    .type-choose-box {
      .type-choose-options {
        display: inline-block;
        padding-left: 0px;

        .type-choose-option {
          display: inline-block;
          list-style-type: none;
          border-radius: 4px;
          cursor: pointer;
          padding: 9px 15px;
          font-size: 12px;
          border-radius: 3px;
          margin-right: 8px;
          background-color: $bg;

          &.active,
          &:hover {
            background-color: $positive;
          }
        }
      }
    }
  }

  .mid-box {
    margin-top: $box-outer-gap;

    .el-col {
      position: relative;

      .back_btn {
        position: absolute;
        right: 22px;
        top: 13px;
        color: $light;
        z-index: 999;
        cursor: pointer;
      }

      .pie-chart-note {
        position: absolute;
        left: 23px;
        bottom: 6px;
        color: #999;
        z-index: 999;

        span {
          color: #FD6D90;
        }
      }

      .tool-box {
        position: absolute;
        right: 17px;
        top: 6px;
        z-index: 999;
      }

      .pie-chart-box,
      .table-box {
        height: 360px;
        width: 100%;
      }

      .pie-chart-box {
        height: 320px;
      }

      &.pie-warp {
        background-color: $stable;

        .box-title {
          margin: 10px;

          .tool-box {
            right: 53px;
          }
        }
      }

      .table-box {
        background-color: $stable;
        padding: $box-inner-gap;

        .el-table {
          table {
            border: none;
          }
        }
      }
    }
  }

  .panel-bg {
    background-color: $stable;
    padding: $box-inner-gap;
    position: relative;

    .tool-box {
      position: absolute;
      right: 25px;
      top: 25px;
      z-index: 999;
    }
  }

  .y-unit {
    position: absolute;
    top: 60px;
    left: 10px;
    color: #fff;
    z-index: 999;
  }

  .chart-box {
    margin-top: $box-outer-gap;

    .el-col {

      .bar-chart-box,
      .line-chart-box,
      .load-chart-box {
        height: 335px;
        width: 100%;
      }

      .load-chart-box {
        width: 822px;
      }

      .empty-data-warp {
        height: 360px;
      }

      #load-panel {
        background: rgba(155, 155, 155, 0.3);
        width: 180px;
        position: absolute;
        right: 0;
        top: 140px;
        color: #fff;
        padding: 10px;
        margin-right: 10px;
        z-index: 999;

        ul {
          padding: 0;
          text-align: left;
        }
      }

      .load_option_wrap {
        position: absolute;
        left: 45px;
        width: 200px;
        z-index: 999;
        top: 53px;
      }
    }
  }
}
</style>
