<!-- 故障分析 -->
<template>
  <div class="analysis-faultAnalysis" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline" class="form-box">
        <el-form-item label="">
          <el-radio-group v-model="formInline.type">
            <el-radio-button :label=1>按设备类型统计</el-radio-button>
            <el-radio-button :label=2>按设备统计</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="">
          <el-select v-if="formInline.type === 1" multiple collapse-tags filterable v-model="staticTypes.device_type_id" placeholder="请选择设备类型">
            <el-option key="0" label="全部" @click.native='selectAllDeviceTypes' value=""></el-option>
            <el-option v-for="item in staticTypes.deviceTypes" :key="item.device_type_id" :label="item.device_type_name" :value="item.device_type_id"></el-option>
          </el-select>
          <el-select v-if="formInline.type === 2" multiple collapse-tags filterable v-model="staticTypes.device_id" placeholder="请选择设备">
            <el-option key="0" label="全部" @click.native='selectAllDevices' value=""></el-option>
            <el-option v-for="item in staticTypes.deviceList" :key="item.device_id" :label="item.device_name" :value="item.device_id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围：">
          <el-date-picker
            v-model="formInline.begin_time"
            type="date"
            value-format="yyyy-MM-dd"
            :picker-options="staticTypes.pickerOptionsStartTime"
            placeholder="开始日期"
            :clearable="false"
          >
          </el-date-picker>
          <span class="form-span">-</span>
          <el-date-picker
            v-model="formInline.end_time"
            value-format="yyyy-MM-dd"
            :picker-options="staticTypes.pickerOptionsEndTime"
            type="date"
            placeholder="结束日期"
            :clearable="false"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button @click="() => {this.searchData();this.getMalTrendData()}"  type="primary">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="condition-top">
      <div class="top-left">
        <el-row class="top-row">
          <el-col :span="8">
            <el-image :src="img.mal_count" class="detail-image"></el-image>
            <div class="top-div">
              <div class="top-div-title">
                <span class="top-each">总故障次数</span>
              </div>
              <div class="top-div-count">
                <span class="top-count">{{baseData.malCount ? baseData.malCount.mal_count : ''}}</span>
                <span class="top-each">次</span>
              </div>
            </div>
          </el-col>
          <el-col :span="8">
            <el-image :src="img.repair_count" class="detail-image top-left-image-mid"></el-image>
            <div class="top-div top-left-div-mid">
              <div class="top-div-title">
                <span class="top-each">转维修次数</span>
              </div>
              <div class="top-div-count">
                <span class="top-count">{{baseData.malCount ? baseData.malCount.repair_count : ''}}</span>
                <span class="top-each">次</span>
              </div>
            </div>
          </el-col>
          <el-col :span="8">
            <el-image :src="img.average_time" class="detail-image top-left-image-right"></el-image>
            <div class="top-div top-left-div-right">
              <div class="top-div-title">
                <span class="top-each">平均故障维修时间</span>
              </div>
              <div class="top-div-count">
                <span class="top-count">{{baseData.malCount ? baseData.malCount.average_time : ''}}</span>
                <span class="top-each">h</span>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
      <div class="top-right">
        <el-row class="top-row">
          <el-col :span="8">
            <el-image :src="img.repairing_count" class="detail-image"></el-image>
            <div class="top-div top-right-div-left">
              <div class="top-div-title">
                <span class="top-each">维修中</span>
              </div>
              <div class="top-div-count">
                <span class="top-count">{{baseData.malCount ? baseData.malCount.repairing_count : ''}}</span>
                <span class="top-each">个</span>
              </div>
            </div>
          </el-col>
          <el-col :span="8">
            <el-image :src="img.complete_count" class="detail-image top-right-image-mid"></el-image>
            <div class="top-div top-right-div-mid">
              <div class="top-div-title">
                <span class="top-each">已完成</span>
              </div>
              <div class="top-div-count">
                <span class="top-count">{{baseData.malCount ? baseData.malCount.complete_count : ''}}</span>
                <span class="top-each">个</span>
              </div>
            </div>
          </el-col>
          <el-col :span="8">
            <el-image :src="img.cancel_count" class="detail-image top-right-image-right"></el-image>
            <div class="top-div top-right-div-right">
              <div class="top-div-title">
                <span class="top-each">已取消</span><br />
              </div>
              <div class="top-div-count">
                <span class="top-count">{{baseData.malCount ? baseData.malCount.cancel_count : ''}}</span>
                <span class="top-each">个</span>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </div>
    <div class="condition-mid">
      <div class="mid-left">
        <div class="mid-left-title">
          <el-divider direction="vertical"></el-divider>
          <span class="title-span">故障紧急程度统计</span>
        </div>
        <div class="mid-left-chart" id="mid-left">

        </div>
      </div>
      <div class="mid-right">
        <div class="mid-left-title" style="margin-left: 10px;margin-top: 10px">
          <el-divider direction="vertical"></el-divider>
          <span class="title-span">故障次数统计</span>
        </div>
        <div class="mid-right-chart" id="mid-right">

        </div>
      </div>
    </div>
    <div class="condition-bottom">
      <div class="bottom-title">
        <el-divider direction="vertical"></el-divider>
        <span class="title-span">故障趋势统计</span>
      </div>
      <div class="bottom-option">
        <el-radio-group v-model="formInline.cycle_type" @change="getMalTrendData">
          <el-radio-button label="周"></el-radio-button>
          <el-radio-button label="月"></el-radio-button>
          <el-radio-button label="年"></el-radio-button>
        </el-radio-group>
      </div>
      <div class="bottom-chart" id="condition-bottom">

      </div>
    </div>
  </div>
