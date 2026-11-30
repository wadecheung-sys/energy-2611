<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="select_wrap condition-warp">
      <el-form :inline="true">
        <el-form-item label="报警类别：">
          <el-select v-model="cate_id" placeholder="请选择" style="width: 150px">
            <el-option v-for="item in cate_list" :key="item.id" :label="item.categoryName" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="区域：">
          <el-select v-model="factory_id" placeholder="请选择" style="width: 150px">
            <el-option v-for="item in factory_list" :key="item.id" :label="item.name" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="商户：">
          <el-select v-model="merchant_name" placeholder="请选择">
            <el-option v-for="item in merchant_list" :key="item.business_name" :label="item.business_name" :value="item.business_name">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="报警时间：">
          <el-date-picker
            v-model="date_from"
            type="date"
            placeholder="选择开始日期"
            align="right"
            format='yyyy-MM-dd' value-format="yyyy-MM-dd"
            :picker-options="pickerOptions0"
            @change="setStartDate">
          </el-date-picker>
          <el-date-picker
            v-model="date_to"
            type="date"
            placeholder="选择结束日期"
            align="right"
            format='yyyy-MM-dd' value-format="yyyy-MM-dd"
            :picker-options="pickerOptions1">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="报警类别：">
          <el-select v-model="handle_id" placeholder="请选择" style="width: 100px">
            <el-option v-for="item in handle_list" :key="item.id" :label="item.name" :value="item.id">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="btn left" @click="query(1)">查询</el-button>
        </el-form-item>
      </el-form>

    </div>

    <!--信息表格-->
    <div class="table_wrap">
      <div class="top-bar">
        <el-button type="primary" class="btn right" :loading="loadingBtnFlag === '3'" @click='print'>打印</el-button>
        <el-button type="primary" class="btn right" :loading="loadingBtnFlag === '2'" @click='downLoad'>下载</el-button>
      </div>

      <el-table id="alermTable" :data="tableData" min-height="600" border style="width: 100%">
        <el-table-column prop="level" label="报警等级" width="70">
        </el-table-column>
        <el-table-column prop="category_name" label="报警小类" width="125" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="factory_name" label="所属区域" width="145" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="location" label="报警位置" width="180" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="device_name" label="设备/商户" width="140" show-overflow-tooltip>
        </el-table-column>
        <!-- <el-table-column prop="config_desc" label="报警描述" show-overflow-tooltip>
        </el-table-column> -->
        <el-table-column prop="log_time" label="报警时间" width="160">
        </el-table-column>
        <el-table-column prop="value" label="报警值" width="70">
        </el-table-column>
        <el-table-column prop="th" label="正常值" width="70">
        </el-table-column>
        <el-table-column label="处理状态" width="80">
          <template slot-scope="scope">
            <span v-if="scope.row.is_deal == 'false'">未解决</span>
            <span v-else>已解决</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" @click="handle(scope.$index, scope.row)"
                       :class="[scope.row.is_deal == 'true'? 'is_deal': '', btn, left]"
                       :disabled='scope.row.is_deal == "true"?true:false'>处理
            </el-link>
            <el-link type="primary" :underline="false" @click="register(scope.$index, scope.row)"
                       :class="[scope.row.is_register == 'true'? 'is_deal': '', btn, left]"
                       :disabled='scope.row.is_register == "true"?true:false'>维修登记
            </el-link>
            <el-link type="primary" :underline="false" class="btn left" @click="check(scope.$index, scope.row)">查看</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="operater" label="处理人" width="80">
        </el-table-column>
        <el-table-column prop="confirm_time" label="处理时间" width="160">
        </el-table-column>
        <div slot="empty">
          <empty-data></empty-data>
        </div>
      </el-table>
      <!--页码-->
      <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                     :current-page.sync="currentPage" :page-size="size_num" layout="total, prev, pager, next, jumper"
                     :total="total_num">
      </el-pagination>
    </div>

  </div>

</template>

