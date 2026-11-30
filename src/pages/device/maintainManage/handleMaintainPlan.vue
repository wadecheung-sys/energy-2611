<!-- 维保的新增，修改，复制  -->
<template>
    <div class="handleMaintainPlan" v-loading="loadLock"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)">
        <el-form :inline="true" class="form-box">
            <el-form-item label='维保计划类型：'>
                <el-select v-model="taskTypeId" placeholder="请选择维保计划类型">
                    <el-option v-for="item in taskType" :key="item.maintenance_type_id" :label="item.maintenance_type_name" :value="item.maintenance_type_id"></el-option>
                </el-select>
            </el-form-item>
            <el-form-item label='维保计划名称：'>
                <el-input v-model="maintainName"></el-input>
            </el-form-item>
            <el-form-item label='计划生效日期：'>
                <el-date-picker
                    type="date"
                    v-model="startTime"
                    value-format='yyyy-MM-dd'
                    placeholder="选择日期">
                </el-date-picker>
            </el-form-item>
            <el-form-item label='计划截止日期：'>
                <el-date-picker
                    type="date"
                    v-model="endTime"
                    value-format='yyyy-MM-dd'
                    :picker-options="pickerOptions1"
                    placeholder="选择日期">
                </el-date-picker>
            </el-form-item>
        </el-form>
        <div class="tableTop">
            <el-row>
                <el-col :span='1'>
                    <i class="stick"></i>
                    <span>保养设备</span>
                </el-col>
                <el-col :span="6">
                    <el-link @click="addDeviceBtn" type="primary">添加设备</el-link>
                    <el-link @click="delDeviceBtn" type="danger">移除设备</el-link>
                </el-col>
                <el-col :span="17">
                    <div>
                        <span class="right">重复：<el-checkbox :true-label='1' :false-label='0' v-model="isRepeat"></el-checkbox>按维护保养周期重复维保任务</span>
                    </div>
                </el-col>
            </el-row>
        </div>
        <div class="tableWrap">
            <el-table
                :data="tableData"
                style="width: 100%"
                height="500"
                row-key="device_id"
                @expand-change='expandChange'
                @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55"></el-table-column>
                <el-table-column type="expand">
                    <template slot-scope="assemblyUnit">
                        <el-table
                        :data="assemblyUnit.row.maintainList"
                        :ref="'innerSelect' + assemblyUnit.row.device_id"
                        border
                        style="width: 100%"
                        @selection-change="(selection) => handleInnerSelectionChange(assemblyUnit.row.device_id, selection)">
                          <el-table-column type="selection" width="55"></el-table-column>
                          <el-table-column label="保养部位" prop="maintain_parts"></el-table-column>
                          <el-table-column label="操作内容" prop="operation_content"></el-table-column>
                          <el-table-column label="操作步骤" prop="operation_steps"></el-table-column>
                          <el-table-column label="标准用时" prop="task_work"></el-table-column>
                          <el-table-column label="保养周期" prop="maintain_intervals"></el-table-column>
                          <el-table-column label="上次保养时间" prop="last_maintenance_time"></el-table-column>
                        </el-table>
                    </template>
                </el-table-column>
                <el-table-column label="设备编号" prop="device_number"></el-table-column>
                <el-table-column label="设备名称" prop="device_name"></el-table-column>
                <el-table-column label="设备型号" prop="device_model"></el-table-column>
                <el-table-column label="报备位置" prop="install_position"></el-table-column>
                <el-table-column label="设备名称" prop="device_name"></el-table-column>
                <div slot="empty"><empty-data></empty-data></div><!-- 数据为空时展示的组件 -->
            </el-table>
        </div>
        <div class="operationBox">
            <el-button v-if="maintainPlanType === 'add' || maintainPlanType === 'copy'" @click="deviceSaveBtn" type="primary">保存</el-button>
            <el-button v-else @click="deviceUpdataBtn" type="primary">修改</el-button>
            <el-button @click="deviceCancelBtn" type="primary">取消</el-button>
        </div>
        <!-- 选择设备弹窗 -->
        <chooseDevice v-if="deviceList.dialogVisible" :data='deviceList' @confirmDeviceDialog="confirmDeviceDialog" @closeDeviceDialog="closeDeviceDialog"></chooseDevice>
    </div>
</template>

