<template>
  <div class="cold-chart-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <div class="type-warp">
      <el-radio-group v-model="curType" @change="onChangeType">
        <el-radio-button :label="item.value" v-for="item in types">{{item.name}}</el-radio-button>
      </el-radio-group>
      <div class="tool-box right">
        <ul class="tool-list">
          <el-button
            class="tool-item download"
            type="primary"
            @click="dialogFormVisible = true"
          >数据导入
          </el-button>
          <el-button
            class="tool-item download"
            type="primary"
            :loading="loadingBtnFlag === '2'"
            @click="download()"
          >下载
          </el-button>
          <el-button
            class="tool-item print"
            :loading="loadingBtnFlag === '3'"
            type="primary"
            @click="print()"
          >打印
          </el-button>
        </ul>
      </div>
    </div>
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="选择日期：">
          <el-col :span="11">
            <el-date-picker value-format="yyyy-MM-dd" format="yyyy-MM-dd" type="date" placeholder="开始日期"
                            v-model="formInline.startDate"
                            :picker-options="formInline.pickerOptionsMonthFrom"
                            style="width: 100%;"></el-date-picker>
          </el-col>
          <el-col class="line" :span="2">至</el-col>
          <el-col :span="11">
            <el-date-picker value-format="yyyy-MM-dd" format="yyyy-MM-dd" placeholder="结束时间"
                            :picker-options="formInline.pickerOptionsMonthTo"
                            v-model="formInline.endDate" style="width: 100%;"></el-date-picker>
          </el-col>
        </el-form-item>
        <!--<el-form-item label="时间间隔">-->
        <!--<el-select v-model="formInline.station" placeholder="请选择" clearable>-->
        <!--<el-option></el-option>-->
        <!--</el-select>-->
        <!--</el-form-item>-->

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="chart-warp">
      <div class="temp-line-chart" v-show="curType === '0'">
        <div id="temp-line-chart" class="chart-box" v-show="chartData.length>0">
        </div>
        <div class="empty-data-warp line-data" v-if="!chartData.length">
          <empty-data></empty-data>
        </div>
      </div>
      <div class="pressure-line-chart" v-show="curType === '1'">
        <div id="pressure-line-chart" class="chart-box" v-show="chartData.length>0">
        </div>
        <div class="empty-data-warp line-data" v-if="!chartData.length">
          <empty-data></empty-data>
        </div>
      </div>

      <div class="total-water-table" id="total-water-table" v-show="curType === '2'">
        <el-table
          :data="waterTableData"
          style="width: 100%">
          <el-table-column
            prop="date"
            label="日期"
            width="180">
          </el-table-column>
          <el-table-column
            prop="hour"
            label="小时"
            width="180">
          </el-table-column>
          <el-table-column
            prop="cumulant"
            label="累计用水量(t)">
          </el-table-column>
          <div slot="empty">
            <empty-data></empty-data>
          </div>
        </el-table>
      </div>
      <div class="freezing-table" id="freezing-table" v-show="curType === '3'">
        <el-table
          :data="freezingTableData"
          style="width: 100%">
          <el-table-column
            prop="date"
            label="日期"
            width="180">
          </el-table-column>
          <el-table-column
            prop="water_number"
            label="冷水泵编号"
            width="180">
          </el-table-column>
          <el-table-column
            prop="start_time"
            label="开始时间"
            width="180">
          </el-table-column>
          <el-table-column
            prop="end_time"
            label="结束时间"
            width="180">
          </el-table-column>
          <el-table-column
            prop="cumulant"
            label="累计运行时间">
          </el-table-column>
          <div slot="empty">
            <empty-data></empty-data>
          </div>
        </el-table>
      </div>
    </div>

    <el-dialog title="录入数据" :visible.sync="dialogFormVisible" class="gg-dialog">
      <el-form :model="form" label-width="120px">
        <el-form-item label="导入数据类型：">
          <!--<el-select v-model="form.region" placeholder="请选择">-->
          <!--<el-option :label="item.name" :value="item.value" v-for="item in types"></el-option>-->
          <!--</el-select>-->
          <el-button class="tool-item print" type="primary" @click="downloadTemplate">下载模板</el-button>
        </el-form-item>
        <el-form-item label="上传文件：">
          <el-upload
            class="upload-demo"
            ref="upload"
            action=""
            :on-change="handleFileChange"
            :on-remove="handleRemove"
            :multiple="false"
            :accept="'.xls,.xlsx'"
            :file-list="dialog.fileList"
            :auto-upload="false">
            <el-button slot="trigger" size="small" type="primary">点击上传</el-button>
            <div slot="tip" class="el-upload__tip">只能上传.xlsx、.xls结尾的文件，且不超过500kbb</div>
          </el-upload>
        </el-form-item>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="onConfirmClick">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'
  import emptyData from '@/pages/common/empty'
  import {getLastDay, getNowFormatDate, formatDate} from '../../utils/tools'


  export default {
    name: 'coldSourceChart',
    components: {
      emptyData
    },
    data() {
      return {
        loadLock: false,
        loadingBtnFlag: '',
        pid: getSession("projectId"),
        formInline: {
          startDate: getNowFormatDate(),
          pickerOptionsMonthFrom: {
            disabledDate: (time) => {
              if (this.formInline.startDate != "") {
                return time.getTime() > new Date().getTime();
              }
            }
          },
          endDate: getNowFormatDate(),
          pickerOptionsMonthTo: {
            disabledDate: (time) => {
              if (this.formInline.endDate != "") {
                return time.getTime() > new Date().getTime();
              }
            }
          },
          station: []
        },
        chartData: [],
        dialogFormVisible: false,
        dialog: {
          fileList: []
        },
        form: {
          name: '',
          region: '',
          date1: '',
          date2: '',
          delivery: false,
          type: [],
          resource: '',
          desc: ''
        },
        fileList: [],
        curType: '0',
        types: [
          {name: '温度趋势图', value: '0'},
          {name: '压力趋势图', value: '1'},
          {name: '累计用水量', value: '2'},
          {name: '冷冻运行时间', value: '3'},
        ],
        waterTableData: [],
        freezingTableData: [],
      }
    },


    mounted() {
      let $this = this;
      this.getData();

    },
    methods: {
      getData: function () {
        this.loadLock = true;
        let $this = this;
        return this.$post('php', 'report/queryv3', this.buildCondition()).then(function (response) {
          $this.loadLock = false;
          if (response.status === 200) {
            $this.chartData = response.data;
            $this.$nextTick(() => {
              $this.renderPage(response.data)
            });
          } else {
            $this.$message.error(response.msg);
          }
        }, err => {
          $this.loadLock = false;
        });
      },
      renderPage: function (data) {
        let xData = [], title = '';
        switch (this.curType) {
          case '0':
            //构造数据
            let series = {inner: [], out: []};
            xData = [];
            title = '温度趋势图';
            data.forEach(function (item) {
              xData.push(item.date);
              series['inner'].push(item.in_temp);
              series['out'].push(item.out_temp);
            })
            this.renderTempChart(xData, series, title);
            break;
          case '1':
            //构造数据
            let pseries = [];
            xData = [];
            title = '压力趋势图';
            data.forEach(function (item) {
              xData.push(item.date);
              pseries.push(item.pressure);
            })
            this.renderPressureChart(xData, pseries, title);
            break;
          case '2':
            this.waterTableData = data;
            break;
          case '3':
            this.freezingTableData = data;
            break;
        }
      },
      buildOption: function (xData, data, title) {
        let $this = this;
        return {
          title: {
            text: title,
            x: 'center',
            textStyle: {
              //文字颜色
              color: '#ccc'
            }
          },
          legend: {
            orient: 'horizontal',
            right: "240",
            icon: "circle",
            textStyle: {//图例文字的样式
              color: '#fff',
            }
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: xData,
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
              },
              formatter: '{value} °C'
            }
          },
          dataZoom: [
            {
              type: 'inside'
            }
          ],
          series: data
        };
      },
      onChangeType: function () {
        this.getData();
      },
      onSubmit: function () {
        let $this = this;
        this.getData();
      },
      onConfirmClick: function () {

        let $this = this, param = {};
        //param.file=this.dialog.fileList[0].raw;

        let form = new FormData();
        form.append('file', this.dialog.fileList[0].raw);
        param.file = form;
        //console.log(param.file.get('file'));

        return this.$ajax.post("s1/report/import", form, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          $this.loadLock = false;
          if (response.status === 200) {
            $this.$message.success(response.msg);
            $this.getData();
            $this.dialogFormVisible = false;
          } else {
            $this.$message.error(response.msg);
          }
        }, err => {
          $this.loadLock = false;
        });
      },
      handleFileChange: function (val, files) {
        this.dialog.fileList = files.slice(-1);
      },
      handleRemove: function () {
        this.dialog.fileList = files.slice(-1);
      },
      downloadTemplate: function () {
        let a = document.createElement('a');
        a.setAttribute('href', 's1/report/download?type=1');
        a.setAttribute('download', "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
      },
      buildCondition: function () {
        let obj = {};
        obj.sheetNo = this.curType;
        obj.startDate = this.formInline.startDate;
        obj.endDate = this.formInline.endDate;
        return obj;
      },
      renderTempChart: function (xData, dataObj, title) {
        let $this = this;
        let barChart = this.$echarts.init(document.getElementById('temp-line-chart'));
        let data = [{ // For shadow
          type: 'line',
          barWidth: 8,
          name: '室外温度',
          itemStyle: {
            normal: {
              color: new $this.$echarts.graphic.LinearGradient(
                0, 0, 0, 1,
                [
                  {offset: 0, color: '#ff9275'},
                  {offset: 1, color: '#fd6d90'}
                ]
              )
            },
            emphasis: {
              color: new $this.$echarts.graphic.LinearGradient(
                0, 0, 0, 1,
                [
                  {offset: 0, color: '#ff9275'},
                  {offset: 1, color: '#fd6d90'}
                ]
              )
            }
          },
          data: dataObj['inner'],
          animation: false
        },
          {
            name: '室内空调温度',
            type: 'line',
            barWidth: 8,
            barCategoryGap: '10%',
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
            data: dataObj['out']
          }];
        barChart.setOption(this.buildOption(xData, data, title));
        barChart.resize();
      },
      renderPressureChart: function (xData, dataObj, title) {
        let $this = this;
        let barChart = this.$echarts.init(document.getElementById('pressure-line-chart'));
        let data = [{ // For shadow
          type: 'line',
          barWidth: 8,
          name: '室外温度',
          itemStyle: {
            normal: {
              color: new $this.$echarts.graphic.LinearGradient(
                0, 0, 0, 1,
                [
                  {offset: 0, color: '#ff9275'},
                  {offset: 1, color: '#fd6d90'}
                ]
              )
            },
            emphasis: {
              color: new $this.$echarts.graphic.LinearGradient(
                0, 0, 0, 1,
                [
                  {offset: 0, color: '#ff9275'},
                  {offset: 1, color: '#fd6d90'}
                ]
              )
            }
          },
          data: dataObj,
          animation: false
        }]
        barChart.setOption(this.buildOption(xData, data, title));
        barChart.resize();
      },

      print: function (option) {
        this.loadingBtnFlag = "3";
        this.printHtml({'htmlTitle': '冷源统计图表', 'selector': '.chart-warp', 'type': 'canvas',bgColor:'#000'});
        this.loadingBtnFlag = "";
      },
      download: function (option) {
        this.loadingBtnFlag = "2";
        this.getPdf({'htmlTitle': '冷源统计图表', 'selector': '.chart-warp',bgColor:'#000'});
        this.loadingBtnFlag = "";
      },
    }
  }
</script>
<style scoped lang="scss">
  .cold-chart-wrap {
    width: 100%;

    .type-warp {
      background-color: $stable;
      padding: $box-inner-gap;
    }
    .empty-warp {
      padding: 5.9%;
    }
    .condition-warp {
      margin-top: $box-outer-gap;
      padding: 20px;
      background-color: $stable;

      .line {
        color: $light;
        text-align: center;
      }
    }
    .chart-warp {
      background-color: $stable;
      height: 669px;
      width: 100%;
      .chart-box {
        height: 500px;
        width: 100%;
        padding: 10px 20px;
        background-color: $stable;
      }
    }
  }
</style>
