<!--选择备件列表弹框-->
<template>
  <div>
    <el-dialog
      title="选择备件"
      :visible.sync="chosenDeviceDialogVisible"
      class="chosen-device-dialog gg-dialog"
      width="40%"
      :close-on-click-modal=false
      :before-close="handleClose">
      <div>
        <div class="box-title">
          已选择备件（{{this.selectedData.length}}）
          <div class="right">
            <el-form :inline="true">
              <el-form-item label="备件类型：">
                <el-select v-model="type" placeholder="请选择备件类型"  style="width: 150px" @change="changeDeviceType" clearable>
                  <el-option :label="item.name" :value="item.id"
                             v-for="item in typeList"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-input
                  placeholder="输入备件编号或备件名称搜索"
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
          height="500"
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
            prop="number"
            label="备件号">
          </el-table-column>
          <el-table-column
            prop="model"
            label="规格型号"
            show-overflow-tooltip
            width="120">
          </el-table-column>
          <el-table-column
            prop="type_name"
            label="备件类型">
          </el-table-column>
          <el-table-column
            prop="position"
            show-overflow-tooltip
            label="备件位置">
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
  import { getSparePartsList, getSparePartsTypes } from '@/utils/deviceTools';
  import emptyData from '@/pages/common/empty';

  export default {
    name: 'sparePartsList',
    components: {emptyData},
    props: ['data'],
    data () {
      return {
        chosenDeviceDialogVisible: false,
        choseType: 'multi',//选择类型：'multi':多选[默认]；'single'：单选
        type: '',
        typeList: [],
        searchStr: '',
        tableData: [],
        selectedData: [],
        allTableData: []
      };
    },
    watch: {
      'data': {
        handler: function (val, oldVal) {
          this.selectedData = val.selectedRow;
          this.selectedDefaultData();

          this.choseType = val.choseType;
          this.chosenDeviceDialogVisible = val.dialogVisible;
        },
        deep: true
      }
    },
    created () {
      this.chosenDeviceDialogVisible = this.data.dialogVisible;
      this.choseType = this.data.choseType;
      this.selectedData = this.data.selectedRow;

      getSparePartsTypes().then((res) => {
        if (res.status === 200) {
          this.typeList = res.data;
        }
      });
      getSparePartsList().then((res) => {
        if (res.status === 200) {
          this.tableData = res.data;
          this.allTableData = res.data;
        }
      });
    },
    mounted () {
    },
    methods: {
      changeDeviceType(){
        let $this = this;
        getSparePartsList(this.buildSearch()).then((res) => {
          if (res.status === 200) {
            this.tableData = res.data;
            this.selectedDefaultData();
          }
        });
      },
      buildSearch(){
        let obj={};
        obj.type_id=this.type;
        obj.name = this.searchStr;
        return obj;
      },
      //确认
      onConfirmClick () {
        if(!this.selectedData.length){
          this.$message({
            message: "请选择备件信息",
            type: 'warning'
          });
          return;
        }
        // this.chosenDeviceDialogVisible = false;
        this.$emit('confirmDeviceDialog',this);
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
        this.$emit('closeDeviceDialog',this);
        this.$refs.multipleTable.clearSelection();
        this.selectedData = [];
        this.searchStr = '';
        this.type = '';
        this.tableData = this.allTableData;
      },
      addCellClass () {
        if (this.choseType === 'single') {
          return 'disabledCheck'
        }
      },
      selectedDefaultData () {
        this.$nextTick(()=>{   //此处使用这个可以等节点渲染后再获取节点
          if(this.$refs.multipleTable){
            let selectedIds = this.selectedData.map(each => each.spareparts_id)
            this.tableData.map(each => {
              if(selectedIds.indexOf(each.spareparts_id) >= 0){
                this.$refs.multipleTable.toggleRowSelection(each, true);
              }
            })
          }
        })
      },
      setRowKey(row){
        return row.spareparts_id;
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

    .box-title{
      .right{
        position: relative;
        top: -7px;
        .el-icon-search{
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
