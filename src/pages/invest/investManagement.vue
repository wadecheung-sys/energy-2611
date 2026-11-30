<template>
  <div class="invest_warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <div class="balance-bar" v-if="ruleForm.customer">
      剩余金额:<span>{{curUserBlance}}</span>元
    </div>
    <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="100px">
      <el-form-item label="缴费类型" prop="curType">
        <el-radio-group v-model="ruleForm.curType" @change="onChangeType">
          <el-radio label="1">电</el-radio>
          <el-radio label="2">水</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="选择用户" prop="customer">
        <el-select v-model="ruleForm.customer" placeholder="请选择用户" @change="onChangeUser" style="width: 100%;">
          <el-option :label="item.category_name" :value="item.category_id" v-for="item in customerList"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="充值金额" prop="amount">
        <el-input-number v-model="ruleForm.amount" :min="1"></el-input-number>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onClickForm('ruleForm')">提交</el-button>
        <el-button type="primary" @click="onClickSetPrice">设置费率</el-button>
      </el-form-item>
    </el-form>

    <!--用电费率-->
    <el-dialog
      title="设置电费率"
      :visible.sync="elecDialog.dialogVisible"
      class="gg-dialog"
      width="35%">
      <div class="dialog-panel">
        <el-form label-width="50px" :model="elecFormModel" ref="elecFormModel">
          <el-form-item v-for="(item,$index) in formLabelAlign['elec']" :label="item.desc">
            <el-input v-model="elecFormModel[item.key]"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
      <el-button @click="elecDialog.dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="confirmSetPrice('elec')">保存</el-button>
    </span>
    </el-dialog>

    <!--用水费率-->
    <el-dialog
      title="设置水费率"
      class="gg-dialog"
      :visible.sync="waterDialog.dialogVisible"
      width="35%">
      <div class="dialog-panel">
        <el-form label-width="130px" :model="waterFormModel" ref="waterFormModel">
          <el-form-item v-for="(item,$index) in formLabelAlign['water']" :label="item.desc">
            <el-input v-model="waterFormModel[item.key]"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
      <el-button @click="waterDialog.dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="confirmSetPrice('water')">保存</el-button>
    </span>
    </el-dialog>

    <!--充值成功提示-->
    <el-dialog
      title="充值信息"
      class="gg-dialog"
      :visible.sync="chargeDown.dialogVisible"
      width="30%">
      <div class="chargeDown dialog-panel">
        <ul>
          <li>缴费类型：<span class="">{{chargeDown.info.type}}</span></li>
          <li>缴费用户：<span class="">{{chargeDown.info.user}}</span></li>
          <li>缴费金额：<span class="">{{chargeDown.info.amount}}</span></li>
          <li>剩余金额：<span class="">{{chargeDown.info.balance}}</span></li>
        </ul>
      </div>
      <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="printChargeInfo">打印</el-button>
      <el-button type="primary" @click="chargeDown.dialogVisible = false">关闭</el-button>
    </span>
    </el-dialog>

  </div>
