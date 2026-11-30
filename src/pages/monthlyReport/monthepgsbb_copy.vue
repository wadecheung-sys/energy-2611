<template>
      <!-- 月报表 -->
      <div class="con_wrap" v-loading="loadLock"
             element-loading-text="拼命加载中"
             element-loading-spinner="el-icon-loading"
             element-loading-background="rgba(0, 0, 0, 0.8)">
          <div class="select_wrap condition-warp">
            <el-form :inline="true">
              <el-form-item label="公司名称：" class="title-height">
                <el-select v-model="company_id" class="erts">
                  <el-option v-for="item in companys" :label="item.name" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="选择日期：">
                  <el-date-picker
                  v-model="date_from"
                  type="year"
                  placeholder="请选择"
                  align="right"
                  format='yyyy' value-format="yyyy"
                  :picker-options="pickerOptions0"
                  >
                </el-date-picker>
               </el-form-item>
               <el-form-item>
                 <el-button type="primary" class="btn left" @click="query(1)">查询</el-button>
               </el-form-item>

               <div class="tool-box right">
                <ul class="tool-list">
                  <el-button class="tool-item download" type="primary" :loading="loadingBtnFlag === '2'"
                             @click="download">下载
                  </el-button>
                </ul>
              </div>

            </el-form>
          </div>
          <div class="table_wrap">
            <div class="top-bar">
              <p></p>
            </div>
            <el-table id="alermTable" v-for="(table, key) in dianData"
               :data="table" min-height="600" border  style="width: 100%;margin-bottom: 30px;"
               :span-method="arraySpanMethod"
               :row-class-name="tabRowClassName"
               >
               <el-table-column
      prop="date"
      :label="key"
      width="100%">

      <el-table-column
      prop="name"
      label="名称"
      width="">
      </el-table-column>
      
      <el-table-column prop="" label="1月份" width="">
        <el-table-column prop="montha1" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb1" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc1" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="2月份" width="">
        <el-table-column prop="montha2" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb2" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc2" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="3月份" width="">
        <el-table-column prop="montha3" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb3" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc3" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="4月份" width="">
        <el-table-column prop="montha4" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb4" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc4" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="5月份" width="">
        <el-table-column prop="montha5" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb5" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc5" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="6月份" width="">
        <el-table-column prop="montha6" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb6" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc6" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="7月份" width="">
        <el-table-column prop="montha7" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb7" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc7" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="8月份" width="">
        <el-table-column prop="montha8" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb8" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc8" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="9月份" width="">
        <el-table-column prop="montha9" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb9" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc9" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="10月份" width="">
        <el-table-column prop="montha10" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb10" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc10" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="11月份" width="">
        <el-table-column prop="montha11" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb11" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc11" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="12月份" width="">
        <el-table-column prop="montha12" label="万度" width=""></el-table-column>
        <el-table-column prop="monthb12" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc12" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="合计" width="">
        <el-table-column prop="monthasum" label="万度" width=""></el-table-column>
        <el-table-column prop="monthbsum" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthcsum" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
     
      <el-table-column
      prop=""
      label="备注"
      width="">
        <el-table-column
        prop="bz"
        label=""
        width="">
        </el-table-column>
      </el-table-column>
    </el-table-column>
  </el-table>
            
            <el-table id="alermTable" v-for="(table, key) in tableData"
               :data="table" min-height="600" border  style="width: 100%;margin-bottom: 30px;"
               :span-method="arraySpanMethod"
               :row-class-name="tabRowClassName"
               >
               <el-table-column
      prop="date"
      :label="key"
      width="100%">

      <el-table-column
      prop="name"
      label="名称"
      width="">
      </el-table-column>
      
      <el-table-column prop="" label="1月份" width="">
        <el-table-column prop="montha1" label="升" width=""></el-table-column>
        <el-table-column prop="monthb1" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc1" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="2月份" width="">
        <el-table-column prop="montha2" label="升" width=""></el-table-column>
        <el-table-column prop="monthb2" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc2" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="3月份" width="">
        <el-table-column prop="montha3" label="升" width=""></el-table-column>
        <el-table-column prop="monthb3" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc3" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="4月份" width="">
        <el-table-column prop="montha4" label="升" width=""></el-table-column>
        <el-table-column prop="monthb4" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc4" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="5月份" width="">
        <el-table-column prop="montha5" label="升" width=""></el-table-column>
        <el-table-column prop="monthb5" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc5" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="6月份" width="">
        <el-table-column prop="montha6" label="升" width=""></el-table-column>
        <el-table-column prop="monthb6" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc6" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="7月份" width="">
        <el-table-column prop="montha7" label="升" width=""></el-table-column>
        <el-table-column prop="monthb7" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc7" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="8月份" width="">
        <el-table-column prop="montha8" label="升" width=""></el-table-column>
        <el-table-column prop="monthb8" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc8" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="9月份" width="">
        <el-table-column prop="montha9" label="升" width=""></el-table-column>
        <el-table-column prop="monthb9" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc9" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="10月份" width="">
        <el-table-column prop="montha10" label="升" width=""></el-table-column>
        <el-table-column prop="monthb10" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc10" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="11月份" width="">
        <el-table-column prop="montha11" label="升" width=""></el-table-column>
        <el-table-column prop="monthb11" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc11" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="12月份" width="">
        <el-table-column prop="montha12" label="升" width=""></el-table-column>
        <el-table-column prop="monthb12" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc12" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="合计" width="">
        <el-table-column prop="monthasum" label="升" width=""></el-table-column>
        <el-table-column prop="monthbsum" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthcsum" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
     
      <el-table-column
      prop=""
      label="备注"
      width="">
        <el-table-column
        prop="bz"
        label=""
        width="">
        </el-table-column>
      </el-table-column>
    </el-table-column>
  </el-table>

