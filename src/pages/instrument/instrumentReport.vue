<template>
  <div
    class="con_wrap"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <el-row :gutter="10">
      <el-col :span="6" :sm="6" :md="4">
        <div class="con_box left_con_wrap">
          <p class="select_name">选择支路</p>
          <el-select v-model="defalutSelect" placeholder="请选择">
            <el-option
              v-for="item in factory_list"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            ></el-option>
          </el-select>
          <div class="tree_wrap">
            <el-tree
              ref="tree"
              :data="route_tree"
              @check="orgCheckChange"
              show-checkbox
              :check-strictly="true"
              node-key="category_id"
              :props="defaultProps"
              id="none_parent_tree"
              :default-expanded-keys="default_expanded"
              :default-checked-keys="tree_id_arr"
            >
              <span class="span-ellipsis" slot-scope="{ node, data }">
                <span :title="node.label">{{ node.label }}</span>
              </span>
            </el-tree>
          </div>
        </div>
      </el-col>
      <el-col :span="18" :sm="18" :md="20">
        <div class="con_box">
          <div class="top_wrap">
            <span class="left select_name">时间范围：</span>
            <div class="left">
              <el-date-picker
                v-model="date_from"
                type="datetime"
                placeholder="选择开始日期时间"
                align="right"
                format="yyyy-MM-dd HH"
                value-format="yyyy-MM-dd HH"
                :picker-options="pickerOptions0"
                @change="setStartDate"
              ></el-date-picker>
              <el-date-picker
                v-model="date_to"
                type="datetime"
                placeholder="选择结束日期时间"
                align="right"
                format="yyyy-MM-dd HH"
                value-format="yyyy-MM-dd HH"
                :picker-options="pickerOptions1"
                @change="setRange"
              ></el-date-picker>
            </div>
            <span class="left select_name">时间间隔：</span>
            <el-select v-model="interval_val" placeholder="请选择" class="left">

              <el-option
                v-for="item in interval_list"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              ></el-option>
            </el-select>
            <el-button type="primary" class="btn left" @click="query(tree_id)">查询</el-button>
            <el-button class="btn right" type="primary" @click="select_col">电量筛选</el-button>
          </div>
          <div class="table_wrap">
            <div class="top-bar">
              <el-button class="btn right" type="primary" @click="print" :loading="loadingBtnFlag === '3'">打印</el-button>
              <el-button
                class="btn right" type="primary"
                @click="downDialog"
                :loading="loadingBtnFlag === '2'"
              >下载
              </el-button>
            </div>
              <el-table :data="tableData" min-height="630" border>
                <el-table-column
                  v-for="(item,index) in table_title"
                  :prop="item.props"
                  :label="item.title"
                  :key="index"
                ></el-table-column>
              </el-table>
          </div>
          <!--页码-->
          <div class="page_wrap">
            <el-pagination
              background
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              :current-page.sync="currentPage"
              :page-size="size_num"
              layout="total, prev, pager, next, jumper"
              :total="total_num"
            ></el-pagination>
          </div>
        </div>
      </el-col>
    </el-row>
    <el-dialog
      title="电量筛选"
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      class="check_box_wrap gg-dialog"
    >
      <el-checkbox-group
        v-for="item in checkList"
        v-model="checkedList"
        class="left"
        :key="item.tag_id"
      >
        <el-checkbox :label="item.tag_id" :value="item.tag_id">{{item.alias_name}}</el-checkbox>
      </el-checkbox-group>
      <div slot="footer" class="dialog-footer">
        <el-button @click.native="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="addLoading" @click="handleCheckedChange">确定</el-button>
      </div>
    </el-dialog>

    <el-dialog
      title="请选择下载项"
      :visible.sync="down_flag"
      :close-on-click-modal="false"
      class="check_box_wrap gg-dialog"
    >
      <el-radio-group v-model="down_value">
        <!-- <el-radio :label="item.id">{{item.name}}</el-radio> -->
        <el-radio @click.native="downRadio(group_1)" label="1">Ua(V),Ub(V),Uc(V),</el-radio>
        <el-radio @click.native="downRadio(group_2)" label="2">la(V),lb(V),lc(V),</el-radio>
        <el-radio @click.native="downRadio(group_3)" label="3">P(kW),Q(kVar),PF,S(kVa),</el-radio>
      </el-radio-group>
      <div slot="footer" class="dialog-footer">
        <el-button @click.native="down_flag = false">取消</el-button>
        <el-button type="primary" :loading="addLoading" @click="downPage">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
  import { getNowFormatDate, getTreeListByParams, getSession } from '../../utils/tools';

  export default {
    name: 'instrumentReport',
    data () {
      let _this = this;
      return {
        loadLock: false,
        loadLock_arr: [],
        factory_id: '',
        factory_list: [], //支路
        route_tree: [],
        tree_id_arr: [],
        tree_id: '',
        defaultProps: {
          children: 'nodes',
          label: 'text',
          value: 'category_id'
        },
        default_expanded: [],
        //date_range: [],
        start_time: '',
        end_time: '',
        date_from: '',
        date_to: '',
        pickerOptions0: {
          disabledDate: time => {
            return time.getTime() > Date.now();
          }
        },
        pickerOptions1: {
          disabledDate: time => {
            if (this.date_from !== '') {
              return (
                time.getTime() < this.start_time || time.getTime() > Date.now()
              );
            } else {
              return time.getTime() > Date.now();
            }
          }
        },
        interval_val: '5',
        interval_list: [],
        now_tag_cols: '',
        tag_cols: [{label: '时间', prop: 'data_time'}], //没看懂 添加数据会增加一个表格
        //页码
        currentPage: 1,
        size_num: 15,
        total_num: 0,
        dialogVisible: false, //模态框是否显示
        addLoading: false, //是否显示loading
        //列筛选
        checkedList: [],
        checkedListStr: '',
        checkList: [],
        query_checked_list: [],
        const_data: '',
        down_flag: false,
        down_list: [],
        down_value: '',
        selectOrg: {
          orgsid: []
        },
        loadingBtnFlag: '1',
        query_start_token: true,
        query_end_token: true,
        // 表格数据
        table_title: [],
        table_props: [],
        tableData: [],
        defalutSelect: '',
        // 下载选项
        group_1: [],
        group_2: [],
        group_3: [],
        tag_id_Arr: [],
        tag_ids: '',
        firstIn: true
      };
    },
    mounted () {
      this.setRange();
      this.setStartDate();
      this.query();
    },
    methods: {
      query () {

        if (this.query_start_token && this.query_end_token) {
          this.loadLock = true;
          this.$post('php', 'elecmeter_monitor/get_base_info').then(response => {
            this.loadLock = false;
            let interval_list_id = Object.keys(response.data.date_interval);
            let interval_list_name = Object.values(response.data.date_interval);
            this.interval_list = interval_list_id.map((id, i) => ({
              id,
              name: interval_list_name[i]
            })); //时间间隔列表
            this.checkList = response.data.project_tag; //电量筛选列表
            response.data.project_tag.forEach(item => {
              if (item.group == 1) {
                this.group_1.push(item);
              } else if (item.group == 2) {
                this.group_2.push(item);
              } else {
                this.group_3.push(item);
              }
            });
          });
          this.$post('php', 'common/get_factory_by_project').then(res => {
            // 获取工厂 左侧树的下拉框内容
            this.factory_list = res.data.data_list;
            this.defalutSelect = res.data.data_list[0].name; // 获取厂名
            this.changeTree();
          });
        }
        this.currentPage = 1;
      },
      //获取默认展开的
      getExpandNodes (data) {
        for (let i in data) {
          this.default_expanded.push(data[i].category_id);
          let sec_node = data[i].nodes;
          for (let j in sec_node) {
            this.default_expanded.push(sec_node[j].category_id);
          }
        }
      },
      //格式化表头、筛选列列表
      formatTableTittle (data) {
        var temp_down_list = {};
        // this.checkList = [];
        this.down_list = [];
        this.tag_cols = [{label: '时间', prop: 'data_time'}];
        for (let i in data) {
          let temp_tag_col = this.now_tag_cols.split(',');
          //表头
          for (let x in temp_tag_col) {
            if (data[i].tag_id === temp_tag_col[x]) {
              let temp_tag_name = data[i].tag_name ? data[i].tag_name : '';
              var temp = {label: data[i].alias_name, prop: temp_tag_name};
              this.tag_cols.push(temp);
            }
          }
          //下载
          var temp_group = data[i].group;
          if (!temp_down_list[temp_group]) {
            temp_down_list[temp_group] = {name: [], id: []};
          }
          temp_down_list[temp_group].name.push(data[i].alias_name);
          temp_down_list[temp_group].id.push(data[i].tag_id).toString();
        }
        for (let j in temp_down_list) {
          temp_down_list[j].name = temp_down_list[j].name.join(',');
          temp_down_list[j].id = temp_down_list[j].id.join(',');
          this.down_list.push({
            name: temp_down_list[j].name,
            id: temp_down_list[j].id
          });
        }
      },
      orgCheckChange (data, checked) {
        let temp_get_data = this.$refs.tree.getCheckedNodes();
        for (let i = 0; i <= temp_get_data.length; i++) {
          if (i > 0) {
            this.$refs.tree.setChecked(temp_get_data[0], false);
          }
        }
        let indexs = this.selectOrg.orgsid.indexOf(data.category_id);
        // 如果不存在数组中，并且数组中已经有一个id并且checked为true的时候，代表不能再次选择。
        if (indexs < 0 && this.selectOrg.orgsid.length === 1 && checked) {
          this.$refs.tree.setChecked(this.selectOrg.orgsid[0], false);
        }
        this.selectOrg.orgsid = [];
        this.selectOrg.orgsid.push(data);
        this.tree_id_arr = [];
        this.tree_id = data.category_id;
        this.tree_id_arr.push(this.tree_id);
      },
      //
      getMainList () {
        //请求数据
        console.log('cao');
        this.$post('php', 'elecmeter_monitor/get_list', {
          factory_id: this.factory_id,
          tag_ids: this.checkedListStr,
          category_id: this.tree_id,
          date_from: this.date_from,
          date_to: this.date_to,
          date_interval: this.interval_val,
          cur_page: this.currentPage,
          per_page: this.size_num,
          is_print: 0,
        }).then(res => {
          let tabletitle = Object.values(res.data.data_list.title);
          let table_props = Object.keys(res.data.data_list.title);
          this.table_title = tabletitle.map((title, i) => ({
            title,
            props: table_props[i]
          }));
          this.tableData = res.data.data_list.content;
          this.total_num = res.data.total_rows;
          this.date_from =
            res.data.date_from.split(' ')[0] +
            ' ' +
            res.data.date_from.split(' ')[1].split(':')[0];
          this.date_to =
            res.data.date_to.split(' ')[0] +
            ' ' +
            res.data.date_to.split(' ')[1].split(':')[0];
        });
      },
      //获取筛选列
      handleCheckedChange () {
        this.checkedListStr = this.checkedList.join(',');
        this.dialogVisible = false;
        this.query();
      },
      //下载
      downDialog () {
        this.setRange();
        this.setStartDate();
        if (this.query_start_token && this.query_end_token) {
          this.down_flag = true;
        }
      },
      downPage () {
        this.loadingBtnFlag = '2';
        let date_from = this.date_from ? this.date_from : '';
        let date_to = this.date_to ? this.date_to : '';
        let factory_id = this.factory_id;
        let date_interval = this.interval_val;
        let tag_ids = this.down_value;
        if (!tag_ids) {
          this.$message({
            type: 'error',
            message: '请选择下载项'
          });
          return false;
        }

        let parameterStr =
          'factory_id=' +
          factory_id +
          '&tag_ids=' +
          this.tag_ids +
          '&category_id=' +
          this.tree_id +
          '&date_from=' +
          date_from +
          '&date_to=' +
          date_to +
          '&date_interval=' +
          date_interval;
        let a = document.createElement('a');
        a.setAttribute(
          'href',
          this.phpRootUrl + 'elecmeter_monitor/get_list?' + parameterStr
        );
        a.setAttribute('download', '');
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
        this.down_flag = false;
      },
      //下载的单选按钮
      downRadio (downArr) {
        this.tag_id_Arr = [];
        downArr.forEach(item => {
          this.tag_id_Arr.push(item.tag_id);
        });

        this.tag_ids = this.tag_id_Arr.join(',');
      },
      print () {
        this.printHtml({'htmlTitle': '仪器监测报表', 'selector': '.el-table', 'type': 'canvas',bgColor:'#000'});
      },
      //页码
      handleSizeChange (val) {
        console.log(`每页 ${val} 条`);
      },
      handleCurrentChange (val) {
        this.currentPage = val;
        this.getMainList();
      },
      //列筛选
      select_col () {
        this.dialogVisible = true;
      },
      //设置时间间隔
      setRange () {
        let start_y = this.date_from.split(' ')[0].split('-')[0];
        let start_m = this.date_from.split(' ')[0].split('-')[1] - 1;
        let start_d = this.date_from.split(' ')[0].split('-')[2];
        let start_h = this.date_from.split(' ')[1];
        this.start_time = new Date(start_y, start_m, start_d, start_h, 0, 0);
        let end_y = this.date_to.split(' ')[0].split('-')[0];
        let end_m = this.date_to.split(' ')[0].split('-')[1] - 1;
        let end_d = this.date_to.split(' ')[0].split('-')[2];
        let end_h = this.date_to.split(' ')[1];
        this.end_time = new Date(end_y, end_m, end_d, end_h, 0, 0);
        let range = this.end_time.getTime() - this.start_time.getTime();
        let max_range = 24 * 60 * 60 * 1000;
        if (range > max_range) {
          /*let new_end_d = parseInt(start_d) + 1;
                      new_end_d = new_end_d > 9 ? new_end_d : '0' + new_end_d;
                      let new_end_m = parseInt(start_m) + 1;
                      new_end_m = new_end_m > 9 ? new_end_m : '0'+new_end_m;
                      this.date_to = start_y+'-'+ new_end_m +'-'+new_end_d +' '+start_h;*/
          this.query_end_token = true;
          this.$message({
            type: 'error',
            message: '时间范围不能超过24小时！'
          });
        } else {
          this.query_end_token = true;
        }
      },
      setStartDate () {
        let start_y = this.date_from.split(' ')[0].split('-')[0];
        let start_m = this.date_from.split(' ')[0].split('-')[1] - 1;
        let start_d = this.date_from.split(' ')[0].split('-')[2];
        let start_h = this.date_from.split(' ')[1];
        this.start_time = new Date(start_y, start_m, start_d, start_h, 0, 0);
        let end_y = this.date_to.split(' ')[0].split('-')[0];
        let end_m = this.date_to.split(' ')[0].split('-')[1] - 1;
        let end_d = this.date_to.split(' ')[0].split('-')[2];
        let end_h = this.date_to.split(' ')[1];
        this.end_time = new Date(end_y, end_m, end_d, end_h, 0, 0);
        if (this.start_time > this.end_time) {
          this.query_start_token = true;
          this.$message({
            type: 'error',
            message: '开始日期不能大于结束日期！'
          });
        } else {
          this.query_start_token = true;
        }
      },
      //厂区、设备树联动
      changeTree (val) {
        let obj = {
          room_id: 0,
          category_type: 3,
          room_type: 1,
          factory_id: getSession("factory_id"),
        }
        getTreeListByParams(obj).then(response => {
            var data = response.data;
            this.factory_id = data.factory_id;
            this.route_tree = data.data_list;
            if (this.firstIn) {
              this.tree_id_arr = [];
              this.tree_id = data.data_list[0].nodes[0].category_id; // 默认选中第一个树
              this.tree_id_arr.push(this.tree_id);
              //push到当前选中节点的数组中
              this.selectOrg.orgsid = [];
              this.selectOrg.orgsid.push(data.data_list[0].nodes[0].nodes[0]);
              this.firstIn = false;
            }
            this.getMainList();
            this.getExpandNodes(this.route_tree);
          })
          .catch(response => {
            console.log(response);
          });
      },
    }
  };
