<template>
  <div class="quota-config-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-row class="operate-bar">
        <el-form :inline="true" :model="formInline">
          <el-form-item label="区域：">
            <el-select v-model="formInline.fid" @change="onChangeSelect('park')">
              <el-option v-for="item in factory_list" :key="item.id" :value="item.id"
                         :label="item.category_name"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="分区：">
            <el-select v-model="formInline.areaId" placeholder="请选择" @change="onChangeSelect('part')">
              <el-option v-for="item in formInline.areaList" :key="item.id" :value="item.id"
                         :label="item.text"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="建筑名称：">
            <el-select v-model="formInline.buildingId" placeholder="请选择" @change="onChangeSelect('build')">
              <el-option v-for="item in formInline.buildinglist" :key="item.id" :value="item.id"
                         :label="item.text"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="单位/商户：">
            <el-select v-model="formInline.unitId" placeholder="请选择" clearable>
              <el-option v-for="item in formInline.unitList" :key="item.id" :value="item.id"
                         :label="item.text"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="能源类型：">
            <el-select v-model="formInline.typeId">
              <el-option v-for="item in typeList" :value="item.id" :label="item.name" :key="item.id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="年份：">
            <el-date-picker
              v-model="formInline.date"
              type="year"
              value-format="yyyy"
              :picker-options="formInline.pickerOptionsYearTo"
              placeholder="结束日期"
              :clearable="false"
            ></el-date-picker>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="query">查询</el-button>
          </el-form-item>
        </el-form>

      </el-row>
    </div>


    <div class="table-content">
      <el-row class="operate-bar">
        <el-button class="default-btn" :class="!delBtn?'active':''" :disabled="delBtn" @click="batchDelete">批量删除</el-button>

        <!-- <el-button type="primary" class="right" @click="importDialogVisible = true">批量导入</el-button> -->
        <el-button type="primary" class="right" @click="insertDialogVisible=true">新增</el-button>
      </el-row>
      <el-table
        v-if="tableData.length>0"
        ref="multipleTable"
        border
        :data="tableData"
        tooltip-effect="dark"
        style="width: 100%"
        @selection-change="handleSelectionChange">
        <el-table-column
          type="selection"
          width="80">
        </el-table-column>
        <el-table-column :prop="$index" :label="item"
                         v-for="(item,$index) in tableHeader">
        </el-table-column>
        <el-table-column
          prop="address"
          label="操作" width="200">
          <template slot-scope="scope">
            <el-button
              @click="openEditDialog(scope.row)"
              type="text"
              size="small">
              编辑
            </el-button>
            <el-button
              @click="delItem(scope.row)"
              type="text"
              class="del-btn"
              size="small">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <empty-data v-else></empty-data>
    </div>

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

    <!--批量导入-->
    <el-dialog
      title="批量导入"
      class="gg-dialog"
      :visible.sync="importDialogVisible"
      width="20%">
      <div class="top-box">
        <el-upload
          class="upload-demo"
          ref="upload"
          action=""
          :http-request="uploadFileClick"
          :show-file-list="false"
        >
          <el-button slot="trigger" size="small" type="primary">点击上传文件</el-button>
        </el-upload>
        <div>仅支持上传xlsx、xls格式的文件</div>
      </div>
      <div class="bottom-box">
        <div class="title">选择模板</div>
        <el-form label-width="80px" :model="importForm">
          <el-form-item label="区域：">
            <el-select v-model="importForm.fid">
              <el-option v-for="item in factory_list" :key="item.id" :value="item.id"
                         :label="item.category_name"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="能源类型：">
            <el-select v-model="importForm.typeId">
              <el-option v-for="item in typeList" :value="item.id" :label="item.name" :key="item.id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="年份：">
            <el-date-picker
              v-model="importForm.date"
              type="year"
              value-format="yyyy"
              :picker-options="formInline.pickerOptionsYearTo"
              placeholder="结束日期"
              :clearable="false"
            ></el-date-picker>
          </el-form-item>
          <div class="footer">
            <el-button type="primary" @click="downloadFileClick">下载模板</el-button>
          </div>

        </el-form>
      </div>
    </el-dialog>

    <!--新增-->
    <el-dialog
      title="新增"
      class="gg-dialog"
      :visible.sync="insertDialogVisible"
      width="24%">
      <el-form :model="newItemForm" status-icon ref="ruleForm" label-width="100px" class="demo-ruleForm">
        <el-form-item label="区域：" prop="pass">
          <el-select v-model="newItemForm.fid" @change="getNewFormTree()">
            <el-option v-for="item in factory_list" :key="item.id" :value="item.id"
                       :label="item.category_name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="能源类型：" prop="checkPass">
          <el-select v-model="newItemForm.typeId">
            <el-option v-for="item in typeList" :value="item.id" :label="item.name" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="年份：" prop="checkPass">
          <el-date-picker
            v-model="newItemForm.date"
            type="year"
            value-format="yyyy"
            :picker-options="formInline.pickerOptionsYearTo"
            placeholder="结束日期"
            :clearable="false"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="建筑名称：" prop="age">
          <el-tree
            ref="tree"
            :data="newItemForm.treeData"
            show-checkbox
            node-key="id"
            :default-expanded-keys="newItemForm.defaultChecked"
            :default-checked-keys="newItemForm.defaultChecked"
            :default-expand-all='false'
            :props="defaultProps"
            class="tree_con"
          >
          </el-tree>
        </el-form-item>
        <el-form-item>
          <el-button @click="insertDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="nextStep">下一步</el-button>
        </el-form-item>
      </el-form>

    </el-dialog>

    <!--新增-定额设置-->
    <el-dialog
      title=""
      :visible.sync="insertTableDialogVisible"
      width="80%" class="new-set-dialog gg-dialog">
      <div slot="title" class="header-title">
        <span>新增定额设置</span>
        <el-tooltip class="tooltip-bar" effect="dark" content="已完成定额设置的分户不显示在新增定额设置列表" placement="bottom-start">
          <i class="iconfont">&#xe602;</i>
        </el-tooltip>
      </div>
      <el-table
        :data="newTableData"
        border
        v-if="newTableData.length>0"
        style="width: 100%">
        <el-table-column :prop="$index" :label="item"
                         v-for="(item,$index) in newTableHeader">
          <template slot-scope="scope">
            <span
              v-if="$index === 'area_name' || $index === 'build_name' || $index === 'merchant_name'">{{scope.row[$index]}}</span>
            <input v-else class="edit-cell" v-model="scope.row[$index]">
          </template>
        </el-table-column>
      </el-table>
      <empty-data v-else :emptyText="emptyText"></empty-data>
      <span slot="footer" class="dialog-footer">
            <el-button @click="insertDialogVisible = true,insertTableDialogVisible = false">上一步</el-button>
            <el-button type="primary" @click="saveClick">保存</el-button>
          </span>
    </el-dialog>

    <!--编辑-->
    <el-dialog
      title="编辑"
      :visible.sync="editFlagDialogVisible"
      width="30%" class="edit-dialog gg-dialog">
      <el-table
        :data="editTableData"
        border
        style="width: 100%" class="table-box">
        <el-table-column :prop="$index" :label="item"
                         v-for="(item,$index) in editTableTitle">
          <template slot-scope="scope">
             <span
               v-if="$index === 'col'">{{scope.row[$index]}}</span>
            <input v-else class="edit-cell" v-model="scope.row[$index]">
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
            <el-button type="primary" @click="onEditClick">保存</el-button>
          </span>
    </el-dialog>
  </div>
