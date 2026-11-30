<!-- 申请备件 -->
<template>
    <div class="applyForPart">
        <div class="title"><i class="stick"></i>申请记录</div>
        <div class="mainBody" v-if="mainData.length > 0">
          <div v-for="(item, index) in mainData" :key="index">
              <div class="initmsg">
                  <el-col :span="7">申请日期：{{item.apply_time}}</el-col>
                  <el-col :span="17">申请人：{{item.name}}</el-col>
              </div>
              <el-table
                  :data="item.data_list"
                  :border='true'
                  width="100%">
                  <el-table-column prop="row_no" label="序号" width="55"></el-table-column>
                  <el-table-column prop="number"  label="备件号"></el-table-column>
                  <el-table-column prop="name"  label="备件名称"></el-table-column>
                  <el-table-column prop="model"  label="规格型号"></el-table-column>
                  <el-table-column prop="type_name"  label="备件类型"></el-table-column>
                  <el-table-column prop="inventory"  label="库存量"></el-table-column>
                  <el-table-column prop="amount"  label="申请数量"></el-table-column>
              </el-table>
          </div>
        </div>
        <div v-else class="mainBody">
          <div>
              <div class="initmsg">
                  <el-col :span="7">申请日期：</el-col>
                  <el-col :span="4">申请人：</el-col>
              </div>
              <el-table
                  :data="errorMainData"
                  :border='true'
                  width="100%">
                  <el-table-column prop="row_no" label="序号" width="55"></el-table-column>
                  <el-table-column prop="number"  label="备件号"></el-table-column>
                  <el-table-column prop="name"  label="备件名称"></el-table-column>
                  <el-table-column prop="model"  label="规格型号"></el-table-column>
                  <el-table-column prop="type_name"  label="备件类型"></el-table-column>
                  <el-table-column prop="inventory"  label="库存量"></el-table-column>
                  <el-table-column prop="amount"  label="申请数量"></el-table-column>
                  <div slot="empty"><empty-data></empty-data></div><!-- 数据为空时展示的组件 -->
              </el-table>
          </div>
        </div>
        <div class="goonApplyclass">
            <el-button @click="goonApply" type="primary">继续申请备件</el-button>
        </div>
        <el-divider></el-divider>
        <div class="operationBox">
            <el-button @click="dialogCancel" type="primary">关闭</el-button>
        </div>
        <el-dialog
            title="备件申请"
            :visible.sync="chooseDialog"
            :close-on-press-escape="false"
            :close-on-click-modal="false"
            :show-close="false"
            :append-to-body='true'
            class="detailDialog"
            width="45%">
            <div class="right">
                <el-form :inline="true">
                <el-form-item label="备件类型：">
                    <el-select v-model="type" placeholder="请选择备件类型"  style="width: 150px" @change="changeDeviceType" clearable>
                    <el-option :label="item.name" :value="item.id" v-for="item in typeList"></el-option>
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
                    <i id="searchIcon" @click="changeDeviceType" style="cursor:pointer"><svg t="1599792550306" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2697" width="32" height="32"><path d="M882.6369 904.308991 730.351542 708.192358c7.884574-6.656607 15.529695-13.647835 22.890336-21.0095 33.348526-33.350572 59.533908-72.194252 77.8296-115.453499 18.948561-44.803415 28.555359-92.378967 28.555359-141.40659 0-49.021483-9.607822-96.593965-28.556383-141.393287-18.295692-43.256176-44.481074-82.09781-77.828576-115.446335S681.053766 113.948215 637.797589 95.652524C592.99929 76.703963 545.429879 67.096141 496.409418 67.096141c-49.021483 0-96.593965 9.607822-141.394311 28.556383-43.256176 18.295692-82.098833 44.482097-115.446335 77.830623-33.348526 33.347502-59.533908 72.189136-77.830623 115.446335-18.948561 44.800345-28.556383 92.371804-28.556383 141.393287 0 49.027623 9.607822 96.603175 28.556383 141.40659 18.295692 43.259246 44.481074 82.10395 77.8296 115.453499 33.347502 33.349549 72.189136 59.536978 115.446335 77.833693 44.800345 18.948561 92.371804 28.556383 141.394311 28.556383 49.019437 0 96.590895-9.608845 141.389194-28.557406 12.920264-5.465478 25.436322-11.649318 37.541011-18.502399l154.415882 198.860117c11.339256 14.603603 31.987528 17.545608 46.119387 6.572696l1.705851-1.325182C891.713626 939.6458 893.977179 918.912593 882.6369 904.308991zM496.409418 732.173538c-166.428473 0-301.82928-135.410016-301.82928-301.851792 0-166.428473 135.399783-301.828256 301.82928-301.828256 166.423357 0 301.818023 135.399783 301.818023 301.828256C798.228465 596.763522 662.832775 732.173538 496.409418 732.173538z" p-id="2698" fill="#386cf2"></path></svg></i>
                </el-form-item>
                </el-form>
            </div>
            <div class="innerTable">
                <el-table
                    title="选择申请备件"
                    :data="innerDialogData"
                    :border='true'
                    height="500"
                    width="100%"
                    @selection-change="handleSelectionChange">
                    <el-table-column type="selection" width="55"></el-table-column>
                    <el-table-column prop="row_no" label="序号" width="55"></el-table-column>
                    <el-table-column prop="number"  label="备件号"></el-table-column>
                    <el-table-column prop="name"  label="备件名称"></el-table-column>
                    <el-table-column prop="model"  label="规格型号"></el-table-column>
                    <el-table-column prop="type_name"  label="备件类型"></el-table-column>
                    <el-table-column prop="inventory"  label="库存量"></el-table-column>
                    <el-table-column label="申请数量">
                        <template slot-scope="scope">
                            <el-input v-model.number="scope.row.amount"></el-input>
                        </template>
                    </el-table-column>
                    <div slot="empty"><empty-data></empty-data></div>
                </el-table>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="chooseCancel">取 消</el-button>
                <el-button @click="chooseConfirm" type="primary">确 定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import emptyData from '@/pages/common/empty';
