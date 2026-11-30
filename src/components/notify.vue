<!--全局报警-->
<template>
  <div class="notify-warp">

    <!--报警弹框-->
    <el-dialog
      title="报警信息"
      class="gg-dialog"
      :visible.sync="dialog.alerm.dialogVisible"
      width="70%">
      <div class="body">
        <div class="left">
          <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">全选
          </el-checkbox>
        </div>
        <div>
          <el-table
            :data="alermTableData"
            border
            style="width: 100%">
            <el-table-column label="选择">
              <template slot-scope="scope">
                <el-checkbox-group v-model="checkedAlermItems" @change="handleCheckedItemChange">
                  <el-checkbox :key="scope.row.id" :label="scope.row.id">选中</el-checkbox>
                </el-checkbox-group>
              </template>
            </el-table-column>
            <el-table-column prop="level" label="报警等级">
              <template slot-scope="scope"><span>{{scope.row.level | filterLevel}}</span></template>
            </el-table-column>
            <el-table-column prop="category_name" label="报警类别" width="125">
            </el-table-column>
            <el-table-column prop="room_name" label="所属区域" width="145">
            </el-table-column>
            <el-table-column prop="location" label="报警位置" width="180">
            </el-table-column>
            <el-table-column prop="device_name" label="设备"></el-table-column>
            <!-- <el-table-column prop="category_name" label="报警描述"></el-table-column> -->
            <el-table-column prop="log_time" label="报警时间"></el-table-column>
            <el-table-column prop="value" label="报警值"></el-table-column>
            <el-table-column prop="th" label="正常值"></el-table-column>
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
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="comfirmAlerms" :disabled="!this.checkedAlermItems.length">确 定</el-button>
      </div>
    </el-dialog>

    <!--公告-->
    <el-dialog
      title="公告"
      class="gg-dialog"
      :visible.sync="notifyDialogVisible"
      :close-on-click-modal="false"
      :show-close="false"
      top="38vh"
      width="30%">
      <span class="notifyMsg">{{notifyMsg}}</span>
      <span slot="footer" class="dialog-footer">
    <el-button type="primary" @click="postNotifyConfirm">确 定</el-button>
  </span>
    </el-dialog>
  </div>

</template>
<script>
  export default {
    name: 'elNotify',
    data() {
      return {
        alermTableData: [],
        checkAll: [],
        isIndeterminate: false,//报警全选按钮的半选状态,false为未选中样式
        checkedAlermItems: [],
        dialog: {
          alerm: {
            dialogVisible: false
          }
        },
        page:{
          currentPage:1,
          size:8,
          total:0
        },
        timer: null,
        //公告
        notifyDialogVisible: false,
        notifyMsg: '这是一段公告',
      }
    },
    mounted() {
      let $this = this;
      //$this.getNotify();
        this.timer = setInterval(function () {
          $this.getAlermList();
        }, 60000)
    },
    destroyed() {
      clearInterval(this.timer);
    },
    methods: {
      open: function () {
        this.dialog.alerm.dialogVisible = true;
      },
      close: function () {
        this.dialog.alerm.dialogVisible = false;
      },
      handleCurrentChange: function (val) {
        $this.page.currentPage = val;
        this.getAlermList();
      },
      getAlermList: function () {
        let $this = this, param = {};
        param.pagNum=$this.page.currentPage;
        param.pagSize=$this.page.size;
        $this.$post('php', 'alerm/getPopupData', param).then((response) => {
          $this.alermTableData = response.data.data;
          $this.page.total = parseInt(response.data.totalCount);
          if (response.data.data.length > 0) {
            // $this.open();
            $this.close();
          }else{
            $this.close();
          }
        })
      },
      //全选？全反选？
      handleCheckAllChange: function (val) {
        this.checkedAlermItems = [];
        let $this = this;
        //全选？
        if (val) {
          this.alermTableData.forEach(function (item) {
            $this.checkedAlermItems.push(item.id);
          })
        }
        this.isIndeterminate = false;
      },
      //单选？单反选
      handleCheckedItemChange: function (value) {
        let checkedLen = value.length;
        //全选按钮
        this.checkAll = checkedLen === this.checkedAlermItems.length;
        //全选按钮样式
        this.isIndeterminate = checkedLen > 0 && checkedLen < this.alermTableData.length;
      },
      //确认警告
      comfirmAlerms: function () {
        let $this = this;
        let param = {ids: $this.checkedAlermItems.join(',')};
        $this.$post('php', 'alerm/confirm_all', param).then((response) => {
          $this.checkedAlermItems=[];
          this.checkAll=[];
          $this.isIndeterminate = false;
          $this.dialog.alerm.dialogVisible = false;
        })
      },

      //公告
      isIpUrl () {
        let flag = false;
        let port = window.location.port;
        flag = port ? true : false;
        return flag;
      },
      getNotify () {
        let $this = this, param = {};
        $this.$post('php', 'common/check_url_tips', param).then((response) => {
          if (response.status === 200) {
            $this.openNotify(response.data);
          }
        });
      },
      postNotifyConfirm () {
        let param = {};
        this.$post('php', 'common/update_url_tips', param).then((response) => {
          if (response.status === 200) {
            this.notifyDialogVisible = false;
          }
        });
      },
      openNotify (data) {
        this.notifyDialogVisible = data.openFlag;
        this.notifyMsg = data.message;

      }
    },
    filters: {
      filterLevel: function (val) {
        let diction = {
          1: '一级',
          2: '二级',
          3: '三级',
          4: '四级',
          5: '五级',
        }
        return diction[val];
      }
    }
  }

</script>
<style scoped lang="scss">
  .notify-warp {
    .dialog-footer {
      text-align: center;
    }
    .notifyMsg {
      display: inline-block;
      color: $light;
      text-align: left;
    }
  }
</style>
