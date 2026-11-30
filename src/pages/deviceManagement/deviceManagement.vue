<template>
  <div class="device_menage_wrap clear" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <div class="select_wrap clear">
      <span class="select_name left">设备类型：</span>
      <el-select v-model="deviceList.type_id" placeholder="请选择" class="left">
        <el-option v-for="item in deviceList.deviceTypeList" :key="item.id" :label="item.device_type_name"
                   :value="item.id">
        </el-option>
      </el-select>
      <span class="select_name left">设备名称：</span>
      <el-input v-model="deviceList.device_name" class="left"></el-input>
      <span class="select_name left">设备编号：</span>
      <el-input v-model="deviceList.device_sn" class="left"></el-input>
      <span class="select_name left">设备规格：</span>
      <el-input v-model="deviceList.standard" class="left"></el-input>
      <el-button type="primary" class="btn left" @click="searchDeviceList">查询</el-button>

    </div>

    <!--信息表格-->
    <div class="table_wrap left">
      <div class="title clear">
        设备名称

        <el-upload
          class="upload-demo right"
          ref="upload"
          action=""
          :http-request="handleBatchAddDevice"
          :show-file-list="false"
        >
          <el-button slot="trigger" size="small" type="primary">批量导入</el-button>
        </el-upload>
        <el-button type="primary" @click="downloadTemplate" class="right" style="margin-right: 10px;">下载模板</el-button>
        <el-button type="primary" @click="addItem" class="right" style="margin-right: 10px;">添加</el-button>
      </div>
      <el-table :data="deviceList.tableData" height="600" ref="singleTable" border
                @row-click="editItem" :highlight-current-row="true">
        <el-table-column prop="device_type_id" label="设备类型" :formatter="formatType">
        </el-table-column>
        <el-table-column prop="device_name" label="设备名称">
        </el-table-column>
        <el-table-column prop="device_sn" label="设备编号" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="standard" label="设备规格" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="status" label="状态">
        </el-table-column>

      </el-table>
      <!--页码-->
      <el-pagination background @current-change="handleCurrentChange"
                     :current-page.sync="deviceList.currentPage" :page-size="deviceList.size_num"
                     layout="total, prev, pager, next, jumper"
                     :total="deviceList.total_num">
      </el-pagination>
    </div>

    <div class="right_wrap left">
      <el-tabs v-model="active" @tab-click="handleTabClick">
        <el-tab-pane label="基本信息" name="device_info">
          <!--<div class="table_title"></div>-->
          <el-form ref="device_form" :model="device_form" :disabled="curDeviceStatus === 'inval'">
            <table class="device_table">
              <tr>
                <th colspan="5">设备信息</th>
              </tr>
              <tr>
                <td class="item_name"><span class="alerm_color">*</span>设备类型</td>
                <td class="item_val">
                  <el-select v-model="device_form.device_type_id" :disabled="curDeviceStatus === 'edit'">
                    <el-option v-for="item in deviceList.deviceTypeList" :key="item.id" :label="item.device_type_name"
                               :value="item.id">
                    </el-option>
                  </el-select>
                </td>
                <td class="item_name"><span class="alerm_color">*</span>设备名称</td>
                <td class="item_val">
                  <el-input v-model="device_form.device_name" :disabled="curDeviceStatus === 'edit'"></el-input>
                </td>
                <td rowspan="3">
                  <div id="qr-box" ref="qrCodeDiv"></div>
                </td>
              </tr>
              <tr>
                <td class="item_name">品牌</td>
                <td class="item_val">
                  <el-input v-model="device_form.brand"></el-input>
                </td>
                <td class="item_name">设备编号</td>
                <td class="item_val">
                  <el-input v-model="device_form.device_sn" disabled="disabled"></el-input>
                </td>
              </tr>
              <tr>
                <td class="item_name">出厂厂家</td>
                <td class="item_val">
                  <el-input v-model="device_form.manufacturer"></el-input>
                </td>
                <td class="item_name">联系人</td>
                <td class="item_val">
                  <el-input v-model="device_form.contact"></el-input>
                </td>
              </tr>
              <tr>
                <td class="item_name">型号</td>
                <td class="item_val" colspan="4">
                  <el-input v-model="device_form.type" style="width: 95%;"></el-input>
                </td>
              </tr>
              <tr>
                <td class="item_name">规格</td>
                <td class="item_val" colspan="4">
                  <el-input v-model="device_form.standard" style="width: 95%;"></el-input>
                </td>
              </tr>
              <tr>
                <td class="item_name">单价</td>
                <td class="item_val">
                  <el-input v-model="device_form.price"></el-input>
                  元
                </td>
                <td class="item_name">单位</td>
                <td class="item_val" colspan="2">
                  <el-input v-model="device_form.unit"></el-input>
                </td>
              </tr>
              <tr>
                <td class="item_name">安装时间</td>
                <td class="item_val">
                  <el-date-picker v-model="device_form.install_time" type="date" value-format="yyyy-MM-dd"
                                  placeholder="选择日期" :clearable="false">
                  </el-date-picker>

                </td>
                <td class="item_name">安装地点</td>
                <td class="item_val" colspan="2">
                  <el-input v-model="device_form.install_addr"></el-input>
                </td>
              </tr>

              <tr>
                <td class="item_name">额定使用寿命</td>
                <td class="item_val">
                  <el-input v-model="device_form.rated_life" style="width: 40%;display: inline-block"></el-input>
                  <el-select v-model="device_form.life_unit" style="width: 40%;display: inline-block">
                    <el-option v-for="item in rest_list" :key="item.id" :value="item.id" :label="item.name"></el-option>
                  </el-select>
                </td>
                <td class="item_name">剩余使用寿命</td>
                <td class="item_val" colspan="2">
                  <el-input v-model="device_form.rest_life"></el-input>
                  月
                </td>
              </tr>
            </table>
            <div class="device_info_img_bar">
              <span>设备照片：</span>
              <div>
                <el-upload
                  :disabled="curDeviceStatus === 'inval'"
                  action=""
                  list-type="picture-card"
                  :file-list="device_form.url"
                  ref="deviceUpload"
                  :on-change="handleDeviceChange"
                  :auto-upload="false">
                  <i slot="default" class="el-icon-plus"></i>
                  <div slot="file" slot-scope="{file}">
                    <img class="el-upload-list__item-thumbnail" :src="file.url" alt="">
                    <span class="el-upload-list__item-actions">
                    <span class="el-upload-list__item-preview" @click="handleDeviceImgPreview(file)">
                      <i class="el-icon-zoom-in"></i>
                    </span>
                    <span v-show="curDeviceStatus !== 'inval'" class="el-upload-list__item-delete"
                          @click="handleDeviceImgRemove(file)">
                      <i class="el-icon-delete"></i>
                    </span>
                  </span>
                  </div>
                </el-upload>
              </div>
            </div>
            <div class="operate_wrap">
              <!--<el-button type="primary">折旧</el-button>-->
              <el-button type="primary" @click="invalidatedDevice"  :disabled="curDeviceStatus === 'add'">报废</el-button>
              <!--<el-button type="primary">更换</el-button>-->
              <!--<el-button type="primary" style="background: #151E31;">重置</el-button>-->
              <el-button type="primary" @click="saveDeviceItem">保存</el-button>
            </div>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="故障列表" name="fault_records">
          <el-button type="primary" class="add_btn right" @click="openRepairDialog('add')">添加故障</el-button>
          <el-table
            :data="repair_list"
            height="450"
            border>
            <el-table-column
              prop="device_sn"
              label="设备编号" width="150">
            </el-table-column>
            <el-table-column
              prop="device_name"
              label="设备名称">
            </el-table-column>
            <el-table-column
              prop="install_addr"
              label="安装位置" show-overflow-tooltip>
            </el-table-column>
            <el-table-column
              prop="fault"
              label="故障">
            </el-table-column>
            <el-table-column
              prop="report_name"
              label="上报人">
            </el-table-column>
            <el-table-column
              prop="repair_name"
              label="维修人">
            </el-table-column>
            <el-table-column
              prop="repair_time"
              label="维修时间">
            </el-table-column>
            <el-table-column
              prop="address"
              label="操作" width="200">
              <template slot-scope="scope">
                <el-button
                  @click="openRepairDialog('edit',scope.row)"
                  type="text"
                  size="small">
                  编辑故障
                </el-button>
                <el-button
                  @click="openAddRepairDialog(scope.row)"
                  type="text"
                  size="small">
                  添加维修
                </el-button>
                <el-button
                  @click="openFaultInfo(scope.row)"
                  type="text"
                  size="small">
                  查看
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!--<div class="page-warp">-->
          <!--<el-pagination-->
          <!--background-->
          <!--:current-page.sync="repairPage.currentPage"-->
          <!--:page-size="repairPage.size"-->
          <!--@current-change="handleRepairCurrentChange"-->
          <!--layout="prev, pager, next, jumper"-->
          <!--:total="repairPage.total">-->
          <!--</el-pagination>-->
          <!--</div>-->
        </el-tab-pane>

        <el-tab-pane label="保养记录" name="maintain_records">
          <ul class="list_wrap" v-if="maintain_list.length>0">
            <li v-for="item in maintain_list" :key="item.id">
              {{item.create_time}}：{{item.maintenancer}}  进行了{{item.content}}
            </li>
          </ul>
          <div class="empty-data-warp" v-else>
            <empty-data></empty-data>
          </div>
          <el-button type="primary" class="add_btn" @click="handleMaintainAddBtn">添 加</el-button>
        </el-tab-pane>


        <el-tab-pane label="设备资料" name="material_info" class="material-warp">
          <el-upload
            class="upload-demo"
            ref="upload"
            action=""
            :http-request="handleFileChange"
            :show-file-list="false"
          >
            <el-button slot="trigger" size="small" type="primary">点击上传</el-button>
            <div slot="tip" class="el-upload__tip"></div>
          </el-upload>

          <ul class="material-list">
            <li class="material-item" v-for="item,$index in materialList">
              {{$index + 1}}：{{item.name}}
                <el-button type="text" @click="downloadFiles(item.url)">下载</el-button>
              <el-button type="text" @click="delMaterial(item)">删除</el-button>
            </li>
          </ul>
        </el-tab-pane>

      </el-tabs>
    </div>

    <!--------------------------------维修记录-------------------------------->
    <!--查看故障-->
    <el-dialog title="信息查看" :visible.sync="faultDialogFlag" width="500px" class="gg-dialog">

      <div class="title-bar"><h4 class="dialog_title">设备信息</h4></div>
      <div class="info-box">
        <el-row>
          <el-col :span="12"><span class="name">设备名称：</span>
            <div class="grid-content">{{curSelectedItem.device_name}}</div>
          </el-col>
          <el-col :span="12"><span class="name">设备编号：</span>
            <div class="grid-content">{{curSelectedItem.device_sn}}</div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24"><span class="name">安装位置：</span>
            <div class="grid-content">{{curSelectedItem.install_addr}}</div>
          </el-col>
        </el-row>
      </div>

      <div class="title-bar"><h4 class="dialog_title">故障信息</h4></div>
      <div class="info-box">
        <el-row>
          <el-col :span="12"><span class="name">上报人：</span>
            <div class="grid-content">{{curSelectedFault.report_name}}</div>
          </el-col>
          <el-col :span="12"><span class="name">上报时间：</span>
            <div class="grid-content">{{curSelectedFault.update_time}}</div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24"><span class="name">故障：</span>
            <div class="grid-content">{{curSelectedFault.fault}}</div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24"><span class="name">描述：</span>
            <div class="grid-content">{{curSelectedFault.desc}}</div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24"><span class="name">故障照片：</span>
            <div class="grid-content" v-for="item in curSelectedFault.formatUrl">
              <el-image
                style="width: 100px; height: 100px"
                :preview-src-list="curSelectedFault.formatUrl"
                :src="item">
              </el-image>
            </div>
          </el-col>
        </el-row>
      </div>
      <div class="title-bar"><h4 class="dialog_title">维修信息</h4></div>
      <div class="info-box repair-list">
        <div class="repair-item" v-for="repairItem,$index in curSelectedFault.repair_list">
          <el-row>
            <el-col :span="24">第{{$index + 1}}次维修</el-col>
          </el-row>
          <el-row>
            <el-col :span="12"><span class="name">维修人员：</span>
              <div class="grid-content">{{repairItem.repair_name}}</div>
            </el-col>
            <el-col :span="12"><span class="name">维修时间：</span>
              <div class="grid-content">{{repairItem.create_time}}</div>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24"><span class="name">描述：</span>
              <div class="grid-content">{{repairItem.desc}}</div>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24"><span class="name">维修照片：</span>
              <div class="grid-content">
                <el-image style="width: 100px; height: 100px" :src="fitem"
                          :preview-src-list="repairItem.formatUrl" v-for="fitem,$index in repairItem.formatUrl">
                </el-image>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>

    </el-dialog>

    <!--新增维修-->
    <el-dialog title="维修记录" :visible.sync="repairFlag" width="500px" class="gg-dialog">
      <el-form ref="repair_form" :model="repair_form">
        <el-form-item label="设备名称：" label-width='120px' prop="repair_man">
          {{curSelectedItem.device_name}}
        </el-form-item>
        <el-form-item label="设备编号：" label-width='120px' prop="repair_time">
          {{curSelectedItem.device_sn}}
        </el-form-item>
        <el-form-item label="安装位置：" label-width='120px' prop="repair_con">
          {{curSelectedItem.install_addr}}
        </el-form-item>
        <el-form-item label="维修人员：" label-width='120px' prop="repair_man">
          <el-input v-model="repair_form.repair_name"></el-input>
        </el-form-item>
        <el-form-item label="维修时间：" label-width='120px' prop="repair_time">
          <el-date-picker v-model="repair_form.create_time" type="datetime" placeholder="选择日期时间"
                          value-format="yyyy-MM-dd HH:mm:ss" :clearable="false">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="维修描述：" label-width='120px' prop="repair_con">
          <el-input v-model="repair_form.desc"></el-input>
        </el-form-item>
        <!--<el-form-item label="维修详情：" label-width='120px' prop="repair_con">-->
        <!--<el-input v-model="repair_form.repair_con"></el-input>-->
        <!--</el-form-item>-->
        <el-form-item label="维修照片：" label-width='120px' prop="name">
          <el-upload
            action=""
            list-type="picture-card"
            :file-list="repair_form.url"
            :on-change="handleRepairChange"
            :auto-upload="false">
            <i slot="default" class="el-icon-plus"></i>
            <div slot="file" slot-scope="{file}">
              <img class="el-upload-list__item-thumbnail" :src="file.url" alt="">
              <span class="el-upload-list__item-actions">
                    <span class="el-upload-list__item-preview" @click="handleRepairImgPreview(file)">
                      <i class="el-icon-zoom-in"></i>
                    </span>
                    <span v-if="!disabled" class="el-upload-list__item-delete" @click="handleRepairImgRemove(file)">
                      <i class="el-icon-delete"></i>
                    </span>
                  </span>
            </div>
          </el-upload>
        </el-form-item>
        <div class="box_footer clear">
          <el-form-item>
            <el-button type="text" size="small" @click="clear_form('repair_form','repairFlag')">取消</el-button>
            <el-button type="text" size="small" @click="handleRepairSaveClick()">确定</el-button>
          </el-form-item>
        </div>
      </el-form>
    </el-dialog>

    <!--添加故障/编辑故障-->
    <el-dialog :title="repairDialog.title" :visible.sync="operateFaultDialogFlag" width="600px" class="gg-dialog">
      <el-form ref="fault_form" :model="fault_form" label-width="100px">
        <el-form-item>
          <el-col :span="12">
            <el-form-item label="设备名称：" prop="device_name">
              {{curSelectedItem.device_name}}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备编号：" prop="equipment_id">
              {{curSelectedItem.device_sn}}
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item>
          <el-col :span="12">
            <el-form-item label="安装地点：" prop="install_addr">
              {{curSelectedItem.install_addr}}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上报人：" prop="report_name">
              <el-input v-model="fault_form.report_name" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item>
          <el-col :span="24">
            <el-form-item label="故障名称：" prop="fault">
              <el-input v-model="fault_form.fault" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item>
          <el-col :span="24">
            <el-form-item label="上报时间：" prop="create_time">
              <el-date-picker v-model="fault_form.create_time" type="datetime" placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss" :clearable="false">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-form-item>
        <el-form-item label="故障照片：" prop="url">
          <el-upload
            action=""
            list-type="picture-card"
            :file-list="fault_form.url"
            ref="faultUpload"
            :on-change="handleFaultChange"
            :auto-upload="false">
            <i slot="default" class="el-icon-plus"></i>
            <div slot="file" slot-scope="{file}">
              <img class="el-upload-list__item-thumbnail" :src="file.url" alt="">
              <span class="el-upload-list__item-actions">
                    <span class="el-upload-list__item-preview" @click="handleFaultImgPreview(file)">
                      <i class="el-icon-zoom-in"></i>
                    </span>
                    <span v-if="!disabled" class="el-upload-list__item-delete" @click="handleFaultImgRemove(file)">
                      <i class="el-icon-delete"></i>
                    </span>
                  </span>
            </div>
          </el-upload>
        </el-form-item>
        <el-form-item label="描述：" prop="name">
          <el-input v-model="fault_form.desc" clearable></el-input>
        </el-form-item>

        <div class="box_footer clear">
          <el-form-item>
            <el-button type="text" size="small" @click="clear_form('fault_form','operateFaultDialogFlag')">取消
            </el-button>
            <el-button type="text" size="small" @click="handleAddFaultBtn()">确定</el-button>
          </el-form-item>
        </div>
      </el-form>
    </el-dialog>

    <!--预览照片-编辑/新增-->
    <el-dialog :visible.sync="dialogVisible" class="gg-dialog">
      <img width="100%" :src="dialogImageUrl" alt="">
    </el-dialog>

    <!--------------------------------保养记录-------------------------------->
    <!--新增保养-->
    <el-dialog title="保养信息" :visible.sync="maintainFlag" width="500px" class="gg-dialog">
      <el-form ref="maintain_form" :model="maintain_form">
        <el-form-item label="时间：" label-width='120px' prop="maintenance_time">
          <el-date-picker v-model="maintain_form.maintenance_time" type="datetime" placeholder="选择日期时间"
                          value-format="yyyy-MM-dd HH:mm:ss" :clearable="false">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="保养人：" label-width='120px' prop="maintenancer">
          <el-input v-model="maintain_form.maintenancer"></el-input>
        </el-form-item>
        <el-form-item label="保养内容：" label-width='120px' maxlength='10' prop="content">
          <el-input v-model="maintain_form.content"></el-input>
        </el-form-item>
        <div class="box_footer clear">
          <el-form-item>
            <el-button type="text" size="small" @click="clear_form('maintain_form','maintainFlag')">取消</el-button>
            <el-button type="text" size="small" @click="handleMaintainClick('maintain_form')">确定</el-button>
          </el-form-item>
        </div>
      </el-form>
    </el-dialog>


  </div>