</template>

<script>
  import {getDeviceTypes, getDeviceList} from "@/utils/deviceTools.js"; //引入公共方法
  import { getLastDay, getSession, formatDate } from "@/utils/tools";
  import malCount from '@/assets/images/device/mal_count.png';
  import repairCount from '@/assets/images/device/repair_count.png';
  import averageTime from '@/assets/images/device/average_time.png';
  import repairingCount from '@/assets/images/device/repairing_count.png';
  import completeCount from '@/assets/images/device/complete_count.png';
  import cancelCount from '@/assets/images/device/cancel_count.png';
  export default {
    name: 'faultAnalysis',
    data () {
      return {
        loadLock: false,
        staticTypes: {
          deviceTypes: [],
          deviceList: [],
          device_type_id: [''],
          device_id: ['']
        },
        img: {
          mal_count: malCount,
          repair_count: repairCount,
          average_time: averageTime,
          repairing_count: repairingCount,
          complete_count: completeCount,
          cancel_count: cancelCount,
        },
        pickerOptionsStartTime: {
          disabledDate: (time) => {
            if (this.formInline.start_time !== "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        pickerOptionsEndTime: {
          disabledDate: (time) => {
            if (this.formInline.end_time !== "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        formInline: { //查询条件
          type: 1,
          device_type_id: '',
          device_id: '',
          begin_time: new Date().getFullYear() + '-1-1', //开始时间
          end_time: formatDate(new Date()) + "", //结束时间
          cycle_type: '周' //故障趋势统计选中的时间周期
        },
        baseData: {}, //基础数据
        malTrendData: {} //故障趋势数据
      }
    },
    mounted () {
      this.initPageData(); //初始化数据
      // 绑定监听事件
      window.addEventListener('resize', this.resizeHandler);
    },
    methods: {
      initPageData () {
        this.getDeviceList();
        this.getDeviceTypes();
        this.searchData();
        this.getMalTrendData();//获取故障趋势统计分析数据
      },
      getDeviceList () {
        this.loadLock = true;
        getDeviceList().then((res) => {
          this.loadLock = false;
          if (res.status === 200) {
            this.staticTypes.deviceList = res.data;
            this.selectAllDevices();
          }
        })
      },
      getDeviceTypes () {
        getDeviceTypes().then((res) => {
          if (res.status === 200) {
            this.staticTypes.deviceTypes = res.data;
            this.selectAllDeviceTypes();
          }
        })
      },
      handleSearchOption () {
        //参数校验
        if(this.formInline.type === 1 && this.staticTypes.device_type_id.length === 0){
          this.$message({
            message: "请至少选择一个设备类型进行查询！",
            type: 'warning'
          });
          return false;
        }
        if(this.formInline.type === 2 && this.staticTypes.device_id.length === 0){
          this.$message({
            message: "请至少选择一个设备进行查询！",
            type: 'warning'
          });
          return false;
        }
        if(this.formInline.type === 1){
          this.formInline.device_id = "";
          if(this.staticTypes.device_type_id.includes(''))
            this.formInline.device_type_id = '';
          else
            this.formInline.device_type_id = this.staticTypes.device_type_id.toString();
        }else{
          this.formInline.device_type_id = "";
          if(this.staticTypes.device_id.includes(''))
            this.formInline.device_id = '';
          else
            this.formInline.device_id = this.staticTypes.device_id.toString();
        }
        return true;
      },
      searchData () {
        //处理检索参数
        let flag = this.handleSearchOption();
        if(flag){
          let $this = this;
          $this.loadLock = true;
          this.$post('java', 'elcmAnalysis/malAnalysisIndex', this.formInline).then((res) => {
            $this.loadLock = false;
            if (res.status === 200) {
              $this.baseData = res.data;
              $this.renderChart();//渲染echarts
            } else {
              $this.$message({
                message: res.msg,
                type: 'error'
              });
            }
          }, err => {
            $this.loadLock = false;
          });
        }
      },
      getMalTrendData () {
        //处理检索参数
        let flag = this.handleSearchOption();
        if(flag){
          let $this = this;
          $this.loadLock = true;
          this.$post('java', 'elcmAnalysis/malCountByCycle', this.formInline).then((res) => {
            $this.loadLock = false;
            if (res.status === 200) {
              $this.malTrendData = res.data;
              $this.renderLineChart();//渲染echarts
            } else {
              $this.$message({
                message: res.msg,
                type: 'error'
              });
            }
          }, err => {
            $this.loadLock = false;
          });
        }
      },
      resizeHandler: function () {
        this.$nextTick(() => {
          if(document.getElementById('mid-left')){
            this.$echarts.init(document.getElementById('mid-left')).resize();
            this.$echarts.init(document.getElementById('mid-right')).resize();
            this.$echarts.init(document.getElementById('condition-bottom')).resize();
          }
        })
      },
      renderChart () {
        this.renderPieChart();//渲染故障紧急程度统计饼图
        this.renderBarChart();//渲染故障次数统计柱形图
      },
      renderPieChart () {
        let urgencyCount = this.baseData.urgencyCount;
        let $this = this;
        let Chart = this.$echarts.init(document.getElementById('mid-left'));
        // 绘制图表
        Chart.setOption(
          {
            tooltip: {
              trigger: 'item',
              formatter: '{a} <br/>{b}: {c} ({d}%)'
            },
            legend: {
              type:'scroll',
              orient: 'vertical',  //垂直显示
              y: 'center',    //延Y轴居中
              x: 'right', //居右显示
              left: '78%',
              z: 0,//二级层叠控制，默认6,同一个canvas（相同zlevel）上z越高约靠顶层。
              data: ['高', '中', '低', '高-转维修', '高-未转维修', '中-转维修', '中-未转维修', '低-转维修', '低-未转维修'],
              textStyle: { //图例文字的样式
                color: '#fff',
              },
              icon: 'circle'
            },
            series: [
              {
                name: '总体紧急程度分布',
                type: 'pie',
                center: ['40%', '50%'],
                selectedMode: 'single',
                radius: [0, '30%'],
                label: {
                  position: 'inner'
                },
                data: [
                  {value: urgencyCount.innerRing.high, name: '高', selected: true,itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#601ACA'},
                            {offset: 1, color: '#3474F6'}
                          ]
                        ),
                      }
                    }},
                  {value: urgencyCount.innerRing.middle, name: '中',itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#CA7217'},
                            {offset: 1, color: '#FBC218'}
                          ]
                        )
                      }
                    }},
                  {value: urgencyCount.innerRing.low, name: '低',itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#88DCF2'},
                            {offset: 1, color: '#76BAF6'}
                          ]
                        )
                      }
                    }}
                ]
              },
              {
                name: '详细紧急程度分布',
                type: 'pie',
                center: ['40%', '50%'],
                radius: ['40%', '55%'],
                avoidLabelOverlap: true,//对，就是这里avoidLabelOverlap
                label: {
                  normal: {
                    show: true,
                    textStyle: {
                      color: '#fff',
                    }
                  }
                },
                data: [
                  {value: urgencyCount.outerRing.high_repair, name: '高-转维修',itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#B6B2F3'},
                            {offset: 1, color: '#82A6F7'}
                          ]
                        )
                      }
                    }},
                  {value: urgencyCount.outerRing.high_not_repair, name: '高-未转维修',itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#F6CA84'},
                            {offset: 1, color: '#EFA280'}
                          ]
                        )
                      }
                    }},
                  {value: urgencyCount.outerRing.middle_repair, name: '中-转维修',itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#EBAEDA'},
                            {offset: 1, color: '#E5829A'}
                          ]
                        )
                      }
                    }},
                  {value: urgencyCount.outerRing.middle_not_repair, name: '中-未转维修',itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#2CA8D6'},
                            {offset: 1, color: '#26A4D4'}
                          ]
                        )
                      }
                    }},
                  {value: urgencyCount.outerRing.low_repair, name: '低-转维修',itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#F8B0F5'},
                            {offset: 1, color: '#C872E9'}
                          ]
                        )
                      }
                    }},
                  {value: urgencyCount.outerRing.low_not_repair, name: '低-未转维修',itemStyle: {
                      normal: {//颜色渐变
                        color: new $this.$echarts.graphic.LinearGradient(
                          0, 0, 0, 1,
                          [
                            {offset: 0, color: '#4749EB'},
                            {offset: 1, color: '#4749EB'}
                          ]
                        )
                      }
                    }}
                ]
              }
            ]
          }
        );
      },
      renderBarChart () {
        let malDeviceCount = this.baseData.malDeviceCount;
        let Chart = this.$echarts.init(document.getElementById('mid-right'));
        // 绘制图表
        Chart.setOption({
          legend: {
            data: ['故障数'],
            y: 10,
            textStyle: {
              color: '#fff',
            },
            icon: 'circle'
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {            // 坐标轴指示器，坐标轴触发有效
              type: 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
            }
          },
          xAxis: {
            type: 'category',
            data: malDeviceCount.xAxis,
            axisLabel: {
              textStyle: {
                color: '#fff',
              },
            }
          },
          grid: {
            left: '3%',
            right: '3%',
            bottom: '10%',
            containLabel: true
          },
          // 区域缩放控制器
          dataZoom: {
            orient: 'horizontal',         // 布局方式，默认为水平布局，可选为：
            backgroundColor: 'rgba(0,0,0,0)',    // 背景颜色
            dataBackgroundColor: '#eee',       // 数据背景颜色
            fillerColor: 'rgba(144,197,237,0.2)', // 填充颜色
            handleColor: 'rgba(70,130,180,0.8)',       // 手柄颜色
            textStyle: {
              color: '#fff',
            },
            bottom: '8%',
          },
          yAxis: {
            type: 'value',
            axisLabel: {
              textStyle: {
                color: '#fff',
              },
            },
            splitLine: {
              show: true,
              lineStyle: {
                color: '#202A46',
                width: 1
              }
            },
            axisTick: {
              show: false
            },
          },
          series: [{
            name: '故障数',
            data: malDeviceCount.series,
            type: 'bar',
            barWidth: 10,
            label: {
              show: true,
              position: 'top',

              textStyle: {
                color: '#4AB4F0',
              },
            },
            itemStyle: {
              normal: {
                color: new this.$echarts.graphic.LinearGradient(
                  0, 0, 0, 1,
                  [
                    {offset: 0, color: '#3ADCDE'},                   //柱图渐变色
                    {offset: 1, color: '#4AB4F0'},                   //柱图渐变色
                  ]
                ),
                barBorderRadius: [5, 5, 0, 0]
              },
            },
          }]
        });
      },
      renderLineChart () {
        let malTrendData = this.malTrendData;
        let Chart = this.$echarts.init(document.getElementById('condition-bottom'));
        // 绘制图表
        Chart.setOption({
          tooltip: {
            trigger: 'axis',
            axisPointer: {            // 坐标轴指示器，坐标轴触发有效
              type: 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
            }
          },
          legend: {
            data: malTrendData.legend,
            textStyle: {
              color: '#fff',
            },
            icon: 'circle'
          },
          grid: {
            left: '1%',
            right: '2%',
            bottom: '5%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: malTrendData.xAxis,
            axisLabel: {
              textStyle: {
                color: '#fff',
              },
              formatter: (val) => {
                if(this.formInline.cycle_type === '周')
                  return val.slice(0, val.indexOf("("));
                else
                  return val;
              },
            }
          },
          yAxis: {
            name: '（次）      ',
            nameTextStyle:{//y轴上方单位的颜色
              color:'#fff',
            },
            type: 'value',
            axisLabel: {
              textStyle: {
                color: '#fff',
              },
            },
            splitLine: {
              show: true,
              lineStyle: {
                color: '#202A46',
                width: 1
              }
            },
          },
          series: [
            {
              name: malTrendData.series[0].name,
              type: 'bar',
              stack: '故障次数',
              barWidth: 10,
              data: malTrendData.series[0].data,
              itemStyle: {
                normal: {//颜色渐变
                  color: new this.$echarts.graphic.LinearGradient(
                    0, 0, 0, 1,
                    [
                      {offset: 0, color: '#FD6E92'},
                      {offset: 1, color: '#FF9474'}
                    ]
                  ),
                  barBorderRadius: [5, 5, 0, 0]
                }
              }
            },
            {
              name:  malTrendData.series[1].name,
              type: 'bar',
              stack: '转维修次数',
              barWidth: 10,
              data: malTrendData.series[1].data,
              itemStyle: {
                normal: {//颜色渐变
                  color: new this.$echarts.graphic.LinearGradient(
                    0, 0, 0, 1,
                    [
                      {offset: 0, color: '#4AB4F0'},
                      {offset: 1, color: '#3ADCDE'}
                    ]
                  ),
                  barBorderRadius: [5, 5, 0, 0]
                }
              }
            }
          ]
        })
      },
      selectAllDeviceTypes() {
        if (this.staticTypes.device_type_id.length < this.staticTypes.deviceTypes.length) {
          this.staticTypes.device_type_id = []
          this.staticTypes.deviceTypes.map((item) => {
            this.staticTypes.device_type_id.push(item.device_type_id)
          })
          this.staticTypes.device_type_id.unshift('')
        } else {
          this.staticTypes.device_type_id = [];
        }
      },
      selectAllDevices() {
        if (this.staticTypes.device_id.length < this.staticTypes.deviceList.length) {
          this.staticTypes.device_id = []
          this.staticTypes.deviceList.map((item) => {
            this.staticTypes.device_id.push(item.device_id)
          })
          this.staticTypes.device_id.unshift('')
        } else {
          this.staticTypes.device_id = [];
        }
      },
    },
    watch: {
      'staticTypes.device_type_id': function(newVal){
        if (!newVal.includes('') && newVal.length === this.staticTypes.deviceTypes.length) {
          this.staticTypes.device_type_id.unshift('')
        } else if (newVal.includes('') && (newVal.length - 1) < this.staticTypes.deviceTypes.length) {
          this.staticTypes.device_type_id = this.staticTypes.device_type_id.filter((item) => {
            return item !== ''
          })
        }
      },
      'staticTypes.device_id': function(newVal){
        if (!newVal.includes('') && newVal.length === this.staticTypes.deviceList.length) {
          this.staticTypes.device_id.unshift('')
        } else if (newVal.includes('') && (newVal.length - 1) < this.staticTypes.deviceList.length) {
          this.staticTypes.device_id = this.staticTypes.device_id.filter((item) => {
            return item !== ''
          })
        }
      },
    }
  }
