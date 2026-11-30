<template>
  <div class="PUE-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="园区名称：">
          <el-select v-model="formInline.factoryId" placeholder="请选择">
            <el-option v-for="item in formInline.factoryIdList" :key="item.factory_id" :label="item.factory_name"
                       :value="item.factory_id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="楼宇名称：">
          <el-select v-model="formInline.buildingId" placeholder="请选择" clearable>
            <el-option v-for="item in formInline.buildingIdList" :key="item.building_id" :label="item.building_name"
                       :value="item.building_id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="门牌号：">
          <el-input v-model="formInline.houseNumber" placeholder="请输入门牌号"></el-input>
        </el-form-item>

        <el-form-item label="户名：">
          <el-input v-model="formInline.houseName" placeholder="请输入户名"></el-input>
        </el-form-item>
        <el-form-item label="用户类型：">
          <el-select v-model="formInline.typeId" placeholder="请选择" clearable>
            <el-option v-for="item in formInline.typeIdList" :key="item.type_id" :label="item.type_name"
                       :value="item.type_id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="电表编号：">
          <el-input v-model="formInline.elecMeterNumber" placeholder="请输入电表编号"></el-input>
        </el-form-item>
        <el-form-item label="时间范围：" class="timeSelectorWrap">
          <div class="timeSelector">
            <el-date-picker
              v-model="dateFrom"
              type="datetime"
              placeholder="选择日期时间"
              align="right"
              format="yyyy-MM-dd HH:mm"
              value-format="yyyy-MM-dd HH:mm"
              :picker-options="pickerOptions0"
            ></el-date-picker>
            <el-date-picker
              v-model="dateTo"
              type="datetime"
              placeholder="选择日期时间"
              align="right"
              format="yyyy-MM-dd HH:mm"
              value-format="yyyy-MM-dd HH:mm"
              :picker-options="pickerOptions1"
            ></el-date-picker>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="getHouseList('search')">搜索</el-button>
        </el-form-item>

      </el-form>
    </div>
    <div class="table-warp">
      <div class="top-bar">
        <el-button class="right" type="primary" @click="openDetail('','add')">新增</el-button>
        <el-button class="right" type="primary" @click="dialogFormVisible = true">批量导入</el-button>
      </div>
      <el-table
        :data="houseList"
        max-height="564"
        border
        style="width: 100%">
        <el-table-column
          prop="house_name"
          label="户名">
        </el-table-column>
        <el-table-column
          prop="type_name"
          label="用户类型">
        </el-table-column>
        <el-table-column
          prop="contact"
          label="联系人">
        </el-table-column>
        <el-table-column
          prop="phone"
          label="联系电话">
        </el-table-column>
        <el-table-column
          prop="elec_meter_number"
          label="电表编号">
        </el-table-column>
        <el-table-column
          prop="balance"
          label="电费余额(元)">
        </el-table-column>
        <el-table-column
          prop="ep"
          label="区间用电(kWh)">
        </el-table-column>
        <el-table-column
          prop="amount"
          label="区间缴费金额(元)">
        </el-table-column>
        <el-table-column
          prop="factory_name"
          label="园区">
        </el-table-column>
        <el-table-column
          prop="building_name"
          label="楼栋">
        </el-table-column>
        <el-table-column
          prop="house_number"
          label="门牌号">
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template slot-scope="scope">
            <el-link type="primary" :underline="false" @click="openDetail(scope.row.house_id, 'detail')">详情</el-link>
            <el-link type="primary" class="classlink" :underline="false"
                     @click="openDetail(scope.row.house_id, 'compile')">编辑
            </el-link>
            <el-link type="danger" class="classlink" @click="deleteHouse(scope.row.house_id, scope.row.house_name)">删除
            </el-link>
          </template>
        </el-table-column>
      </el-table>
      <div class="page-warp">
        <el-pagination
          background
          :current-page.sync="pageNum"
          :page-size="pageSize"
          @current-change="pageNumChange"
          layout="prev, pager, next, jumper"
          :total="pageTotal">
        </el-pagination>
      </div>
    </div>

    <el-dialog title="批量导入" class="gg-dialog" :visible.sync="dialogFormVisible" width="20%">
      <el-form label-width="120px">
        <el-form-item label="下载模板：">
          <el-button class="tool-item print downBtn" type="primary" @click="downloadTemplate"><span class="iconfont">&#xe636;</span>下载</el-button>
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
            <el-button class="downBtn" slot="trigger" size="small" type="primary"><span class="iconfont">&#xe651;</span>上传</el-button>
            <div slot="tip" class="el-upload__tip">只能上传.xlsx、.xls结尾的文件，且不超过500kb</div>
          </el-upload>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
            <el-button @click="cancelImportData">取 消</el-button>
            <el-button type="primary" @click="importDataConfirm">确 定</el-button>
          </span>
    </el-dialog>
    <el-dialog class="gg-dialog" :title="detailTitle" :visible.sync="detailDialog" width="35%" :close-on-click-modal="false">
      <div class="detailDiv">
        <div v-if="detailDialogType !== 'add'" class="blueStick inlineB"></div>
        <div v-if="detailDialogType !== 'add'" class="inlineB">用户信息</div>
        <el-form>
          <el-form-item v-if="detailDialogType === 'compile'" label="切换用户：">
            <el-select v-model="compileFactoryId" placeholder="请选择" class="detailSelect"
                       @change="compileFactoryIdChange">
              <el-option v-for="item in formInline.factoryIdList" :key="item.factory_id" :label="item.factory_name"
                         :value="item.factory_id"></el-option>
            </el-select>
            <el-select v-model="compileBuildingId" placeholder="请选择" class="detailSelect"
                       @change="compileBuildingIdChange">
              <el-option v-for="item in compileBuildingIdList" :key="item.building_id" :label="item.building_name"
                         :value="item.building_id"></el-option>
            </el-select>
            <el-select v-model="compileHouseId" placeholder="请选择" class="detailSelect" @change="compileHouseNumChange">
              <el-option v-for="item in compileHouseIdList" :key="item.house_id" :label="item.house_number"
                         :value="item.house_id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="detailDialogType === 'detail'" label="当前用户：">
            <el-select v-model="formInline.factoryId" placeholder="请选择" clearable class="detailSelect" disabled>
              <el-option v-for="item in formInline.factoryIdList" :key="item.factory_id" :label="item.factory_name"
                         :value="item.factory_id"></el-option>
            </el-select>
            <el-select v-model="detailBuildingId" placeholder="请选择" clearable class="detailSelect" disabled>
              <el-option v-for="item in formInline.buildingIdList" :key="item.building_id" :label="item.building_name"
                         :value="item.building_id"></el-option>
            </el-select>
            <el-select v-model="houseNameId" placeholder="请选择" clearable class="detailSelect" disabled>
              <el-option v-for="item in houseNameList" :key="item.house_id" :label="item.house_number"
                         :value="item.house_id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="detailDialogType === 'add'" label="用电地址：">
            <el-select v-model="addFactoryId" placeholder="请选择" class="detailSelect" @change="addFactoryIdChange">
              <el-option v-for="item in formInline.factoryIdList" :key="item.factory_id" :label="item.factory_name"
                         :value="item.factory_id"></el-option>
            </el-select>
            <el-select v-model="addBuildingId" placeholder="请选择" class="detailSelect" @change="addBuildingIdChange">
              <el-option v-for="item in addBuildingIdList" :key="item.building_id" :label="item.building_name"
                         :value="item.building_id"></el-option>
            </el-select>
            <el-select v-model="addHouseId" placeholder="请选择" clearable class="detailSelect" filterable
                       @change="addHouseNumChange">
              <el-option v-for="item in addHouseIdList" :key="item.house_id" :label="item.house_number"
                         :value="item.house_number"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="户　　名：">
            <el-input v-if="detailDialogType ==='compile'" v-model="detailFormInline.house_name" placeholder="请输入户名"
                      class="detailIpt"></el-input>
            <span v-else-if="detailDialogType ==='detail'">{{detailFormInline.house_name}}</span>
            <el-input v-else-if="detailDialogType ==='add'" v-model="addHouseName" placeholder="请输入户名"
                      class="detailIpt"></el-input>
          </el-form-item>
          <el-form-item label="联  系  人  ：">
            <el-input v-if="detailDialogType ==='compile'" v-model="detailFormInline.contact" placeholder="请输入联系人"
                      class="detailIpt"></el-input>
            <span v-else-if="detailDialogType ==='detail'">{{detailFormInline.contact}}</span>
            <el-input v-if="detailDialogType ==='add'" v-model="addContact" placeholder="请输入联系人"
                      class="detailIpt"></el-input>
          </el-form-item>
          <el-form-item label="电表编号：">
            <!-- <el-input v-if="detailDialogType ==='add'" v-model="addElecMeterNumber" placeholder="请输入电表编号" class="detailIpt"></el-input> -->
            <span v-if="detailDialogType ==='add'">{{addElecMeterNumber}}</span>
            <span v-else>{{detailFormInline.elec_meter_number}}</span>
          </el-form-item>
          <el-form-item label="用户类型：">
            <el-select v-if="detailDialogType ==='compile'" v-model="compileTypeId" placeholder="请选择">
              <el-option v-for="item in formInline.typeIdList" :key="item.type_id" :label="item.type_name"
                         :value="item.type_id"></el-option>
            </el-select>
            <el-select v-else-if="detailDialogType ==='detail'" v-model="detailTypeId" placeholder="请选择" disabled>
              <el-option v-for="item in formInline.typeIdList" :key="item.type_id" :label="item.type_name"
                         :value="item.type_id"></el-option>
            </el-select>
            <el-select v-if="detailDialogType ==='add'" v-model="addTypeId" placeholder="请选择">
              <el-option v-for="item in formInline.typeIdList" :key="item.type_id" :label="item.type_name"
                         :value="item.type_id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="联系方式：">
            <el-input v-if="detailDialogType ==='compile'" v-model="detailFormInline.phone" placeholder="请输入联系方式"
                      class="detailIpt"></el-input>
            <span v-else-if="detailDialogType ==='detail'">{{detailFormInline.phone}}</span>
            <el-input v-else-if="detailDialogType ==='add'" v-model="addPhone" placeholder="请输入联系方式"
                      class="detailIpt"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <div class="detailDiv" v-if="detailDialogType !=='add'">
        <div class="blueStick inlineB"></div>
        <div class="inlineB">缴费信息</div>
        <el-form>
          <el-form-item :label="'电费余额：' + detailFormInline.balance + '元'">
            <el-button type="primary" v-if="detailDialogType ==='compile'" @click="zeroVisible = true" class="goZero">
              清零
            </el-button>
          </el-form-item>
          <el-form-item :label="'上次缴费时间：' + detailFormInline.lastPaymentTime"></el-form-item>
          <el-form-item v-if="detailFormInline.lastPaymentAmount !== ''"
                        :label="'上次缴费金额：' + detailFormInline.lastPaymentAmount + '元'"></el-form-item>
          <el-form-item v-else :label="'上次缴费金额：' + 0 + '元'"></el-form-item>
          <el-form-item v-if="detailDialogType ==='detail'" label="补加电费：">

            <el-input class="detailIpt2" @input="mendDf" v-model="supplementAmount" placeholder="请输入补交金额"></el-input>
            <el-button type="primary" @click="addOut">补加电费</el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="detailDiv" v-if="detailDialogType !=='add'">
        <div class="blueStick inlineB"></div>
        <div class="inlineB">本年度用电信息</div>
        <el-row :gutter="80">
          <el-col :span="20">
            <div class="col">总用电量：{{detailFormInline.total_power}}</div>
          </el-col>
          <el-col :span="10">
            <div class="col">峰时段用电量：{{detailFormInline.peakEp}}</div>
          </el-col>
          <el-col :span="10">
            <div class="col">第一阶梯用量：{{detailFormInline.first_ep}}</div>
          </el-col>
          <el-col :span="10">
            <div class="col">平时段用电量：{{detailFormInline.plain_ep}}</div>
          </el-col>
          <el-col :span="10">
            <div class="col">第二阶梯用量：{{detailFormInline.second_ep}}</div>
          </el-col>
          <el-col :span="10">
            <div class="col">谷时段用电量：{{detailFormInline.valley_ep}}</div>
          </el-col>
          <el-col :span="10">
            <div class="col">第三阶梯用量：{{detailFormInline.third_ep}}</div>
          </el-col>
        </el-row>
      </div>
      <span slot="footer" class="dialog-footer" v-if="detailDialogType !== 'detail'">
                <el-button @click="cancel">取 消</el-button>
                <el-button type="primary" @click="compileBtn">确 定</el-button>
            </span>
      <el-dialog
        width="30%"
        title="补加电费"
        class="gg-dialog"
        :visible.sync="innerVisible"
        append-to-body>
        <span>确定补交{{supplementAmount}}元吗</span>
        <span slot="footer" class="dialog-footer">
                <el-button @click="innerVisible = false">取 消</el-button>
                <el-button type="primary" @click="repairEnergyCharge">确 定</el-button>
            </span>
      </el-dialog>
      <el-dialog
        width="30%"
        title="电费清零"
        class="gg-dialog"
        :visible.sync="zeroVisible"
        append-to-body>
        <span>是否确认清零</span>
        <span slot="footer" class="dialog-footer">
                <el-button @click="zeroVisible = false">取 消</el-button>
                <el-button type="primary" @click="zeroBtn">确 定</el-button>
            </span>
      </el-dialog>
    </el-dialog>
    <el-dialog class="gg-dialog" title="删除" :visible.sync="deleteDialog" width="35%" :close-on-click-modal="false">
      <span>确认删除户名为{{deleteName}}的分户吗</span>
      <span slot="footer" class="dialog-footer">
              <el-button @click="deleteDialog = false">取 消</el-button>
              <el-button type="primary" @click="deleteConfirm">确 定</el-button>
          </span>
    </el-dialog>
  </div>
