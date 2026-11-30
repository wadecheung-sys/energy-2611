<!--选择设备列表弹框-->
<template>
  <div>
    <el-dialog
      title="选择设备"
      :append-to-body='true'
      :visible.sync="chosenDeviceDialogVisible"
      class="chosen-device-dialog gg-dialog"
      width="45%"
      :before-close="handleClose">
      <div>
        <div class="box-title">
          已选择设备（{{this.selectedData.length}}）
          <div class="right">
            <el-form :inline="true">
              <el-form-item label="设备类型：">
<!--                <el-select v-model="type" placeholder="请输入设备类型" @change="changeDeviceType"-->
<!--                           clearable>-->
<!--                  <el-option :label="item.device_type_name" :value="item.device_type_id"-->
<!--                             v-for="item in typeList"></el-option>-->
<!--                </el-select>-->
                <el-cascader
                  placeholder="请选择设备类型"
                  :options="typeList"
                  expand-trigger="hover"
                  v-model="type"
                  :props="childrenProps"
                  filterable
                  clearable
                ></el-cascader>
              </el-form-item>
              <el-form-item>
                <el-input
                  placeholder="输入设备编号或设备名称搜索"
                  style="width: 220px"
                  v-model="searchStr" clearable>
                </el-input>
              </el-form-item>
              <el-form-item>
                <i class="el-icon-search" @click="changeDeviceType"></i>
              </el-form-item>
            </el-form>
          </div>
        </div>
        <el-table
          ref="multipleTable"
          border
          :data="tableData"
          max-height="500"
          :row-key="setRowKey"
          tooltip-effect="dark"
          style="width: 100%"
          @select="handleSelectionChange"
          :header-cell-class-name="addCellClass"
          @select-all="handleSelectAll"
        >
          <el-table-column
            type="selection"
            :reserve-selection="true"
            width="55">
          </el-table-column>
          <el-table-column
            label="序号"
            type="index"
            width="80">
          </el-table-column>
          <el-table-column
            prop="device_number"
            label="设备编号"
            width="120">
          </el-table-column>
          <el-table-column
            prop="device_name"
            show-overflow-tooltip
            label="设备名称">
          </el-table-column>
          <el-table-column
            prop="device_type_name"
            label="设备类型">
          </el-table-column>
          <el-table-column
            prop="device_model"
            show-overflow-tooltip
            label="规格型号">
          </el-table-column>
          <el-table-column
            prop="install_position"
            show-overflow-tooltip
            label="设备位置">
          </el-table-column>
          <div slot="empty">
            <empty-data></empty-data>
          </div>
        </el-table>
      </div>
      <span slot="footer" class="dialog-footer">
          <el-button @click="handleClose">取 消</el-button>
          <el-button type="primary" @click="onConfirmClick">确 定</el-button>
        </span>
    </el-dialog>
  </div>
</template>
<script>
  import { getDeviceList, getDeviceTypes, getDeviceTypesTree } from '@/utils/deviceTools';
  import emptyData from '@/pages/common/empty';

  export default {
    name: 'deviceList',
    components: {emptyData},
    props: ['data'],
    data () {
      return {
        chosenDeviceDialogVisible: false,
        choseType: 'multi',//选择类型：'multi':多选[默认]；'single'：单选
        type: [],
        typeList: [],
        searchStr: '',
        tableData: [],
        selectedData: [],
        childrenProps: {
          value: 'deviceTypeId',
          children: 'childs',
          label: 'deviceTypeName'
        }
      };
    },
    watch: {
      'data': {
        deep: true,
        handler: function (val, oldVal) {
          //清空搜索项
          this.type= '';
          this.searchStr= '';
          getDeviceList().then((res) => {
            if (res.status === 200) {
              this.tableData = res.data;
              if(this.$refs.multipleTable) this.$refs.multipleTable.clearSelection();
              this.choseType = val.choseType;
              this.selectedData = val.selectedRow;
              this.$nextTick(()=>{   //此处使用这个可以等节点渲染后再获取节点
                this.setSelectedRows();
              })
              this.chosenDeviceDialogVisible = val.dialogVisible;
            }
          });


        },
      },
    },
    created () {
      this.chosenDeviceDialogVisible = this.data.dialogVisible;
      this.choseType = this.data.choseType;
      this.selectedData = this.data.selectedRow;
      getDeviceTypes().then((res) => {
        if (res.status === 200) {
          this.typeList = res.data;
        }
      });
      getDeviceList().then((res) => {
        if (res.status === 200) {
          console.log('22');
          this.tableData = res.data;
        }
      });
      getDeviceTypesTree().then((res) => {
        if (res.status === 200) {
          this.typeList = res.data;
          this.type = 0; // 默认全部类型
        }
      });
    },
    mounted () {
    },
    methods: {
      setSelectedRows(){
        console.log('zhixing',this.$refs.multipleTable);
        if(this.$refs.multipleTable){
          // this.$refs.multipleTable.clearSelection();
          let selectedIds = this.selectedData.map(each => each.device_id);
          this.tableData.map(each => {
            if(selectedIds.indexOf(each.device_id) >= 0){
              this.$refs.multipleTable.toggleRowSelection(each, true);
            }
          })
        }
      },
      changeDeviceType () {
        getDeviceList(this.buildSearch()).then((res) => {
          if (res.status === 200) {
            this.tableData = res.data;
            this.$nextTick(()=>{   //此处使用这个可以等节点渲染后再获取节点
              this.setSelectedRows();
            })
          }
        });
      },
      buildSearch () {
        let obj = {};
        obj.device_type_id = this.type[this.type.length - 1];
        obj.name = this.searchStr;
        return obj;
      },
      //确认
      onConfirmClick () {
        // this.chosenDeviceDialogVisible = false;
        if(!this.selectedData.length){
          this.$message({
            message: "请选择设备信息",
            type: 'warning'
          });
          return;
        }
        this.$emit('confirmDeviceDialog', this);
        this.$refs.multipleTable.clearSelection();
      },
      handleSelectionChange (val, row) {
        if (this.selectedData.length > 0 && this.choseType === 'single') {
          this.$refs.multipleTable.clearSelection();
          this.$refs.multipleTable.toggleRowSelection(row, true);
          this.selectedData = [];
          this.selectedData.push(row);
        } else {
          this.selectedData = val;
        }
      },
      handleSelectAll (selection) {
        this.selectedData = selection;
      },
      //取消/关闭
      handleClose () {
        this.chosenDeviceDialogVisible = false;
        this.$emit('closeDeviceDialog', this);
        this.$refs.multipleTable.clearSelection();
        this.selectedData = [];
      },
      addCellClass () {
        if (this.choseType === 'single') {
          return 'disabledCheck';
        }
      },
      setRowKey(row){
        return row.device_id;
      }
    }
  };
</script>
<style scoped lang="scss">
  .chosen-device-dialog {
    width: 100%;
    padding: 20px;
    .condition-warp {
      width: 100%;
    }

    .box-title {
      .right {
        position: relative;
        top: -7px;
        .el-icon-search {
          color: $positive;
          cursor: pointer;
          font-size: 20px;
        }
      }
    }
    /* 去掉全选按钮 */
    /deep/ .el-table .disabledCheck .cell .el-checkbox__inner {
      display: none !important;
    }
  }
</style>