import { getSparePartsList, getSparePartsTypes } from '@/utils/deviceTools';
export default {
  name: 'applyForPart',
  props:['applyForPartDialogClose', 'typeId', 'applyNumber'],
  components: {
    emptyData
  },
  data () {
    return {
      mainData: [], //所有数据
      chooseDialog: false, //申请设备弹窗
      selectList: [], //申请设备多选框 选择的数组
      innerDialogData: [], //申请设备弹窗--列表数据
      typeList: [],
      searchStr: '',
      type: '',
      errorMainData: [],
    }
  },
  created () {
    getSparePartsTypes().then((res) => {
      if (res.status === 200) {
        this.typeList = res.data;
    }
    });
  },
  watch: {
    'applyNumber': {
      deep: true,
      handler: function () {
        this.getSeparepartsApplyList();
      }
    }
  },
  mounted () {
    let _this = this;
    _this.getSeparepartsApplyList();
  },
  methods: {
    isRealNum (item) {
      var regexp = /^[1-9]\d*$/;
      if (!regexp.test(item.amount)) {
          this.$message.error(`备件名称为${item.name}申请数量请输入大于0的正整数`);
          return false;
      }
      if (item.amount > item.inventory) {
          this.$message.error(`备件名称为${item.name}申请数量请输入小于等于库存量的数值`);
          return false;
      }
      return true;
    },
    chooseCancel () {
      this.chooseDialog = false;
      this.type = '';
      this.searchStr = '';
    },
    chooseConfirm () {
        if (this.selectList.length > 0) {
            let separeparts = []
            separeparts = this.selectList.map((item) => {
                if (this.isRealNum(item)) {
                  return {"spareparts_id": item.spareparts_id, "amount": item.amount}
                }
            })
            if (separeparts.indexOf(undefined) == -1) {
              this.$post('java', 'elcmSepareparts/addSeparepartsApply', {
                  type_id: this.typeId,
                  apply_number: this.applyNumber,
                  separeparts: JSON.stringify(separeparts)
              }).then((res) => {
                  if (res.status == 200) {
                      this.$message.success(res.msg);
                      this.chooseDialog = false;
                      this.type = '';
                      this.searchStr = '';
                      this.getSeparepartsApplyList();
                  } else {
                      this.$message.error(res.msg);
                  }
              })
            }

        } else {
            this.$message.error('至少选择一个')
        }
    },
    buildSearch(){
      let obj={};
      obj.type_id=this.type;
      obj.name = this.searchStr;
      return obj;
    },
    changeDeviceType(){
      let $this = this;
      getSparePartsList(this.buildSearch()).then((res) => {
        if (res.status === 200) {
          this.innerDialogData = res.data;
        }
      });
    },
    handleSelectionChange (val) {
      this.selectList = val;
    },
    goonApply () {
      this.chooseDialog = true;
      getSparePartsList().then((res) => {
        if (res.status === 200) {
            this.innerDialogData = res.data;
        }
      });
    },
    getSeparepartsApplyList () {
      this.$post('java', 'elcmSepareparts/getSeparepartsApplyList', {
        type_id: this.typeId,
        apply_number: this.applyNumber
      }).then((res) => {
        this.mainData = res.data;
      })
    },
    dialogCancel () {
      this.$emit('applyForPartDialogClose', false)
    }
  }
}
</script>

<style lang="scss" scoped>
.applyForPart {
    color: #fff;
    width: 100%;
    /deep/ .el-divider {
      background: #000000;
    }
    /deep/ .el-divider--horizontal {
      margin: 0;
      margin-top: 20px;
    }
    .mainBody {
      max-height: 350px;
      overflow: auto;
    }
    .errorMain {
      text-align: center;
      color: $light;
      font-size: $font-size-big;
      margin: 20px 0;
    }
    .title {
        color:#fff;
        font-weight: 800;
        font-size: $font-size-small;
        margin: 10px 0px 5px 0px;
    }
    .stick {
      width: 2px;
      height: 13px;
      display: inline-block;
      background: #7BF8FA;
      margin: 0 5px;
    }
    .initmsg {
        height: 32px;
        line-height: 32px;
    }
    .operationBox {
      width: 100%;
      text-align: right;
      margin-top: 10px;
      button {
        width: 100px;
        height: 34px;
      }
    }
    .goonApplyclass {
      width: 100%;
      text-align: center;
      margin-top: 10px;
    }
}
</style>