</template>
<script>
  import { getSession, getNowFormatDate } from '@/utils/tools';
  import { getFactoryList, getBuildingList, getHouseTypeList } from '@/utils/sjfTools';

  export default {
    name: 'houseList',
    components: {},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        formInline: {
          elecMeterNumber: '', //电表编号
          houseName: '', //户名
          typeId: '', // 用户类型
          typeIdList: [],
          factoryId: '', //园区名称
          factoryIdList: [],
          buildingId: '', //楼宇名称
          buildingIdList: [],
          houseNumber: '', //门牌号
        },
        dateFrom: '',
        dateTo: '',
        pickerOptions0: {
          disabledDate: time => { //在这个条件下时间选择器禁用
            return time.getTime() > Date.now();
          }
        },
        pickerOptions1: {
          disabledDate: time => {
            return (
              time.getTime() > Date.now()
            );
          }
        },
        houseList: [], //主列表数组
        pageSize: 16,
        pageNum: 1,
        pageTotal: 0,
        initNum: 0,
        dialogFormVisible: false, //批量导入dialog
        fileList: [],
        detailDialog: false, //详情dialog
        detailDialogType: '',
        detailFormInline: {},
        detailTitle: '', //detail dialog标题
        detailTypeId: '',
        detailBuildingId: '',
        houseNameList: [],
        houseNameId: '',
        compileFactoryId: '', //编辑厂区id
        compileBuildingId: '', //编辑楼宇id
        compileBuildingIdList: [], //编辑楼宇列表
        compileTypeId: '', //编辑用户类型id
        compileHouseId: '', //编辑门牌号id
        compileHouseIdList: [], //编辑门牌号列表
        goZero: 0,
        innerVisible: false,
        supplementAmount: '', //补缴金额
        addHouseName: '', //添加的户名
        addTypeId: '',
        addContact: '',
        addPhone: '',
        addElecMeterNumber: '',
        addFactoryId: '', //增加厂区id
        addBuildingId: '', //增加楼宇id
        addBuildingIdList: [], //增加楼宇列表
        addHouseId: '', // 增加门牌号id
        addHouseIdList: [], //增加没拍好列表
        deleteDialog: false,
        deleteId: '',
        deleteName: '',
        zeroVisible: false
      };
    },
    mounted () {
      let that = this;
      that.loadLock = true;
      that.getHouseType(); //获取用户类型
    },
    methods: {
      getHouseList (type) { //获取主列表
        if (!this.dateFrom) {
          this.dateFrom = this.getZeroDate();
        }
        if (!this.dateTo) {
          this.dateTo = getNowFormatDate('hm');
        }
        if (type === 'search') {
          this.pageNum = 1;
        }
        if (this.setStartDate()) {
          this.$post('java', 'webSjfAdmin/getHouseList', {
            elec_meter_number: this.formInline.elecMeterNumber,
            house_name: this.formInline.houseName,
            house_number: this.formInline.houseNumber,
            type_id: this.formInline.typeId,
            factory_id: this.formInline.factoryId,
            building_id: this.formInline.buildingId,
            begin_time: this.dateFrom,
            end_time: this.dateTo,
            pageNum: this.pageNum,
            pageSize: this.pageSize,
          }).then((res) => {
            this.houseList = res.data.houseList;
            this.pageTotal = res.data.total * 1;
            this.loadLock = false;
          });
        }
      },
      getHouseType () { //获取用户类型
        getHouseTypeList()
          .then((res) => {
            this.formInline.typeIdList = res.data;
            this.getFactoryId(); //获取厂区ID
          });
      },
      getFactoryId () { //获取厂区id
        getFactoryList().then((res) => {
          this.formInline.factoryIdList = res.data;
          this.formInline.factoryId = res.data[0].factory_id;
          this.getBuildingId(); //获取楼宇
        });
      },
      getBuildingId () { //获取楼宇
        getBuildingList(this.formInline.factoryId)
          .then((res) => {
            this.formInline.buildingIdList = res.data;
            this.pageNumChange(1);
            this.getHouseName();
          });
      },
      pageNumChange (page) { //当前页码改变
        this.loadLock = true;
        this.pageNum = page;
        this.getHouseList();
      },
      getHouseName () {
        this.$post('java', 'webSjfAdmin/getHouseNumber', {
          factory_id: this.formInline.factoryId,
          building_id: this.formInline.buildingId,
        }).then((res) => {
          this.houseNameList = res.data;
        });
      },
      openDetail (id, type) { //打开详情/编辑/增加
        this.detailDialogType = type;
        if (type === 'add') {
          this.detailTitle = '新增分户';
          this.detailDialog = true;
        } else {
          if (type === 'detail') {
            this.detailTitle = '查看详情';
          } else if (type === 'compile') {
            this.detailTitle = '编辑用户';
          }
          this.compileFactoryId = this.formInline.factoryId;
          this.compileBuildingIdList = this.formInline.buildingIdList;
          this.detailDialog = true;
          this.houseNameId = id;
          // this.compileHouseIdList = this.houseNameList;
          this.$post('java', 'webSjfAdmin/getHouseDetail', {
            house_id: id
          }).then((res) => {
            this.detailFormInline = res.data;
            this.detailTypeId = res.data.type_id;
            this.detailBuildingId = res.data.building_id;
            this.compileBuildingId = res.data.building_id;
            this.compileTypeId = res.data.type_id;
            this.compileHouseId = res.data.house_id;
            this.$post('java', 'webSjfAdmin/getHouseNumber', {
              factory_id: this.compileFactoryId,
              building_id: res.data.building_id,
              is_check_in: '1',
            }).then((res) => {
              this.$set(this, 'compileHouseIdList', res.data);
              this.compileHouseNumChange(this.compileHouseId);
            });
          });
          this.supplementAmount = '';
        }
      },
      compileBtn () { //编辑确认键
        if (this.detailDialogType === 'compile') {
          this.$post('java', 'webSjfAdmin/updateHouse', {
            house_id: this.compileHouseId,
            house_name: this.detailFormInline.house_name,
            type_id: this.compileTypeId,
            contact: this.detailFormInline.contact,
            phone: this.detailFormInline.phone,
            is_cleared: this.goZero
          }).then((res) => {
            if (res.status === 200) {
              this.$message.success(res.msg);
              this.pageNumChange(this.pageNum);
              this.addHouseName = '';
              this.addTypeId = '';
              this.addContact = '';
              this.addPhone = '';
              this.addElecMeterNumber = '';
              this.detailDialog = false;
              this.goZero = 0;
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$post('java', 'webSjfAdmin/addHouse', {
            house_name: this.addHouseName,
            type_id: this.addTypeId,
            contact: this.addContact,
            phone: this.addPhone,
            elec_meter_number: this.addElecMeterNumber
          }).then((res) => {
            if (res.status === 200) {
              this.$message.success(res.msg);
              this.pageNumChange(this.pageNum);
              this.addHouseName = '';
              this.addTypeId = '';
              this.addContact = '';
              this.addPhone = '';
              this.addElecMeterNumber = '';
              this.detailDialog = false;
            } else {
              this.$message.error(res.msg);
            }
          });
        }

      },
      compileFactoryIdChange (id) { //详情厂区变化
        getBuildingList(id)
          .then((res) => {
            this.$set(this, 'compileBuildingIdList', res.data);
            this.$set(this, 'compileBuildingId', res.data[0].building_id);
            this.compileBuildingIdChange(res.data[0].building_id);
          });
      },
      compileBuildingIdChange (id) { //详情楼宇变化
        this.$post('java', 'webSjfAdmin/getHouseNumber', {
          factory_id: this.compileFactoryId,
          building_id: id,
          is_check_in: '1',
        }).then((res) => {
          this.$set(this, 'compileHouseIdList', res.data);
          this.$set(this, 'compileHouseId', res.data[0].house_id);
          this.compileHouseNumChange(res.data[0].house_id);
        });
      },
      compileHouseNumChange (id) { //详情门牌号变化
        this.$post('java', 'webSjfAdmin/getHouseDetail', {
          house_id: id
        }).then((res) => {
          this.detailFormInline = res.data;
        });
      },
      addFactoryIdChange (id) { //增加厂区变化
        getBuildingList(id)
          .then((res) => {
            this.$set(this, 'addBuildingIdList', res.data);
            this.$set(this, 'addBuildingId', res.data[0].building_id);
            this.addBuildingIdChange(res.data[0].building_id);
          });
      },
      addBuildingIdChange (id) { //增加楼宇变化
        this.$post('java', 'webSjfAdmin/getHouseNumber', {
          factory_id: this.compileFactoryId,
          building_id: id
        }).then((res) => {
          this.$set(this, 'addHouseIdList', res.data);
          this.addHouseId = '';
        });
      },
      addHouseNumChange (name) { //增加门牌号变化 获取电表编号
        this.$post('java', 'webSjfAdmin/getElecMeterNumber', {
          factory_id: this.addFactoryId,
          building_id: this.addBuildingId,
          house_number: name
        }).then((res) => {
          if (res.status === 200) {
            this.$message.success(res.msg);
            this.addElecMeterNumber = res.data.elec_meter_number;
          } else {
            this.$message.error(res.msg);
          }
        });
      },
      zeroBtn () { //清零按钮
        this.zeroVisible = false;
        this.goZero = 1;
        this.detailFormInline.balance = 0;
      },
      addOut () { //输入框必须有数字才能弹出dialog
        if (this.supplementAmount.length > 0) {
          this.innerVisible = true;
        } else {
          this.$message.error('请输入大于零的数字');
        }
      },
      repairEnergyCharge () { //补交电费
        this.$post('java', 'webSjfAdmin/supplementFees', {
          house_id: this.houseNameId,
          supplement_amount: this.supplementAmount
        }).then((res) => {
          if (res.status === 200) {
            this.$message.success(res.msg);
          } else {
            this.$message.error(res.msg);
          }
          this.supplementAmount = '';
          this.innerVisible = false;
        });
      },
      downloadTemplate: function () { //下载模板
        let a = document.createElement('a');
        a.setAttribute('href', this.javaRootUrl + 'webSjfAdmin/downloadHouse');
        a.setAttribute('download', '');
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
      importDataConfirm () { //确定上传
        let $this = this, param = {};
        let form = new FormData();
        form.append('file', this.fileList[0].raw);
        param.file = form;
        param.id = 0;
        return this.$ajax.post(this.javaRootUrl + 'webSjfAdmin/importHouse', form, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          if (response.status === 200) {
            $this.$message.success(response.msg);
            $this.getHouseList();
            $this.dialogFormVisible = false;
            $this.fileList = [];
          } else {
            $this.$message.error(response.msg);
            $this.fileList = [];
          }
        }, err => {
        });
      },
      setStartDate () { //对于时间选择器的限制 1.结束时间不大于初试时间
        let start_y = this.dateFrom.split(' ')[0].split('-')[0];
        let start_m = this.dateFrom.split(' ')[0].split('-')[1] - 1;
        let start_d = this.dateFrom.split(' ')[0].split('-')[2];
        let start_h = this.dateFrom.split(' ')[1].split(':')[0];
        let start_mi = this.dateFrom.split(' ')[1].split(':')[1];
        this.start_time = new Date(start_y, start_m, start_d, start_h, start_mi, 0);
        let end_y = this.dateTo && this.dateTo.split(' ')[0].split('-')[0];
        let end_m = this.dateTo && this.dateTo.split(' ')[0].split('-')[1] - 1;
        let end_d = this.dateTo && this.dateTo.split(' ')[0].split('-')[2];
        let end_h = this.dateTo && this.dateTo.split(' ')[1].split(':')[0];
        let end_mi = this.dateTo && this.dateTo.split(' ')[1].split(':')[1];
        this.end_time = this.dateTo && new Date(end_y, end_m, end_d, end_h, end_mi, 0);
        let range = this.dateTo && this.end_time.getTime() - this.start_time.getTime();
        let max_range = 24 * 60 * 60 * 1000;
        if (this.dateTo && this.start_time > this.end_time) {
          this.query_start_token = false;
          this.$message({
            type: 'error',
            message: '开始日期不能大于结束日期！'
          });
          return false;
        } else {
          this.query_start_token = true;
          return true;
        }
      },
      getZeroDate () { //获取今早00.00
        var date1 = new Date(new Date(new Date().toLocaleDateString()).getTime());
        var startTime = date1.getFullYear() + '-' + ((date1.getMonth() + 1) < 10 ? '0' + (date1.getMonth() + 1) : (date1.getMonth() + 1)) + '-' + (date1.getDate() < 10 ? '0' + date1.getDate() : date1.getDate()) + ' ' + (date1.getHours() < 10 ? '0' + date1.getHours() : date1.getHours()) + ':' + (date1.getMinutes() < 10 ? '0' + date1.getMinutes() : date1.getMinutes());
        return startTime;
      },
      mendDf () { //交电费
        let integer = /^(-|\+)?\d+$/;
        if (integer.test(this.supplementAmount)) {
          if (this.supplementAmount <= 0) {
            this.$message.error('输入的数字请大于0');
          }
        } else {
          this.$message.error('请输入数字');
        }
      },
      deleteHouse (id, name) { //删除分户
        this.deleteId = id;
        this.deleteDialog = true;
        this.deleteName = name;
      },
      deleteConfirm () {//删除确定键
        this.$post('java', 'webSjfAdmin/deleteHouse', {
          house_id: this.deleteId
        }).then((res) => {
          if (res.status == 200) {
            this.$message.success(res.msg);
            this.pageNumChange(this.pageNum);
            this.deleteDialog = false;
          } else {
            this.$message.error(res.msg);
            this.deleteDialog = false;
          }
        });
      },
      cancel () { //关闭增加dialog时做的
        this.addHouseName = '';
        this.addTypeId = '';
        this.addFactoryId = '';
        this.addBuildingId = '';
        this.detailDialog = false;
        this.addContact = '';
        this.addElecMeterNumber = '';
        this.addPhone = '';
        this.addBuildingIdList = [];
        this.addHouseIdList = [];
        this.addHouseId = '';
      }

    },

  };
</script>
<style scoped lang="scss">
  .PUE-wrap {
    width: 100%;
    .condition-warp {
      width: 100%;
      background-color: $stable;
      padding: $box-inner-gap;

      .el-form--inline .el-form-item--small.el-form-item{
        margin-bottom: $box-inner-gap;
      }
    }

    .table-warp {
      background-color: $stable;
      padding: $box-inner-gap;
      margin-top: $box-outer-gap;
      .top-bar {
        margin: 0 0 10px;
        overflow: hidden;

        .el-button {
          margin: 0 5px;
        }
      }
    }
  }

  .detailDiv {
    border-bottom: 2px solid #000000;
    .blueStick {
      width: 3px;
      height: 13px;
      background: #376BF1;
      margin-right: 5px;
    }
    .detailSelect {
      width: 29%;
    }
    .detailIpt {
      width: 85%;
    }
    .col {
      margin-top: 10px;
    }
    .detailIpt2 {
      width: 30%;
    }
  }

  .goZero {
    margin-left: 10px;
  }

  .inlineB {
    display: inline-block;
  }

  .rightBtn {
    margin-left: 544px;
  }

  .downBtn {
    width: 160px;
  }


  .classlink {
    margin-left: 10px;
  }
</style>
