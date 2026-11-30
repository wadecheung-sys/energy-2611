<template>
  <div class="light-monitor-wrap clear" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="区域：">
          <el-select v-model="formInline.factoryId" placeholder="请选择">
            <el-option v-for="item in formInline.factory" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="配电室：">
          <el-select v-model="formInline.transformerroomId" placeholder="请选择" clearable>
            <el-option v-for="item in formInline.transformerroom" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="device-warp">
      <div class="device-row clear" v-for="obj in deviceList" v-if="deviceList.length > 0">
        <div class="left container-box">
          <i class="iconfont">&#xe612;</i>
          <div class="title">{{obj.distribution_board_name}}</div>
          <div class="subTitle">{{obj.distribution_board_code}}</div>
        </div>
        <div class="left device-list">
          <ul>
            <li class="device-item" v-for="item in obj.lightList">
              <i class="iconfont" :class="item.val === 1?'open':'close'">&#xe605;</i>
              <div class="name">{{item.device_alias}}</div>
              <div class="status" @click="switchBtnClick($event,item)">
                <span :class="item.val === 1 ?'open':'close'">{{item.val === 1 ? '开' : '关'}}</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
      <div class="empty-data-warp" v-if="deviceList.length === 0">
        <empty-data></empty-data>
      </div>
    </div>
    <el-dialog
      title="提示"
      :visible.sync="dialog.dialogVisible"
      class="gg-dialog"
      width="30%">
      <div class="dialog-body">
        <div class="operate-warn">
          <i class="iconfont">&#xe66e;</i>您正在进行的操作是：
        </div>

        <div class="operate-content">
          <p>
            <span class="cur-operate close" v-if="dialog.setStatus">关闭</span>
            <span class="cur-operate open" v-else>打开</span>
            {{dialog.parentItem.name}}</p>
          <el-form :inline="true" :model="operateForm" ref="operateForm" :rules="rules">
            <el-form-item label="操作密码：" prop="pwd">
              <el-input type="password" auto-complete="off" v-model="operateForm.pwd" placeholder="请输入操作密码"></el-input>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
    <el-button @click="dialog.dialogVisible = false">取 消</el-button>
    <el-button type="primary" @click="confirmMeterStatus">确 定</el-button>
  </span>
    </el-dialog>
  </div>
</template>

<script>
  import emptyData from "@/pages/common/empty";
  import { getSession, getFactoryList, getTransformmerroomListByFid } from "@/utils/tools";

  export default {
    name: "gasMonitoring",
    components: {emptyData},
    data () {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        formInline: {
          factory: [],
          transformerroom: [],
          factoryId: "",
          transformerroomId: ""
        },
        deviceList: [],
        dialog: {
          dialogVisible: false,
          parentItem: {},
          setStatus: 1//打开0，关闭1
        },
        operateForm: {
          pwd: ""
        },
        rules: {
          pwd: [
            {required: true, message: "请输入操作密码"},
          ],
        },
      };
    },
    created () {

    },
    mounted () {
      this.getData();
      let $this = this;
      //厂区列表
      getFactoryList().then(function (response) {
        if (response.status === 200) {
          $this.formInline.factory = response.data.data_list;
          $this.formInline.factoryId = $this.formInline.factory[0].id;
        } else {
          $this.$message.error(response.msg);
        }
      });

      //配电室列表
      getTransformmerroomListByFid(1,1).then(function (response) {
        if (response.status === 200) {
          $this.formInline.transformerroom = response.data.data_list;
          $this.formInline.transformerroomId = $this.formInline.transformerroom [0].id;
        } else {
          $this.$message.error(response.msg);
        }
      });
    },
    methods: {
      getData: function () {

        let $this = this;
        return this.$post("php", "light/getLightControlListByDistributionBoardGroup", $this.buildQueryCondition()).then(function (response) {
          if (response.status === 200) {
            $this.deviceList = response.data;
          } else {
            $this.deviceList = [];
            $this.$message.error(response.msg);
          }
        });
      },
      buildQueryCondition: function () {
        let obj = {};
        obj.factory_id = this.formInline.factoryId;
        obj.transformerroom_id = this.formInline.transformerroomId;
        return obj;
      },
      buildSetCondition: function (verifyStr) {
        let curItem = this.dialog.parentItem;
        let obj = {};
//        obj.project_id;
        if (verifyStr) {
          obj.verify_str = verifyStr;
        }
        obj.factory_id = this.formInline.factoryId;
        obj.tg_name = curItem.tg_name;
        obj.tag = curItem.device_name + "_" + curItem.tag_name;
        obj.val = curItem.val === 0 ? 1 : 0;
        obj.bahavior_type = "light_control";
        obj.detailed_type = curItem.val === 0 ? "open" : "close";//todo
        return obj;
      },
      //开关
      switchBtnClick: function (e, item) {
        //item.val = !item.val;//todo
        this.dialog.dialogVisible = true;
        this.dialog.parentItem = item;
        this.operateForm.pwd = "";

        //设置开关状态
        let setStatus = status === "open" ? 1 : 0;

        this.dialog.setStatus = setStatus;

      },
      //设置水表开关状态
      confirmMeterStatus: function () {
        let $this = this;
        this.$refs["operateForm"].validate((valid) => {
          if (valid) {
            $this.checkPwd().then(function (json) {
                if (json.status === 200) {
                  let verify_str = json.data.data_list.verify_str;
                  $this.setXuanSi(verify_str);
                }else{
                  $this.$message.error(json.msg);
                }
              }
            );
          }
        });
      },
      setXuanSi: function (verifyStr) {
        let $this = this;
        return this.$post("php", "common/set_xuansi_val", $this.buildSetCondition(verifyStr)).then((response) => {
          if (response.status === 200) {
            this.$message({
              message: response.msg,
              type: "success"
            });
            this.dialog.dialogVisible = true;
          } else {
            $this.$message.error(response.msg);
          }
        });
      },
      checkPwd: function () {
        let pwd = this.$md5(this.operateForm.pwd);
        return this.$post("php", "common/verify_pwd", {oper_pwd: pwd});
      },
      onSubmit: function () {
        this.getData();
      }
    }
  };
