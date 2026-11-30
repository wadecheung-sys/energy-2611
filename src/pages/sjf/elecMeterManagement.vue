<template>
  <div class="elec-meter-manage-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="园区名称：">
          <el-select v-model="formInline.factory_id" placeholder="请选择">
            <el-option :label="item.factory_name" :value="item.factory_id"
                       v-for="item in formInline.factoryList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="楼宇名称：">
          <el-select v-model="formInline.building_id" placeholder="请选择" clearable>
            <el-option :label="item.building_name" :value="item.building_id"
                       v-for="item in formInline.buildingList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="房间号：">
          <el-input v-model="formInline.house_number" clearable></el-input>
        </el-form-item>
        <el-form-item label="电表编号：">
          <el-input v-model="formInline.elec_meter_number" clearable></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-warp">
      <div class="top-bar">
        <el-button class="right" type="primary" @click="add">新增</el-button>
        <el-button class="right" type="primary" @click="importData">批量导入</el-button>
      </div>

      <el-table
        :data="tableData"
        border
        max-height="605"
        style="width: 100%">
        <el-table-column
          prop="elec_meter_number"
          label="电表编号">
        </el-table-column>
        <el-table-column
          prop="house_number"
          label="房间号">
        </el-table-column>
        <el-table-column
          prop="building_name"
          label="所属楼栋">
        </el-table-column>
        <el-table-column
          prop="factory_name"
          label="所属园区">
        </el-table-column>
        <el-table-column
          prop="remark"
          label="备注">
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" class="btn" @click="edit( scope.row)">编辑</el-link>
            <el-link type="danger" :underline="false" @click="del( scope.row)">删除</el-link>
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




    <el-dialog class="gg-dialog" title="批量导入" :visible.sync="dialogFormVisible" width="20%">
      <el-form label-width="120px">
        <el-form-item label="下载模板：">
          <el-button class="print import-btn" type="primary" @click="downloadTemplate"><span class="iconfont">&#xe636;</span>下载</el-button>
        </el-form-item>
        <el-form-item label="数据导入：">
          <el-upload
            class="upload-demo"
            ref="upload"
            action=""
            :on-change="handleFileChange"
            :on-remove="handleRemove"
            :multiple="false"
            :accept="'.xls,.xlsx'"
            :file-list="fileList"
            :auto-upload="false">
            <el-button class="import-btn" slot="trigger" size="small" type="primary"> <span class="iconfont">&#xe651;</span>上传</el-button>
            <div slot="tip" class="el-upload__tip">只能上传.xlsx、.xls结尾的文件，且不超过500kb</div>
          </el-upload>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelImportData">取 消</el-button>
        <el-button type="primary" @click="importDataConfirm">确 定</el-button>
      </span>
    </el-dialog>

    <!--新增和编辑-->
    <el-dialog
      :title="title"
      :visible.sync="DialogVisible"
      width="25%"
      class="detail-dialog gg-dialog"
      center>
      <el-form :inline="true" :model="MeterForm" label-width="120px">
        <el-form-item label="园区名称：">
          <el-select v-model="MeterForm.factory_id" placeholder="请选择">
            <el-option :label="item.factory_name" :value="item.factory_id"
                       v-for="item in formInline.factoryList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="楼宇名称：">
          <el-select v-model="MeterForm.building_id" placeholder="请选择">
            <el-option :label="item.building_name" :value="item.building_id"
                       v-for="item in formInline.buildingList"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="房间号：">
          <el-input v-model="MeterForm.house_number" clearable></el-input>
        </el-form-item>
        <el-form-item label="电表编号：">
          <el-input v-model="MeterForm.elec_meter_number" clearable></el-input>
        </el-form-item>
        <el-form-item label="备注：">
          <el-input v-model="MeterForm.remark" clearable></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
    <el-button @click="DialogVisible = false">取 消</el-button>
    <el-button type="primary" @click="meterDialogConfirm">确 定</el-button>
  </span>
    </el-dialog>

  </div>