<el-table id="alermTable" v-for="(table, key) in qiData" v-if="company_id==38"
               :data="table" min-height="600" border  style="width: 100%;margin-bottom: 30px;"
               :span-method="arraySpanMethod"
               :row-class-name="tabRowClassName"
               >
               <el-table-column
      prop="date"
      :label="key"
      width="100%">

      <el-table-column
      prop="name"
      label="名称"
      width="">
      </el-table-column>
      
      <el-table-column prop="" label="1月份" width="">
        <el-table-column prop="montha1" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb1" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc1" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="2月份" width="">
        <el-table-column prop="montha2" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb2" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc2" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="3月份" width="">
        <el-table-column prop="montha3" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb3" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc3" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="4月份" width="">
        <el-table-column prop="montha4" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb4" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc4" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="5月份" width="">
        <el-table-column prop="montha5" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb5" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc5" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="6月份" width="">
        <el-table-column prop="montha6" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb6" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc6" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="7月份" width="">
        <el-table-column prop="montha7" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb7" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc7" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="8月份" width="">
        <el-table-column prop="montha8" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb8" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc8" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="9月份" width="">
        <el-table-column prop="montha9" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb9" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc9" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="10月份" width="">
        <el-table-column prop="montha10" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb10" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc10" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="11月份" width="">
        <el-table-column prop="montha11" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb11" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc11" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="12月份" width="">
        <el-table-column prop="montha12" label="数量" width=""></el-table-column>
        <el-table-column prop="monthb12" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthc12" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
      <el-table-column prop="" label="合计" width="">
        <el-table-column prop="monthasum" label="数量" width=""></el-table-column>
        <el-table-column prop="monthbsum" label="标准煤（吨）" width=""></el-table-column>
        <el-table-column prop="monthcsum" label="CO2（吨）" width=""></el-table-column>
      </el-table-column>
     
      <el-table-column
      prop=""
      label="备注"
      width="">
        <el-table-column
        prop="bz"
        label=""
        width="">
        </el-table-column>
      </el-table-column>
    </el-table-column>
  </el-table>

  <el-table id="alermTable"
               :data="huizong" min-height="600" border  style="width: 100%;margin-bottom: 30px;"
               :span-method="arraySpanMethod"
               :row-class-name="tabRowClassName"
               >
               <el-table-column
      prop="date"
      label="汇总统计表"
      width="100%">

      <el-table-column
      prop="name"
      label="名称"
      width="">
      </el-table-column>
      
      <el-table-column prop="yue1" label="1月份" width="">
      </el-table-column>
      <el-table-column prop="yue2" label="2月份" width="">
      </el-table-column>
      <el-table-column prop="yue3" label="3月份" width="">
      </el-table-column>
      <el-table-column prop="yue4" label="4月份" width="">
      </el-table-column>
      <el-table-column prop="yue5" label="5月份" width="">
      </el-table-column>
      <el-table-column prop="yue6" label="6月份" width="">
      </el-table-column>
      <el-table-column prop="yue7" label="7月份" width="">
      </el-table-column>
      <el-table-column prop="yue8" label="8月份" width="">
      </el-table-column>
      <el-table-column prop="yue9" label="9月份" width="">
      </el-table-column>
      <el-table-column prop="yue10" label="10月份" width="">
      </el-table-column>
      <el-table-column prop="yue11" label="11月份" width="">
      </el-table-column>
      <el-table-column prop="yue12" label="12月份" width="">
      </el-table-column>
      <el-table-column prop="hj" label="合计" width="">
      </el-table-column>
      <el-table-column prop="zb" label="与指标对比" width="">
      </el-table-column>
      <el-table-column prop="jcb" label="节超比" width="">
      </el-table-column>
     
      <el-table-column
      prop=""
      label="备注"
      width="">
      </el-table-column>
    </el-table-column>
  </el-table>
            </div>
            <!-- <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                           :current-page.sync="currentPage" :page-size="size_num" layout="total, prev, pager, next, jumper"
                           :total="total_num">
            </el-pagination> -->
          </div>
        </div>
      <!-- 月报表 -->