</script>

<style scoped lang="scss">
  .light-monitor-wrap {
    width: 100%;

    .condition-warp{
      background-color: $stable;
      padding: $box-inner-gap;
    }
    .device-warp {
      background-color: $stable;
      color: $light;
      padding: 10px;
      margin-top: $box-outer-gap;
      .container-box {
        width: 20%;
        text-align: center;
        .iconfont {
          font-size: 30px;
        }

        .title {
          font-size: 14px;
        }
      }
      .device-row {
        width: 100%;
        margin: 15px 0;
      }
      .device-list {
        width: 80%;
        .device-item {
          margin: 20px 10px;
          display: inline-block;
          padding-left: 10px;

          .iconfont {
            font-size: 24px;

            &.open {
              color: #FFCC00;
            }

            &.close {
              color: #5F6F91;
            }
          }

          .name {
            display: inline-block;
            width: 60px;
            white-space: nowrap;
            text-overflow: ellipsis;
            overflow: hidden;
          }

          .status {
            position: relative;
            width: 58px;
            height: 30px;
            top:7px;
            display: inline-block;
            line-height: 28px;
            overflow: hidden;
            margin-left: 10px;
            background-color: $bg;
            border-radius: 4px;

            span {
              height: 28px;
              width: 28px;
              border-radius: 4px;
              text-align: center;
              transition: all 1s;
              position: absolute;

              &.open {
                background-color: $positive;
                transform: translateX(1px);
                -ms-transform: translateX(1px); /* IE 9 */
                -moz-transform: translateX(1px); /* Firefox */
                -webkit-transform: translateX(1px); /* Safari 和 Chrome */
                -o-transform: translateX(1px); /* Opera */
              }
              &.close {
                background-color: $alerm;
                transform: translateX(29px);
                -ms-transform: translateX(29px); /* IE 9 */
                -moz-transform: translateX(29px); /* Firefox */
                -webkit-transform: translateX(29px); /* Safari 和 Chrome */
                -o-transform: translateX(29px); /* Opera */
              }
            }

          }
        }
      }
    }

    .dialog-body {
      color: $light;

      .iconfont {
        color: #CC9933;
        font-size: 24px;
        margin-right: 10px;
      }

      .operate-warn {
        padding-left: 30px;
        color: $textColor;
      }

      .operate-content {
        text-align: center;
        .cur-operate {
          margin-bottom: 10px;
          font-size: 18px;
          margin-right: 3px;

          &.open {
            color: #00D851;
          }
          &.close {
            color: #FF0100;
          }
        }
      }
    }
  }

</style>