</template>

<script>
  import {getLastDay, getNowFormatDate, formatDate} from '@/utils/tools'
  import emptyData from '@/pages/common/empty'
  import QRcode from 'qrcodejs2'

  export default {
    name: 'deviceManagement',
    components: {emptyData},
    created() {
    },
    data: function () {
      return {
        loadLock: false,
        curDeviceStatus: 'edit',//右侧设备信息状态，默认编辑状态；‘add’为新增状态,'inval'为报废状态
        curFaultStatus: 'add',//故障弹框状态 ‘add’为新增；'edit'为编辑
        curSelectedItem: {},//当前选中设备
        curSelectedFault: {},//当前选中故障对象
        dialogImageUrl: '',//预览图片url

        //弹框们的状态
        faultDialogFlag: false,
        dialogVisible: false,
        repairFlag: false,
        operateFaultDialogFlag: false,

        disabled: false,
        active: 'device_info',//当前tab

        //设备tab
        device_form: {
          project_id: '',
          device_type_id: '',
          device_id: 0,
          device_name: '',
          device_sn: '',
          standard: 0,
          manufacturer: '',
          brand: '',
          contact: '',
          type: '',
          price: 0.00,
          unit: '',
          install_time: getNowFormatDate(),
          install_addr: '',
          rated_life: '',
          rest_life: '',
          life_unit: '',
          status: '',
          origin_url: '',
        },
        deviceList: {
          device_sn: '',
          device_name: '',
          type_id: '',
          standard: '',
          //页码
          total_num: 0,
          currentPage: 1,
          size_num: 15,
          tableData: [],
          deviceTypeList: [],
          deviceFile: {//编辑/新增设备照片相关
            files: [],//本地新增图片
            oriFiles: [],//当前设备已经上传的图片
          },
        },
        rest_list: [{name: '年', id: '年'}, {name: '次', id: '次'}],

        //故障tab
        repairDialog: {//添加或编辑故障
          title: '添加故障'
        },
        repair_list: [],
        repairPage: {
          currentPage: 1,
          size: 5,
          total: 0
        },
        fault_form: {
          report_name: "",
          fault: "",
          create_time: getNowFormatDate('hms'),
          equipment_id: "",
          desc: "",
        },
        faultFile: {//编辑/新增设备照片相关
          files: [],//本地新增图片
          oriFiles: [],//当前设备已经上传的图片
        },
        repair_form: {
          repair_name: '',
          desc: '',
          create_time: getNowFormatDate('hms'),
          url: []
        },
        repairFile: {//编辑/新增设备照片相关
          files: [],//本地新增图片
          oriFiles: [],//当前设备已经上传的图片
        },

        //保养tab
        maintain_list: [],
        maintainFlag: false,
        maintain_form: {
          maintenance_time: getNowFormatDate('hms'),
          maintenancer: '',
          content: ''
        },

        //资料tab
        materialList: [],
        materialFile: [],//设备资料文件
      }
    },
    mounted() {
      let $this = this;
      this.getDeviceTypeList().then(function (response) {
        if (response.status === 200) {
          $this.deviceList.deviceTypeList = response.data.data_list;
        }
      })
      this.getDeviceList().then(function (response) {
        if (response.status === 200) {
          $this.renderDeviceList(response).then(function () {
          })
        }
      })
    },
    methods: {
      //tab切换
      handleTabClick(tab, event) {
        let $this = this;

        switch (tab.name) {
          case "device_info":
            this.getDeviceList().then(function (response) {
              if (response.status === 200) {
                $this.renderDeviceList(response).then(function () {
                })
              }
            })
            break;
          case "fault_records":
            //维修列表
            $this.getFaultList().then(function (response) {
              if (response) {
                $this.repair_list = response.data.list;
              }
            })
            break;
          case "maintain_records":
            //保养列表
            $this.getMaintenanceList().then(function (response) {
              if (response.status === 200) {
                $this.maintain_list = response.data ? response.data.data_list.list : "";
              }
            })
            break;
          case "material_info":
            //资料列表
            $this.getMaterialList().then(function (response) {
              if (response.status === 200) {
                $this.materialList = response.data ? response.data.fileList : response.data;
              }
            })
            break;
        }
      },
      //-------------------tab-基本信息--------------------------
      renderDeviceList: function (response, type) {
        return new Promise((resolve, reject) => {
          let $this = this;
          if (type === 'info') {
            $this.device_form = response.data.data_list;
            $this.device_form.url = response.data.data_list.url.length > 0 ? $this.formatImgData(response.data.data_list.url) : [];
            $this.deviceList.deviceFile.oriFiles = $this.device_form.url;//设备已上传图片

            if ($this.device_form.status === '3') {
              $this.curDeviceStatus = 'inval';
            } else {
              $this.curDeviceStatus = 'edit';
            }
            document.getElementById('qr-box').innerHTML = '';
            //二维码
            new QRcode(this.$refs.qrCodeDiv, {
              text: 'http://base.ove-idrip.com',
              width: 180,
              height: 180,
              colorDark: "#333333", //二维码颜色
              colorLight: "#ffffff", //二维码背景色
            })
          } else {
            $this.deviceList.tableData = response.data.data_list.list;

            $this.deviceList.currentPage = parseInt(response.data.cur_page);
            $this.deviceList.size_num = parseInt(response.data.per_page);
            $this.deviceList.total_num = parseInt(response.data.data_list.total_rows);
            $this.device_form = response.data.data_list.info;
            $this.device_form.url = response.data.data_list.info.url.length > 0 ? $this.formatImgData(response.data.data_list.info.url) : [];
            $this.deviceList.deviceFile.oriFiles = $this.device_form.url;//设备已上传图片


            if (response.data.data_list.info.status === '3') {
              $this.curDeviceStatus = 'inval';
            } else {
              $this.curDeviceStatus = 'edit';
            }
            document.getElementById('qr-box').innerHTML = '';
            //二维码
            new QRcode($this.$refs.qrCodeDiv, {
              text: 'http://base.ove-idrip.com',
              width: 180,
              height: 180,
              colorDark: "#333333", //二维码颜色
              colorLight: "#ffffff", //二维码背景色
            })
            //选中第一条设备
            setTimeout(() => {
              $this.$refs.singleTable.setCurrentRow($this.deviceList.tableData[0]);
              $this.curSelectedItem = $this.deviceList.tableData[0];
            }, 10)
          }
          resolve();
        })
      },
      //格式化设备类型
      formatType: function (row) {
        let typeName = '';
        this.deviceList.deviceTypeList.forEach(function (item) {
          if (item.id === row.device_type_id) {
            typeName = item.device_type_name;
          }
        })
        return typeName;
      },
      formatImgData: function (arr) {
        let arrContainer = [];
        let $this = this;
        arr.forEach(function (item) {
          let obj = {};
          obj.url = $this.phpRootUrl + item;
          obj.oriUrl = item;
          arrContainer.push(obj);
        })
        return arrContainer;
      },
      searchDeviceList: function () {
        let $this = this;
        this.getDeviceList().then(function (response) {
          if (response.status === 200) {
            $this.getDeviceList().then(function (response) {
              if (response.status === 200) {
                $this.renderDeviceList(response).then(function () {
                })
              }
            })
          }
        })
      },
      getDeviceTypeList: function () {
        return this.$post('php', "equipment_type/get_list", {});
      },
      getDeviceList: function () {
        return this.$post('php', "equipment/get_list", this.buildDeviceListCondition());
      },
      //设备列表翻页
      handleCurrentChange(val) {
        let $this = this;
        $this.getDeviceList().then(function (response) {
          if (response.status === 200) {
            $this.renderDeviceList(response).then(function () {
            })
          }
        })
      },
      handleDeviceImgPreview: function (file) {
        this.dialogImageUrl = file.url;
        this.dialogVisible = true;
      },
      //上传设备照片
      handleDeviceChange: function (files) {
        this.deviceList.deviceFile.files.push(files);
      },
      //设备照片删除
      handleDeviceImgRemove: function (files) {
        let $this = this;
        //本地新增删除
        if (files.size && files.size > 0 && files.oriUrl !== '') {
          $this.deviceList.deviceFile.files.forEach(function (item, i) {
            if (files.uid === item.uid) {
              $this.deviceList.deviceFile.files.splice(i, 1);
            }
          });
        } else {//删除已经上传的文件
          $this.deviceList.deviceFile.oriFiles.forEach(function (item, i) {
            if (files.uid === item.uid) {
              $this.deviceList.deviceFile.oriFiles.splice(i, 1);
            }
          });
        }

        // 实现缩略图模板时删除文件
        let fileList = this.$refs.deviceUpload.uploadFiles;
        let index = fileList.findIndex(fileItem => {
          return fileItem.uid === files.uid;
        })
        fileList.splice(index, 1);
      },
      downloadTemplate: function () {
        let a = document.createElement('a');
        a.setAttribute('href', this.phpRootUrl + 'equipment/output_device_info_model');
        a.setAttribute('download', "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
      },
      //批量添加设备
      handleBatchAddDevice: function (files) {
        let $this = this, param = {};
        let form = new FormData();
        form.append('device_list', files.file);
        return this.$ajax.post(this.phpRootUrl + "equipment/input_device_info_list", form, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          $this.loadLock = false;
          if (response.status === 200) {
            $this.$message.success(response.msg);
            $this.getDeviceList().then(function (response) {
              if (response.status === 200) {
                $this.renderDeviceList(response).then(function () {
                })
              }
            })
          } else {
            $this.$message.error(response.msg);
          }
        }, err => {
          $this.loadLock = false;
        });
      },
      buildDeviceListCondition: function () {
        let obj = {};
        obj.device_sn = this.deviceList.device_sn;
        obj.device_name = this.deviceList.device_name;
        obj.device_type_id = this.deviceList.type_id;
        obj.standard = this.deviceList.standard;
        obj.cur_page = this.deviceList.currentPage;
        obj.per_page = this.deviceList.size_num;
        return obj;
      },
      handlePictureCardPreview(file) {
        this.dialogImageUrl = file.url;
        this.dialogVisible = true;
      },
      saveDeviceItem: function () {
        let $this = this;
        //判断类型和名称是否为空
        if (!this.device_form.device_type_id) {
          this.$message({
            message: '请输入设备类型',
            type: 'warning'
          });
          return false;
        }
        if (!this.device_form.device_name) {
          this.$message({
            message: '请输入设备名称',
            type: 'warning'
          });
          return false;
        }


        if (this.curDeviceStatus === 'add') {
          return this.$ajax.post(this.phpRootUrl + "equipment/add", this.buildDeviceItemCondition(), {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
            if (response.status === 200) {
              //选中刚添加的
              $this.$message({
                message: response.msg,
                type: 'success'
              });
              $this.getDeviceList().then(function (response) {
                if (response.status === 200) {
                  $this.renderDeviceList(response).then(function () {
                  })
                }
              })
            }
          });
        } else {
          return this.$ajax.post(this.phpRootUrl + "equipment/edit", this.buildDeviceItemCondition(), {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
            if (response.status === 200) {
              $this.$message({
                message: response.msg,
                type: 'success'
              });
            } else {
              $this.$message.error(response.msg);
            }
          });
        }
      },
      invalidatedDevice: function () {
        let $this = this;
        var obj = {};
        obj.id = $this.curSelectedItem.id;
        obj.device_name = $this.curSelectedItem.device_name;
        obj.status = 3;
        this.$confirm('确认将该设备报废吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          return $this.$post('php', "equipment/edit", obj).then(function (response) {
            if (response.status === 200) {
              $this.curDeviceStatus === 'inval';
              $this.getDeviceList().then(function (response) {
                if (response.status === 200) {
                  $this.renderDeviceList(response).then(function () {
                  })
                }
              })
              $this.$message({
                message: response.msg,
                type: 'success'
              });

            } else {
              $this.$message.error(response.msg);
            }
          });
        }).catch(() => {

        });


      },
      editItem(row) {
        let $this = this;
        this.curSelectedItem = row;
        $this.active = 'device_info';
        this.deviceList.deviceFile.oriFiles=[];
        this.deviceList.deviceFile.files=[];
        return this.$post('php', "equipment/get_info", {id: row.id}).then(function (response) {
          if (response.status === 200) {
            $this.renderDeviceList(response, 'info').then(function () {
            })
          }
        });
      },
      addItem() {
        this.clear_form('device_form');

        //当前为添加状态 所有属性都置为初始状态
        this.device_form = {};
        this.device_form.install_time = getNowFormatDate();
        this.curSelectedItem = {};
        this.curSelectedFault = {};
        this.curDeviceStatus = 'add';
        this.active = 'device_info';
        this.$refs.singleTable.setCurrentRow({});
      },
      buildDeviceItemCondition: function () {
        let obj = new FormData(), newFile = [];

        for (let item in this.device_form) {
          if (item !== 'url' && item !== 'file_url') {
            obj.append(item, this.device_form[item]?this.device_form[item]:'');
          }
        }

        //处理新增图片
        this.deviceList.deviceFile.files.forEach(function (item, i) {
          obj.append('url[' + [i] + ']', item.raw);
        });
        //处理照片；添加照片时url:[file[],file[]];编辑照片时：url:[file[],file[]]，origin_url:'1.jpg','2.png'-删除得图片链接
        if (this.curDeviceStatus === 'edit' && this.deviceList.deviceFile.oriFiles.length > 0) {
          let arr = [];
          this.deviceList.deviceFile.oriFiles.forEach(function (item, i) {
            arr.push(item.oriUrl);
          })
          obj.append('origin_url', arr.join(','));
        }

        return obj;
      },

      //--------------------------故障列表------------------------------------------
      getFaultList: function () {
        return this.$post('php', "Equipment_repair/get_list", {equipment_id: this.curSelectedItem.id});
      },
      //故障详情查看
      getRepairInfoById: function (id) {
        let $this = this;
        this.$post('php', "Equipment_repair/get_fualt_info", {fault_id: id}).then(function (response) {
          if (response.status === 200) {
            $this.fault_form = response.data[0];
            $this.fault_form.url = response.data[0].url&&response.data[0].url.length > 0 ? $this.formatImgData(response.data[0].url) : [];
            $this.faultFile.oriFiles = $this.fault_form.url;//设备已上传图片
          }
        })
      },
      //查看故障及维修记录
      getFaultInfoById: function (id) {
        let $this = this;
        this.$post('php', "Equipment_repair/get_records", {fault_id: id}).then(function (response) {
          if (response.status === 200) {
            $this.curSelectedFault = response.data;
            //处理故障url
            if ($this.curSelectedFault.url.length > 0) {
              let arr = [];
              $this.curSelectedFault.url.forEach(function (item, i) {
                arr.push($this.phpRootUrl + item);
              })
              $this.curSelectedFault.formatUrl = arr;
            }

            //处理每条维修照片url
            $this.curSelectedFault.repair_list.forEach(function (ritem) {
              if (ritem.url.length > 0) {
                let arr = [];
                ritem.url.forEach(function (item, i) {
                  arr.push($this.phpRootUrl + item);
                })
                ritem.formatUrl = arr;
              }
            })
          }
        })
      },
      addFault: function () {
        let $this = this;
        let obj = new FormData();
        for (let item in this.fault_form) {
          if (item !== 'url' && item !== 'file_url') {
            obj.append(item, this.fault_form[item]);
          }

        }
        //处理新增图片
        this.faultFile.files.forEach(function (item, i) {
          obj.append('url[' + [i] + ']', item.raw);
        });

        obj.append('equipment_id', $this.curSelectedItem.id);
        this.$ajax.post(this.phpRootUrl + "Equipment_repair/add_fault", obj, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          if (response.status === 200) {
            $this.$message({
              message: response.msg,
              type: 'success'
            });
            $this.operateFaultDialogFlag = false;
            $this.clear_form('fault_form');
            $this.getFaultList().then(function (response) {
              if (response) {
                $this.repair_list = response.data.list;
              }
            })
          } else {
            $this.$message.error(response.msg);
          }
        })
      },
      updateFault: function () {
        let $this = this;
        let obj = new FormData();
        obj.append('create_time', $this.fault_form.create_time);
        obj.append('desc', $this.fault_form.desc);
        obj.append('fault_id', $this.fault_form.id);
        obj.append('fault', $this.fault_form.fault);
        obj.append('report_name', $this.fault_form.report_name);
        //处理新增图片
        this.faultFile.files.forEach(function (item, i) {
          obj.append('url[' + [i] + ']', item.raw);
        });
        //处理照片；添加照片时url:[file[],file[]];编辑照片时：url:[file[],file[]]，origin_url:'1.jpg','2.png'-删除得图片链接
        if (this.curFaultStatus === 'edit' && this.faultFile.oriFiles.length > 0) {
          let arr = [];
          this.faultFile.oriFiles.forEach(function (item, i) {
            arr.push(item.oriUrl);
          })
          obj.append('origin_url', arr.join(','));
        }
        this.$ajax.post(this.phpRootUrl + "Equipment_repair/update", obj, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          if (response.status === 200) {
            $this.$message({
              message: response.msg,
              type: 'success'
            });
            $this.operateFaultDialogFlag = false;
            $this.clear_form('fault_form');
            $this.getFaultList().then(function (response) {
              if (response) {
                $this.repair_list = response.data.list;
              }
            })
          } else {
            $this.$message.error(response.msg);
          }
        })
      },
      addRepair: function () {
        let $this = this;

        let obj = new FormData();
        obj.append('fault_id', this.curSelectedFault.id);
        obj.append('repair_name', $this.repair_form.repair_name);
        obj.append('create_time', $this.repair_form.create_time);
        obj.append('desc', $this.repair_form.desc);
        //处理新增图片
        this.repairFile.files.forEach(function (item, i) {
          obj.append('url[' + [i] + ']', item.raw);
        });
        //处理照片；添加照片时url:[file[],file[]];编辑照片时：url:[file[],file[]]，origin_url:'1.jpg','2.png'-删除得图片链接
        if (this.repairFile.oriFiles.length > 0) {
          let arr = [];
          this.repairFile.oriFiles.forEach(function (item, i) {
            arr.push(item.oriUrl);
          })
          obj.append('origin_url', arr.join(','));
        }

        this.$ajax.post(this.phpRootUrl + "Equipment_repair/add_repair_record", obj, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          if (response.status === 200) {
            $this.$message({
              message: response.msg,
              type: 'success'
            });
            $this.repairFlag = false;
            $this.getFaultList().then(function (response) {
              if (response) {
                $this.repair_list = response.data.list;
              }
            })
          } else {
            $this.$message.error(response.msg);
          }
        })
      },
      //故障照片删除
      handleFaultImgRemove: function (files) {
        let $this = this;
        //本地新增删除
        if (files.size && files.size > 0) {
          $this.faultFile.files.forEach(function (item, i) {
            if (files.uid === item.uid) {
              $this.faultFile.files.splice(i, 1);
            }
          });
        } else {//删除已经上传的文件
          $this.faultFile.oriFiles.forEach(function (item, i) {
            if (files.uid === item.uid) {
              $this.faultFile.oriFiles.splice(i, 1);
            }
          });
        }

        // 实现缩略图模板时删除文件
        let fileList = this.$refs.faultUpload.uploadFiles;
        let index = fileList.findIndex(fileItem => {
          return fileItem.uid === files.uid;
        })
        fileList.splice(index, 1);
      },
      //维修照片删除
      handleRepairImgRemove: function (files) {
        let fileList, $this = this;
        //本地新增删除
        if (files.size && files.size > 0) {
          $this.repairFile.files.forEach(function (item, i) {
            if (files.uid === item.uid) {
              $this.repairFile.files.splice(i, 1);
            }
          });
        } else {//删除已经上传的文件
          $this.repairFile.oriFiles.forEach(function (item, i) {
            if (files.uid === item.uid) {
              $this.repairFile.oriFiles.splice(i, 1);
            }
          });
        }
      },
      //添加故障/编辑故障弹框
      openRepairDialog: function (type, cur) {
        this.curFaultStatus = type;
        this.fault_form = {};
        this.fault_form.create_time = getNowFormatDate('hms');
        this.fault_form.url=[];
        this.faultFile.files = [];
        this.faultFile.oriFiles = [];
        if (type === 'add') {
          this.repairDialog.title = '添加故障';

        } else {
          this.repairDialog.title = '编辑故障';
          //回显
          this.getRepairInfoById(cur.id);
        }
        this.operateFaultDialogFlag = true;
      },
      openAddRepairDialog: function (curFault) {
        this.curSelectedFault = curFault;
        this.repairFlag = true;
        this.repair_form = {};
        this.repair_form.repair_name = '';
        this.repair_form.desc = '';
        this.repair_form.url=[];
        this.repair_form.create_time = getNowFormatDate('hms');
//        this.repair_form.url = [];
        this.repairFile.files = [];
        this.repairFile.oriFiles = [];
      },
      openFaultInfo: function (cur) {
        this.faultDialogFlag = true;
        this.getFaultInfoById(cur.id);
      },
      //添加/编辑故障 确认
      handleAddFaultBtn: function () {
        if (this.curFaultStatus === 'add') {
          this.addFault();
        } else {
          this.updateFault();
        }
      },
      handleRepairSaveClick: function () {
        this.addRepair();
      },
      handleRepairCurrentChange: function () {

      },
      //添加/编辑故障 上传图片
      handleFaultChange: function (files) {
        this.faultFile.files.push(files);
      },
      //添加维修 上传图片
      handleRepairChange: function (files) {
        this.repairFile.files.push(files);
      },
      handleFaultImgPreview: function (file) {
        this.dialogImageUrl = file.url;
        this.dialogVisible = true;
      },
      handleRepairImgPreview: function (file) {
        this.dialogImageUrl = file.url;
        this.dialogVisible = true;
      },


      //--------------------------保养记录------------------------------------------
      getMaintenanceList: function () {
        return this.$post('php', "Equipment_maintenance/get_list", {equipment_id: this.curSelectedItem.id});
      },
      addMaintain: function () {
        let $this = this;
        let obj = {};
        obj = $this.maintain_form;
        obj.equipment_id = this.curSelectedItem.id;
        this.$post('php', "Equipment_maintenance/add", obj).then(function (response) {
          if (response.status === 200) {
            $this.$message({
              message: response.msg,
              type: 'success'
            });
            $this.maintainFlag = false;
            //保养列表
            $this.getMaintenanceList().then(function (response) {
              if (response.status === 200) {
                $this.maintain_list = response.data ? response.data.data_list.list : "";
              }
            })
          } else {
            $this.$message.error(response.msg);
          }
        })
      },
      handleMaintainAddBtn: function () {
        this.maintainFlag = true;
        this.maintain_form = {};
        this.maintain_form.maintenance_time = getNowFormatDate('hms');
      },
      handleMaintainClick: function () {
        //判断保养人和保养内容是否为空
        if (!this.maintain_form.maintenancer) {
          this.$message({
            message: '请输入保养人',
            type: 'warning'
          });
          return false;
        }
        if (!this.maintain_form.content) {
          this.$message({
            message: '请输入保养内容',
            type: 'warning'
          });
          return false;
        }
        this.maintainFlag = true;
        this.addMaintain();
      },

      //---------------------------设备资料------------------------------------------------
      getMaterialList: function () {
        return this.$post('php', "Equipment_repair/get_materials", {equipment_id: this.curSelectedItem.id});
      },
      handleFileChange: function (files) {
        //调用接口
        let $this = this, param = {};
        let form = new FormData();
        form.append('url', files.file);
        form.append('equipment_id', this.curSelectedItem.id)
        return this.$ajax.post(this.phpRootUrl + "Equipment_repair/upload_one", form, {headers: {'Content-Type': 'multipart/form-data'}}).then(function (response) {
          $this.loadLock = false;
          if (response.status === 200) {
            $this.$message.success(response.msg);
            //资料列表
            $this.getMaterialList().then(function (response) {
              if (response) {
                $this.materialList = response.data ? response.data.fileList : response.data;
              }
            })
          } else {
            $this.$message.error(response.msg);
          }
        }, err => {
          $this.loadLock = false;
        });
        //this.deviceList.deviceFileList.fileList = files.slice(-1);
      },
      delMaterial: function (cur) {
        let $this = this;
        let obj = {};
        obj.file_url = cur.url;
        obj.equipment_id = this.curSelectedItem.id;

        $this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          $this.$post('php', "Equipment_repair/delete_one", obj).then(function (response) {
            if (response.status === 200) {
              $this.$message({
                message: response.msg,
                type: 'success'
              });
              //资料列表
              $this.getMaterialList().then(function (response) {
                if (response) {
                  $this.materialList = response.data ? response.data.fileList : response.data;
                }
              })
            } else {
              $this.$message.error(response.msg);
            }
          })
        }).catch(() => {

        });
      },

      downloadFiles: function (name) {
        let a = document.createElement('a');
        a.setAttribute('href', this.phpRootUrl + name);
        a.setAttribute('download', "");
        //以下代码为下载此图片功能
        document.body.appendChild(a);
        a.click();
        a.remove();
      },

      clear_form(form_name, flag_name) {
        this.$refs[form_name].resetFields();
        this[flag_name] = false;
      }
    }
  }
