<template>
    <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
        <h2 class="page_title">
            {{factory_name}}{{cate_name}}报警{{factory_name}}{{title_btime}}至{{title_etime}}报警数据
        </h2>
        <p class="print_time">打印时间：{{print_time}}</p>
        <div class="table_wrap">
            <el-table :data="tableData">
                <el-table-column prop="level" label="报警等级" width="180"></el-table-column>
                <el-table-column prop="category_name" label="报警类别" width="180"></el-table-column>
                <el-table-column prop="factory_name" label="所属区域"></el-table-column>
                <el-table-column prop="location" label="报警位置"></el-table-column>
                <el-table-column prop="device_name" label="设备/商户"></el-table-column>
                <el-table-column prop="config_desc" label="报警描述"></el-table-column>
                <el-table-column prop="log_time" label="报警时间"></el-table-column>
                <el-table-column prop="value" label="报警值"></el-table-column>
                <el-table-column prop="th" label="正常值"></el-table-column>
                <el-table-column prop="is_deal" label="处理状态"></el-table-column>
                <el-table-column prop="operater" label="处理人"></el-table-column>
                <el-table-column prop="confirm_time" label="处理时间"></el-table-column>
            </el-table>
        </div>
    </div>
</template>

<script>
import {getNowFormatDate} from '../../utils/tools'
export default {
  name: 'print',
  data () {
    return {
      loadLock: false,
      cate_name: '',
      factory_name: '',
      deal_status: '',
      btime: '',
      etime: '',
      title_btime: '',
      title_etime: '',
      print_time: '',
      tableData: [],
      mallInfo: '',
    }
  },
  created () {
    this.initTable()
  },
  methods: {
    initTable () {
      let html_dom = document.querySelector('html');
      let body_dom = document.querySelector('body');
      let app_dom = document.querySelector('#app');
      html_dom.style.cssText = "height:auto;overflow:auto;";
      body_dom.style.cssText = "height:auto;overflow:auto;zoom:0.55";
      app_dom.style.cssText = "height:auto;overflow:auto;";
      this.loadLock= true;
      this.btime = this.$route.query.btime;
      this.etime = this.$route.query.etime;
      let isdeal = this.$route.query.isdeal;
      let factory_id = this.$route.query.factory_id;
      let category = this.$route.query.category;
      let business_name = this.$route.query.business_name;
      this.$post('php','alerm/print_alerm',{
        btime: this.btime,
        etime: this.etime,
        isdeal:isdeal,
        factory_id: factory_id,
        category: category,
        business_name: business_name
      })
        .then((response) => {
          console.log(response);
          this.loadLock= false;
          this.tableData = response.data;
          for (let i in this.tableData) {
            if (this.tableData.hasOwnProperty(i)) {
              this.tableData[i].is_deal = this.tableData[i].is_deal == true?'已处理':'未处理';
              if (this.tableData[i].device_name) {
                this.tableData[i].device_name = this.tableData[i].device_name
              } else {
                this.tableData[i].device_name = this.tableData[i].business_name;
              }
            }
          }
          //生成title
          if (category == 0) {
            this.cate_name = '全部'
          } else {
            this.cate_name = response.factoryAndCate.caet[0].category_name;
          }
          if (factory_id == 0) {
            this.factory_name="全部区域"
          } else {
            this.factory_name=response.factoryAndCate.factory[0].factory_name;
          }
          this.deal_status = isdeal == 0 ? '全部' : ( isdeal == 1 ?'已解决':'未解决');
          this.title_btime = response.time.btime;
          this.title_etime = response.time.etime;
          //获取现在的时间
          let hour = this.formatStr(new Date().getHours());
          let min = this.formatStr(new Date().getMinutes());
          let sec = this.formatStr(new Date().getSeconds());
          this.print_time = getNowFormatDate()+' '+ hour +':'+min+':'+ sec;
          setTimeout(function () {
            window.print();
          }, 0);
        }).catch((response) => {
          console.log(response);
        });
    },
    formatStr (str) {
      if (str < 10) {
        return str="0"+str
      } else {
        return str;
      }
    }
  },
    watch: {
      '$route': 'initTable'
    }
  }
</script>
<style scoped lang="scss">
	.con_wrap{
	  	height: 100%;
	  	width: 100%;
	  	background: $stable;
	  	.page_title{
	  		color: $light;
	  		margin:0;
	  		height:60px;
	  		line-height: 60px;
	  		font-size: normal;
	  		letter-spacing: 2px;
	  	}
	  	.print_time{
	  		color: $light;
	  		text-align: left;
	  		padding-left: 30px;
	  	}
	  	.table_wrap{
	  		width: 95%;
	  		margin:20px auto 50px;
	  	}
	}
</style>
