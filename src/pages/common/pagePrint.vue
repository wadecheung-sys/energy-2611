<template>
  <div class="con_wrap">
    <h2 class="page_title">
      {{title}}
    </h2>
    <p class="print_time">打印时间：{{print_time}}</p>
    <div class="print_table_wrap">
      <el-table
        :data="tableData"
        tooltip-effect="dark"
      >

        <el-table-column
          :prop="item.prop"
          :label="item.label"
          v-for="item in tableHead"
          width="150px">
        </el-table-column>

      </el-table>
    </div>
  </div>
</template>

<script>
  import { getNowFormatDate } from '../../utils/tools';

  export default {
    name: 'print',
    props: ['data'],
    data () {
      return {
        tableData: [],
        tableHead: [],
        title: '',
        print_time: getNowFormatDate(),
      };
    },
    watch: {
      'data.tableData': function (newVal, oldVal) {
        this.tableData = newVal;
      },
      'data.tableHead': function (newVal, oldVal) {
        this.tableHead = newVal;
      },
      'data.title': function (newVal, oldVal) {
        this.title = newVal;
      }
    },
    created () {

    },
    methods: {

      print () {
        let content = '';
        content = document.querySelector('.con_wrap').cloneNode(true);
        let mywindow = window.open('', '_blank');
        mywindow.document.write('<html><head><title>' +this.title+ '</title></head>');
        mywindow.document.write('<style> .el-table__fixed{display: none} table { border-collapse: collapse;}td,th{width:145px !important;color:#000; border: 1px solid #376cf2;}td div,th div{width: 145px !important;display:inline-block;word-break: break-all;}' +
          '</style>');
        mywindow.document.write('<body></body></html>');
        content.style.width = '100%';
        mywindow.document.body.appendChild(content);
        mywindow.document.close(); // necessary for IE >= 10
        mywindow.focus(); // necessary for IE >= 10*/

        mywindow.print();
        mywindow.close();
      }
    },

  };
</script>
<style scoped lang="scss">
  .con_wrap {
    height: 100%;
    width: 100%;
    background: $stable;
    .page_title {
      text-align: center;
      color: $light;
      margin: 0;
      height: 60px;
      line-height: 60px;
      font-size: $font-size-base;
      letter-spacing: 2px;
    }
    .print_time {
      color: $light;
      text-align: left;
      padding-left: 30px;
    }
    .print_table_wrap {
      width: 95%;
      text-align: center;
      margin: 20px auto 50px;
    }
  }
</style>