</template>
<script>
  import {getSession, getNowFormatDate, getEnergyFactoryList, getAreaTreeListByCategoryId} from '@/utils/tools'
  import emptyData from '@/pages/common/empty'

  export default {
    name: 'quotaConfig',
    components: {emptyData},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        factory_list: [],
        emptyText: '',
        typeList: [
//          {
//            id: 0,
//            name: '全部'
//          },
          {
            id: 1,
            name: '吞吐量(t)'
          },
          // {
          //   id: 2,
          //   name: '水'
          // },
          // {
          //   id: 3,
          //   name: '气'
          // }
        ],
        //筛选表单项
        formInline: {
          fid: '',
          typeId: 1,
          date: getNowFormatDate('year') + '',//年报表结束时间
          pickerOptionsYearTo: {
          },
          areaId: 0,
          areaList: [],
          buildingId: 0,
          buildingList: [],
          unitId: 0,
          unitList: [],

        },

        //批量导入弹框
        importForm: {
          fid: '',
          typeId: 1,
          date: getNowFormatDate('year') + '',//年报表结束时间
        },
        importDialogVisible: false,


        tableData: [],
        multipleSelection: [],
        tableHeader: [],//表头
        page: {
          currentPage: 1,
          size: 10,
          total: 0
        },

        //批量删除
        delBtn: true,//删除按钮禁用状态
        delInfo: {},
        delRow: [],

        //新增弹框
        newItemForm: {
          fid: '',
          typeId: 1,
          date: getNowFormatDate('year') + '',//年报表结束时间，
          treeData: []
        },
        treeData: [],
        defaultChecked: [],
        defaultProps: {
          children: 'nodes',
          label: 'text',
          value: 'id'
        },
        insertDialogVisible: false,
        insertTableDialogVisible: false,
        newTableHeader: [],
        newTableData: [],

        //编辑弹框
        editFlagDialogVisible: false,
        curEditItem: '',
        editTableData: [],
        editTableTitle: []


      }
    },


    mounted() {
      let $this = this;
      this.loadLock = true;
      getEnergyFactoryList().then(function (response) {
        $this.factory_list = response.data.data_list;
        //筛选表单区域默认
        $this.formInline.fid = $this.factory_list[0].id;
        //导入表单区域默认
        $this.importForm.fid = $this.factory_list[0].id;
        //新增表单区域默认
        $this.newItemForm.fid = $this.factory_list[0].id;

        //分区列表
        $this.getCategoryListByType('park', $this.formInline.fid).then(function (json) {
          $this.formInline.areaList = json.data;
          $this.formInline.areaId = $this.formInline.areaList[0].id;

          //建筑名称列表
          $this.getCategoryListByType('part', $this.formInline.areaId).then(function (json1) {
            $this.formInline.buildinglist = json1.data;
            $this.formInline.buildingId = $this.formInline.buildinglist[0].id;

            //单位商户列表
            $this.getCategoryListByType('build', $this.formInline.buildingId).then(function (json2) {
              $this.formInline.unitList = json2.data;
              $this.formInline.unitId = $this.formInline.unitList[0].id;
            });

            setTimeout(function () {
              $this.query();
            }, 0)
          });
        });

        $this.getNewFormTree();
      })


    },
    methods: {
      query: function () {
        let $this = this;
        this.$post('php', 'Quota_manage/set_index', $this.buildQueryCondition())
          .then((response) => {
            this.loadLock = false;
            this.delBtn = true;
            if (response.status === 200) {
              $this.tableHeader = response.data.title;
              $this.tableData = response.data.table_list;

              $this.page.currentPage = parseInt(response.data.page);
              $this.page.total = parseInt(response.data.total_rows);

              $this.delInfo.date = response.data.date;
              $this.delInfo.data_type = response.data.data_type;
            } else {
              $this.tableData = [];
            }
          })
      },
      getNewFormTree() {
        let $this = this;
        this.$post('php', 'efficiency_data/get_area_tree', {
          factory_category_id: $this.newItemForm.fid
        })
          .then((response) => {
            console.log($this.newItemForm.fid)
            $this.newItemForm.treeData = response.data.data_list;
            $this.newItemForm.defaultChecked = [];
            $this.newItemForm.defaultChecked.push($this.newItemForm.treeData[0].nodes[0].id);
            // for (let i in $this.newItemForm.treeData) {
            //   if ($this.newItemForm.treeData.hasOwnProperty(i)) {
            //     let temp = $this.newItemForm.treeData[i];
            //     for (let j in temp.nodes) {
            //       if (temp.nodes.hasOwnProperty(j)) {
            //         $this.newItemForm.defaultChecked.push(temp.nodes[j].id);
            //       }
            //     }
            //   }
            // }
          })
      },
      getCategoryListByType: function (type, id) {
        let obj = {};
        obj.type = type;
        obj.id = id;
        return this.$post('php', 'Quota_manage/get_category_list',
          obj);
      },
      //批量删除
      batchDelete: function () {
        let $this = this;
        $this.$confirm('确认删除？', '', {
          customClass:'gg-dialog',//classname
        })
          .then(_ => {

            let ids = '', idArr = [];
            $this.delRow.forEach(function (item) {
              idArr.push(item.id)
            })
            ids = idArr.join(',');
            $this.$post('php', 'Quota_manage/delete',
              {
                category_ids: ids,
                date: $this.delInfo.date,
                data_type: $this.delInfo.data_type
              })
              .then((response) => {
                if (response.status === 200) {
                  $this.$message.success(response.msg);
                  $this.query();
                }
              })
          })
          .catch(_ => {
          });

      },
      //删除某一条数据
      delItem: function (item) {
        let $this = this;
        $this.$confirm('确认删除？','',{
          customClass:'gg-dialog',//classname
        })
          .then(_ => {
            $this.$post('php', 'Quota_manage/delete',
              {
                category_ids: item.id,
                date: $this.delInfo.date,
                data_type: $this.delInfo.data_type
              })
              .then((response) => {
                if (response.status === 200) {
                  $this.$message.success(response.msg);
                  $this.query();
                }
              })
          })
          .catch(_ => {
          });
      },
      //下载文件
      downloadFileClick: function () {
        let obj = {};
        obj.factory_category_id = this.importForm.fid;
        obj.data_type = this.importForm.typeId;
        obj.date = this.importForm.date;

        let a = document.createElement('a');
        a.setAttribute('href', this.phpRootUrl + 'Quota_manage/download_model?factory_category_id=' + this.importForm.fid + '&data_type=' + this.importForm.typeId + '&date=' + this.importForm.date);
        a.setAttribute('download', "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
      },
      //上传文件
      uploadFileClick: function (files) {
        let $this = this, param = {};
        let form = new FormData();
        form.append('quota_model', files.file);
        return this.$ajax.post(this.phpRootUrl + "Quota_manage/load_in", form, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          $this.loadLock = false;
          if (response.status === 200) {
            $this.$message.success(response.msg);
            $this.query();
            $this.importDialogVisible=false;
          } else {
            $this.$message.error(response.msg);
          }
        }, err => {
          $this.loadLock = false;
        });
      },
      nextStep: function () {
        this.insertDialogVisible = false, this.insertTableDialogVisible = true;
        this.getConfigList();
      },
      //获取下一步填写表格
      getConfigList: function () {
        let $this = this;

        let obj = {};
        obj.factory_category_id = this.newItemForm.fid;
        obj.select_category_ids = this.getIdStr('tree');
        obj.data_type = this.newItemForm.typeId;
        obj.date = this.newItemForm.date;


        $this.$post('php', 'Quota_manage/add_list',
          obj)
          .then((response) => {
            if (response.status === 200) {
              $this.newTableHeader = response.data.title;
              $this.newTableData = response.data.table;
            } else {
              $this.newTableHeader = [];
              $this.newTableData = [];
              this.emptyText = response.msg
            }
          })
      },
      onChangeSelect: function (type) {
        let $this = this;
        if (type === 'build') {
          //单位商户列表
          $this.getCategoryListByType('build', $this.formInline.buildingId).then(function (json2) {
            $this.formInline.unitList = json2.data;
            $this.formInline.unitId = $this.formInline.unitList[0].id;
          });
        } else if (type === 'part') {
          //建筑名称列表
          $this.getCategoryListByType('part', $this.formInline.areaId).then(function (json1) {
            $this.formInline.buildinglist = json1.data;
            $this.formInline.buildingId = $this.formInline.buildinglist[0].id;

            //单位商户列表
            $this.getCategoryListByType('build', $this.formInline.buildingId).then(function (json2) {
              $this.formInline.unitList = json2.data;
              $this.formInline.unitId = $this.formInline.unitList[0].id;
            });

          });
        } else {
          //分区列表
          $this.getCategoryListByType('park', $this.formInline.fid).then(function (json) {
            $this.formInline.areaList = json.data;
            $this.formInline.areaId = $this.formInline.areaList[0].id;

            //建筑名称列表
            $this.getCategoryListByType('part', $this.formInline.areaId).then(function (json1) {
              $this.formInline.buildinglist = json1.data;
              $this.formInline.buildingId = $this.formInline.buildinglist[0].id;

              //单位商户列表
              $this.getCategoryListByType('build', $this.formInline.buildingId).then(function (json2) {
                $this.formInline.unitList = json2.data;
                $this.formInline.unitId = $this.formInline.unitList[0].id;
              });

            });
          });
        }
      },
      //新增保存
      saveClick: function () {
        this.dialogVisible = false;
        let $this = this;

        let obj = {};
        obj.values = $this.newTableData;
        obj.data_type = this.newItemForm.typeId;
        obj.date = this.newItemForm.date;


        $this.$post('php', 'Quota_manage/add',
          obj)
          .then((response) => {
            if (response.status === 200) {
              $this.$message.success(response.msg);
              $this.insertTableDialogVisible = false;
              $this.query();
            }
          })
      },
      renderEditContent: function () {
        //表头
        let year = this.curEditItem.date_time;
        this.editTableTitle = {
          'col': year + '年',
          'value': '预设单吨吞吐量用' + this.curEditItem.type + '(' + this.curEditItem.unit + ')'
        };

        //表数据
        this.editTableData = this.buildEditData(this.curEditItem);
      },
      onEditClick: function () {
        this.updateItem();
      },
      updateItem: function () {
        let $this = this, obj = this.buildEditSaveData();
        $this.$post('php', 'Quota_manage/update',
          {values: obj})
          .then((response) => {
            if (response.status === 200) {
              $this.$message.success(response.msg);
              this.editFlagDialogVisible = false;
              $this.query();
            }
          })
      },
      buildEditData: function (obj) {
        let $this = this;
        let curObj = obj || {};
        let arr = [];

        for (let i in obj) {
          let col = $this.getNameByStr(i);
          if (col) {
            let arrItem = {};
            arrItem['key'] = i;
            arrItem['col'] = col;
            arrItem['value'] = obj[i] === '-' ? '' : obj[i];
            arr.push(arrItem);
          }

        }

        return arr;
      },
      buildEditSaveData: function () {
        let obj = {};
        let $this = this;
        this.editTableData.forEach(function (item) {
          obj[item.key] = item.value;
        })
        obj['id'] = this.curEditItem.id;
        obj['date_time'] = this.curEditItem.date_time;
        obj['data_type'] = this.curEditItem.data_type;

        return obj;
      },
      getNameByStr: function (str) {
        let obj = {
          month_1: '第一季度',
          month_2: '2月',
          month_3: '3月',
          month_4: '第二季度',
          month_5: '5月',
          month_6: '6月',
          month_7: '第三季度',
          month_8: '8月',
          month_9: '9月',
          month_10: '第四季度',
          month_11: '11月',
          month_12: '12月',
          power: '总',
        };

        return obj[str];
      },
      openEditDialog: function (cutItem) {
        this.curEditItem = cutItem;
        this.editFlagDialogVisible = true;
        this.renderEditContent();
      },
      buildQueryCondition: function () {
        let obj = {};
        obj.factory_category_id = this.formInline.fid;
        obj.data_type = this.formInline.typeId;

        obj.category_id_1 = this.formInline.areaId;
        obj.category_id_2 = this.formInline.buildingId;
        obj.category_id_3 = this.formInline.unitId;
        obj.date = this.formInline.date;
        obj.page = this.page.currentPage;
        return obj;
      },
      getIdStr(type) {
        let all_node_arr = this.$refs[type].getCheckedNodes();
        let half_node_arr = this.$refs[type].getHalfCheckedNodes();
        let node_arr = all_node_arr.concat(half_node_arr);
        let checked_ids = [];
        for (let i in node_arr) {
          if (node_arr.hasOwnProperty(i)) {
            checked_ids.push(node_arr[i].id);
          }
        }
        let id_str = checked_ids.join(',');
        return id_str;
      },
      handleSelectionChange: function (rows) {
        console.log(rows);
        if (rows.length > 0) {
          this.delBtn = false;
          this.delRow = rows;
        } else {
          this.delBtn = true;
        }
      },
      handleCurrentChange: function () {
        this.query();
        this.page.currentPage = 1;
      }
    }
  }
