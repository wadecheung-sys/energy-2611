<template>
  <div class="elec-report-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="top-bar">
      <ul class="type-choose-box left">
        <li class="type-choose-item" v-for="item in dateType"
            :value="item.value"
            :class="{'active':item.checked}"
            @click="onTypeClick(item)">
          {{item.name}}
        </li>

      </ul>

    </div>
    <div class="main-warp">
      <div class="condition-warp">
        <el-form :inline="true" :model="formInline">
          <el-form-item label="选择时间：" v-if="curDateType === 'month'">
            <el-date-picker
              v-model="formInline.date"
              type="month"
              value-format="yyyy-MM"
              :picker-options="pickerOptionsDaysFrom"
              placeholder="选择日期">
            </el-date-picker>
          </el-form-item>
          <el-form-item label="选择时间：" v-else>
            <el-date-picker
              v-model="formInline.date"
              type="year"
              value-format="yyyy"
              :picker-options="pickerOptionsDaysFrom"
              placeholder="选择日期">
            </el-date-picker>
          </el-form-item>
          <el-form-item label="报表类型：">
            <el-select v-model="formInline.type" placeholder="请选择报表类型">
              <el-option :label="item.name" :value="item.value" v-for="item,$index in typeList[type]"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="商户/表：">
            <el-select v-model="formInline.customer" placeholder="请选择商户/表" clearable>
              <el-option :label="item.category_name" :value="item.category_id" v-for="item in customerList"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="search">查询</el-button>
          </el-form-item>
        </el-form>
        <ul class="info-bar">
          <li v-for="item in priceInfo[type]">{{item.desc}}：<span>{{item.value}}</span></li>
        </ul>
      </div>
      <div class="table-main">
        <div class="tool-box right">
          <ul class="tool-list">
            <el-button class="tool-item download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">下载
            </el-button>
            <el-button class="tool-item print" :loading="loadingBtnFlag === '3'" type="primary" @click="print">打印
            </el-button>
          </ul>
        </div>
        <el-table
          :data="tableData[type]"
          stripe
          max-height="630"
          style="width: 100%" empty-text="暂无数据">
          <!--<el-table-column-->
          <!--prop="category_name"-->
          <!--label="商户"-->
          <!--fixed="left"-->
          <!--width="180">-->
          <!--</el-table-column>-->
          <!--<el-table-column-->
          <!--prop="total"-->
          <!--label="总用电量"-->
          <!--fixed="left"-->
          <!--width="120">-->
          <!--</el-table-column>-->

          <el-table-column :prop="key" :label="item" fixed="left" v-for="(item,key) in tableFirstHeader" width="120px">
          </el-table-column>
          <el-table-column :prop="key" :label="item"
                           v-for="(item,key) in tableHeader">
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>
<script>
  import {getLastDay, getNowFormatDate, formatDate} from '../utils/tools'

  export default {
    name: 'customerReport',
    props: ['type'],
    data() {
      return {
        loadLock: false,
        loadingBtnFlag: '1',//'1':没有loading，'2'下载loading '3'打印loading
        dateType: [
          {name: '月报表', value: 'month', checked: true},
          {name: '年报表', value: 'year', checked: false}
        ],
        curDateType: 'month',
        priceInfo: {
          elec: [],
          water: [],
        },
        formInline: {
          date: getNowFormatDate('month'),
          type: '',
          customer:''
        },
        pickerOptionsDaysFrom: {
          disabledDate: (time) => {
            if (this.formInline.date != "") {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        customerList: [],
        typeList: {
          elec: [],
          water: []
        },
        tableData: {
          elec: [],
          water: []
        },
        tableFirstHeader: {},
        tableHeader: {},
      }
    },
    mounted() {
      this.loadLock = true;
      let $this = this;
      this.renderCondition().then(function () {
        $this.renderList().then(function () {
          $this.loadLock = false;
        }).then(function () {
          let reportType =  $this.type === 'elec'?1:2;
          $this.getCustomerList(reportType).then(function (json) {
            let data = json.data;
            $this.customerList = data.res;
          });
        })
      })
      //this.renderTableHead('month');
    },
    methods: {
      renderCondition: function (type) {
        let $this = this;
        //接口电、水通用
        return this.$post('php', 'elec_report_buser/get_report_type', {}).then(function (response) {
          let data = response.data;
          //$this.customerList = data.user_list;
          if ($this.type === 'elec') {
            $this.typeList.elec = data.elec_report_type;
            $this.formInline.type = data.elec_report_type[0].value;
            $this.priceInfo.elec = data.electric;
            $this.priceInfo.elec.unshift({key: '费率', value: '元/kWh', desc: '费率'})
          } else {
            $this.typeList.water = data.water_report_type;
            $this.formInline.type = data.water_report_type[0].value;
            $this.priceInfo.water = data.water;
            $this.priceInfo.water.unshift({key: '费率', value: '元/吨', desc: '费率'})
          }
        });
      },
      renderList() {
        let $this = this;
        let url = this.type === 'elec' ? 'elec_report_buser/index' : 'water_report_buser/index';
        return this.$post('php', url, this.buildCondition()).then(function (response) {
          if ($this.type === 'elec') {
            $this.tableData.elec = response.data.data_list;
          } else {
            $this.tableData.water = response.data.data_list;
          }
          //$this.tableHeader = response.data.table_head;
          $this.renderTableHead(response.data.table_head);
        })
      },
      search: function () {
        this.renderList();
      },
      onTypeClick: function (curItem) {
        this.dateType.forEach(function (i, index) {
          i.checked = false;
        })
        curItem.checked = !curItem.checked;
        this.curDateType = curItem.value;
        this.formInline.date = this.curDateType === 'month' ? getNowFormatDate('month') : getNowFormatDate('year') + '';
        this.tableHeader = {};
        let $this = this;
        this.renderCondition().then(function () {
          $this.renderList().then(function () {
            $this.loadLock = false;
          })
        })
//        this.renderList();
      },
      //渲染表头
      renderTableHead: function (headDta) {
        this.tableHeader = {};
        this.tableFirstHeader = {};
        let $this = this;
        for (let key in headDta) {
          if (key === "category_name" || key === "total") {
            this.tableFirstHeader[key] = headDta[key];
            continue;
          } else {
            let ketStr = key;
            if ($this.curDateType === 'month') {
              this.tableHeader[ketStr] = key + '日';
            } else {
              this.tableHeader[ketStr] = key + '月';
            }
          }
        }
      },
      buildCondition: function () {
        let obj = {};
        obj.date = this.formInline.date;
        obj.date_type = this.curDateType;
        obj.report_type = this.formInline.type;
        obj.category_id = this.formInline.customer;
        return obj;
      },
      download() {
        this.loadingBtnFlag = '2';
        let conditionObj = this.buildCondition(), conditionStr = '';
        for (let index in conditionObj) {
          conditionStr += '&';
          conditionStr += index;
          conditionStr += '=';
          conditionStr += conditionObj[index];
        }

        let a = document.createElement('a');
        let url = this.type === 'elec' ? 'elec_report_buser/download_report' : 'water_report_buser/download_report';
        a.setAttribute('href', this.phpRootUrl + url+'?' + conditionStr);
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

        let content = '';
        content = document.querySelector('.table-main').cloneNode(true);
        let mywindow = window.open('', '_blank');
        mywindow.document.write('<html><head><title>' + this.getNameBytype() + '报表' + '</title></head>');
        mywindow.document.write('<style> body{zoom: 0.3;}.el-table__fixed{display: none} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;}' +
          '</style>');
        mywindow.document.write('<body></body></html>');
        content.style.width = '100%';
        mywindow.document.body.appendChild(content);
        mywindow.document.close(); // necessary for IE >= 10
        mywindow.focus(); // necessary for IE >= 10*/

        mywindow.print();
        mywindow.close();

        this.loadingBtnFlag = '1';
      },
      getCustomerList: function (type) {
        return this.$post('php', 'elec_report_buser/get_buser_list', {factory_id:'',type: type});
      },
      getNameBytype() {
        let obj = {
          'elec': '商户用电',
          'water': '商户用水'
        }
        return obj[this.type];
      }
    }
  }
</script>
<style scoped lang="scss">

  .elec-report-warp {
    background-color: $stable;
    height: 822px;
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
      background-color: $stable;
      padding: 0 10px 10px;
      .condition-warp {
        line-height: 31px;

        .el-form {
          display: inline-block;
        }

        .info-bar {
          padding-left: 50px;
          display: inline-block;

          li {
            padding-left: 20px;
          }
        }
      }

    }
  }
</style>
