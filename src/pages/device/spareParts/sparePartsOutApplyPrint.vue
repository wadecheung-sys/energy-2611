<template>
  <!-- 申请单打印模板数据 -->
  <div class="print_con_wrap" ref="printTemplate" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div v-for="(item,index) in printData" v-show="true" class="print_wrap">
      <el-row class="print_wrap_header">
        <el-col :span="8">
          <span>申请时间：{{item.apply_time}}</span>
        </el-col>
        <el-col :span="8">
          <span>来源：{{item.source_name}}</span>
        </el-col>
        <el-col :span="8">
          <span>入库人：{{item.user_name}}</span>
        </el-col>
      </el-row>
      <el-row class="print_wrap_header" style="margin-left: 32px;">
        <el-col :span="4">
          <span>领用人：</span>
        </el-col>
      </el-row>
      <el-row class="print_wrap_header">
        <el-col :span="2">
          <span>备件清单</span>
        </el-col>
      </el-row>
      <el-row>
        <el-table
          :data="item.separepartsOutList"
          style="width: 100%;padding-bottom: 10px;">
          <el-table-column
            type="index"
            label="序号"
            width="55">
          </el-table-column>
          <el-table-column
            prop="number"
            label="备件编号"
            width="100">
          </el-table-column>
          <el-table-column
            prop="name"
            label="备件名称"
            width="100">
          </el-table-column>
          <el-table-column
            prop="model"
            label="规格型号"
            width="100">
          </el-table-column>
          <el-table-column
            prop="type_name"
            label="备件类型"
            width="80">
          </el-table-column>
          <el-table-column
            prop="inventory"
            label="库存量"
            width="60">
          </el-table-column>
          <el-table-column
            prop="amount"
            label="申请数量"
            width="60">
          </el-table-column>
          <el-table-column
            prop="count"
            label="出库数量"
            width="60">
          </el-table-column>
          <el-table-column
            prop="out_amount"
            label="已出库数量"
            width="80">
          </el-table-column>
        </el-table>
      </el-row>
    </div>
  </div>
</template>

<script>
  import { formatDate } from "@/utils/tools";
export default {
  name: 'sparePartsOutApplyPrint',
  data () {
    return {
      loadLock: false,
      printData: [], //需要打印的数据
    }
  },
  created () {
    this.initData();
  },
  methods: {
    initData () {
      this.loadLock= true;
      let selectedIds = this.$route.query.selectedIds;
      this.$post('java', 'elcmSepareparts/getSeparepartsApplyOutByIds', {
        apply_ids: selectedIds,
      })
        .then((response) => {
          this.loadLock= false;
          response.data.forEach(item => {
            item.source_name = `${item.type_name}(${item.apply_number})`;
          })
          this.printData = response.data;
          setTimeout(function () {
            window.print();
          }, 0);
        }).catch((response) => {
          console.log(response);
        });
    },
  },
    watch: {
      '$route': 'initData'
    }
  }
</script>
<style scoped lang="scss">
  .print_con_wrap{
    overflow: auto;
    height: 100%;
    .print_wrap{
      margin-bottom: 100px;
      page-break-after:always;
      .print_wrap_header{
        margin-bottom: 10px;
      }
    }
    /deep/ td{
      color:#000;
      border: 1px solid $positive;
      div{
        color:$light
      }
    }
    /deep/ th{
      color:#000;
      border: 1px solid $positive;
      div{
        color:$light
      }
    }
  }

</style>
