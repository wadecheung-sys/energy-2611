<!--用电/水/气报表template-->
<template>
  <div class="elec-report-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="top-bar">
      <ul class="type-choose-box left">
        <li class="type-choose-item" v-for="item in cateType[type]"
            :value="item.value"
            :class="{'active':item.checked}"
            @click="onTypeClick(item,'changeReportType')"
        >
          {{item.name}}
        </li>

      </ul>
    </div>
    <div class="main-warp">
      <el-row class="chart-box" :gutter="5">
        <el-col :sm="6" :md="4">

          <div class="tree-box">
            <div>报表类型：<span class="cur-type-name">{{curTypeName}}</span></div>
            <div class="dis-box">
              集装箱
              <!-- <el-select v-model="currentSelectedReport" placeholder="请选择报表" @change="query('refreshTree')">
                <el-option
                  v-for="item in reportoptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id">
                </el-option>
              </el-select> -->
            </div>
            <div>分类能耗</div>
            <el-tree
              ref="tree"
              :data="treeData"
              show-checkbox
              node-key="category_id"
              :default-expanded-keys="defaultCheckedTreeKey"
              :default-checked-keys="defaultCheckedTreeKey"
              :props="{'label':'text','children':'nodes'}"
            ><span class="span-ellipsis" slot-scope="{ node, data }">
                <span :title="node.label">{{ node.label }}</span>
              </span>
            </el-tree>
          </div>
        </el-col>
        <el-col :sm="18" :md="20">
          <div class="table-box">
            <div class="table-top">
              <ul class="report-type">
                <li class="report-type-item" v-for="item in dateType"
                    :value="item.value"
                    :class="{'active':item.checked}"
                    @click="onDateTypeClick(item)">
                  {{item.name}}
                </li>
              </ul>

              <!--<div class="right" v-if="type==='water'">-->
              <!--<el-button type="primary" v-if="type === 'water'" @click="dialogFormVisible = true">数据录入</el-button>-->
              <!--</div>-->

            </div>
            <div class="table-bottom">
              <span>选择日期：</span>
              <div class="time-picker-box day-time-picker" v-if="currentSelectedDateType === 'hour_data'">
                <el-date-picker
                  v-model="selectedDayDateFrom"
                  type="date"
                  :picker-options="pickerOptionsDay"
                  value-format="yyyy-MM-dd"
                  placeholder="选择日期"
                  @change="onPickTimeClick(selectedDayDateFrom,'selectedDayDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>

              <div class="time-picker-box days-time-picker"
                   v-if="currentSelectedDateType === 'day_data'&& this.userResisterTimeNoHour">

                <el-date-picker
                  v-model="selectedDaysDateFrom"
                  type="date"
                  value-format="yyyy-MM-dd"
                  :picker-options="pickerOptionsDaysFrom"
                  placeholder="开始日期"
                  @change="onPickTimeClick(selectedDaysDateFrom,'selectedDaysDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
                <el-date-picker
                  v-model="selectedDaysDateTo"
                  value-format="yyyy-MM-dd"
                  :picker-options="pickerOptionsDaysTo"
                  type="date"
                  placeholder="结束日期"
                  @change="onPickTimeClick(selectedDaysDateTo,'selectedDaysDateTo')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>

              <div class="time-picker-box days-time-picker"
                   v-if="currentSelectedDateType === 'ep_data'&& this.userResisterTimeNoHour">

                <el-date-picker
                  v-model="selectedDaysDateFrom"
                  type="date"
                  value-format="yyyy-MM-dd"
                  :picker-options="pickerOptionsDaysFrom"
                  placeholder="开始日期"
                  @change="onPickTimeClick(selectedDaysDateFrom,'selectedDaysDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
                <el-date-picker
                  v-model="selectedDaysDateTo"
                  value-format="yyyy-MM-dd"
                  :picker-options="pickerOptionsDaysTo"
                  type="date"
                  placeholder="结束日期"
                  @change="onPickTimeClick(selectedDaysDateTo,'selectedDaysDateTo')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>

              <div class="time-picker-box month-time-picker"
                   v-if="currentSelectedDateType === 'month_data'&& this.userResisterTimeNoHour">
                <el-date-picker
                  v-model="selectedMonthDateFrom"
                  type="month"
                  value-format="yyyy-MM"
                  :picker-options="pickerOptionsMonthFrom"
                  placeholder="开始日期"
                  @change="onPickTimeClick(selectedMonthDateFrom,'selectedMonthDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
                <el-date-picker
                  v-model="selectedMonthDateTo"
                  type="month"
                  value-format="yyyy-MM"
                  :picker-options="pickerOptionsMonthTo"
                  placeholder="结束日期"
                  @change="onPickTimeClick(selectedMonthDateTo,'selectedMonthDateTo')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>
              <div class="time-picker-box year-time-picker"
                   v-if="currentSelectedDateType === 'year_data'&& this.userResisterTimeNoHour">
                <el-date-picker
                  v-model="selectedYearDateFrom"
                  type="year"
                  value-format="yyyy"
                  :picker-options="pickerOptionsYearTo"
                  placeholder="开始日期"
                  @change="onPickTimeClick(selectedYearDateFrom,'selectedYearDateFrom')"
                  :clearable="false"
                >
                </el-date-picker>
                <el-date-picker
                  v-model="selectedYearDateTo"
                  type="year"
                  value-format="yyyy"
                  :picker-options="pickerOptionsYearTo"
                  placeholder="结束日期"
                  @change="onPickTimeClick(selectedYearDateTo,'selectedYearDateTo')"
                  :clearable="false"
                >
                </el-date-picker>
              </div>
              <el-button type="primary" @click="query('')">查询</el-button>

              <div class="tool-box right">
                <ul class="tool-list">
                  <el-button class="tool-item download" type="primary" :loading="loadingBtnFlag === '2'"
                             @click="download">下载
                  </el-button>
                  <el-button class="tool-item print" :loading="loadingBtnFlag === '3'" type="primary" @click="print()">
                    打印
                  </el-button>
                </ul>
              </div>
            </div>

          </div>
          <div class="table-content">
            <el-table
              :data="tableData"
              border
              max-height="598"
              style="width: 100%">
              <el-table-column :prop="item.prop" :label="item.label" :fixed="item.type === 'fixed'?'left':false"
                               v-for="(item,$index) in tableHeader" show-overflow-tooltip>
              </el-table-column>
              <!--<el-table-column prop="1级"></el-table-column>-->
              <!--<el-table-column prop="2020-11-09日"></el-table-column>-->
              <div slot="empty">
                <empty-data></empty-data>
              </div>
            </el-table>
          </div>
          <div id="table_print" v-show="false">
            <el-table
              :data="tableData"
              border
              max-height="598"
              style="width: 100%">
              <el-table-column :prop="item.prop" :label="item.label"
                               v-for="(item,$index) in tableHeader" show-overflow-tooltip>
              </el-table-column>
              <!--<el-table-column prop="1级"></el-table-column>-->
              <!--<el-table-column prop="2020-11-09日"></el-table-column>-->
              <div slot="empty">
                <empty-data></empty-data>
              </div>
            </el-table>
          </div>
        </el-col>
      </el-row>
      <el-dialog class="gg-dialog" title="录入结算用数量:" :visible.sync="dialogFormVisible">
        <el-form :model="form" label-width="100px">
          <el-form-item label="结算月份：">
            <el-date-picker
              v-model="form.udate"
              type="month"
              value-format="yyyy-MM"
              placeholder="选择月">
            </el-date-picker>
          </el-form-item>
          <el-form-item label="结算用数量：">
            <el-col :span="6">
              <el-input v-model="form.amount" placeholder="请输入结算用数量"></el-input>
            </el-col>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取 消</el-button>
          <el-button type="primary" @click="loggingData">确 定</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>
