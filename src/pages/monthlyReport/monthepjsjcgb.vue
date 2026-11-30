<template>
      <!-- 月报表 -->
      <div class="con_wrap" v-loading="loadLock"
             element-loading-text="拼命加载中"
             element-loading-spinner="el-icon-loading"
             element-loading-background="rgba(0, 0, 0, 0.8)">
          <div class="select_wrap condition-warp">
            <el-form :inline="true">
              <!-- <el-form-item label="单位名称：">
                <el-input placeholder="请输入公司名称" v-model="companyName" style="width: 200px"></el-input>
              </el-form-item> -->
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
              <p>能耗（单位：tce）</p>
            </div>
            <div  v-for="(table, key) in tableData" style="margin-bottom: 30px;">
              
            
            <el-table id="alermTable"
               :data="table" min-height="600" border  style="width: 100%"
               :row-class-name="tabRowClassName"
               >
               
      
      <el-table-column
      prop=""
      :label="key"
      width="">
      <el-table-column
      prop="name"
      label="项"
      width="">
      </el-table-column>
      <el-table-column
      prop="yue1"
      label="1月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue2"
      label="2月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue3"
      label="3月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue4"
      label="4月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue5"
      label="5月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue6"
      label="6月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue7"
      label="7月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue8"
      label="8月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue9"
      label="9月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue10"
      label="10月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue11"
      label="11月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="yue12"
      label="12月份"
      width="">
      </el-table-column>
    <el-table-column
      prop="hj"
      label="合计"
      width="">
      </el-table-column>
      </el-table-column>
  
      <!-- <el-table-column
                v-for="(item, index) in tableOptions"
                :key="index"
                :label="item.label"
                align="center" >
                <template slot-scope="scope" row-key="key">
                   <span>{{scope.row[index]}}</span>
                </template> 
              </el-table-column> -->
    
              
              <!-- <el-table-column label="合计" >
              </el-table-column> -->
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
        companyName: '',
        factory_list: '',
        merchant_list: [],
        handle_id: '',
        handle_list: [{
          id: '',
          name: '全部'
        }, {
          id: 1,
          name: '已解决'
        }, {
          id: 0,
          name: '未解决'
        }],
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
      // this.query(1);
      // this.initSelect();
    },
    mounted () {
      // this.loadLock = true;
      this.initTable(1);
    },
    // watch: {
    //   tableData: {
    //     handler: function(newName, oldName) {
    //       this.$nextTick(() => {
    //         // 改变合计行样式
    //         const s_table = document.getElementsByClassName('el-table__footer-wrapper')[0]
    //         // console.log(s_table)
    //         s_table.setAttribute('style', 'background:rgba(9,3,0,0.15);color: white;')
    //         const child_tr = s_table.getElementsByTagName('tr')[0]
    //         // console.log(child_tr)
    //         child_tr.childNodes.forEach(item => {
    //           item.setAttribute('style', 'background:rgba(9,3,0,0.15);color: white;border-top: 1px solid #222a44;')
    //         })
    //       })
    //     },
    //     immediate: true,
    //     deep: true
    //   }
    // },
    methods: {
      
      
      tabRowClassName({row,rowIndex}){
          let index = rowIndex + 1;
      	if(index %2 == 0){
      	    return 'warning-row'
      	}
      },
      //初始化表数据
      initTable (pagNum) {
        this.$post('php', 'Tsg_report_js_ny/jcgb',
        )
          .then((response) => {
             console.log(response);
            this.loadLock = false;
            this.tableOptions = response.data.table_title;
            this.tableData = response.data.table_content;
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
        a.setAttribute('href', this.phpRootUrl+'Tsg_report_js_ny/jcgb?date_from='+this.date_from+'&company_name='+this.companyName);
        a.setAttribute('download', '');
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
      },
      //初始化下拉菜单
      initSelect () {
        this.$post('php', 'alerm/getCategoryAndRoom', {
          factory_id: this.factory_id
        })
          .then((response) => {
            this.cate_list = [{id: 0, categoryName: '全部'}].concat(response.data.category);
            this.factory_list = [{id: 0, name: '全部'}].concat(response.data.factory);
            if (response.data.businessNameList.length != 0) {
              this.merchant_list = [{business_name: '全部'}].concat(response.data.businessNameList);
              this.merchant_name = '全部';
            }

          }).catch((response) => {
          console.log(response);
        });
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
          var etime = this.date_to == undefined ? '' : this.date_to;
          let merchant_name = this.merchant_name == '全部' ? '' : this.merchant_name;
          // if(!this.companyName){
          //   this.$message({type: 'error',message: '请输入内容'});
          //   this.initTable(1);
          // }else{
            this.$post('php', 'Tsg_report_js_ny/jcgb', {
              company_name: this.companyName,
              date_from: btime
            })
              .then((response) => {
                 // console.log(response);
                this.loadLock = false;
                this.tableOptions = response.data.table_title;
                this.tableData = response.data.table_content;
               
                 // this.currentPage = temp_page_num;
              }).catch((response) => {
              console.log(response);
            });
          }
         // }
      },
      //处理
      handle (index, row) {
        var logid = row.id;
        this.$prompt('', '标记处理', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputType: 'textarea',
          customClass:'gg-dialog',
          placeholder: '请输入内容'
        }).then((value) => {
          if (!value.value) {
            this.$message({
              type: 'error',
              message: '请输入内容'
            });
            return false;
          } else {
            this.$post('php', 'alerm/setDeal', {
              logid: logid,
              msg: value.value
            })
              .then((response) => {
                if(response.status === 200) {
                  this.$message({
                    message: response.msg,
                    type: 'success'
                  });
                  this.query(this.currentPage);
                }else{
                  this.$message({
                    type: 'error',
                    message: response.msg
                  });
                }
              }).catch((response) => {
              console.log(response);
            });
          }
        });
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