</template>
<script>
import emptyData from '@/pages/common/empty';
export default {
    name: 'monthepkb',
    components: {emptyData},
    data: function () {
      return {
        // bg: contentBg,
        loadLock: false,
        //样式
        is_dealed: false,
        disabled: 'disabled',
        btn: 'btn',
        left: 'left',
        tableOptions: [],
        tableData: [],
        dianData: [],
        huizong: [],
        you: [],
        pickerOptions0: {
          disabledDate: (time) => {
            return time.getTime() > Date.now();
          }
        },
        //初始化下拉菜单
        cate_id: '请选择',
        cate_list: [],
        factory_id: '请选择',
        merchant_name: '',
        //初始化下拉菜单
        company_id: '',
        companys: [],
        factory_list: '',
        merchant_list: [],
        status_val: '',
        date_from: '',
        date_to: '',
        loadingBtnFlag: '1', 	//'1':没有loading，'2'下载loading '3'打印loading
        //页码
        total_num: 1,
        currentPage: 1,
        size_num: 17,   //每页多少条
        query_start_token: true
      };
    },
    created () {
      this.getcompanys();
      // this.query(1);
      // this.initSelect();
    },
    mounted () {
      // this.loadLock = true;
      this.initTable(1);
    },
    methods: {
      
      //公司下拉框
      getcompanys(){
        this.$post('php', 'company_team/get_company_list').then((response) => {
              this.loadLock = false;
              this.companys = response.data
            }).catch((response) => {
            console.log(response);
          });
      },
      
      tabRowClassName({row,rowIndex}){
          let index = rowIndex + 1;
      	if(index %2 == 0){
      	    return 'warning-row'
      	}
      },
      //初始化表数据
      initTable (pagNum) {
        this.$post('php', 'Tsg_report_js_gs/index',{
          company_id: this.company_id
        })
          .then((response) => {
             console.log(response);
            this.loadLock = false;
            this.tableData = response.data.table_content;
            this.dianData = response.data.dian;
            this.qiData = response.data.qi;
            this.huizong = response.data.huizong;
            // let list = [];
            // for (let item in response.data.table_content) {
            //   let _cur = response.data.table_content[item];
            //   list.push([])
            //   for(let item2 in _cur){
            //     list[item].push(_cur[item2]);
            //   }
            // }
            // this.tableData = list;
            // console.log(list)
          }).catch((response) => {
          console.log(response);
        });
      },
      download () {
        
        let a = document.createElement('a');
        a.setAttribute('href', this.phpRootUrl+'Tsg_report_js_gs/index?date_from='+this.date_from+'&company_id='+this.company_id);
        a.setAttribute('download', '');
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
      },
      handleSizeChange (val) {
        console.log(`每页 ${val} 条`);
      },
      handleCurrentChange (val) {
        this.query(val);
      },
      //查询
      query (pagNum) {
        if (this.query_start_token) {
          this.loadLock = true;
          let temp_page_num = pagNum;
          var btime = this.date_from == undefined ? '' : this.date_from;
            this.$post('php', 'Tsg_report_js_gs/index', {
              company_id: this.company_id,
              date_from: btime
            })
              .then((response) => {
                 // console.log(response);
                this.loadLock = false;
                this.tableData = response.data.table_content;
                this.dianData = response.data.dian;
                this.qiData = response.data.qi;
                this.huizong = response.data.huizong;
               
                 // this.currentPage = temp_page_num;
              }).catch((response) => {
              console.log(response);
            });
          }
         // }
      },
      


    }
}
</script>

