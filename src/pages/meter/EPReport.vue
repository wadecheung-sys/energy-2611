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
      <div class="tool-box right">
        <ul class="tool-list">
          <el-button class="tool-item download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">下载
          </el-button>
          <el-button class="tool-item print" :loading="loadingBtnFlag === '3'" type="primary" @click="print()">打印
          </el-button>
        </ul>
      </div>
    </div>
    <div class="main-warp">
      <el-row class="chart-box" :gutter="20">
        <el-col :sm="6" :md="4">

          <div class="tree-box">
            <div>报表类型：<span class="cur-type-name">{{curTypeName}}</span></div>
            <div class="dis-box">
              <el-select v-model="currentSelectedDis" placeholder="请选择区域" @change="query('refreshTree')">
                <el-option
                  v-for="item in options"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id">
                </el-option>
              </el-select>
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
            >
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

            </div>
            <div class="table-bottom">
              <span>选择日期：</span>
              <div class="time-picker-box day-time-picker" v-if="currentSelectedDateType === 'day_data'">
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
              <el-button type="primary" @click="query('')">查询</el-button>
            </div>

          </div>
          <div class="table-content">
            <table id="table-content">

            </table>
          </div>
        </el-col>
      </el-row>
      <el-dialog title="录入结算用数量:" :visible.sync="dialogFormVisible" class="gg-dialog">
        <el-form :model="form" label-width="100px">
          <el-form-item label="结算月份">
            <el-date-picker
              v-model="form.udate"
              type="month"
              value-format="yyyy-MM"
              placeholder="选择月">
            </el-date-picker>
          </el-form-item>
          <el-form-item label="结算用数量:">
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
  import {getLastDay, getNowFormatDate, formatDate, getFactoryList} from '../../utils/tools'

  export default {
    name: 'electricityReport',
//    props: [
//      'type'
//    ],
    data() {
      return {
        type: 'ep',
        userResisterTime: '',
        userResisterTimeNoHour: '',
        selectedDayDateFrom: getNowFormatDate(),//分时报表日期
        pickerOptionsDay: {
          disabledDate: (time) => {
            if (this.selectedDayDateFrom != "") {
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
          'ep': [
//            {name: '分项报表', value: 'type', checked: true},
//            {name: '分区报表', value: 'area', checked: false},
            {name: '支路报表', value: 'branch', checked: true}
          ],
        },
        dateType: [
          {name: '分时报表', value: 'day_data', checked: true},
//          {name: '日报表', value: 'days_data', checked: false},
//          {name: '月报表', value: 'months_data', checked: false},
//          {name: '年报表', value: 'years_data', checked: false}
        ],
        //树结构数据
        treeData: [],
        defaultCheckedTreeKey: [],
        currentSelectedDis: '',
        options: [],
        dialogFormVisible: false,
        form: {
          udate: getNowFormatDate('month'),
          amount: 0
        },
        apiurl: {
          ep: {
            getData: 'ep_report/get_list',
            downLoad: 's1/ep_report/get_list',
            print: 'ep_report/get_list',
          },
        }
      }
    },
    mounted() {
      this.loadLock = true;
      let $this = this;
      this.getTreeData();
      getFactoryList().then(function (response) {
        //厂区
        $this.options = response.data.data_list;
        $this.currentSelectedDis = response.data.data_list[0].id;
      });
      this.getData(this.getCondition(), 'init');
    },
    methods: {
      getTreeData: function () {
        let $this = this;
        this.$post('php', 'common/get_category_tree', {}).then((response) => {
          if (response.status === 200) {
            $this.treeData = response.data.data_list;

            let ids = $this.getTreeChildId(response.data.data_list);
            ids.forEach(function (item, index) {
              $this.defaultCheckedTreeKey.push(item);
            })
          } else {
            this.$message.error(response.msg);
          }
        }, err => {
          this.$message.error('请求发生错误，请稍后重试');
        })
      },
      getData: function (param, type) {
        let $this = this;
        this.$post('php', this.apiurl[this.type].getData, param).then((response) => {
          $this.loadLock = false;
          document.getElementById('table-content').innerHTML = response.data.table_content;

        }, err => {
          this.loadLock = false;
        })
      },
      onTypeClick: function (item, type) {
        this.cateType[this.type].forEach(function (i, index) {
          i.checked = false;
        })
        this.curTypeName = item.name;
        item.checked = !item.checked;
        document.querySelector('.table-content').scrollLeft = 0;
        this.getData(this.getCondition(type), type);
      },
      onDateTypeClick: function (item) {
        this.dateType.forEach(function (i, index) {
          i.checked = false;
        })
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
        })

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
              rr(item.nodes)
            }
          })
        }
        rr(data);

        return result;
      },
      getCondition: function (type) {
        let params = {};


        if (this.$refs.tree.getCheckedKeys().length > 0) {
          let allNode = [];
          allNode = this.$refs.tree.getCheckedKeys().concat(this.$refs.tree.getHalfCheckedKeys()).join(',');
          params.select_category_ids = allNode;
        } else {
          params.select_category_ids = 'all';
        }

        //params.date_type = this.selectedDate;
        //分时报表类型值

        switch (this.currentSelectedDateType) {
          case 'day_data':

            params.date = this.selectedDayDateFrom ? this.selectedDayDateFrom : 0;
            this.currentSelectedDateTypeName = '(分时报表)：' + params.date;
            break;
        }

        //区域
        params.factory_id = this.currentSelectedDis;

        return params;
      },
      query(reloadTree) {
        this.getData(this.getCondition(reloadTree), reloadTree);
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
        })

      },
      download() {
        this.loadingBtnFlag = '2';
        let conditionObj = this.getCondition(), conditionStr = '';
        for (let index in conditionObj) {

          conditionStr += '&';
          conditionStr += index;
          conditionStr += '=';
          conditionStr += conditionObj[index];
        }

        let a = document.createElement('a');
        a.setAttribute('href', this.apiurl[this.type].downLoad + conditionStr);
        a.setAttribute('download', "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
      },
      print() {
        this.loadingBtnFlag = '3';
        let $this = this;
        this.$post('php', this.apiurl[this.type].print, this.getCondition()).then((response) => {
          this.loadingBtnFlag = '1';
          let content = response.data.table_content;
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
        })
        this.loadingBtnFlag = '1';
      },
      deleteRow(index, rows) {
        rows.splice(index, 1);
      }
    }
  }
</script>
<style scoped lang="scss">

  .elec-report-warp {
    ul {
      line-style: none;
      padding: 8px 0;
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
      margin-top: 20px;
      .tree-box {
        height: 582px;
        color: $light;
        background-color: $stable;
        text-align: left;
        padding: 10px;
        font-size: 14px;
        line-height: 20px;
        overflow-y: auto;

        .dis-box {
          margin: 8px 0;
        }

        .cur-type-name {
          color: $positive-fa;
        }
      }
      .table-box {
        text-align: left;
        padding: 10px 10px 20px;
        background-color: $stable;
        height: 113px;

        .table-top {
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
        max-height: 500px;
        margin-bottom: 80px;
        padding: 20px 20px 30px;
        margin-top: 10px;
        background-color: $stable;
        overflow-x: auto;
        width: 100%;
      }

    }
  }
</style>
