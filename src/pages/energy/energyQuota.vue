<template>
  <div class="energy-quota-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <el-row :gutter="10">
      <el-col :sm="6" :md="4" class="left-bar">
        <div class="grid-content">
          <el-select v-model="fid" @change="changeFactory">
            <el-option v-for="item in factory_list" :key="item.category_id" :value="item.category_id"
                       :label="item.text"></el-option>
          </el-select>
          <p class="title-height">能源类型</p>
          <el-select v-model="type_id">
            <el-option v-for="item in type_list" :value="item.id" :label="item.name" :key="item.id"></el-option>
          </el-select>
          <p class="title-height">单位区域筛选</p>
          <category-tree :treeData="treeData" ref="categroyTree"></category-tree>
        </div>
      </el-col>
      <el-col :sm="18" :md="20" class="right-bar">
        <div class="grid-content">
          <div class="date_wrap">
            <el-button v-for="item in date_list" :class="['default_btn', item.id == date_type?'selected':'']"
                       @click="changeDate(item.id)">{{item.name}}
            </el-button>
            <span class="select_name">时间范围：</span>
            <el-date-picker
              v-model="date_from"
              type="date"
              placeholder="选择开始日期"
              align="right"
              :type="date_des"
              :format='date_format'
              :value-format="date_format"
            >
            </el-date-picker>
            <el-date-picker
              v-model="date_to"
              type="date"
              placeholder="选择结束日期"
              align="right"
              :type="date_des"
              :format='date_format'
              :value-format="date_format"
            >
            </el-date-picker>

            <el-button class="select_name" type="primary" @click="getData">查询</el-button>
            <!-- <el-button type="primary" class="right link-btn">
              <router-link to="/quotaConfig">
                定额设置
              </router-link>
            </el-button> -->
          </div>
          <div class="table_wrap">
            <el-table :data="tableData" min-height="650" border style="width: 100%">
              <el-table-column v-for="(item,index) in tableTitle" :key="'tit'+index" :prop="item.prop" :label="item.label" width="150" show-overflow-tooltip>
              </el-table-column>
              <el-table-column v-for="(item,index) in tableMerge" :key="'mer'+index" :label="item.label" width="150" show-overflow-tooltip>
                <el-table-column :label="item.children['0'].label" :prop="item.children['0'].prop" header-align="center" align="center">
                  <template slot-scope="scope">
                    {{scope.row[item.label][scope.column.property]}}
                  </template>
                </el-table-column>
                <el-table-column :label="item.children['1'].label" :prop="item.children['1'].prop" header-align="center" align="center">
                  <template slot-scope="scope">
                    {{scope.row[item.label][scope.column.property]}}
                  </template>
                </el-table-column>
                <!-- <el-table-column :label="item.children['2'].label" :prop="item.children['2'].prop" header-align="center" align="center">
                  <template slot-scope="scope">
                    {{scope.row[item.label][scope.column.property]}}
                  </template>
                </el-table-column>
                <el-table-column :label="item.children['3'].label" :prop="item.children['3'].prop" header-align="center" align="center">
                  <template slot-scope="scope">
                    {{scope.row[item.label][scope.column.property]}}
                  </template>
                </el-table-column> -->
              </el-table-column>
            </el-table>
            <!--<empty-data v-if="empty_token"></empty-data>-->
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script>
  import emptyData from '@/pages/common/empty'
  import categoryTree from '@/components/categoryTree4'
  import {getFactoryList, getNowFormatDate, getLastDay} from '@/utils/tools'

  export default {
    name: 'energyQuota',
    components: {
      emptyData,
      categoryTree
    },
    data() {
      return {
        loadLock: false,
        fid: '',
        factory_list: [],
        treeData: {
          data_list:[],
          check_list:[]
        },
        date_type: 2,
        date_list: [
        {
            id: 1,
            name: '日'
          },
          {
            id: 2,
            name: '月'
          },
          {
            id: 3,
            name: '年'
          }
        ],
        date_format: 'yyyy-MM',
        date_des: 'month',
        date_tip: 'month_data',
        date_from: '',
        date_to: '',
        pickerOptions0: {
          disabledDate: (time) => {
            if (this.date_to) {
              return time.getTime() > new Date(this.date_to).getTime();
            } else {
              return time.getTime() > Date.now();
            }

          }
        },
        pickerOptions1: {
          disabledDate: (time) => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return time.getTime() < new Date(beginDateVal).getTime() - (1 * 24 * 60 * 60 * 1000) + 1 || time.getTime() > Date.now() - (1 * 24 * 60 * 60 * 1000);
            } else {
              return time.getTime() > Date.now() - (1 * 24 * 60 * 60 * 1000);
            }
          }
        },
        tab_id: 0,
        tab_list: [{
          id: 1,
          name: '总能耗'
        }, {
          id: 2,
          name: '总用电量'
        }],
        type_id: 1,
        type_list: [
//                {
//                  id: 0,
//                  name: '全部'
//                },
          {
            id: 1,
            name: '用电量(kwh)'
          },
          // {
          //   id: 2,
          //   name: '水'
          // },
          // {
          //   id: 3,
          //   name: '气'
          // },
          // {
          //   id: 4 ,
          //   name: '油'
          // }
        ],
        usage: 0,
        tableData: [],
        tableTitle: [],
        tableMerge: [],
      }
    },


    mounted() {
      let $this = this;
      $this.loadLock = true;
      $this.getFactory();
      $this.initDate();

      // this.$nextTick(() => {
      //   this.getData();
      // })
    },
    methods: {
      getFactory() {
        this.$post('php', 'Common/get_category_tree2', {
          room_type: 1,
          room_id : 0, 
          category_type: 64
        })
          .then((response) => {
            this.factory_list = response.data.data_list;
            this.fid = this.factory_list[0].category_id;
            this.getTree();
          })
      },
      getTree() {
        this.$post("php", "common/get_category_tree2", {
          room_type: 1,
          room_id : 0, 
          category_type: 64,
          parent_category_id: this.fid
        })
          .then((response) => {
            this.treeData.data_list = response.data.data_list;
            this.treeData.check_list = [this.fid]

            setTimeout(() => {
              this.getData();
            }, 0);
          })
      },
      getData: function () {

        let $this = this;

        $this.$post('php', 'Quota_manage/index', $this.buildCondition())
          .then((response) => {
            $this.loadLock = false;
            let data = response.data;
            this.tableData = data.table.data;
            this.tableTitle = data.table.column.filter((item) => {
              return !item.children
            });
            this.tableMerge = data.table.column.filter((item) => {
              return item.children
            });
          })
      },
      changeFactory: function () {
        this.getTree();
      },

      initDate() {
        if (this.date_type == 1) {//日
          this.date_from = getLastDay('',"month") + "-01";
          this.date_to = getLastDay();
        } else if (this.date_type == 2) {//月
          this.date_from = getLastDay('',"month");
          this.date_to = getLastDay('',"month");
        }
        if (this.date_type == 3) {//年
          this.date_from = getLastDay('','year').toString();
          this.date_to = getLastDay('','year').toString();
        }
      },
      changeDate(date_id) {
        if (date_id == 1) {   //日
          this.date_format = 'yyyy-MM-dd';
          this.date_des = 'date';
          this.date_tip = 'day_data';
        } else if (date_id == 2) {
          this.date_format = 'yyyy-MM';
          this.date_des = 'month';
          this.date_tip = 'month_data';
        } else if (date_id == 3) {
          this.date_format = 'yyyy';
          this.date_des = 'year';
          this.date_tip = 'year_data';
        }
        this.date_type = date_id;
        this.initDate();
      },
      buildCondition: function () {
        let obj = {};
        obj.factory_category_id = this.fid;
        obj.type_id = this.type_id;
        obj.date_type = this.date_tip;
        obj.select_category_ids = this.$refs.categroyTree.getTreeIdStr();
        obj.date_from = this.date_from;
        obj.date_to = this.date_to;
        return obj;
      }

    }
  }
</script>
<style scoped lang="scss">
  .energy-quota-wrap {
    width: 100%;
    height: 100%;
    color: $light;
    .el-row {
      height: 100%;
    }
    //按钮
    .default_btn {
      background: #0C1424;
      color: $light;
      border: none;
      padding: 10px 25px;
      margin-left: 10px;
      &.selected {
        background: $positive;
      }
    }

    .left-bar, .right-bar {
      height: 100%;
      .grid-content {
        height: 100%;

        .title-height{
          margin-top:16px;
          margin-bottom:8px;
        }
        .select_name{
          margin-left:8px;
        }
      }
    }
    .left-bar{
      height: 100%;
      background-color: $stable;
      .grid-content {
        height: 100%;
        padding: $box-inner-gap;
      }
    }
    .date_wrap{
      background-color: $stable;
      padding: $box-inner-gap;
    }

    .table_wrap {
      margin-top: $box-outer-gap;
      padding: $box-inner-gap;
      background-color: $stable;
      .table_p {
        width: 100%;
        span {
          display: inline-block;
          width: 50%;
          text-align: center;
        }
      }
    }

    .link-btn {
      a {
        color: $light;
        text-decoration: none;
      }
    }

  }
</style>