</template>
<script>
  import { getFactoryList, getBuildingList } from "@/utils/sjfTools";
  import emptyData from '@/pages/common/empty'

  export default {
    name: "elecMeter",
    components: {emptyData},
    data () {
      return {
        loadLock: false,
        formInline: {
          factoryList: [],
          factory_id: "",
          buildingList: [],
          building_id: "",
          house_number: "",
          elec_meter_number: ""
        },
        page: {
          currentPage: 1,
          size: 18,
          total: 0
        },
        tableData: [],

        dialogFormVisible: false,
        fileList: [],

        DialogVisible: false,
        curOperateStatus: "add",
        title:'新增电表',
        MeterForm: {
          factory_id: "",
          building_id: "",
          house_number: "",
          elec_meter_number: "",
          remark:''
        }
      };
    },
    created () {
      getFactoryList().then((res) => {
        this.formInline.factoryList = res.data;
        this.formInline.factory_id = this.formInline.factoryList[0].factory_id;
        getBuildingList(this.formInline.factory_id).then((res) => {
          this.formInline.buildingList = res.data;
//          this.formInline.building_id = this.formInline.buildingList[0].building_id;
          this.getData();
        });
      });

    },

    mounted () {
      this.loadLock = true;
    },
    methods: {
      getData () {
        return this.$post("java", "webSjfAdmin/getElecMeterList", this.buildCondition()).then((response) => {
          this.loadLock = false;
          let json = response.data;
          this.page.total = parseInt(json.total);
          this.tableData = json.meterList;
        }, err => {
          this.loadLock = false;
        });
      },
      search () {
        this.page.currentPage = 1;
        this.getData();
      },
      buildCondition () {
        let obj = {};
        obj.pageNum = this.page.currentPage;
        obj.pageSize = this.page.size;
        obj.factory_id = this.formInline.factory_id || "";
        obj.building_id = this.formInline.building_id || "";
        obj.house_number = this.formInline.house_number;
        obj.elec_meter_number = this.formInline.elec_meter_number;
        return obj;
      },
      add () {
        this.DialogVisible = true;
        this.curOperateStatus = "add",
          this.MeterForm.factory_id = "";
        this.MeterForm.building_id = "";
        this.MeterForm.house_number = "";
        this.MeterForm.elec_meter_number = "";
        this.MeterForm.remark = "";
        this.title='新增电表';
      },
      edit (row) {
        this.DialogVisible = true;
        this.curOperateStatus = "edit",
          this.MeterForm.factory_id = row.factory_id;
        this.MeterForm.building_id = row.building_id;
        this.MeterForm.house_number = row.house_number;
        this.MeterForm.elec_meter_number = row.elec_meter_number;
        this.MeterForm.remark = row.remark;
        this.MeterForm.house_id   = row.house_id  ;
        this.title='编辑电表';

      },
      del(row){
        this.$confirm('确定要删除此条目吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          this.$post('java', 'webSjfAdmin/deleteMeter', {
            house_id: row.house_id ,
          }).then((response) => {
            if (response.status === 200) {
              this.$message({
                message: response.msg,
                type: 'success'
              });
              this.getData()
            } else {
              this.$message({
                message: response.msg,
                type: 'error'
              });
            }
          }, err => {

          });
        }).catch(() => {

        });
      },
      buildPOstDataCondition () {
        let obj = {};
        obj.factory_id = this.MeterForm.factory_id;
        obj.building_id = this.MeterForm.building_id;
        obj.house_number = this.MeterForm.house_number;
        obj.elec_meter_number = this.MeterForm.elec_meter_number;
        obj.remark = this.MeterForm.remark;
        if (this.curOperateStatus === "edit") {
          obj.house_id = this.MeterForm.house_id  ;
        }

        return obj;
      },
      meterDialogConfirm () {
        let url = "webSjfAdmin/addMeter";
        if (this.curOperateStatus === "edit") {
          url = "webSjfAdmin/updateMeter";
        }
        return this.$post("java", url, this.buildPOstDataCondition()).then((response) => {
          if(response.status === 200){
            this.page.currentPage = 1;
            this.getData();
            this.DialogVisible = false;
            this.$message.success(response.msg);
          }else{
            this.$message.error(response.msg);
          }

        }, err => {
        });
      },
      handleCurrentChange: function () {
        this.getData();
      },
      importData () {
        this.fileList=[];
        this.dialogFormVisible = true;
      },
      downloadTemplate: function () {
        let a = document.createElement("a");
        a.setAttribute("href", "s2/webSjfAdmin/downloadMeter");
        a.setAttribute("download", "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
      },
      handleFileChange: function (val, files) {
        this.fileList = files.slice(-1);
      },
      handleRemove: function (val, files) {
        this.fileList = files.slice(-1);
      },
      cancelImportData () {
        this.fileList = [];
        this.dialogFormVisible = false;
      },
      importDataConfirm () {
        let $this = this, param = {};

        let form = new FormData();
        form.append("file", this.fileList[0].raw);
        param.file = form;
//        param.id = 0;

        return this.$ajax.post(this.javaRootUrl+"webSjfAdmin/importMeter", form, {headers: {"Content-Type": "multipart/form-data"}}).then(function (response) {
          if (response.status === 200) {
            $this.$message.success(response.msg);
            $this.getData();
            $this.dialogFormVisible = false;
          } else {
            $this.$message.error(response.msg);
          }
        }, err => {
        });
      },
    }
  };
</script>
<style scoped lang="scss">
  .elec-meter-manage-wrap {
    width: 100%;
    .condition-warp {
      width: 100%;
      padding: $box-inner-gap;
      background-color: $stable;
      .el-form-item--small.el-form-item{
        margin-bottom: 3px;
      }
    }

    .detail-dialog{
      .el-form{
        text-align: center;
      }
    }
    .import-btn{
      width: 160px;
    }

    .table-warp {
      margin-top: $box-outer-gap;
      padding: 10px;
      background-color: $stable;

      .el-link.el-link--primary{
        margin: 0 15px;
      }
      .top-bar {
        margin: 0 0 10px;
        overflow: hidden;

        .el-button {
          margin: 0 5px;
        }
      }
    }
  }
</style>