</script>

<style scoped lang='scss'>
  .analysis-faultAnalysis{
    .el-divider {
      background: $positive-fa;
      width: 2px;
      height: 11px;
      margin: 0 2px;
    }
    .title-span{
      width: 64px;
      height: 8px;
      font-size: 12px;
      font-weight: 400;
      color: #FFFFFE;
      line-height: 8px;
    }
    .condition-warp {
      padding: $box-inner-gap;
      background-color: $stable;
      width: 100%;
      .form-box {
        display: inline-block;
        .form-span{
          color: $light;
        }
      }
    }
    .condition-top{
      height: 100px;
      margin-top: $box-outer-gap;
      width: 100%;
      .top-title{
        font-size: 20px;
        color: $light;
        font-weight: 600;
      }
      .top-left{
        width: 50.4%;
        height: 100%;
        background-color: $stable;
        float: left;
      }
      .top-right{
        width: 49%;
        height: 100%;
        background-color: $stable;
        float: left;
        margin-left: $box-outer-gap;
      }
      .top-row{
        margin-top: 10px;
        text-align: center;
        .detail-image{
          width: 90px;
          height: 90px;
        }
        .top-div-count{
          margin-top: 10px;
          text-align: left;
        }
        .top-left-image-mid{
          margin-left: 30px!important;
        }
        .top-left-image-right{
          margin-left: 75px!important;
        }
        .top-left-div-mid{
          margin-right: 100px!important;
        }
        .top-left-div-right{
          margin-right: 20px!important;
        }
        .top-right-div-left{
          margin-right: 140px!important;
        }
        .top-right-image-mid{
          margin-left: 30px!important;
        }
        .top-right-div-mid{
          margin-right: 110px!important;
        }
        .top-right-image-right{
          margin-left: 100px!important;
        }
        .top-right-div-right{
          margin-right: 50px!important;
        }
        .top-div{
          float: right;
          margin-right: 130px;
          margin-top: 15px;
          .top-each{
            font-size: 12px;
            color: $light;
            width: 63px;
            font-weight: 400;
          }
          .top-count{
            font-size: 25px;
            color: $light;
            width: 63px;
            font-weight: 400;
          }
        }
      }
    }
    .condition-mid{
      height: 345px;
      width: 100%;
      margin-top: $box-outer-gap;
      .mid-left{
        padding: 10px;
        background-color: $stable;
        width: 30%;
        height: 100%;
        float: left;
        .mid-left-chart{
          height: 98%;
        }
      }
      .mid-right{
        margin-left: $box-outer-gap;
        padding-right: 0;
        background-color: $stable;
        width: 69.4%;
        height: 100%;
        float: left;
        .mid-right-chart{
          height: 98%;
        }
      }
    }
    .condition-bottom{
      height: 290px;
      width: 100%;
      margin-top: $box-outer-gap;
      padding: 10px;
      background-color: $stable;
      .bottom-chart{
        height: 100%;
      }
      .bottom-option{
        float: right;
        margin-right: 10px;
        color: $light;
        position:relative;
        z-index:99
      }
    }
  }
</style>