</script>
<style scoped lang="scss">
  .con_wrap {
    .tree_wrap {
      width: 100%;
      height: 686px;
      overflow-y: auto;

      .span-ellipsis {
        width: 100%;
        font-size: $font-size-small;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        display: block;
      }

    }
    .left_con_wrap {
      background: $stable;
      padding: 10px;
    }
    .el-row {
      .con_box {
        width: 100%;
        height: 815px;

        .select_name {
          color: $light;
          text-align: left;
          padding-left: 10px;
          line-height: 30px;
        }
        .btn {
          margin-left: 10px;
        }

        .top_wrap {
          width: 100%;
          height: 7%;
          background: $stable;
          padding: $box-inner-gap;
        }
        .page_wrap {
          padding: $box-inner-gap;
          background: $stable;
        }
        .table_wrap {
          margin-top: $box-outer-gap;
          background: $stable;
          padding: $box-inner-gap;
          .top-bar {
            margin: 0 0 10px;
            overflow: hidden;

            .el-button {
              margin: 0 5px;
            }
          }
        }
        .el-table--striped .el-table__body tr.el-table__row--striped td,
        .el-table {
          background: none;
        }
        .split_line {
          color: $light;
        }
      }

    }
  }

  .check_box_wrap {
    .el-dialog {
      width: 400px;
      .el-checkbox {
        margin: 5px 20px;
        width: 175px;
        text-align: left;
        padding-left: 20px;
      }
      .el-radio-group {
        width: 100%;
        margin-bottom: 15px;
        text-align: left;
        padding-left: 173px;
      }
    }
    .el-dialog__body {
      height: 130px;
    }
    .el-dialog__footer {
      border-top: 1px solid #091425;
    }
  }
</style>