</script>
<style scoped lang="scss">
  .quota-config-wrap {
    width: 100%;

    .condition-warp {
      width: 100%;
      margin-bottom: 20px;
    }

    .operate-bar{
      background-color: $stable;
      padding: 10px;
    }

    .table-content{
      background-color: $stable;
      padding: 0 10px 10px;
      margin-top: 20px;
      .operate-bar{
        padding: 10px 0;
      }
    }

    .default-btn{
      background-color: $bg;
      border:1px solid $bg;
      color: $light;

      &.active{
        background-color: $positive;
      }

      &.right:hover{
        background-color: $positive;
      }
    }

    .del-btn {
      color: $danger;
    }

    .top-box {
      text-align: center;
    }
    .bottom-box {
      margin-top: 10px;
      padding-top: 20px;
      border-top: 1px solid $bg;

      .title{
        color: $light;
        margin-bottom: 10px;
      }

      .footer {
        text-align: center;
        margin-bottom: 10px;
      }
    }

    .upload-demo{
      margin-bottom: 5px;
    }

    .edit-cell {
      display: inline-block;
      width: 100%;
      background-color: #1b2742;
      border: 1px solid #1b2742;
      line-height: 20px;
      text-indent: 3px;
      caret-color: $light;
      color: #fff;
    }

    .edit-dialog {
      text-align: center;
      .el-table {
        text-align: center;
      }
    }

    .new-set-dialog {
      .header-title {
        font-size: $font-size-base;
        .tooltip-bar {

        }
      }

    }
  }
</style>
