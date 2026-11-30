<template>
  <div class="PUE-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="园区名称：">
          <el-select v-model="formInline.factory_id" placeholder="请选择">
            <el-option :label="item.factory_name" :value="item.factory_id"
                       v-for="item in formInline.factoryList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="分户名：">
          <el-input v-model="formInline.house_name" clearable></el-input>
        </el-form-item>
        <el-form-item label="缴费方式：">
          <el-select v-model="formInline.paymentType_id" placeholder="请选择" clearable  style="width: 130px">
            <el-option :label="item" :value="item"
                       v-for="item,index in formInline.paymentTypeList">{{item}}
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="电表编号：">
          <el-input v-model="formInline.elec_meter_number" clearable></el-input>
        </el-form-item>
        <el-form-item label="选择日期：">
          <div class="time-picker-box days-time-picker">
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
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>


    <div class="table-warp">
      <div class="top-bar">
        <el-button class="right print" :loading="loadingBtnFlag === '3'" type="primary" @click="print">打印
        </el-button>
        <el-button class="right download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">
          下载
        </el-button>

      </div>
      <el-table
        border
        :data="tableData"
        max-height="565"
        style="width: 100%">
        <el-table-column
          prop="house_name"
          label="分户名">
        </el-table-column>
        <el-table-column
          prop="elec_meter_number"
          label="电表编号">
        </el-table-column>
        <el-table-column
          prop="address"
          label="用电地址">
        </el-table-column>
        <el-table-column
          prop="pay_type"
          label="缴费方式">
        </el-table-column>
        <el-table-column
          prop="create_at"
          label="缴费时间">
        </el-table-column>
        <el-table-column
          prop="amount"
          label="缴费金额">
        </el-table-column>
        <el-table-column
          prop="pay_state"
          label="当前状态">
        </el-table-column>
        <el-table-column
          prop="odd_number"
          label="交易单号">
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>

      <div class="page-warp">
        <el-pagination
          background
          :current-page.sync="page.currentPage"
          :page-size="page.size"
          @current-change="handleCurrentChange"
          layout="prev, pager, next, jumper"
          :total="page.total">
        </el-pagination>
      </div>
    </div>

    <div style="display: none">
      <page-print :data="printTableData" ref="printPage"></page-print>
    </div>


  </div>
</template>
<script>
  import { getSession, getLastDay, getNowFormatDate } from '@/utils/tools';
  import { getFactoryList, getBuildingList, getPaymentTypeList } from '@/utils/sjfTools';
  import emptyData from '@/pages/common/empty';
  import pagePrint from '@/pages/common/pagePrint';

  export default {
    name: 'rateRecord',
    components: {emptyData, pagePrint},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        formInline: {
          factoryList: [],
          factory_id: '',
          paymentTypeList: [],
          paymentType_id: '',
          elec_meter_number: '',
          house_name: '',
        },
        loadingBtnFlag: 1,
        tableData: [],
        selectedDaysDateFrom: '',//日报表开始时间
        pickerOptionsDaysFrom: {
          disabledDate: (time) => {
            if (this.selectedDaysDateFrom != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        selectedDaysDateTo: getNowFormatDate(),//日报表结束时间
        pickerOptionsDaysTo: {
          disabledDate: (time) => {
            if (this.selectedDaysDateTo != '') {
              return time.getTime() > new Date().getTime();
            }
          }
        },
        page: {
          currentPage: 1,
          size: 16,
          total: 0
        },
        printTableData: {},
      };
    },
    created () {
      getFactoryList().then((res) => {
        this.formInline.factoryList = res.data;
        this.formInline.factory_id = this.formInline.factoryList[0].factory_id;
        getPaymentTypeList().then((res) => {
          this.formInline.paymentTypeList = res.data;
          this.getData();
        });
      });
    },

    mounted () {
      this.loadLock = true;
      //时间初始化
      let lastMonth = getLastDay('month') + '';
      this.selectedDaysDateFrom = lastMonth;
    },
    methods: {
      getData () {
        return this.$post('java', 'webSjfAdmin/getPaymentRecord', this.buildCondition()).then((response) => {
          this.loadLock = false;
          let json = response.data;
          this.page.total = parseInt(json.total);
          this.tableData = json.recordList;
        }, err => {
          this.loadLock = false;
        });
      },
      getAllData () {
        return this.$post('java', 'webSjfAdmin/getAllPaymentRecord', this.buildCondition());
      },
      buildCondition () {
        let obj = {};
        obj.pageNum = this.page.currentPage;
        obj.pageSize = this.page.size;
        obj.factory_id = this.formInline.factory_id || '';
        //obj.building_id = this.formInline.building_id || ''
        obj.house_name = this.formInline.house_name || '';
        obj.elec_meter_number = this.formInline.elec_meter_number || '';
        obj.pay_type = this.formInline.paymentType_id || '';
        obj.begin_time = this.selectedDaysDateFrom;
        obj.end_time = this.selectedDaysDateTo;

        return obj;
      },
      onSubmit () {
        this.page.currentPage = 1;
        this.getData();
      },
      handleCurrentChange: function () {

        this.getData();
      },
      download () {
        this.loadingBtnFlag = '2';
        let conditionObj = this.buildCondition(), conditionStr = '';
        for (let index in conditionObj) {
          conditionStr += '&';
          conditionStr += index;
          conditionStr += '=';
          conditionStr += conditionObj[index];
        }

        let a = document.createElement('a');
        let url = 'webSjfAdmin/downloadPayment';
        a.setAttribute('href', this.javaRootUrl + url + '?' + conditionStr);
        a.setAttribute('download', '');
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
      },
      print () {
        this.loadingBtnFlag = '3';
        let title = this.selectedDaysDateFrom+"至"+this.selectedDaysDateTo+' 缴费记录';

        this.getAllData().then((response) => {
          if (response.status === 200) {
            this.$set(this.printTableData,'tableData',response.data.data);
            this.$set(this.printTableData,'tableHead',response.data.column);
            this.$set(this.printTableData,'title',title);

            setTimeout( ()=> {
              this.$refs.printPage.print();
              },1000)

          } else {
            this.$message({
              message: response.msg,
              type: 'error'
            });
          }
        });

        this.loadingBtnFlag = '1';
      },
    }
  };
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;
    .condition-warp {
      width: 100%;
      background-color: $stable;
      padding: $box-inner-gap;
    }

    .table-warp {
      margin-top: $box-outer-gap;
      background-color: $stable;
      padding: 10px;
      .top-bar {
        margin: $box-inner-gap;
        overflow: hidden;

        .el-button {
          margin: 0 5px;
        }
      }
    }
  }
</style>