</script>

<style scoped lang="scss">
  .device_menage_wrap {
    width: 100%;

    /deep/ .el-tabs__header{
      margin-bottom: 4px;
    }
    .select_wrap {
      width: 100%;
      padding: $box-inner-gap;
      height: 32px;
      line-height: 32px;
      background: $stable;
      .select_name {
        color: $light;
        font-size: 14px;
        width: 72px;
        text-align: right;
        margin-left: 10px;
      }
      .el-input {
        width: 215px;
        margin-right: 20px;
      }
      .btn {
        margin-left: 25px;
      }

    }
    .table_wrap {
      width: 40%;
      padding: $box-inner-gap;
      background: $stable;
      margin-right: $box-outer-gap;
      margin-top: $box-outer-gap;
      .title {
        color: $light;
        width: 100%;
        font-size: 16px;
        margin-bottom: 15px;
      }
      .el-table__body-wrapper {
        background: $stable;
      }
      .connect_line {
        color: #ddd;
      }
    }
    .right_wrap {
      width: 59%;
      background: $stable;
      padding: $box-inner-gap;
      margin-top: $box-outer-gap;
      .device_table {
        width: 100%;
        margin-top: 10px;
        tr {
          border-top: 1px solid $positive;
          border-left: 1px solid $positive;
          th, td {
            border-right: 1px solid $positive;
            border-bottom: 1px solid $positive;
            height: 40px;
            color: $light;
            font-size: 15px;
            text-align: center;
            &.item_name {
              width: 12%;
            }
            &.item_val {
              text-align: left;
              width: 30%;
              padding-left: 1%;
              .el-input {
                width: 90%;
                margin-right: 5px;
              }
              .el-select {
                width: 90%;
              }

            }
          }
        }

        #qr-box {
          padding: 10px;
          background-color: #fff;
        }
      }

      .material-warp {
        .material-list {
          padding-left: 0;
          margin-top: 30px;
          .material-item {
            color: $light;
          }
        }
      }

      .device_info_img_bar {
        color: $light;
        margin-top: 5px;
        span {
          font-size: 15px;
        }

        div {
          display: inline-block;
        }
      }
      .operate_wrap {
        margin-top: $box-inner-gap;
        text-align: center;
      }
      .list_wrap {
        li {
          color: $light;
          margin: 8px 0;
          font-size: 14px;
        }
      }
      .add_btn {
        margin: 20px auto;
        display: block;
        width: 120px;
        letter-spacing: 2px;
      }
    }

    .detail_name, .detail_con {
      color: $light;
    }
    .el-table--striped .el-table__body tr.el-table__row--striped td, .el-table {
      background: none;
    }
    .title-bar {
      border-bottom: 1px solid $bg;
      height: 32px;
      .dialog_title {
        color: $light;
        font-weight: normal;
        letter-spacing: 2px;
        margin-top: 0;
        line-height: 30px;
        width: 70px;
        border-bottom: 2px solid $positive-fa;
      }
    }

    .info-box {
      margin: 20px 0;
      color: $light;
      .el-row {
        padding-top: 5px;

        .el-col {
          line-height: 26px;

          .name {
            display: inline-block;
            width: 70px;
            text-align: right;
          }

          .grid-content {
            display: inline-block;
            padding: 3px;
            /*border: 1px solid #333;*/
          }
        }
      }
      &.repair-list {
        height: 300px;
        overflow-y: auto;

        .repair-item {
          border-bottom: 1px dotted #333;
          padding-bottom: 5px;
        }
      }
    }

    .el-form {
      .el-input {
        width: 90%;
      }
      .box_footer {
        width: 95%;
        text-align: right;
      }
    }
  }

</style>