<style scoped lang="scss">
  .timeModel{
    span{
      width: 52px;
      height: 32px;
      line-height: 32px;
      color: #FFFFFF;
      border-radius: 2px;
      display: inline-block;
      text-align: center;
    }
    .seled{
      background: #3374F6;
    }
  }
  .numwaper{padding: 0 10px;}
  .numwapers1{width: 30%;display: inline-block;}
  .warning-row{
  	 background:#1B294F!important;
  }
  .con_wrap {
    height: 820px;
    .select_wrap {
      padding: $box-inner-gap;
      background: $stable;
      .select_name {
        color: $light;
        font-size: 14px;
        width: 71px;
        text-align: right;
        margin-left: 5px;
      }
      .area-select-box {
        margin-left: 10px;
        background: none;
        max-width: 150px;
      }

    }
    /*按钮样式*/
    .btn {
      width: 81px;
       background: #3374F6;
    }

    .is_deal, .is_register {
      background: #121E33;
      border-color: #494646;
    }
    .table_wrap {
      background: $stable;
      margin-top:$box-outer-gap;
      padding: $box-inner-gap;
       /deep/ .el-table__body-wrapper::-webkit-scrollbar {
    width: 6px; // 横向滚动条
    height: 10px; // 纵向滚动条 必写
  }
      .top-bar {
        padding: 0 10px;
        color: #FFFFFF;
        font-size: 15px;
      }

      .el-table__body-wrapper {
        background: $stable;
      }
      .connect_line {
        color: #ddd;
      }
      .el-link.el-link--primary{
        margin: 0 7.5px;
      }
    }
    .detail_name, .detail_con {
      color: $light;
    }
    // .el-table--striped .el-table__body tr.el-table__row--striped td, .el-table {
    //   background: none;
    // }
// .el-table--striped .el-table__body tr.el-table__row--striped td{background: #212D53!important;}
  }
  .el-table--striped .el-table__body tr.el-table__row--striped.el-table__row--striped.el-table__row--striped td {
     background-color: #212D53!important; /*替换为你需要的颜色，觉得优先级不够就加!important*/
}


</style>
