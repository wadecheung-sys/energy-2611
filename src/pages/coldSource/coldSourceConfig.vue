<template>
  <div class="coldSource-config-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">

      <el-button class="add-item-btn" size="small" type="primary" @click="onClickAddBtn">添加定时任务</el-button>
    </div>

    <div class="table-warp">

      <el-table
        :data="tableData"
        border
        style="width: 100%">
        <el-table-column
          type="index"
          label="序号"
          width="50">
        </el-table-column>
        <el-table-column
          prop="device_desc"
          label="控制点位"
          width="120">
        </el-table-column>
        <el-table-column
          prop="operation"
          label="操作内容"
          width="120">
        </el-table-column>
        <el-table-column
          prop="btime"
          label="开始时间"
          width="120">
        </el-table-column>
        <el-table-column
          prop="etime"
          label="结束时间"
          width="120">
        </el-table-column>
        <el-table-column
          prop="mode"
          label="定期模式" show-overflow-tooltip>
          <template slot-scope="scope">
            {{scope.row.mode | filterMode}}
          </template>
        </el-table-column>
        <el-table-column
          prop="bdate"
          label="开始日期"
          width="120">
        </el-table-column>
        <el-table-column
          prop="edate"
          label="结束日期"
          width="120">
        </el-table-column>
        <el-table-column
          prop="create_user"
          label="创建人"
          width="100">
        </el-table-column>
        <el-table-column
          prop="create_time"
          label="创建时间"
          width="180">
        </el-table-column>
        <el-table-column
          prop="address"
          label="操作">
          <template slot-scope="scope">
            <el-link
              @click="editRow(scope.row)"
              type="primary" size="small">
              编辑
            </el-link>
            <el-link
              @click="deleteRow(scope.row)"
              type="danger" size="small">
              删除
            </el-link>
          </template>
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

    <el-dialog class="dialog-warp gg-dialog" :title="dialog.titleStr" :visible.sync="dialogVisible" width="40%">
      <div class="content">
        <el-form :model="dialog.ruleForm" status-icon :rules="rules" ref="ruleForm" label-width="100px"
                 class="demo-ruleForm">
          <el-form-item label="控制点选择：" prop="checkedKey">
            <el-tree
              ref="tree"
              :data="dialog.treeData"
              show-checkbox
              node-key="id"
              :default-checked-keys="dialog.checkedKeys"
              :props="dialog.props" v-if="this.dialogType === 'add'">
            </el-tree>
            <span v-if="this.dialogType === 'edit'" class="text-lighe">{{dialog.ruleForm.device_desc}}</span>
          </el-form-item>
          <el-form-item label="定时设置：">
            <el-col :span="11">
              <el-form-item prop="btime" label="开始时间：">
                <el-time-picker format="HH:mm:ss" value-format="HH:mm:ss" placeholder="选择开始时间" v-model="dialog.ruleForm.btime" style="width: 100%;"
                ></el-time-picker>
                <!--:picker-options="{-->
                <!--selectableRange:'00:00:00 - 23:59:00'-->
                <!--}"-->
              </el-form-item>
            </el-col>
            <el-col class="line" :span="2"></el-col>
            <el-col :span="11">
              <el-form-item prop="etime" label="结束时间：">
                <el-time-picker format="HH:mm:ss" value-format="HH:mm:ss" placeholder="选择结束时间" v-model="dialog.ruleForm.etime"
                                style="width: 100%;"></el-time-picker>
              </el-form-item>
            </el-col>
            <el-col :span="11">
              <el-form-item prop="bdate" label="开始日期：">
                <el-date-picker type="date" value-format="yyyy-MM-dd" format="yyyy-MM-dd" placeholder="选择开始日期" v-model="dialog.ruleForm.bdate"
                                style="width: 100%;"></el-date-picker>
              </el-form-item>
            </el-col>
            <el-col class="line" :span="2"></el-col>
            <el-col :span="11">
              <el-form-item prop="edate" label="结束日期：">
                <el-date-picker type="date" value-format="yyyy-MM-dd" format="yyyy-MM-dd" placeholder="选择结束日期" v-model="dialog.ruleForm.edate"
                                style="width: 100%;"></el-date-picker>
              </el-form-item>
            </el-col>
          </el-form-item>
        </el-form>
        <table class="mode-table" border="1" cellspacing="0">
          <thead>
          <tr>
            <td class="text" width="120px">定期模式</td>
            <td class="text">选择</td>
          </tr>
          </thead>
          <tbody>
          <tr>
            <td class="text">
              <div>
                <el-radio v-model="dialog.typeRadio" @change="onModeChange" label="week">按周</el-radio>
              </div>
            </td>
            <td class="line">
              <div>
                <el-checkbox-group
                  v-model="dialog.checkedDay" @change="onWeekChange">
                  <el-checkbox v-for="item in days" :label="item.type" :key="item.type">{{item.name}}</el-checkbox>
                </el-checkbox-group>
              </div>
            </td>
          </tr>
          <tr>
            <td class="text">
              <div>
                <el-radio v-model="dialog.typeRadio" @change="onModeChange" label="7">智能</el-radio>
              </div>
            </td>
            <td class="line">
              <div>工作日（自动跳过节假日）</div>
            </td>
          </tr>
          </tbody>
        </table>
      </div>
      <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="onClickConfirm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'
  import emptyData from '@/pages/common/empty'

  const DAYS = [
    {name: '周一', type: '0'},
    {name: '周二', type: '1'},
    {name: '周三', type: '2'},
    {name: '周四', type: '3'},
    {name: '周五', type: '4'},
    {name: '周六', type: '5'},
    {name: '周日', type: '6'},
  ];
  export default {
    name: 'coldSourceConfig',
    components: {
      emptyData
    },
    data() {
      return {
        dialogVisible: false,
        loadLock: false,
        pid: getSession("projectId"),
        dialogType: 'add',
        dialog: {
          titleStr: this.dialogType === 'add' ? '添加定时任务' : '编辑定时任务',
          checkedKeys: [],
           props: {
              'label':'device_desc',
              'disabled':function (data,node) {
                return data.isselect === '0'?false:true;
              }
            },
          treeData: [],
          typeRadio: '7',
          checkedDay: [],
          ruleForm: {
            'id': '',
            'bdate': '',
            'edate': '',
            'btime': '',
            'etime': '',
            'mode': '',
          },
        },
        rules: {
//          checkedKey: [
//            {type: 'array', required: true, message: '请选择控制点', trigger: 'change' }
//          ],
          btime: [
            {  required: true, message: '请选择开始时间', trigger: 'change' }
          ],
          etime: [
            {  required: true, message: '请选择结束时间', trigger: 'change' }
          ],
          bdate: [
            {  required: true, message: '请选择开始日期', trigger: 'change' }
          ],
          edate: [
            {  required: true, message: '请选择结束日期', trigger: 'change' }
          ],
        },
        days: DAYS,
        formInline: {
          area: [],
          station: []
        },
        page: {
          currentPage: 1,
          size: 13,
          total: 6,
        },
        tableData: []
      }
    },

    filters: {
      filterMode: function (val) {
        let obj = {
          '0': '周一',
          '1': '周二',
          '2': '周三',
          '3': '周四',
          '4': '周五',
          '5': '周六',
          '6': '周日',
          '7': '智能',
        };
        let arr = val.split(','),newArr=[];
        if(arr.length>1||arr.length===1){
          arr.forEach(function (item) {
            newArr.push(obj[item]);
          })
        }

        return newArr.join(',');
      }
    },
    mounted() {
      this.getMeterList();
      this.getData();
    },
    methods: {
      getData: function () {
        this.loadLock = true;
        let $this = this;
        return this.$post('php', 'Intelligent_control_ac/get_list', {
          cur_page: this.page.currentPage,
          per_page: this.page.size
        }).then(function (response) {
          $this.loadLock = false;
          let json = response.data.data_list;
          $this.page.currentPage = parseInt(json.cur_page);
          $this.page.total = parseInt(json.total_rows);
          $this.tableData = json.mission_list;
        }, err => {
          $this.loadLock = false;
        });
      },
      getMeterList: function () {
        let $this = this;
        return this.$post('php', 'Intelligent_control_ac/get_ac_meter_list', {}).then(function (response) {
          if (response.status === 200) {
            $this.dialog.treeData = response.data.data_list;
          } else {
            if(response.status !== 205){
              $this.$message.error(response.msg);
            }

          }
        }, err => {
          $this.loadLock = false;
        });
      },
      onModeChange:function (val) {
        let $this = this;
        if($this.dialog.typeRadio === '7'){
          $this.dialog.checkedDay = [];
        }
      },
      onWeekChange:function (val) {
        this.dialog.typeRadio = 'week';
      },
      handleCurrentChange: function () {
        this.getData();
      },
      onClickAddBtn: function () {
        this.dialogVisible = true;
        this.getMeterList();
        this.dialogType = 'add';
        this.$refs['ruleForm'].resetFields();
        this.dialog.typeRadio = '7';
        this.dialog.checkedDay = [];

      },
      onClickConfirm: function () {
        let $this = this;

        //判断是否选择点位
        if(!this.$refs.tree.getCheckedKeys().length){
          $this.$message.error('请选择控制点');
          return false;
        }

        this.$refs['ruleForm'].validate((valid) => {
          if (valid) {

            if (this.dialogType === 'add') {
              this.addItem().then(function (response) {
                if (response.status === 200) {
                  $this.$message({
                    message: response.msg,
                    type: 'success'
                  });

                  //重新渲染
                  $this.getData();
                  $this.dialogVisible = false;
                } else {
                  $this.$message.error(response.msg);
                }
              }, err => {
                $this.loadLock = false;
              });
            } else {
              this.updateItemById().then(function (response) {
                if (response.status === 200) {
                  $this.$message({
                    message: response.msg,
                    type: 'success'
                  });
                  //重新渲染
                  $this.getData();
                  $this.dialogVisible = false;
                } else {
                  $this.$message.error(response.msg);
                }
              }, err => {
                $this.loadLock = false;
              });
            }
          } else {
            return false;
          }
        });

      },
      buildCondition: function () {
        let obj = {}, $this = this;
        if (this.dialogType === 'add') {
          obj.ac_ids =this.$refs.tree.getCheckedKeys().concat(this.$refs.tree.getHalfCheckedKeys()).join(',');
        } else {
          obj.id = $this.dialog.ruleForm.id;
        }
        obj.bdate = $this.dialog.ruleForm.bdate;
        obj.edate = $this.dialog.ruleForm.edate;
        obj.btime = $this.dialog.ruleForm.btime;
        obj.etime = $this.dialog.ruleForm.etime;
        if($this.dialog.typeRadio === '7'){
          obj.mode = $this.dialog.typeRadio;
        }else{
          obj.mode = $this.dialog.checkedDay.join(',');
        }

        return obj;
      },
      editRow: function (item) {
        this.dialogVisible = true;
        let $this = this;
        this.dialogType = 'edit';
        this.getItemById(item.id).then(function (response) {
          if (response.status === 200) {
            let json = response.data.data_list;
            $this.dialog.checkedKeys = json.mode.split('');
//            $this.dialog.ruleForm.bdate = json.bdate;
//            $this.dialog.ruleForm.edate = json.edate;
//            $this.dialog.ruleForm.btime = json.btime;
//            $this.dialog.ruleForm.etime = json.etime;
            $this.dialog.ruleForm = json;
            $this.dialog.ruleForm.device_desc = item.device_desc;
            //0-6代表周一至周日，多选用','隔开;7代表智能跳过节假日模式.
            if (json.mode === '7') {
              $this.dialog.typeRadio = json.mode;
              $this.dialog.checkedDay = [];
            } else {
              $this.dialog.typeRadio = 'week';
              $this.dialog.checkedDay = json.mode.split('');
            }
          }
        }, err => {
          $this.loadLock = false;
        });
      },
      deleteRow: function (item) {
        let $this = this;
        this.$confirm('确定要删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          $this.deleteItemById(item.id).then(function (response) {
            if (response.status === 200) {
              $this.$message({
                message: response.msg,
                type: 'success'
              });
              //重新渲染
              $this.getData();
            } else {
              this.$message.error(response.msg);
            }
          }, err => {
            $this.loadLock = false;
          });
        }).catch(() => {
          
        });
      },
      getItemById: function (id) {
        return this.$post('php', 'Intelligent_control_ac/get_info', {'id': id});
      },
      addItem: function () {
        return this.$post('php', 'Intelligent_control_ac/add', this.buildCondition());
      },
      updateItemById: function () {
        return this.$post('php', 'Intelligent_control_ac/edit', this.buildCondition());
      },
      deleteItemById: function (id) {
        let $this = this;
        return this.$post('php', 'Intelligent_control_ac/del', {'id': id})
      },

    }
  }
</script>
<style scoped lang="scss">
  .coldSource-config-wrap {
    width: 100%;
    padding: $box-inner-gap;
    background-color: $stable;
    .condition-warp {
      width: 100%;
      text-align: right;
    }
      .empty-warp {
        padding: 5.9%;
      }
    .text-lighe {
      color: $light;
    }

    .table-warp {
      margin-top: 10px;
    }

    .dialog-warp {
      .mode-table {
        width: 100%;
        border-color: $positive;
        color: $light;
        text-align: center;
        line-height: 33px;
        tr th, tr td {
          border: 1px solid $positive
        }
      }
    }
  }
</style>