<script>
  import { getLastDay, getNowFormatDate, formatDate, getTreeListByParams, getFactoryList } from '../utils/tools';
  import emptyData from '@/pages/common/empty';

  export default {
    name: 'electricityReport',
    props: [
      'type'
    ],
    components: {
      emptyData
    },
     watch: {
      type:  {
            immediate: true,//很重要！！
            handler(type){
              if(type==1){
                //用电报表
                  this.dateType=[
                  {name: '分时报表', value: 'hour_data', checked: true},
                  {name: '日报表(kwh)', value: 'day_data', checked: false},
                  {name: '月报表(kwh)', value: 'month_data', checked: false},
                  {name: '年报表(kwh)', value: 'year_data', checked: false},
                  // {name: '表底数报表(kwh)', value: 'ep_data', checked: false}
                ]
                this.currentSelectedDateType='hour_data'
              }else if(type==2){
                //用水报表
                this.dateType=[
                  // {name: '分时报表', value: 'hour_data', checked: false},
                  {name: '日报表(t)', value: 'day_data', checked: true},
                  {name: '月报表(t)', value: 'month_data', checked: false},
                  {name: '年报表(t)', value: 'year_data', checked: false}
                ]
                this.currentSelectedDateType='day_data'
              }else {
                //用油报表
                this.dateType=[
                  {name: '月报表(L)', value: 'month_data', checked: true},
                  {name: '年报表(L)', value: 'year_data', checked: false}
                ]
                this.currentSelectedDateType='day_data'
              }
              console.log('this.timeType==>',this.timeType)
            }
         },

      },
    data () {
      return {
        userResisterTime: '',
        userResisterTimeNoHour: '',
        selectedDayDateFrom: getLastDay(),//分时报表日期
        pickerOptionsDay: {
          disabledDate: (time) => {
            if (this.selectedDayDateFrom != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },

        selectedDaysDateFrom: getLastDay(),//日报表开始时间
        pickerOptionsDaysFrom: {
          disabledDate: (time) => {
            if (this.selectedDaysDateFrom != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedDaysDateTo: getLastDay(),//日报表结束时间
        pickerOptionsDaysTo: {
          disabledDate: (time) => {
            if (this.selectedDaysDateTo != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },

        selectedMonthDateFrom:getNowFormatDate('month'),//月报表开始时间
        pickerOptionsMonthFrom: {
          disabledDate: (time) => {
            if (this.selectedMonthDateFrom != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedMonthDateTo: getNowFormatDate('month'),//月报表结束时间
        pickerOptionsMonthTo: {
          disabledDate: (time) => {
            if (this.selectedMonthDateTo != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },

        selectedYearDateFrom: getNowFormatDate('year') + '',//年报表开始时间
        pickerOptionsYearFrom: {
          disabledDate: (time) => {
            if (this.selectedYearDateFrom != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedYearDateTo: getNowFormatDate('year') + '',//年报表结束时间
        pickerOptionsYearTo: {
          disabledDate: (time) => {
            if (this.selectedYearDateTo != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },

        currentSelectedDateType: 'day_data',
        currentSelectedDateTypeName: '',
        curTypeName: '支路报表',
        tableContent: '',
        loadLock: false,//整个页loading动画锁
        loadingBtnFlag: '1',//'1':没有loading，'2'下载loading '3'打印loading
        cateType: {
          '1': [
            // {name: '分项报表', value: '1', checked: true},
            // {name: '分区报表', value: '2', checked: false},
            {name: '低压报表', value: '3', checked: true},
            {name: '高压报表', value: '5', checked: false}
          ],
          '2': [
            {name: '分项报表', value: '1', checked: true},
            // {name: '分区报表', value: '2', checked: false},
            // {name: '支路报表', value: '3', checked: false}
          ],
          '3': [
            {name: '分项报表', value: '1', checked: true},
          ],
          '4': [
            {name: '分项报表', value: '1', checked: true},
            // {name: '分区报表', value: '2', checked: false},
            // {name: '支路报表', value: '3', checked: false}
          ]
        },
        tableData: [],
        tableHeader: [],
        dateType: [
          {name: '分时报表', value: 'hour_data', checked: false},
          {name: '日报表(kwh)', value: 'day_data', checked: true},
          {name: '月报表(kwh)', value: 'month_data', checked: false},
          {name: '年报表(kwh)', value: 'year_data', checked: false},
          {name: '表底数报表(kwh)', value: 'ep_data', checked: false}
        ],
        //树结构数据
        treeData: [],
        defaultCheckedTreeKey: [],
        currentSelectedDis: '',
        options: [],
        dialogFormVisible: false,
        currentSelectedReport:1,
        reportoptions: [
          {'id' : 1, 'name' :'低压报表' },
          {'id' : 2, 'name' :'高压报表' }
        ],
        form: {
          udate: getNowFormatDate('month'),
          amount: 0
        },
        apiurl: {
          1: {
            getData: 'elec_report/index',
            downLoad: 's1/elec_report/index',
            print: 'elec_report/index',
            room_type: '1',
          },
          2: {
            getData: 'elec_report/index',
            downLoad: 's1/elec_report/index',
            print: 'elec_report/index',
            room_type: '2',
          },
          4: {
            getData: 'elec_report/index',
            downLoad: 's1/elec_report/index',
            print: 'elec_report/index',
            room_type: '4',
          },
          3: {
            getData: 'elec_report/index',
            downLoad: 's1/elec_report/index',
            print: 'elec_report/index',
            room_type: '3',
          }
        }
      };
    },
    created () {
      this.loadLock = true;
      let obj = {};
      //用能类型
      this.cateType[this.type].forEach(function (item, i) {
        if (item.checked) {
          obj.category_type = item.value;
        }
      });

      obj.room_type = this.type;
      obj.room_id = 0;
      getFactoryList().then((json) => {
        this.loadLock = false;
        if (json.status === 200) {
          this.options = json.data.data_list;
          this.currentSelectedDis = this.options[0].id;
          obj.factory_id = this.currentSelectedDis;

          this.getTree(obj);
        }

      });

    },
    mounted () {

    },
    methods: {
      getData: function (param, type) {
        let $this = this;
        this.$post('php', this.apiurl[this.type].getData, param).then((response) => {
          $this.loadLock = false;

          $this.userResisterTime = response.data.project_time;
          $this.userResisterTimeNoHour = this.userResisterTime.split(' ')[0];
          if (type === 'init') {
            let lastDay = getLastDay(),
             lastMonth = getLastDay('month'),
              lastYearMonth = getLastDay('year', 'month'),
              lastYearYear = getLastDay('year', 'year');
            $this.selectedDaysDateFrom = (new Date(lastDay).getTime() > new Date($this.userResisterTimeNoHour).getTime()) ? lastDay : $this.userResisterTimeNoHour;
            $this.selectedMonthDateFrom = (new Date(lastYearMonth).getTime() > new Date($this.userResisterTimeNoHour).getTime()) ? lastYearMonth : $this.userResisterTimeNoHour;//月报表开始时间
            $this.selectedYearDateFrom = (new Date(lastYearYear).getTime() > new Date($this.userResisterTimeNoHour).getTime()) ? lastYearYear : $this.userResisterTimeNoHour.split('-')[0];//年报表开始时间
          }

          this.tableData = response.data.table_content;
          this.tableHeader = response.data.table_title;

        }, err => {
          this.loadLock = false;
        });
      },
      getTree (obj) {
        getTreeListByParams(obj).then((res) => {
          if (res.status === 200) {
            this.treeData = res.data.data_list;
            if(this.type==1){
                //用电报表
                this.defaultCheckedTreeKey=[]
                }else{
                  //用水报表
                  this.defaultCheckedTreeKey=[]
                }


            this.getData(this.getCondition(), 'init');
          }

        });
      },
      onTypeClick: function (item, type) {
        this.cateType[this.type].forEach(function (i, index) {
          i.checked = false;
        });
        this.curTypeName = item.name;
        item.checked = !item.checked;

        this.defaultCheckedTreeKey = [];
        this.treeData = [];

        let obj = {};
        //用能类型
        this.cateType[this.type].forEach(function (item, i) {
          if (item.checked) {
            obj.category_type = item.value;
          }
        });

        obj.room_type = this.type;
        obj.room_id = 0;
        obj.factory_id = this.currentSelectedDis;

        this.getTree(obj);
        this.query('');
      },
      onDateTypeClick: function (item) {
        this.dateType.forEach(function (i, index) {
          i.checked = false;
        });
        this.currentSelectedDateType = item.value;
        item.checked = !item.checked;
      },
      onPickTimeClick: function (time, attrName) {
        let curSelectedTimeType = '', curSelectedTimeFormatType = '';
        //分时报表类型
        this.dateType.forEach(function (item, i) {
          if (item.checked) {
            curSelectedTimeType = item.value;
          }
        });

        switch (curSelectedTimeType) {
          case 'years_data':
            curSelectedTimeFormatType = 'year';
            break;
          case 'months_data':
            curSelectedTimeFormatType = 'month';
            break;
        }
        this.userResisterTimeNoHour = this.userResisterTime.split(' ')[0];

        let curSelectedTime = formatDate(new Date(this.userResisterTimeNoHour), curSelectedTimeFormatType) + '';
        if (new Date(time).getTime() < new Date(curSelectedTime).getTime()) {
          this.$message.warning('输入日期不在使用区间,系统注册时间为：' + this.userResisterTime);
          this[attrName] = curSelectedTime;
          return false;
        }
      },
      getTreeChildId: function (data) {
        let result = [];
        let rr = function (arr) {
          arr.forEach(function (item, i) {
            result.push(item.category_id);
            if (item.nodes.length > 0) {
              rr(item.nodes);
            }
          });
        };
        rr(data);

        return result;
      },
      getCondition: function (type) {
        let params = {};
//        params.prints = true;
        //用能类型
        this.cateType[this.type].forEach(function (item, i) {
          if (item.checked) {
            params.category_type = item.value;
          }
        });
        //分时报表类型
        this.dateType.forEach(function (item, i) {
          if (item.checked) {
            params.date_type = item.value;
          }
        });

        //切换报表类型

        if (this.$refs.tree.getCheckedKeys().length > 0) {
          let allNode = [];
          allNode = this.$refs.tree.getCheckedKeys().concat(this.$refs.tree.getHalfCheckedKeys()).join(',');
          params.select_category_ids = allNode;
        } else {
          params.select_category_ids = '';
        }

        params.room_type = this.type;

        params.report_type = this.currentSelectedReport;
        //分时报表类型值

        switch (this.currentSelectedDateType) {
          case 'hour_data':

            params.date_from = this.selectedDayDateFrom ? this.selectedDayDateFrom : 0;
            params.date_to = this.selectedDayDateFrom ? this.selectedDayDateFrom : 0;
            this.currentSelectedDateTypeName = '(分时报表)：' + params.date_from;
            break;
          case 'day_data':
            params.date_from = this.selectedDaysDateFrom ? this.selectedDaysDateFrom : 0;
            params.date_to = this.selectedDaysDateTo ? this.selectedDaysDateTo : 0;
            this.currentSelectedDateTypeName = '(日报表)：' + params.date_from + '至' + params.date_to;
            break;
          case 'month_data':
            params.date_from = this.selectedMonthDateFrom ? this.selectedMonthDateFrom : 0;
            params.date_to = this.selectedMonthDateTo ? this.selectedMonthDateTo : 0;
            this.currentSelectedDateTypeName = '(月报表)：' + params.date_from + '至' + params.date_to;
            break;
          case 'year_data':
            params.date_from = this.selectedYearDateFrom ? this.selectedYearDateFrom : 0;
            params.date_to = this.selectedYearDateTo ? this.selectedYearDateTo : 0;
            this.currentSelectedDateTypeName = '(年报表)：' + params.date_from + '至' + params.date_to;
            break;
          case 'ep_data':
            params.date_from = this.selectedDaysDateFrom ? this.selectedDaysDateFrom : 0;
            params.date_to = this.selectedDaysDateTo ? this.selectedDaysDateTo : 0;
            this.currentSelectedDateTypeName = '(日表底数报表)：' + params.date_from + '至' + params.date_to;
            break;
        }

        //区域
        //params.factory_id = this.currentSelectedDis;

        return params;
      },
      query (reloadTree) {

        this.getData(this.getCondition(reloadTree));
      },

      //用水报表定制：增加用水量
      loggingData: function () {
        let param = {}, $this = this;
        param.udate = this.form.udate;
        param.amount = this.form.amount;
        this.$post('php', 'water_report/add_water_usage', param).then((response) => {
          $this.dialogFormVisible = false;
          if (response.status === 200) {
            this.$message.success(response.msg);
            $this.query('');
          } else {
            this.$message.error(response.msg);
          }
        }, err => {
          $this.dialogFormVisible = false;
          this.$message.error('请求发生错误，请稍后重试');
        });
      },
      download () {
        this.loadingBtnFlag = '2';
        let conditionObj = this.getCondition(), conditionStr = '';
        let flag = 0;
        for (let index in conditionObj) {
          flag++;

          if (flag > 1) {
            conditionStr += '&';
          }
          conditionStr += index;
          conditionStr += '=';
          conditionStr += conditionObj[index];

        }

        let a = document.createElement('a');
        a.setAttribute('href', this.apiurl[this.type].downLoad + '?' + conditionStr);
        a.setAttribute('download', '');
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
      },
      print () {
        this.loadingBtnFlag = '3';
        let $this = this;

        let content = document.querySelector('#table_print').innerHTML;

        let mywindow = window.open('', '_blank');
        let postConditionStr = $this.currentSelectedDateTypeName;
        mywindow.document.write('<html><head><title>' + postConditionStr + '</title>');
        mywindow.document.write('</head><style> body{zoom: 0.5;} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;}' +
          '</style><body>');
        mywindow.document.write('<table style="width: 100%">' + content + '</table>');
        mywindow.document.write('</body></html>');
//          content.style.width = '100%';
        mywindow.document.close(); // necessary for IE >= 10
        mywindow.focus(); // necessary for IE >= 10*/

        mywindow.print();
        //mywindow.close();
        this.loadingBtnFlag = '1';
      },
      deleteRow (index, rows) {
        rows.splice(index, 1);
      }
    }
  };
</script>
<style scoped lang="scss">

  .elec-report-warp {
    height: 100%;
    ul {
      line-style: none;
      padding: 0;
      li {
        display: inline-block;
        color: $light;
        margin-right: 8px;
        font-size: 12px;
      }
    }

    .top-bar {
      background-color: $stable;
      overflow: hidden;
      padding: 8px;

      .type-choose-item {
        padding: 10px;
        border-radius: 4px;
        background-color: $bg;
        cursor: pointer;
        &.active {
          background-color: $positive;
        }

      }
    }
    .main-warp {
      margin-top: $box-outer-gap;
      .tree-box {
        height: 730px;
        color: $light;
        background-color: $stable;
        text-align: left;
        padding: 10px 10px 20px;
        font-size: 14px;
        line-height: 20px;
        overflow-y: auto;

        .dis-box {
          margin: 8px 0;
        }

        .cur-type-name {
          color: $positive-fa;
        }

        .span-ellipsis {
          width: 100%;
          font-size: $font-size-small;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          display: block;
        }
      }
      .table-box {
        text-align: left;
        padding: $box-inner-gap;
        background-color: $stable;

        .table-top {
          margin-bottom: $box-inner-gap;
          .report-type-item {
            padding: 10px;
            border-radius: 4px;
            background-color: $bg;
            cursor: pointer;
            &.active {
              background-color: $positive;
            }
          }

        }

        .table-bottom {
          color: $light;
          .time-picker-box {
            display: inline-block;
          }
        }
      }

      .table-content {
        margin-bottom: 0px;
        padding: $box-inner-gap;
        margin-top: $box-outer-gap;
        background-color: $stable;
        overflow-x: auto;
        width: 100%;
         /deep/ .el-table__body-wrapper::-webkit-scrollbar {
    width: 10px; // 横向滚动条
    height: 10px; // 纵向滚动条 必写
  }
      }

    }
  }
</style>
