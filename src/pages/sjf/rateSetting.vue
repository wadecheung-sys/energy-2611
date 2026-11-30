<template>
  <div class="rate-setting-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="用户类型：">
          <el-select v-model="formInline.type_id" placeholder="请选择" clearable>
            <el-option :label="item.type_name" :value="item.type_id"
                       v-for="item in formInline.userTypeList"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>

        <div class="tool-box right">
          <ul class="tool-list">
            <el-button class="tool-item download" type="primary" @click="addRate">
              新增
            </el-button>
          </ul>
        </div>
      </el-form>
    </div>


    <div class="table-warp">
      <el-table
        border
        :data="tableData"
        style="width: 100%">
        <el-table-column
          prop="type_name"
          label="用户类型">
        </el-table-column>
        <el-table-column
          prop="charge_type"
          label="收费方式"
          :formatter="formatChargeType"
        >
        </el-table-column>
        <el-table-column
          prop="set_time"
          label="生效时间">
        </el-table-column>
        <el-table-column
          prop="peak_price"
          label="峰时段费率">
        </el-table-column>
        <el-table-column
          prop="plain_price"
          label="平时段费率">
        </el-table-column>
        <el-table-column
          prop="valley_price"
          label="谷时段费率">
        </el-table-column>
        <el-table-column
          prop="parity_price"
          label="平价费率">
        </el-table-column>
        <el-table-column
          prop="second_price"
          label="第二阶梯加价">
        </el-table-column>
        <el-table-column
          prop="third_price"
          label="第三阶梯加价">
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" @click="editRate( scope.row)">编辑</el-link>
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

    <!--时段及阶梯设置-->
    <div class="setting-warp">
      <el-row :gutter="5">

        <el-col :span="12">
          <div class="grid-content">
            <div class="title bar-title">时段设置</div>
            <el-row :gutter="30">
              <el-col :span="12" class="grid-content-box">
                <div class="title">
                  使用中
                </div>
                <ul v-if="timeData.fpg">
                  <li class="setting-gird-item">
                    <div class="left name">
                      峰时段：
                    </div>
                    <div class="left val">
                      {{timeData.fpg.peak}}
                    </div>
                  </li>
                  <li class="setting-gird-item">
                    <div class="left name">
                      平时段：
                    </div>
                    <div class="left val">
                      {{timeData.fpg.plain}}
                    </div>
                  </li>
                  <li class="setting-gird-item">
                    <div class="left name">
                      谷时段：
                    </div>
                    <div class="left val">
                      {{timeData.fpg.valley}}
                    </div>
                  </li>
                </ul>
              </el-col>
              <el-col :span="12" class="grid-content-box">
                <el-button v-if="!timeSetFlag" type="primary" @click="initTimeSetting">时段设置</el-button>
                <div v-else>
                  <div class="title">
                    {{timeData.fpgFuture.set_time}} 生效 &nbsp; &nbsp; &nbsp; &nbsp;
                    <el-button type="primary" size="mini" @click="timeSettingClick">编辑</el-button>
                    <el-button type="danger" size="mini" @click="delTimeClick">删除</el-button>
                  </div>
                  <ul>
                    <li class="setting-gird-item">
                      <div class="left name">
                        峰时段：
                      </div>
                      <div class="left val">
                        {{timeData.fpgFuture.peak}}
                      </div>
                    </li>
                    <li class="setting-gird-item">
                      <div class="left name">
                        平时段：
                      </div>
                      <div class="left val">
                        {{timeData.fpgFuture.plain}}
                      </div>
                    </li>
                    <li class="setting-gird-item">
                      <div class="left name">
                        谷时段：
                      </div>
                      <div class="left val">
                        {{timeData.fpgFuture.valley}}
                      </div>
                    </li>
                  </ul>
                </div>

              </el-col>
            </el-row>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="grid-content right-grid-content">
            <div class="title bar-title">阶梯设置</div>
            <el-row :gutter="30">
              <el-col :span="12" class="grid-content-box">
                <div class="title">
                  使用中
                </div>
                <ul v-if="timeData.ladder">
                  <li class="setting-gird-item">
                    <div class="left name">
                      第一阶梯区间kW·h：
                    </div>
                    <div class="left val">
                      0-{{timeData.ladder.first_ladder}}
                    </div>
                  </li>
                  <li class="setting-gird-item">
                    <div class="left name">
                      第二阶梯区间kW·h：
                    </div>
                    <div class="left val">
                      {{timeData.ladder.first_ladder}}-{{timeData.ladder.second_ladder}}
                    </div>
                  </li>
                  <li class="setting-gird-item">
                    <div class="left name">
                      第三阶梯区间kW·h：
                    </div>
                    <div class="left val">
                      {{timeData.ladder.second_ladder}}以上
                    </div>
                  </li>
                </ul>
              </el-col>
              <el-col :span="12" class="grid-content-box">
                <el-button v-if="!stepSetFlag" type="primary" @click="initStepSetting">阶段设置
                </el-button>
                <div v-else>
                  <div class="title">
                    {{timeData.ladderFuture.set_time}} 生效 &nbsp; &nbsp; &nbsp; &nbsp;
                    <el-button type="primary" size="mini" @click="stepSettingClick">编辑</el-button>
                    <el-button type="danger" size="mini" @click="delStepClick">删除</el-button>
                  </div>
                  <ul>
                    <li class="setting-gird-item">
                      <div class="left name">
                        第一阶梯区间kW·h：
                      </div>
                      <div class="left val">
                        0-{{timeData.ladderFuture.first_ladder}}
                      </div>
                    </li>
                    <li class="setting-gird-item">
                      <div class="left name">
                        第二阶梯区间kW·h：
                      </div>
                      <div class="left val">
                        {{timeData.ladderFuture.first_ladder}}-{{timeData.ladderFuture.second_ladder}}
                      </div>
                    </li>
                    <li class="setting-gird-item">
                      <div class="left name">
                        第三阶梯区间kW·h：
                      </div>
                      <div class="left val">
                        {{timeData.ladderFuture.second_ladder}}以上
                      </div>
                    </li>
                  </ul>
                </div>

              </el-col>
            </el-row>
          </div>
        </el-col>
      </el-row>
    </div>

    <!--编辑/增加类型-->
    <el-dialog
      border
      stripe
      :title="dialogTitle"
      :visible.sync="detailDialogVisible"
      width="20%"
      class="gg-dialog"
      :before-close="handleClose">
      <div>
        <el-form :model="ruleForm" ref="ruleForm" label-width="100px" class="demo-ruleForm">
          <el-form-item label="用户类型：" prop="type_name">
            <el-input v-model="ruleForm.type_name"></el-input>
          </el-form-item>
          <el-form-item label="收费方式：" prop="charge_type">
            <el-select v-model="ruleForm.charge_type" placeholder="请选择活动区域">
              <el-option :label="item.name" :value="item.id" v-for="item in ruleForm.ratePayTypeList"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="生效时间：" prop="set_time">
            <el-date-picker type="date" placeholder="选择日期"
                            v-model="ruleForm.set_time"
                            value-format="yyyy-MM-dd"
                            :picker-options="ratePickerOptions"
                            style="width: 100%;"></el-date-picker>
          </el-form-item>
          <el-form-item label="费率：" prop="parity_price"
                        v-show="ruleForm.charge_type === 1 || ruleForm.charge_type === 3">
            <el-input v-model="ruleForm.parity_price"></el-input>
          </el-form-item>
          <el-form-item label="峰时段费率：" prop="peak_price"
                        v-show="ruleForm.charge_type === 2 || ruleForm.charge_type === 4">
            <el-input v-model="ruleForm.peak_price"></el-input>
          </el-form-item>
          <el-form-item label="平时段费率：" prop="plain_price"
                        v-show="ruleForm.charge_type === 2 || ruleForm.charge_type === 4">
            <el-input v-model="ruleForm.plain_price"></el-input>
          </el-form-item>
          <el-form-item label="谷时段费率：" prop="valley_price"
                        v-show="ruleForm.charge_type === 2 || ruleForm.charge_type === 4">
            <el-input v-model="ruleForm.valley_price"></el-input>
          </el-form-item>
          <el-form-item label="第二阶梯加价：" prop="second_price"
                        v-show="ruleForm.charge_type === 3 || ruleForm.charge_type === 4">
            <el-input v-model="ruleForm.second_price"></el-input>
          </el-form-item>
          <el-form-item label="第三阶梯加价：" prop="third_price"
                        v-show="ruleForm.charge_type === 3 || ruleForm.charge_type === 4">
            <el-input v-model="ruleForm.third_price"></el-input>
          </el-form-item>
          <el-form-item label="缴费单位：">
            <el-input :disabled="true" v-model="companyName"></el-input>
          </el-form-item>
          <el-form-item label="缴费账号：">
            <el-input :disabled="true" v-model="companyAccount"></el-input>
          </el-form-item>
        </el-form>

      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="detailDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitTypeClick">确 定</el-button>
      </span>
    </el-dialog>

    <!--时间设置弹框-->
    <el-dialog
      title="时段设置"
      :visible.sync="timeDialogVisible"
      width="30%"
      class="gg-dialog"
      :before-close="handleTimeClose">
      <div>
        <el-form :model="timeSetForm" ref="timeSetForm" label-width="100px" class="demo-dynamic">
          <el-form-item
            v-for="(item, index) in timeSetForm.feng"
            :label="index === 0?'峰时段：':''"
            :key="item.key"
            :prop="'feng.' + index + '.value'"
          >
            <div class="time-form-item">
              <el-time-select class="time-form-input" v-model="item.value.start" :picker-options="{
                  start: '00:00',
                  step: '00:60',
                  end: '24:00'
                }" placeholder="开始时段">
              </el-time-select>
              <el-time-select class="time-form-input"
                              v-model="item.value.end"
                              :picker-options="{
                  start: '00:00',
                  step: '00:60',
                  end: '24:00'
                }"
                              placeholder="结束时段">
              </el-time-select>
              <span class="iconfont add" @click="addTime('feng')" v-if="index === 0">&#xe635;</span>
              <span class="iconfont del" @click.prevent="removeTime('feng',item)" v-if="index !== 0">&#xe608;</span>
            </div>
          </el-form-item>

          <el-form-item
            v-for="(item, index) in timeSetForm.ping"
            :label="index === 0?'平时段：':''"
            :key="item.key"
            :prop="'ping.' + index + '.value'">
            <div class="time-form-item">
              <el-time-select class="time-form-input" v-model="item.value.start"
                              :picker-options="{
                  start: '00:00',
                  step: '00:60',
                  end: '24:00'
                }" placeholder="开始时段">
              </el-time-select>
              <el-time-select class="time-form-input" v-model="item.value.end"
                              :picker-options="{
                  start: '00:00',
                  step: '00:60',
                  end: '24:00'
                }" placeholder="结束时段">
              </el-time-select>
              <span class="iconfont add" @click="addTime('ping')" v-if="index === 0">&#xe635;</span>
              <span class="iconfont del" @click.prevent="removeTime('ping',item)" v-if="index !== 0">&#xe608;</span>
            </div>
          </el-form-item>


          <el-form-item
            v-for="(item, index) in timeSetForm.gu"
            :label="index === 0?'谷时段：':''"
            :key="item.key"
            :prop="'gu.' + index + '.value'">
            <div class="time-form-item">
              <el-time-select class="time-form-input" v-model="item.value.start"
                              :picker-options="{
                  start: '00:00',
                  step: '00:60',
                  end: '24:00'
                }" placeholder="开始时段">
              </el-time-select>
              <el-time-select class="time-form-input" v-model="item.value.end"
                              :picker-options="{
                  start: '00:00',
                  step: '00:60',
                  end: '24:00'
                }" placeholder="结束时段">
              </el-time-select>
              <span class="iconfont add" @click="addTime('gu')" v-if="index === 0">&#xe635;</span>
              <span class="iconfont del" @click.prevent="removeTime('gu',item)" v-if="index !== 0">&#xe608;</span>
            </div>
          </el-form-item>

          <el-form-item
            prop="email"
            class="time-form-item"
            label="生效时间：">
            <el-date-picker
              v-model="timeSetForm.set_time"
              value-format="yyyy-MM-dd"
              type="date"
              :picker-options="pickerOptions"
              placeholder="选择日期">
            </el-date-picker>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">

        <el-button @click="cancelDialog('time')">取 消</el-button>
        <el-button type="primary" @click="submitForm('timeSetForm')">确 定</el-button>
      </span>
    </el-dialog>

    <!--阶梯设置弹框-->
    <el-dialog
      title="阶梯设置"
      :visible.sync="stepDialogVisible"
      width="30%"
      class="gg-dialog"
      :before-close="handleStepClose">
      <el-form :model="stepSetForm" ref="stepSetForm" label-width="130px">
        <el-form-item
          prop="email"
          class="time-form-item"
          label="第一阶梯（kWh）：">
          <el-input
            :disabled="true"
            class="time-form-item"
            placeholder="0">
          </el-input>
          <el-input
            v-model="stepSetForm.first_ladder"
            class="time-form-item"
            placeholder="">
          </el-input>
        </el-form-item>
        <el-form-item
          prop="email"
          class="time-form-item"
          label="第二阶梯（kWh）：">
          <el-input
            v-model="stepSetForm.second"
            class="time-form-item"
            placeholder="">
          </el-input>
          <el-input
            v-model="stepSetForm.second_ladder"
            class="time-form-item"
            placeholder="">
          </el-input>
        </el-form-item>
        <el-form-item
          prop="email"
          class="time-form-item"
          label="第三阶梯（kWh）：">
          <el-input
            v-model="stepSetForm.last"
            class="time-form-item"
            placeholder="">
          </el-input>
          <el-input
            :disabled="true"
            class="time-form-item"
            placeholder="无上限">
          </el-input>
        </el-form-item>
        <el-form-item
          prop="email"
          class="time-form-item"
          label="生效时间：">
          <el-date-picker
            v-model="stepSetForm.set_time"
            value-format="yyyy-MM-dd"
            type="date"
            :picker-options="stepPickerOptions"
            placeholder="选择日期">
          </el-date-picker>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelDialog('stepSetForm')">取 消</el-button>
        <el-button type="primary" @click="confirmStepSettingClick">确 定</el-button>
      </span>
    </el-dialog>

  </div>