<script>
import emptyData from '@/pages/common/empty';
import chooseDevice from '@/components/device/chosenDeviceTemplate.vue';
export default {
  name: 'handleMaintainPlan',
  components: {
    emptyData,
    chooseDevice
  },
  props: ['maintainPlanType', 'getTaskList', 'upTaskId'],
  watch: {
    'maintainAllData': {
      deep: true,
      handler: function (val,old) {

      }
    },
    // 'selectData': {
    //   deep: true,
    //   handler: function (val) {
    //     this.relation = val.map((item) => {
    //       let obj = {
    //         maintain_id: [],
    //       };
    //       obj.device_id = item.device_id;
    //       obj.maintain_id = item.maintainList.map((maintain) => {
    //         return maintain.maintain_id;
    //       })
    //       return obj;
    //     });
    //   }
    // },
    'upTaskId': {
      deep: true,
      immediate: true,
      handler: function (val, old) {
        this.getDetail();
        this.selectedData = [];
      }
    },
    'maintainPlanType': {
      deep: true,
      immediate: true,
      handler: function (val) {
        if (val === 'add') {
          this.clearData();
        }
      }
    }
  },
  data () {
    return {
      loadLock: false,
      taskType: [], //类型数组
      taskTypeId: '', //类型id
      maintainName: '', //维保计划名称
      startTime: '', //计划生效时间
      endTime: '', //计划截止时间
      deviceList: {//选择设备弹框数据
          dialogVisible: false,
          choseType: 'multi',
          selectedRow: []
      },
      pickerOptions1: { //终止时间的规则
        disabledDate: time => {
            return (time.getTime() <new Date(this.startTime).getTime() - 0 * 24 * 60 * 60 * 1000); //减去一天的时间代表可以选择同一天;
        }
      },
      selectedData: [], //添加设备选中的数据
      tableData: [], //表格数据
      pageData: {
          total: 0,
          currentPage: 1,
          pageSize: 10,
      },
      selectData: [], //多选框选中的数据
      isRepeat: 0, //是否重复
      relation: [], //部位关系数组
      maintainAllData: [], //请求过来的全部数据
    }
  },
  mounted () {
    let _this = this;
    _this.getTaskType();
    // _this.getDetail();
  },
  methods: {
    deviceCancelBtn () { //取消按钮
      this.$emit('currentHandleMaintain', false);
      if (this.maintainPlanType === 'add') {
        this.clearData();
      } else if (this.maintainPlanType === 'compile') {
        this.upTaskId = 'noChange';
        this.relation = [];
        this.deviceList.selectedRow = [];
      } else if (this.maintainPlanType === 'copy') {
        this.upTaskId = 'noCopy';
        this.relation = [];
        this.deviceList.selectedRow = [];
      }
    },
    clearData () {
      this.taskTypeId = this.taskType[0].maintenance_type_id;
      this.deviceList.selectedRow = [];
      this.maintainName = '';
      this.startTime = '';
      this.endTime = '';
      this.isRepeat = 0;
      this.maintainAllData = [];
      this.tableData = [];
      this.relation = [];
    },
    getDetail () {
      if (this.maintainPlanType === 'compile' || this.maintainPlanType === 'copy') {
        this.$post('java', 'elcmTask/getTaskDetail', {
          task_id: this.upTaskId
        }).then((res) => {
          this.taskTypeId = res.data.taskDetail.maintenance_type_id;
          this.maintainName = res.data.taskDetail.task_name;
          this.startTime = res.data.taskDetail.begin_time;
          this.endTime = res.data.taskDetail.end_time;
          this.isRepeat = res.data.taskDetail.is_repeat;
          this.deviceList.selectedRow = res.data.taskDetail.relation;
          this.maintainAllData = res.data.taskDetail.relation;
          this.tableData = res.data.taskDetail.relation;
        })
      }
    },
    deviceUpdataBtn () { //修改
      this.$post('java', 'elcmTask/updateTask', {
        task_id: this.upTaskId,
        maintenance_type_id: this.taskTypeId,
        task_name: this.maintainName,
        begin_time: this.startTime,
        end_time: this.endTime,
        is_repeat: this.isRepeat,
        relation: JSON.stringify(this.relation),
      }).then((res) => {
        if (res.status === 200) {
          this.$message.success(res.msg);
          this.deviceCancelBtn();
          this.getTaskList();
        } else {
          this.$message.error(res.msg);
        }
      })
    },
    deviceSaveBtn () { //保存按钮
      this.$post('java', 'elcmTask/addTask', {
        maintenance_type_id: this.taskTypeId,
        task_name: this.maintainName,
        begin_time: this.startTime,
        end_time: this.endTime,
        is_repeat: this.isRepeat,
        relation: JSON.stringify(this.relation),
      }).then((res) => {
        if (res.status === 200) {
          this.$message.success(res.msg);
          this.deviceCancelBtn();
          this.getTaskList();
        } else {
          this.$message.error(res.msg);
        }
      })
    },
    addDeviceBtn () { //添加设备
      this.deviceList.dialogVisible = true;
    },
    getDeviceToPart (arr) { //获取设备下的部位
      this.$post('java', 'elcmTask/getDeviceMaintainRelation', {
        device_ids: arr.join(''),
      }).then((res) => {
        if (res.status === 200) {
          this.maintainAllData = res.data;
          this.tableData = res.data;
          this.closeDeviceDialog();
        } else if (res.status === 201){
          this.$message.error(res.msg);
          // this.deviceList.selectedRow = [];
        }
        
      })
    },
    delDeviceBtn () { //移除设备
      if (this.selectData.length > 0) {
        let deviceIds = [];
        this.selectData.forEach((item) => {
          deviceIds.push(item.device_id);
        })
        this.tableData = this.maintainAllData.filter(item => { 
          return !deviceIds.includes(item.device_id)
        })
        this.deviceList.selectedRow = this.tableData;
      } else {
        this.$message.error('至少选择一条需要删除的设备')
      }
    },
    expandChange (row, expanded) {
      if (this.relation.length > 0) {
        this.$nextTick(() => {
          let maintainIds = [];
          this.relation.forEach(each => {
            if (each.device_id === row.device_id) {
              maintainIds = maintainIds.concat(each.maintain_id);
            }
          })
          this.tableData.forEach((item) => {
            if(row.device_id === item.device_id){
              item.maintainList.forEach(each => {
                if(maintainIds.indexOf(each.maintain_id) >= 0)
                  this.$refs['innerSelect' + row.device_id].toggleRowSelection(each, true);
              })
            }
          })
        })
      }
    },
    handleSelectionChange (val) { //选中的数据
      this.selectData = val;
    },
    handleInnerSelectionChange (device_id, selection) {
      if (this.relation.some((item) => {return item.device_id == device_id})) {
        if (selection.length > 0) {
          this.relation.forEach((item, index) => {
            if (item.device_id == device_id) {
              item.maintain_id = selection.map((maintain) => {
                return maintain.maintain_id
              })
            }
          })
        } else {
          this.relation.forEach((item, index) => {
            if (item.device_id == device_id) {
              this.relation.splice(index,1)
            }
          })
        }
      } else {
        let obj = {
            maintain_id: [],
        };
        obj.device_id = device_id;
        selection.forEach((maintain) => {
            obj.maintain_id.push(maintain.maintain_id)
            this.relation.push(obj);
        })
      }
        
    },
    closeDeviceDialog () { //选择设备弹窗的取消按钮
      this.deviceList.dialogVisible = false;
    },
    confirmDeviceDialog (dialogObj) { //选择设备弹窗的确定按钮
      let deviceIds = [];
      this.selectedData = dialogObj.selectedData;
      this.deviceList.selectedRow = this.selectedData;
      console.log(this.deviceList.selectedRow);
      deviceIds.push(this.selectedData.map(item => {return item.device_id}));
      this.getDeviceToPart(deviceIds);
    },
    pageChange (val) { //当前页变化
      let currentArr = [];
      currentArr = this.maintainAllData.slice((val - 1) * this.pageData.pageSize, val * this.pageData.pageSize);
      this.tableData = currentArr;
    },
    getTaskType () { //获取类型
      this.$post('java', 'elcmTask/getTaskType').then((res) => {
        this.taskType = res.data;
        this.taskTypeId = this.taskType[0].maintenance_type_id;
      })
    }
  },
}
</script>

<style lang="scss" scoped>
.handleMaintainPlan {
    font-size: $font-size-small;
    .tableTop {
        margin-bottom: 10px;
    }
    .operationBox {
      width: 100%;
      text-align: center;
      button {
        width: 100px;
        height: 34px;
      }
    }
    .stick {
        width: 2px;
        height: 13px;
        display: inline-block;
        background: #7BF8FA;
    }
    .right {
        float: right;
        margin-right: 10px;
    }
}
</style>

<style lang="scss">
.handleMaintainPlan {
    .tableWrap {
        /deep/ .el-table__expanded-cell {
          background: #000;
        }
        /deep/ .el-table__expand-icon > .el-icon {
          color: #fff;
        }
    }
    
}
</style>