<script>
  import emptyData from '@/pages/common/empty';
  export default {
    name: 'alermManage',
    components: {emptyData},
    data: function () {
      return {
        loadLock: false,
        //样式
        is_dealed: false,
        disabled: 'disabled',
        btn: 'btn',
        left: 'left',
        tableData: [],
        pickerOptions0: {
          disabledDate: (time) => {
            return time.getTime() > Date.now();
          }
        },
        pickerOptions1: {
          disabledDate: (time) => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return time.getTime() < new Date(beginDateVal).getTime() - (1 * 24 * 60 * 60 * 1000) + 1 || time.getTime() > Date.now();
            } else {
              return time.getTime() > Date.now();
            }
          }
        },
        //初始化下拉菜单
        cate_id: 0,
        cate_list: [],
        factory_id: 0,
        merchant_name: '',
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
        total_num: 0,
        currentPage: 1,
        size_num: 17,   //每页多少条
        query_start_token: true
      };
    },
    created () {
      this.query(1);
      this.initSelect();
    },
    mounted () {
      this.loadLock = true;
    },

    methods: {
      //初始化表数据
      initTable (pagNum) {
        this.$post('php', 'alerm/initData', {
          pagNum: pagNum,
          pagSize: 17
        })
          .then((response) => {
            this.loadLock = false;
            let temp_alerm_data = response.data.alermData;
            for (let i in temp_alerm_data) {
              if (temp_alerm_data.hasOwnProperty(i)) {
                if (temp_alerm_data[i].device_name) {
                  temp_alerm_data[i].device_name = temp_alerm_data[i].device_name;
                } else {
                  temp_alerm_data[i].device_name = temp_alerm_data[i].business_name;
                }
              }
            }
            this.tableData = temp_alerm_data;
            this.total_num = response.data.total;
          }).catch((response) => {
          console.log(response);
        });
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
        this.setStartDate();
        if (this.query_start_token) {
          this.loadLock = true;
          let temp_page_num = pagNum;
          var btime = this.date_from == undefined ? '' : this.date_from;
          var etime = this.date_to == undefined ? '' : this.date_to;
          let merchant_name = this.merchant_name == '全部' ? '' : this.merchant_name;
          this.$post('php', 'alerm/getData', {
            pagNum: pagNum,
            pagSize: this.size_num,
            btime: btime,
            etime: etime,
            isdeal: this.handle_id,
            factory_id: this.factory_id,
            category: this.cate_id,
            business_name: merchant_name
          })
            .then((response) => {
              this.loadLock = false;
              let temp_alerm_data = response.data.alermData;
              for (let i in temp_alerm_data) {
                if (temp_alerm_data.hasOwnProperty(i)) {
                  if (temp_alerm_data[i].device_name) {
                    temp_alerm_data[i].device_name = temp_alerm_data[i].device_name;
                  } else {
                    temp_alerm_data[i].device_name = temp_alerm_data[i].business_name;
                  }
                }
              }
              this.tableData = response.data.alermData;
              this.total_num = response.data.total;
              this.currentPage = temp_page_num;
            }, err => {
              this.loadLock = false;
            });
        }

      },
      setStartDate () {
        if (this.date_from) {
          let start_y = this.date_from.split(' ')[0].split('-')[0];
          let start_m = (this.date_from.split(' ')[0].split('-')[1]) - 1;
          let start_d = this.date_from.split(' ')[0].split('-')[2];
          this.start_time = new Date(start_y, start_m, start_d, 0, 0, 0);
          let end_y = this.date_to.split(' ')[0].split('-')[0];
          let end_m = (this.date_to.split(' ')[0].split('-')[1]) - 1;
          let end_d = this.date_to.split(' ')[0].split('-')[2];
          this.end_time = new Date(end_y, end_m, end_d, 0, 0, 0);
          if (this.start_time > this.end_time) {
            this.query_start_token = false;
            this.$message({
              type: 'error',
              message: '开始日期不能大于结束日期！'
            });
          } else {
            this.query_start_token = true;
          }
        }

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
      register (index, row) {
        var logid = row.id;
        this.$prompt('', '维修登记', {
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
            this.$post('php', 'alerm/setRepairMsg', {
              logid: logid,
              msg: value.value
            })
              .then((response) => {
              if(response.status === 200){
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
      check (index, row) {
        var logid = row.id;
        this.$post('php', 'alerm/queryDealDetail', {
          logid: logid
        })
          .then((response) => {
            console.log(response);
            const h = this.$createElement;
            var data = response.data;
            let mark_msg, repa_msg;
            if (!data) {
              mark_msg = '暂未处理';
              repa_msg = '暂未登记';
            } else {
              mark_msg = response.data.mark_msg ? response.data.mark_msg : '暂未处理';
              repa_msg = response.data.repa_msg ? response.data.repa_msg : '暂未登记';
            }
            this.$msgbox({
              title: '查看详情：',
              customClass:'gg-dialog',
              message: h('div', null, [
                h('p', null, [
                  h('span', {
                    class: 'detail_name left'
                  }, '处理详情内容：'),
                  h('span', {
                    class: 'detail_con'
                  }, mark_msg)
                ]),
                h('p', null, [
                  h('span', {
                    class: 'detail_name left'
                  }, '维修登记：'),
                  h('span', {
                    class: 'detail_con'
                  }, repa_msg)
                ])
              ]),
              showConfirmButton: false
            }).then(action => {
              this.$message({
                type: 'info',
                message: 'action: ' + action
              });
            }).catch((error) => {
              console.log(error);
            });
          }).catch((response) => {
          console.log(response);
        });

      },
      downLoad () {
        this.setStartDate();
        if (this.query_start_token) {
          this.loadingBtnFlag = '2';
          let parameterStr = this.getParameterStr();
          console.log(parameterStr);
          let a = document.createElement('a');
          a.setAttribute('href', this.phpRootUrl + 'export/alerm?' + parameterStr);
          a.setAttribute('download', '');
          //以下代码为下载此图片功能
          document.body.appendChild(a);
          a.click();
          a.remove();
          this.loadingBtnFlag = '1';
        }
      },
      print: function () {
        this.printHtml({'htmlTitle': "报警管理打印", 'selector': "#alermTable", 'type': 'canvas',bgColor:'#000'});
      },
      // print () {
      //   this.setStartDate();
      //   if (this.query_start_token) {
      //     this.loadingBtnFlag = '3';
      //     let btime = this.date_from == undefined ? '' : this.date_from;
      //     let etime = this.date_to == undefined ? '' : this.date_to;
      //     let merchant_name = this.merchant_name == '全部' ? '' : this.merchant_name;
      //     let routeData = this.$router.resolve({
      //       path: '/print',
      //       query: {
      //         btime: btime,
      //         etime: etime,
      //         isdeal: this.handle_id,
      //         factory_id: this.factory_id,
      //         category: this.cate_id,
      //         business_name: merchant_name
      //       }
      //     });
      //     window.open(routeData.href, '_blank');
      //     this.loadingBtnFlag = '1';
      //   }
      // },
      getParameterStr () {
        let btime = this.date_from == undefined ? '' : this.date_from;
        let etime = this.date_to == undefined ? '' : this.date_to;
        let merchant_name = this.merchant_name == '全部' ? '' : this.merchant_name;
        let parameterStr = 'btime=' + btime + '&etime=' + etime + '&factory_id=' + this.factory_id + '&category=' + this.cate_id + '&isdeal=' + this.handle_id + '&business_name=' + merchant_name;
        return parameterStr;
      }
    }
  };
</script>

<style scoped lang="scss">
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
      margin-left: 5px;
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
        margin: 0 0 10px;
        overflow: hidden;

        .el-button {
          margin: 0 5px;
        }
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
    .el-table--striped .el-table__body tr.el-table__row--striped td, .el-table {
      background: none;
    }
  }

</style>