</template>
<script>
  import { getSession, getLastDay, getNowFormatDate } from '@/utils/tools';
  import emptyData from '@/pages/common/empty';
  import {
    getFactoryList,
    getBuildingList,
    getPaymentTypeList,
    getHouseTypeList,
    getRatePaymentTypeList,
    getChargeCompanyInfo,
  } from '@/utils/sjfTools';
  import { filter_charge_Type } from '@/utils/sjfFilters';

  export default {
    name: 'rateSetting',
    components: {emptyData},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        formInline: {
          userTypeList: [],
          type_id: '',
        },
        loadingBtnFlag: 1,
        tableData: [],

        page: {
          currentPage: 1,
          size: 11,
          total: 0
        },
        detailDialogVisible: false,
        dialogTitle: '新增费率',
        rateOperateType: 'add',
        companyAccount: '',
        companyName: '',
        ruleForm: {
          type_name: '',
          ratePayTypeList: [],
          charge_type: '',
          parity_price: '',
          peak_price: '',
          plain_price: '',
          valley_price: '',
          second_price: '',
          third_price: '',
          set_time: getNowFormatDate(),
        },
        rules: {},

        timeDialogVisible: false,
        timeSetFlag: false,
        timeSetForm: {
          feng: [{
            value: {
              start: '',
              end: ''
            }
          }],
          ping: [{
            value: {
              start: '',
              end: ''
            }
          }],
          gu: [{
            value: {
              start: '',
              end: ''
            }
          }],
          set_time: ''
        },
        timeData: {},
        pickerOptions: {
          disabledDate (time) {
            return time.getTime() < Date.now();
          },
        },

        stepSetFlag: false,
        stepDialogVisible: false,
        stepSetForm: {
          first_ladder: '',
          second: '',
          second_ladder: '',
          last: '',
          set_time: '',
        },
        stepPickerOptions: {
          disabledDate (time) {
            return time.getTime() < Date.now();
          },
        },

        ratePickerOptions: {
          disabledDate (time) {
            return time.getTime() < Date.now();
          },
        },

      };
    },
    //监听阶梯输入框
    watch: {
      'stepSetForm.first_ladder': function (newVal) {
        if (newVal != null && parseFloat(newVal).toString() !== 'NaN') {
          let nowVal = parseFloat(newVal);
          this.stepSetForm.second = nowVal;
        }
      },
      'stepSetForm.second': function (newVal) {
        if (newVal != null && parseFloat(newVal).toString() !== 'NaN') {
          let nowVal = parseFloat(newVal);
          this.stepSetForm.first_ladder = nowVal;
        }
      },
      'stepSetForm.second_ladder': function (newVal) {
        if (newVal != null && parseFloat(newVal).toString() !== 'NaN') {
          let nowVal = parseFloat(newVal);
          this.stepSetForm.last = nowVal;
        }
      },
      'stepSetForm.last': function (newVal) {
        if (newVal != null && parseFloat(newVal).toString() !== 'NaN') {
          let nowVal = parseFloat(newVal);
          this.stepSetForm.second_ladder = nowVal;
        }
      },
    },
    created () {
      getRatePaymentTypeList().then((json) => {
        this.ruleForm.ratePayTypeList = json;
        this.ruleForm.charge_type = this.ruleForm.ratePayTypeList[0].id;
      });

      getChargeCompanyInfo().then((json) => {
        if (json.status === 200) {
          this.companyName = json.data.unit_name;
          this.companyAccount = json.data.public_account_number;
        }
      });

      getHouseTypeList().then((res) => {
        if (res.status === 200) {
          this.formInline.userTypeList = res.data;
        }
      });
      getPaymentTypeList().then((res) => {
        this.formInline.paymentTypeList = res.data;
        this.formInline.paymentType_id = this.formInline.paymentTypeList[0].building_id;
        this.getData();
      });

      this.getFpgAndLadder();
    },

    mounted () {
      this.loadLock = true;

    },
    methods: {
      getData () {
        return this.$post('java', 'webSjfAdmin/getAllTypeList', this.buildCondition()).then((response) => {
          this.loadLock = false;
          let json = response.data;
          this.page.total = parseInt(json.total);
          this.tableData = json.typeList;
        }, err => {
          this.loadLock = false;
        });
      },
      getFpgAndLadder () {
        this.$post('java', 'webSjfAdmin/getFpgAndLadder', {}).then((response) => {
          if (response.status === 200) {
            this.timeData = response.data;
            this.timeSetFlag = response.data.fpgFuture;
            this.stepSetFlag = response.data.ladderFuture;
          }
        }, err => {
        });
      },

      buildCondition () {
        let obj = {};
        obj.pageNum = this.page.currentPage;
        obj.pageSize = this.page.size;
        obj.type_id = this.formInline.type_id;

        return obj;
      },
      //构建费率参数
      buildRateCondition () {
        let obj = {};
        obj.type_name = this.ruleForm.type_name;
        obj.charge_type = this.ruleForm.charge_type;
        obj.parity_price = this.ruleForm.parity_price;
        obj.peak_price = this.ruleForm.peak_price;
        obj.plain_price = this.ruleForm.plain_price;
        obj.valley_price = this.ruleForm.valley_price;
        obj.third_price = this.ruleForm.third_price;
        obj.second_price = this.ruleForm.second_price;
        obj.set_time = this.ruleForm.set_time;
        if (this.rateOperateType === 'edit') {
          obj.type_id = this.ruleForm.type_id;
        }
        return obj;
      },
      //新增/编辑费率确认
      submitTypeClick () {
        let url = '';
        if (this.rateOperateType === 'add') {
          url = 'webSjfAdmin/addHouseType';
        } else {
          url = 'webSjfAdmin/updateHouseType';
        }
        this.$post('java', url, this.buildRateCondition()).then((response) => {
          if (response.status === 200) {
            this.$message({
              message: response.msg,
              type: 'success'
            });
            this.detailDialogVisible = false;
            //更新列表及用户类型下拉框
            this.onSubmit();
            getHouseTypeList().then((res) => {
              if (res.status === 200) {
                this.formInline.userTypeList = res.data;
              }
            });

          } else {
            this.$message({
              message: response.msg,
              type: 'error'
            });
          }
        }, err => {
        });

      },
      addRate () {
        this.dialogTitle = '新增费率';
        this.rateOperateType = 'add';
        this.detailDialogVisible = true;

        this.ruleForm.type_name = '';
        this.ruleForm.charge_type = 1;
        this.ruleForm.is_used = '0';
        this.ruleForm.parity_price = '';
        this.ruleForm.peak_price = '';
        this.ruleForm.plain_price = '';
        this.ruleForm.valley_price = '';
        this.ruleForm.third_price = '';
        this.ruleForm.second_price = '';
        this.ruleForm.set_time = getNowFormatDate();

      },
      editRate (item) {
        this.dialogTitle = '编辑费率';
        this.rateOperateType = 'edit';
        this.detailDialogVisible = true;

        //编辑使用中的类型 实质是新增一条待生效的记录，生效时间选今日之后的
        if (item.is_used === '1') {
          this.ruleForm.set_time = getNowFormatDate();
        } else {//编辑待生效的类型 实质是编辑待生效的记录，生效时间回显上次设置的时间
          this.ruleForm.set_time = item.set_time;
        }
        this.ruleForm.type_name = item.type_name;
        this.ruleForm.charge_type = item.charge_type;
        this.ruleForm.parity_price = item.parity_price;
        this.ruleForm.peak_price = item.peak_price;
        this.ruleForm.plain_price = item.plain_price;
        this.ruleForm.valley_price = item.valley_price;
        this.ruleForm.third_price = item.third_price;
        this.ruleForm.second_price = item.second_price;

        this.ruleForm.type_id = item.type_id;
      },
      del (item) {
        this.$confirm('确定要删除此条目吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          this.$post('java', 'webSjfAdmin/deleteHouseType', {
            type_id: item.type_id,
            set_time: item.set_time,
            is_used: item.is_used
          }).then((response) => {
            if (response.status === 200) {
              this.$message({
                message: response.msg,
                type: 'success'
              });
              //更新列表及用户类型下拉框
              this.onSubmit();
              getHouseTypeList().then((res) => {
                if (res.status === 200) {
                  this.formInline.userTypeList = res.data;
                }
              });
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
      cancelDialog (type) {
        let formName = '';
        if (type === 'time') {
          this.timeDialogVisible = false;
          formName = 'timeSetForm';
          this.timeSetForm.set_time = '';
        } else {
          this.stepDialogVisible = false;
          formName = 'stepSetForm';
          this.$refs[formName].resetFields();
        }
      },
      //搜索
      onSubmit () {
        this.page.currentPage = 1;
        this.getData();
      },
      handleCurrentChange: function () {
        this.page.pageNum = 1;
        this.getData();
      },
      initTimeSetting () {
        this.timeData.fpgFuture = {},
          this.timeData.fpgFuture.peak = '-', this.timeData.fpgFuture.plain = '-', this.timeData.fpgFuture.valley = '-';
        this.timeSettingClick();
      },
      //编辑时间设置按钮
      timeSettingClick () {
        this.timeDialogVisible = true;
        let peakArr = this.timeData.fpgFuture.peak.split(','),

          plainArr = this.timeData.fpgFuture.plain.split(','),
          valleyArr = this.timeData.fpgFuture.valley.split(',');
        this.timeSetForm.set_time = this.timeData.fpgFuture.set_time;
        this.timeSetForm.feng = [];
        this.timeSetForm.ping = [];
        this.timeSetForm.gu = [];
        peakArr.forEach((item, i) => {
          this.timeSetForm.feng.push({
            value: {
              start: item.split('-')[0],
              end: item.split('-')[1]
            }
          });
        });
        plainArr.forEach((item, i) => {
          this.timeSetForm.ping.push({
            value: {
              start: item.split('-')[0],
              end: item.split('-')[1]
            }
          });
        });
        valleyArr.forEach((item, i) => {
          this.timeSetForm.gu.push({
            value: {
              start: item.split('-')[0],
              end: item.split('-')[1]
            }
          });
        });

      },
      delTimeClick () {
        this.$confirm('确定要删除此配置吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          this.$post('java', 'webSjfAdmin/deleteFpgFuture', {}).then((response) => {
            if (response.status === 200) {
              this.$message({
                message: response.msg,
                type: 'success'
              });
              this.getFpgAndLadder();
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
      initStepSetting () {
        this.timeData.ladderFuture={};
        this.timeData.ladderFuture.first_ladder = '';
        this.timeData.ladderFuture.second_ladder = '';
        this.stepSettingClick();
      },
      //编辑阶段设置按钮
      stepSettingClick () {
        this.stepDialogVisible = true;

        this.stepSetForm.first_ladder = this.timeData.ladderFuture.first_ladder;
        this.stepSetForm.second = this.timeData.ladderFuture.first_ladder;
        this.stepSetForm.second_ladder = this.timeData.ladderFuture.second_ladder;
        this.stepSetForm.last = this.timeData.ladderFuture.second_ladder;
        this.stepSetForm.set_time = this.timeData.ladderFuture.set_time;
      },
      delStepClick () {
        this.$confirm('确定要删除此配置吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          this.$post('java', 'webSjfAdmin/deleteLadderFuture', {}).then((response) => {
            if (response.status === 200) {
              this.$message({
                message: response.msg,
                type: 'success'
              });
              this.getFpgAndLadder();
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
      //修改阶段
      confirmStepSettingClick () {

        let param = {
          first_ladder: this.stepSetForm.first_ladder,
          second_ladder: this.stepSetForm.second_ladder,
          set_time: this.stepSetForm.set_time,
        };
        this.$post('java', 'webSjfAdmin/updateLadder', param).then((response) => {
          if (response.status === 200) {
            this.$message({
              message: response.msg,
              type: 'success'
            });
            this.handleStepClose();
            this.getFpgAndLadder();
          } else {
            this.$message({
              message: response.msg,
              type: 'error'
            });
          }
        }, err => {
        });
      },
      formatChargeType (val) {
        return filter_charge_Type(val.charge_type);
      },
      handleClose () {
        this.detailDialogVisible = false;
      },
      handleTimeClose () {
        this.timeDialogVisible = false;
      },
      handleStepClose () {
        this.stepDialogVisible = false;
      },
      //峰评估修改
      submitForm () {
        let peak = '', plain = '', valley = '';
        this.timeSetForm.feng.forEach((val, i) => {
          peak += (val.value.start ? val.value.start : '') + '-' + (val.value.end ? val.value.end : '');
          if (i + 1 < this.timeSetForm.feng.length) {
            peak += ',';
          }

        });
        this.timeSetForm.ping.forEach((val, i) => {
          plain += (val.value.start ? val.value.start : '') + '-' + (val.value.end ? val.value.end : '');
          if (i + 1 < this.timeSetForm.ping.length) {
            plain += ',';
          }

        });
        this.timeSetForm.gu.forEach((val, i) => {
          valley += (val.value.start ? val.value.start : '') + '-' + (val.value.end ? val.value.end : '');

          if (i + 1 < this.timeSetForm.gu.length) {
            valley += ',';
          }
        });
        let param = {
          peak: peak,
          plain: plain,
          valley: valley,
          set_time: this.timeSetForm.set_time,
        };
        this.$post('java', 'webSjfAdmin/updateFpg', param).then((response) => {
          if (response.status === 200) {
            this.$message({
              message: response.msg,
              type: 'success'
            });
            this.handleTimeClose();
            this.getFpgAndLadder();
          } else {
            this.$message({
              message: response.msg,
              type: 'error'
            });
          }
        }, err => {
        });
      },
      addTime (type) {
        this.timeSetForm[type].push(
          {
            value: {
              start: '',
              end: '',
              key: Date.now()
            }
          });
      },
      removeTime (type, item) {
        let index = this.timeSetForm[type].indexOf(item);
        if (index !== -1) {
          this.timeSetForm[type].splice(index, 1);
        }
      },

      download () {
        this.loadingBtnFlag = '2';
        let conditionObj = this.buildCondition(), conditionStr = '';
        for (let index in conditionObj) {
          conditionStr += '&';
          conditionStr += index;
          conditionStr += '=';
          conditionStr += conditionObj[index];
        }

        let a = document.createElement('a');
        let url = 'webSjfAdmin/downloadPayment';
        a.setAttribute('href', this.javaRootUrl + url + '?' + conditionStr);
        a.setAttribute('download', '');
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.loadingBtnFlag = '1';
      },
      print () {
        this.loadingBtnFlag = '3';
        let $this = this;

        let content = '';
        content = document.querySelector('.table-warp').cloneNode(true);
        let mywindow = window.open('', '_blank');
        mywindow.document.write('<html><head><title>用电报表' + '</title></head>');
        mywindow.document.write('<style> body{zoom: 0.3;}.el-table__fixed{display: none} table { border-collapse: collapse;}td{color:#000; border: 1px solid #376cf2;}' +
          '</style>');
        mywindow.document.write('<body></body></html>');
        content.style.width = '100%';
        mywindow.document.body.appendChild(content);
        mywindow.document.close(); // necessary for IE >= 10
        mywindow.focus(); // necessary for IE >= 10*/

        mywindow.print();
        mywindow.close();

        this.loadingBtnFlag = '1';
      },
    }
  };
</script>
<style scoped lang="scss">
  .rate-setting-wrap {

    ul {
      padding: 0;
      margin: 0;
    }
    width: 100%;
    .condition-warp {
      width: 100%;
      background-color: $stable;
      padding: $box-inner-gap;
    }

    .table-warp {
      margin-top: $box-outer-gap;
      background-color: $stable;
      padding: 10px;
    }
    .el-link.el-link--primary {
      margin: 0 15px;
    }
    .setting-warp {
      margin-top: $box-outer-gap;
      .grid-content {
        padding: 10px 15px;
        background-color: $stable;

        .title {
          font-size: $font-size-base;
          color: $light;

          &.bar-title{
            text-align: center;
          }
        }

        .grid-content-box {
          min-height: 170px;
          margin-top: 20px;
          /*padding: 0 30px;*/
          &:first-child {
            border-right: 1px solid $bg;
          }

          .title {
            margin: 5px 0;
            line-height: 28px;
          }
          .setting-gird-item {
            width: 100%;
            overflow: hidden;
            line-height: 3.5;
            .name {
              color: $light;
              width: 15%;
            }

            .val {
              color: $light;
              width: 85%;
            }

          }

        }
        &.right-grid-content {
          .setting-gird-item {
            .name {
              width: 31%;
            }

            .val {
              width: 69%;
            }
          }

        }

      }

    }

    /*时间设置弹框*/
    .time-form-item {
      line-height: 35px;

      /deep/ .el-input {
        width: 150px;
      }

      .time-form-input {
        display: inline-block;
        width: 150px;
      }
      .iconfont {
        font-size: $font-size-large;
        position: relative;
        top: 2px;
        cursor: pointer;

        &.add {
          color: $positive;
        }
        &.del {
          color: $alerm;
        }
      }

    }

  }
</style>