</template>
<script>
  export default {
    name: 'investManagement',
    data() {
      return {
        loadLock: false,
        ruleForm: {
          curType: '1',
          customer: '',
          amount: 1
        },
        curUserBlance: 0,
        customerList: [],
        //用电尖峰平谷
        formLabelAlign: {
          elec: [],
          water: []
        },
        elecFormModel:{
          electric_peak:'',
          electric_flat:'',
          electric_valley:''
        },
        waterFormModel:{
          water_price1:'',
          water_price2:'',
          water_price3:''
        },
        elecDialog: {
          dialogVisible: false,
        },
        waterDialog: {
          dialogVisible: false,
        },
        chargeDown: {
          dialogVisible: false,
          info: {
            type: '',
            user: '',
            amount: '',
            balance: ''
          }
        },
        rules: {
          customer: [
            {required: true, message: '请选择用户', trigger: 'blur'},
          ],
          amount: [
            {required: true, message: '请输入充值金额', trigger: 'blur'},
          ],
        }
      };
    },
    mounted() {
      let $this = this;
      this.loadLock = true;
      this.renderCondition().then(function (response) {
        $this.loadLock = false;
        let data = response.data;
        $this.customerList = data.data_list;
      }, err => {
        $this.loadLock = false;
      })
      this.renderPriceList();
    },
    methods: {
      renderPriceList: function () {
        let $this = this;
        return this.$post('php', 'pay/get_rates', {}).then(function (response) {
          $this.formLabelAlign.elec = response.data.electric;
          $this.formLabelAlign.elec.forEach(function (item,index) {
            $this.elecFormModel[item.key] = item.value;
          })

          $this.formLabelAlign.water = response.data.water;
          $this.formLabelAlign.water.forEach(function (item,index) {
            $this.waterFormModel[item.key] = item.value;
          })
        } ,err => {
          $this.loadLock = false;
        });
      },
      renderCondition: function (type) {
        return this.$post('php', 'pay/get_business_user', {type: this.ruleForm.curType});
      },
      onChangeUser(curItem) {
        let $this = this;
        $this.ruleForm.amount = 1;
        $this.customerList.forEach(function (item, index) {
          if (item.category_id === $this.ruleForm.customer) {
            $this.curUserBlance = $this.customerList[index].balance;
          }
        })

      },
      onChangeType:function () {
        let $this = this;
        this.ruleForm.customer = '';
        this.ruleForm.amount = 1;
//        this.ruleForm.type = '';
        this.customerList=[];
        this.renderCondition().then(function (response) {
          let data = response.data;
          $this.customerList = data.data_list;
        }, err => {
        })
      },
      onClickForm(formName) {
        let $this = this;
        $this.chargeDown.info.type = '';
        $this.chargeDown.info.user = '';
        $this.chargeDown.info.amount = 1;
        $this.chargeDown.info.balance = '';

        this.$refs[formName].validate((valid) => {
          if (valid) {
            $this.postFormData().then(function (response) {
              if(response.status === 200){
                $this.chargeDown.dialogVisible = true;
                let type = response.data.type === '1' ? "电费" : "水费";
                $this.chargeDown.info.type = type + '充值';
                $this.chargeDown.info.user = response.data.category_name;
                $this.chargeDown.info.amount = response.data.amount + '元';
                $this.chargeDown.info.balance = response.data.balance + '元';
                //$this.resetForm('ruleForm');
                $this.ruleForm.customer = '';
                $this.ruleForm.amount = 1;

                //重新渲染用户列表
                $this.customerList=[];
                $this.renderCondition().then(function (response) {
                  let data = response.data;
                  $this.customerList = data.data_list;
                }, err => {
                })
              }else{
                $this.$message({
                  message: response.msg,
                  type: 'error'
                })
              }
            })
          } else {

            return false;
          }
        });
      },
      onClickSetPrice: function () {
        let type = this.ruleForm.curType;
        //水？
        if (type === '1') {
          this.elecDialog.dialogVisible = true;
        } else {
          this.waterDialog.dialogVisible = true;
        }
        this.renderPriceList();
      },
      buildCondition: function () {
        let obj = {};
        obj.type = this.ruleForm.curType;
        obj.category_id = this.ruleForm.customer;
        if (this.ruleForm.amount) {
          obj.amount = this.ruleForm.amount;
        }
        return obj;
      },
      //表单数据提交
      postFormData: function () {
        return this.$post('php', 'pay/add_pay', this.buildCondition());
      },
      confirmSetPrice: function (type) {
        let arr = [];
        if (type === 'elec') {
          for(let index in this.elecFormModel){
            let obj = {};
            obj.key = index;
            obj.value = this.elecFormModel[index];
            arr.push(obj);
          }

        } else {
          for(let index in this.waterFormModel){
            let obj = {};
            obj.key = index;
            obj.value = this.waterFormModel[index];
            arr.push(obj);
          }
        }
        this.postPrices(arr);
      },
      //费率数据提交
      postPrices: function (condition) {
        let $this = this;
        return this.$post('php', 'pay/set_rates', condition).then(function (response) {
          if(response.status === 200){
            $this.$message({
              message: response.msg,
              type: 'success'
            });
            $this.elecDialog.dialogVisible = false;
            $this.waterDialog.dialogVisible = false;
          }else{
            $this.$message({
              message: response.msg,
              type: 'error'
            })
          }

        })
      },
      printChargeInfo: function () {
        this.printHtml({'htmlTitle': '充值打印', 'selector': '.chargeDown',bgColor:'#000'});
      },
      resetForm(formName) {
        this.$refs[formName].resetFields();
      }
    }
  }
</script>
<style scoped lang="scss">
  .invest_warp {
    width: 100%;
    padding: 30px;
    background-color: $stable;
    .balance-bar {
      color: $positive-fa;
      font-size: 24px;
      margin-bottom: 20px;
    }

    .el-form {
      width: 300px;
    }

    .dialog-panel {
      width: 55%;
      margin: 0 auto;
      color: $light;
      .el-form {
        width: 100%;
      }
    }

  }
</style>
