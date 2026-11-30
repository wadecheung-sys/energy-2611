<!-- 设备档案 -->
<template>
    <div class="deviceFile" v-loading="loadLock"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)">
        <el-row :gutter="100" class="deviceTitle">
            <el-col :span="6">
                <i class="blueRod"></i>
                <span class="primaryTitle">设备档案</span>
            </el-col>
        </el-row>
        <el-divider></el-divider>
        <el-row>
          <el-tabs class="tabWrap" v-model="activeName" @tab-click="handleClick">
              <el-tab-pane label="基础信息" name="基础信息">
              <el-divider></el-divider>
                <!-- moduleCategory模块状态：查看编辑增加 currentRow：点击的哪行 -->
                  <BasicInformation :moduleCategory='moduleCategory' :currentRow='currentRow'></BasicInformation>
              </el-tab-pane>
              <el-tab-pane label="组成元件" name="组成元件">
              <el-divider></el-divider>
                  <p class="subTitle">组成元件列表</p>
                  <el-button v-if="moduleCategory !== 'look'" class="subBtn" @click="addComponents" type="primary">新增</el-button>
                  <el-table
                    :data="componentsArr"
                    border
                    max-height="560"
                    style="width: 98%">
                    <el-table-column
                      prop="group_name"
                      label="元件类型"
                      width="180">
                    </el-table-column>
                    <el-table-column
                      prop="name"
                      label="元件名称"
                      width="180">
                    </el-table-column>
                    <el-table-column
                      prop="model"
                      label="规格型号">
                    </el-table-column>
                    <el-table-column
                      prop="brand"
                      label="品牌">
                    </el-table-column>
                    <el-table-column
                      prop="life"
                      label="使用年限">
                    </el-table-column>
                    <el-table-column
                      v-if="moduleCategory !== 'look'"
                      width="143"
                      label="操作">
                      <template slot-scope="scope">
                        <el-link @click.native.prevent="componentsLookClick(scope.row)" type="primary">查看</el-link>
                        <el-link @click.native.prevent="componentsCompileClick(scope.row)" type="primary">编辑</el-link>
                        <el-link @click.native.prevent="revocation(scope.row.component_id)" type="danger">删除</el-link>
                      </template>
                    </el-table-column>
                  </el-table>
                <el-pagination
                  background
                  layout="prev, pager, next"
                  :page-size='pagenation.pageSize'
                  :current-page.sync='pagenation.currentPage'
                  @current-change='setPageInfo'
                  :total="pagenation.total">
                </el-pagination>
              </el-tab-pane>
              <el-tab-pane label="技术参数" name="技术参数">
                  <el-divider></el-divider>
                  <p class="subTitle">技术参数列表</p>
                  <el-button v-if="moduleCategory !== 'look'" class="subBtn" @click="addArgument" type="primary">新增</el-button>
                  <el-table
                    :data="scienceArgumentArr"
                    border
                    max-height="560"
                    style="width: 98%">
                    <el-table-column
                      prop="group_name"
                      label="参数类型">
                    </el-table-column>
                    <el-table-column
                      prop="name"
                      label="参数名称">
                    </el-table-column>
                    <el-table-column
                      prop="value"
                      label="参数描述">
                    </el-table-column>
                    <el-table-column
                      v-if="moduleCategory !== 'look'"
                      width="110px"
                      prop="address"
                      label="操作">
                      <template slot-scope="scope">
                        <el-link @click.native.prevent="argumentCompileClick(scope.row)" type="primary">编辑</el-link>
                        <el-link @click.native.prevent="revocation(scope.row.id)" type="danger">删除</el-link>
                      </template>
                    </el-table-column>
                  </el-table>
                <el-pagination
                  background
                  layout="prev, pager, next"
                  :page-size='pagenation.pageSize'
                  :current-page.sync='pagenation.currentPage'
                  @current-change='setPageInfo'
                  :total="pagenation.total">
                </el-pagination>
              </el-tab-pane>
              <el-tab-pane label="维保记录" name="维保记录">
                  <el-divider></el-divider>
                <div class="block">
                  <el-date-picker
                    type="date"
                    v-model="dateStart"
                    @change='dateChange'
                    value-format='yyyy-MM-dd'
                    placeholder="开始日期">
                  </el-date-picker>
                  <span>至</span>
                  <el-date-picker
                    type="date"
                    v-model="dateOver"
                    @change='dateChange'
                    value-format='yyyy-MM-dd'
                    placeholder="结束日期">
                  </el-date-picker>
                </div>
                <div>
                  <el-row class="maintenanceTop" :gutter="100">
                    <el-col v-for="(item,index) in maintenanceStatus" :key="index" :span="6" :offset='1'><div>
                        {{item.maintenance_type_name}}{{item.count}}次
                      </div></el-col>
                  </el-row>
                </div>
                <div>
                  <el-table
                    :data="maintenanceTableData"
                    border
                    max-height="500"
                    style="width: 98%">
                    <el-table-column
                      prop="maintenance_type_name"
                      label="类型">
                    </el-table-column>
                    <el-table-column
                      prop="create_time"
                      label="时间">
                    </el-table-column>
                    <el-table-column
                      prop="user_name"
                      label="执行人">
                    </el-table-column>
                    <el-table-column
                      prop="desc"
                      label="执行内容">
                    </el-table-column>
                    <el-table-column
                      v-if="moduleCategory !== 'look'"
                      prop="address"
                      width="100"
                      label="操作">
                      <template slot-scope="scope">
                        <el-link @click="maintainRecord(scope.row)" type="primary">查看详情</el-link>
                      </template>
                    </el-table-column>
                  </el-table>
                  <el-pagination
                    background
                    layout="prev, pager, next"
                    :page-size='pagenation.pageSize'
                    :current-page.sync='pagenation.currentPage'
                    @current-change='setPageInfo'
                    :total="pagenation.total">
                  </el-pagination>
                </div>
                <el-dialog
                title="故障详情"
                class="detail-dialog"
                :visible.sync="maintainDetailDialog">
                <div class="dialog-content">
                    <!-- 维修工单详情 -->
                    <div v-if="maintenance_type === 1" class="dialog-each">
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <span class="light-span">维修单编号：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.repair_number : ''}}</span>
                        </el-col>
                        <el-col :span="8">
                          <span class="light-span">维修人：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.repair_user : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <span class="light-span">派工时间：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.assign_time : ''}}</span>
                        </el-col>
                        <el-col :span="10">
                          <span class="light-span">维修完成时间：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.repair_time : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <hr class="detail-hr"/>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <el-divider direction="vertical"></el-divider>
                          <span class="light-span">故障设备</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-table
                          border
                          :data="maintainDeviceData"
                          tooltip-effect="dark"
                          style="width: 100%"
                          max-height="500">
                          <el-table-column
                            prop="device_number"
                            key="device_number"
                            label="设备编号">
                          </el-table-column>
                          <el-table-column
                            prop="device_name"
                            key="device_name"
                            label="设备名称">
                          </el-table-column>
                          <el-table-column
                            prop="device_model"
                            key="device_model"
                            label="规格型号">
                          </el-table-column>
                          <el-table-column
                            prop="install_position"
                            key="install_position"
                            label="设备位置">
                          </el-table-column>
                        </el-table>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <el-divider direction="vertical"></el-divider>
                          <span class="light-span">故障描述</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="6">
                          <span class="light-span">紧急程度：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.urgency : ''}}</span>
                        </el-col>
                        <el-col :span="6">
                          <span class="light-span">报修人：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.report_user : ''}}</span>
                        </el-col>
                        <el-col :span="12">
                          <span class="light-span">报修时间：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.report_time : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="24">
                          <span class="light-span">{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.mal_describe : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-image
                          class="detail-image"
                          v-for="(item, i) in maintainDetailData.repairDetail ? maintainDetailData.repairDetail.mal_url : []"
                          :preview-src-list="maintainDetailData.repairDetail.mal_url"
                          :src="item">
                        </el-image>
                      </el-row>
                      <el-row class="detail-row">
                        <hr class="detail-hr"/>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <el-divider direction="vertical"></el-divider>
                          <span class="light-span">维修完成记录</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <span class="light-span">维修人：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.repair_user : ''}}</span>
                        </el-col>
                        <el-col :span="10">
                          <span class="light-span">维修完成时间：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.repair_time : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="24">
                          <span class="light-span">维修完成情况：{{maintainDetailData.repairDetail ? maintainDetailData.repairDetail.repair_describe : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-image
                          class="detail-image"
                          v-for="(item, i) in maintainDetailData.repairDetail ? maintainDetailData.repairDetail.repair_url : []"
                          :preview-src-list="maintainDetailData.repairDetail.repair_url"
                          :src="item">
                        </el-image>
                      </el-row>
                      <el-row v-if="maintainDetailData.repairDetail.length > 0" class="detail-row">
                        <el-col :span="6">
                          <span class="light-span">备件使用情况：</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row" v-for="item in maintainDetailData.repairDetail ? maintainDetailData.repairDetail.sparepartsRecord : []">
                        <el-col :span="8">
                          <span class="light-span">备件名称：{{item.spareparts_name + '(' +item.spareparts_number + ')'}}</span>
                        </el-col>
                        <el-col :span="8">
                          <span class="light-span">数量：{{item.use_amount}}</span>
                        </el-col>
                      </el-row>
                    </div>
                    <!-- 维保工单详情 -->
                    <div v-if="maintenance_type === 2" class="dialog-each">
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <span class="light-span">维保工单编号：{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.record_number : ''}}</span>
                        </el-col>
                        <el-col :span="8">
                          <span class="light-span">维保计划名称：{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.task_name : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="7">
                          <span class="light-span">保养人：{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.user_name : ''}}</span>
                        </el-col>
                        <el-col :span="8">
                          <span class="light-span">计划维保日期：{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.plan_start_time : ''}}</span>
                        </el-col>
                        <el-col :span="9">
                          <span class="light-span">实际完成时间：{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.complete_time : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <hr class="detail-hr"/>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <el-divider direction="vertical"></el-divider>
                          <span class="light-span">任务内容</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <span class="light-span">维保设备</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-table
                          ref="recordDetail"
                          border
                          :data="maintainDeviceData"
                          tooltip-effect="dark"
                          style="width: 100%"
                          max-height="500">
                          <el-table-column
                            prop="device_number"
                            key="device_number"
                            label="设备编号">
                          </el-table-column>
                          <el-table-column
                            prop="device_name"
                            key="device_name"
                            label="设备名称">
                          </el-table-column>
                          <el-table-column
                            prop="device_model"
                            key="device_model"
                            label="规格型号">
                          </el-table-column>
                          <el-table-column
                            prop="install_position"
                            key="install_position"
                            label="设备位置">
                          </el-table-column>
                        </el-table>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="24">
                          <span class="light-span">维保内容：{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.operation_content : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <span class="light-span">维保周期：{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.maintain_intervals : ''}}</span>
                        </el-col>
                        <el-col :span="8">
                          <span class="light-span">任务用时：{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.task_work : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-image
                          class="detail-image"
                          v-for="(item, i) in maintainDetailData.recordDetail ? maintainDetailData.recordDetail.mal_url : []"
                          :preview-src-list="maintainDetailData.recordDetail.mal_url"
                          :src="item">
                        </el-image>
                      </el-row>
                      <el-row class="detail-row">
                        <hr class="detail-hr"/>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <el-divider direction="vertical"></el-divider>
                          <span class="light-span">任务完成记录</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="24">
                          <span class="light-span">{{maintainDetailData.recordDetail ? maintainDetailData.recordDetail.complete_describe : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-image
                          class="detail-image"
                          v-for="(item, i) in maintainDetailData.recordDetail ? maintainDetailData.recordDetail.complete_url : []"
                          :preview-src-list="maintainDetailData.recordDetail.complete_url"
                          :src="item">
                        </el-image>
                      </el-row>
                      <el-row v-if="maintainDetailData.recordDetail.length > 0" class="detail-row">
                        <el-col :span="6">
                          <span class="light-span">备件使用情况：</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row" v-for="item in maintainDetailData.recordDetail ? maintainDetailData.recordDetail.sparepartsRecord : []">
                        <el-col :span="8">
                          <span class="light-span">备件名称：{{item.spareparts_name + '(' +item.spareparts_number + ')'}}</span>
                        </el-col>
                        <el-col :span="8">
                          <span class="light-span">数量：{{item.use_amount}}</span>
                        </el-col>
                      </el-row>
                    </div>
                    <!-- 故障详情 -->
                    <div v-if="maintenance_type === 3" class="dialog-each">
                      <el-row class="detail-row">
                        <el-col :span="12">
                          <span class="light-span">保修单编号：{{maintainDetailData.malfunction_number ? maintainDetailData.malfunction_number : ''}}</span>
                        </el-col>
                        <el-col :span="8">
                          <span class="light-span">报修人：{{maintainDetailData.repair_user ? maintainDetailData.repair_user : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="12">
                          <span class="light-span">报修时间：{{maintainDetailData.report_time ? maintainDetailData.report_time : ''}}</span>
                        </el-col>
                        <el-col :span="8">
                          <span class="light-span">任务状态：{{maintainDetailData.status_name ? maintainDetailData.status_name : ''}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <hr class="detail-hr"/>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <el-divider direction="vertical"></el-divider>
                          <span class="light-span">故障设备</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-table
                          ref="recordDetail"
                          border
                          :data="maintainDeviceData"
                          tooltip-effect="dark"
                          style="width: 100%"
                          max-height="500">
                          <el-table-column
                            prop="device_number"
                            key="device_number"
                            label="设备编号">
                          </el-table-column>
                          <el-table-column
                            prop="device_name"
                            key="device_name"
                            label="设备名称">
                          </el-table-column>
                          <el-table-column
                            prop="device_model"
                            key="device_model"
                            label="规格型号">
                          </el-table-column>
                          <el-table-column
                            prop="install_position"
                            key="install_position"
                            label="设备位置">
                          </el-table-column>
                        </el-table>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="8">
                          <el-divider direction="vertical"></el-divider>
                          <span class="light-span">故障描述</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="6">
                          <span class="light-span">紧急程度：{{maintainDetailData.urgency}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="24">
                          <span class="light-span">故障内容：{{maintainDetailData.mal_describe}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="24">
                          <el-image
                            class="detail-image"
                            v-for="(item, i) in maintainDetailData.mal_url"
                            :preview-src-list="maintainDetailData.mal_url"
                            :src="item">
                          </el-image>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row">
                        <hr class="detail-hr"/>
                      </el-row>
                      <el-row class="detail-row">
                        <el-col :span="6">
                          <span class="light-span">是否转维修：{{maintainDetailData.is_repair}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row" v-if="maintainDetailData.is_repair === '否'">
                        <el-col :span="4">
                          <el-divider direction="vertical"></el-divider>
                          <span class="light-span">维修描述</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row" v-if="maintainDetailData.is_repair === '否'">
                        <el-col :span="24">
                          <span class="light-span">维修内容：{{maintainDetailData.repair_describe}}</span>
                        </el-col>
                      </el-row>
                      <el-row class="detail-row" v-if="maintainDetailData.is_repair === '否'">
                        <el-col :span="24">
                          <el-image
                            class="detail-image"
                            v-for="(item, i) in maintainDetailData.repair_url"
                            :preview-src-list="maintainDetailData.repair_url"
                            :src="item">
                          </el-image>
                        </el-col>
                      </el-row>
                    </div>
                </div>
                <span slot="footer" class="dialog-footer">
                    <el-button type="primary" @click="maintainDetailDialog = false">关 闭</el-button>
                </span>
                </el-dialog>
              </el-tab-pane>
              <el-tab-pane label="保养清单" name="保养清单">
                  <el-divider></el-divider>
                  <p class="subTitle">保养清单</p>
                  <el-button v-if="moduleCategory !== 'look'" class="subBtn" @click="maintainAdd" type="primary">新增</el-button>
                  <el-table
                    :data="maintainTableData"
                    border
                    max-height="560"
                    style="width: 98%">
                    <el-table-column
                      prop="maintain_parts"
                      label="保养部位">
                    </el-table-column>
                    <el-table-column
                      prop="operation_content"
                      label="保养内容">
                    </el-table-column>
                    <el-table-column
                      prop="operation_steps"
                      label="保养步骤">
                    </el-table-column>
                    <el-table-column
                      label="标准用时">
                      <template slot-scope="props">{{props.row.task_work}}小时</template>
                    </el-table-column>
                    <el-table-column
                      label="保养周期">
                      <template slot-scope="props">{{props.row.maintain_intervals}}{{props.row.maintain_intervals_unit}}</template>
                    </el-table-column>
                    <el-table-column
                      v-if="moduleCategory !== 'look'"
                      width="110px"
                      prop="address"
                      label="操作">
                      <template slot-scope="scope">
                        <el-link @click.native.prevent="maintainCompileClick(scope.row)" type="primary">编辑</el-link>
                        <el-link @click.native.prevent="revocation(scope.row.maintain_id)" type="danger">删除</el-link>
                      </template>
                    </el-table-column>
                  </el-table>
                <el-pagination
                  background
                  layout="prev, pager, next"
                  :page-size='pagenation.pageSize'
                  :current-page.sync='pagenation.currentPage'
                  @current-change='setPageInfo'
                  :total="pagenation.total">
                </el-pagination>
              </el-tab-pane>
              <el-tab-pane label="设备资料" name="设备资料">
                  <el-divider></el-divider>
                  <el-row class="maintenanceTop" :gutter="100">
                    <el-col :span="9">
                      <div class="subTitle">设备资料</div>
                    </el-col>
                    <span v-if="moduleCategory !== 'look'" class="pdfHint">只能上传pdf格式文件</span>
                    <el-col :span="1" :offset='10'>
                      <el-upload
                        v-if="moduleCategory !== 'look'"
                        class="avatar-uploader"
                        action="https://upload-z1.qiniup.com"
                        :show-file-list="false"
                        :data='uploadParams'
                        :on-success="handleSuccess"
                        :before-upload='beforeUpload'
                        :multiple='false'
                        accept='.pdf'>
                        <el-button class="uploadBtn" @click="uploadData" type="primary">上传资料</el-button>
                      </el-upload>
                    </el-col>
                  </el-row>
                  <el-row class="DatumLink">
                    <el-col v-for="(item,index) in deviceDatumData" :key="index" :span="index%2==1?10:14">
                      {{item.file_name}}<el-link type="primary" :href='`${item.file_path}?attname=${item.file_name}`' :download='`${item.file_name}`' >下载</el-link> <el-link type="primary" v-if="moduleCategory !== 'look'" @click="revocation(item.id)">删除</el-link>
                    </el-col>
                  </el-row>
              </el-tab-pane>
          </el-tabs>
        </el-row>
        <el-dialog
          :title="compileAddTitle"
          :visible.sync="compileAddDialog"
          :close-on-press-escape='false'
          :close-on-click-modal='false'
          :before-close='compileBeforeClose'
          width="20%">
          <div v-if="moduleCategory === 'compile' && activeName === '保养清单'">
            <el-form :inline="true" :model='maintainFormData'>
              <el-form-item label="保养部位：">
                <el-input v-model="maintainFormData.maintain_parts" placeholder="请输入保养部位"></el-input>
              </el-form-item>
              <el-form-item label="操作内容：">
                <el-input v-model="maintainFormData.operation_content" placeholder="请输入操作内容" type="textarea"></el-input>
              </el-form-item>
              <el-form-item label="操作步骤：">
                <el-input v-model="maintainFormData.operation_steps" placeholder="请输入操作步骤" type="textarea"></el-input>
              </el-form-item>
              <el-form-item label="标准用时：">
                <el-col :span="7">
                  <el-input v-model="maintainFormData.task_work"></el-input>
                </el-col>
                <span class="unit">小时</span>
              </el-form-item>
              <el-form-item label="保养周期：">
                <el-col :span="7">
                  <el-input v-model="maintainFormData.maintain_intervals"></el-input>
                </el-col>
                <span class="maintain_intervals_unit">
                  <el-select v-model="maintainFormData.maintain_intervals_unit">
                    <el-option
                      v-for="item in maintainUnitArr"
                      :key="item + 'maintainUnit'"
                      :label="item"
                      :value="item">
                    </el-option>
                  </el-select>
                </span>
              </el-form-item>
            </el-form>
          </div>
          <div v-if="moduleCategory === 'compile' && activeName === '组成元件'">
            <el-form :inline="true" :model='componentsFromData' :class="{'none-upload':componentsDisabled}" :rules="componentsRules" ref="componentsForm" label-width="100px">
              <el-form-item label="元件类型：" prop="group_name">
                <el-input v-model="componentsFromData.group_name" placeholder="请输入元件类型" :disabled="componentsDisabled"></el-input>
              </el-form-item>
              <el-form-item label="元件名称：" prop="name">
                <el-input v-model="componentsFromData.name" placeholder="请输入元件名称" :disabled="componentsDisabled"></el-input>
              </el-form-item>
              <el-form-item label="规格型号：" prop="model">
                <el-input v-model="componentsFromData.model" placeholder="请输入规格型号" :disabled="componentsDisabled"></el-input>
              </el-form-item>
              <el-form-item label="品牌：" prop="brand">
                <label slot="label">品&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;牌：</label>
                <el-input v-model="componentsFromData.brand" placeholder="请输入品牌" :disabled="componentsDisabled"></el-input>
              </el-form-item>
              <el-form-item label="使用年限：" prop="life">
                <el-input v-model="componentsFromData.life" placeholder="请输入使用年限" :disabled="componentsDisabled">
                  <template slot="suffix">年</template>
                </el-input>
              </el-form-item>
              <el-form-item label="元件图片：" prop="component_url">
                <span>(请选择jpg、png格式图片,小于2M)</span>
                <el-upload
                  action="https://upload-z1.qiniup.com"
                  ref='upload'
                  list-type="picture-card"
                  accept='.jpg,.png'
                  :disabled="componentsDisabled"
                  :data='componentsUploadParams'
                  :file-list="componentsCurrentKeyArr"
                  :on-progress='componentsProgress'
                  :on-success='componentsSuccess'
                  :on-remove='componentsRemove'
                  :on-preview="handlePicPreview"
                  :multiple='false'
                  :before-upload='upFileBefore'>
                  <i class="el-icon-plus"></i>
                </el-upload>
              </el-form-item>
            </el-form>
          </div>
          <div v-if="moduleCategory === 'compile' && activeName === '技术参数'">
             <el-form :inline="true" :model='argumentFormData' :rules="argumentRules" ref="argumentForm" label-width="100px">
              <el-form-item label="参数类型：" prop="group_name">
                <el-input v-model="argumentFormData.group_name" :disabled="componentsDisabled"></el-input>
              </el-form-item>
              <el-form-item label="参数名称：" prop="name">
                <el-input v-model="argumentFormData.name" :disabled="componentsDisabled"></el-input>
              </el-form-item>
              <el-form-item label="参数描述：" prop="value">
                <el-input v-model="argumentFormData.value" :disabled="componentsDisabled"></el-input>
              </el-form-item>
             </el-form>
          </div>
          <span slot="footer" class="dialog-footer" v-if="activeName == '保养清单'">
              <el-button @click="maintainCancel">取 消</el-button>
              <el-button type="primary" @click="maintainConfirm">确 定</el-button>
          </span>
          <span slot="footer" class="dialog-footer" v-if="activeName == '组成元件' && componentsType !=='look'">
              <el-button @click="componentsCancel">取 消</el-button>
              <el-button type="primary" @click="componentsConfirm">确 定</el-button>
          </span>
          <span slot="footer" class="dialog-footer" v-if="activeName == '技术参数'">
              <el-button @click="argumentCancel">取 消</el-button>
              <el-button type="primary" @click="argumentConfirm">确 定</el-button>
          </span>
        </el-dialog>
        <!-- 删除弹窗 -->
        <el-dialog
          title="确认删除吗"
          :visible.sync="deleteDialog"
          :close-on-press-escape='false'
          :close-on-click-modal='false'
          width="20%">
          <span slot="footer" class="dialog-footer">
              <el-button @click="deleteDialog = false">取 消</el-button>
              <el-button type="primary" @click="deleteData">确 定</el-button>
          </span>
        </el-dialog>
        <!-- 图片放大 -->
        <el-dialog :visible.sync="img.dialogImageVisible" :append-to-body='true'>
          <img width="100%" :src="img.dialogImageUrl" alt="">
          <span slot="footer" class="dialog-footer">
            <el-button @click="img.dialogImageVisible = false">关 闭</el-button>
          </span>
        </el-dialog>
    </div>
</template>

<script>
import BasicInformation from '@/components/device/basicInformation'
import {getQiNiuHost} from "@/utils/deviceTools.js"; //引入公共方法
export default {
  name: 'deviceFile',
  props: ['moduleCategory', 'currentRow'],
  components: {
    BasicInformation
  },
  data () {
    return {
      loadLock: false,
      activeName: '基础信息', //tab所需值
      componentsArr: [], //组成元件所需数据
      scienceArgumentArr: [], //技术参数数据
      dateStart: '', //维保记录 开始时间
      dateOver: '', //维保记录 开始时间
      maintenanceStatus: [], //维保记录上面的 维修
      maintenanceTableData: [], //维保记录表格
      maintainTableData: [], //保养工单数据
      deviceDatumData: [], //设备资料数据
      uploadParams: {}, //上传七牛需要的参数
      addMaterialParams: {}, //增加设备的参数
      compileAddTitle: '', //增加的dialog的title
      compileAddDialog: false, //增加的dialog
      deleteDialog: false, //删除的dialog
      componentsFromData: {//元件的form表单
        device_id: this.currentRow.device_id,
        name: '',
        model: '',
        brand: '',
        life: '',
        group_name: '',
        component_url: '',
      },
      componentsRules: {  //元件的form校验规则
        group_name: [
          { required: true, message: '请输入元件类型', trigger: 'blur' },
        ],
        name: [
          { required: true, message: '请输入元件名称', trigger: 'blur' }
        ],
        model: [
          { required: true, message: '请输入规格型号', trigger: 'blur' }
        ],
        life: [
          { required: true, message: '请输入使用年限', trigger: 'blur' }
        ],
      },
      componentsUploadParams: {}, //元件上传七牛需要的参数
      componentsCurrentKeyArr: [], //元件当前展示的照片列表
      currentKeyArr: [], //元件上传图片的数组
      componentsType: '', // 元件的dialog状态
      componentsDisabled: false, //是否禁用表单操作
      deleteId: '', //删除需要用的id
      argumentFormData: { //技术参数的form数据
        device_id: 0,
        group_name: '',
        name: '',
        value: '',
      },
      argumentRules: {  //技术参数表单校验规则
        group_name: [
          { required: true, message: '请输入参数类型', trigger: 'blur' },
        ],
        name: [
          { required: true, message: '请选择参数名称', trigger: 'blur' }
        ],
      },
      argumentType: '', //技术参数的type
      maintainType: '', //保养清单的type
      maintainUnitArr: ['日','周','月','年'],
      maintainFormData: { //保养清单表单数据
        maintain_parts: '',
        device_id: 0,
        operation_content: '',
        operation_steps: '',
        maintain_intervals: '',
        maintain_intervals_unit: '日',
        task_work: '',
      },
      pagenation: { //分页参数
        pageSize: 12,
        total: 0,
        currentPage: 1,
      },
      maintainDetailDialog: false, //维保记录查看详情
      maintenance_type: 0,
      maintainDetailData: {},
      maintainDeviceData: [],
      img: {
        dialogImageVisible: false, //放大图片弹窗
        dialogImageUrl: '',// 放大图片路径
      }
    }
  },
  watch: {
    'currentRow': {
      deep: true,
      immediate: true,
      handler: function (val) {
        this.maintainFormData.device_id = val.device_id;
        this.argumentFormData.device_id = val.device_id;
        this.loadLock = true;
        this.judgeTab();
      }
    },
    'componentsType': {
      deep: true,
      handler: function (val) {
        if (val === 'look') {
          this.componentsDisabled = true;
        } else {
          this.componentsDisabled = false;
        }
      }
    }
  },
  mounted () {
    let _this = this;
    _this.componentsUploadData();
  },
  methods: {
    revocation (id) {
        this.$confirm('确定要删除吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass:'gg-dialog',//classname
        }).then(() => {
          if (this.activeName === '组成元件') {
            return this.$post('java', 'elcm/deleteComponent', {
              component_id: id,
            }).then((res) => {
              if (res.status === 200) {
                this.$message.success(res.msg);
                this.componentsData();
                this.componentsCancel();
                this.deleteDialog = false;
              } else {
                this.$message.error(res.msg)
              }
            })
          } else if (this.activeName === '技术参数') {
            return this.$post('java', 'elcm/deleteTechnicalParam', {
              param_id: id,
            }).then((res) => {
              if (res.status === 200) {
                this.$message.success(res.msg);
                this.scienceArgumentData();
                this.deleteDialog = false;
              } else {
                this.$message.error(res.msg)
              }
            })
          } else if (this.activeName === '保养清单') {
            return this.$post('java', 'elcm/deleteMaintain', {
              maintain_id: id,
            }).then((res) => {
              if (res.status === 200) {
                this.$message.success(res.msg);
                this.maintainWorkOrder();
                this.deleteDialog = false;
              } else {
                this.$message.error(res.msg)
              }
            })
          } else if (this.activeName === '设备资料') {
            this.$post('java', 'elcm/deleteMaterial', {
              material_id: id,
            }).then((res) => {
              if (res.status === 200) {
                this.$message.success(res.msg);
                this.deviceDatum();
                this.deleteDialog = false;
              } else {
                this.$message.error(res.msg);
              }
            })
          }

        }).catch(() => {

        });
      },
    handlePicPreview(file) { //图片放大
        this.img.dialogImageUrl = file.url;
        this.img.dialogImageVisible = true;
    },
    deleteData () { //删除

    },
    maintainRecord (row) { //维保记录详情
      this.maintainDetailDialog = true;
      this.maintenance_type = row.approval_type;
      if (this.maintenance_type !== 3) {
        this.getPendingApprovalByNumber(row.odd_number);
      } else {
        this.getMalfunction(row.odd_number); //maintenance_type=3是故障需要调其他接口
      }

    },
    getMalfunction (number) { //故障请求单独的接口
      this.$post('java', `elcmMalfunctionRepair/getMalfunction?malfunction_number=${number}`).then((res) => {
        if (res.status === 200) {
          //回显数据
          this.$nextTick(function () {
            this.maintainDetailData = res.data;
            //判断类型根据不同类型对设备的不同处理方式
            this.handleDevice();
          })
          this.loadLock = false;
          this.dialogVisible = true;
        } else {
          this.$message({
            message: res.msg,
            type: 'error'
          });
        }
      }, err => {
        this.loadLock = false;
      });
    },
    getPendingApprovalByNumber (number) {
      this.loadLock = true;
      let $this = this;
      this.$post('java', `elcmApproval/getApproveDetail?odd_number=${number}&type_id=${this.maintenance_type}`).then((res) => {
        if (res.status === 200) {
          //回显数据
          $this.$nextTick(function () {
            this.maintainDetailData = res.data;
            //判断类型根据不同类型对设备的不同处理方式
            $this.handleDevice();
          })
          this.loadLock = false;
          this.dialogVisible = true;
        } else {
          $this.$message({
            message: res.msg,
            type: 'error'
          });
        }
      }, err => {
        this.loadLock = false;
      });
    },
    handleDevice () {
      this.maintainDeviceData = [];
      let deviceDetail = {};
      if(this.maintenance_type === 1)
        deviceDetail = this.maintainDetailData.repairDetail;
      else if(this.maintenance_type === 2)
        deviceDetail = this.maintainDetailData.recordDetail;
      else if(this.maintenance_type === 3)
        deviceDetail = this.maintainDetailData;
      else
        deviceDetail = {};
      let {device_name, device_number, device_model, assets_type, install_position} = deviceDetail;
      if(this.maintenance_type !== 3)
        this.maintainDeviceData.push({device_name, device_number, device_model, assets_type, install_position})
      else
        this.maintainDeviceData.push({device_name, device_number, device_model, install_position});
    },
    maintainCompileClick (row) { //保养清单 点击编辑
      this.compileAddDialog = true;
      this.maintainType = 'compile';
      this.$post('java', 'elcm/getMaintainById', {
        maintain_id: row.maintain_id
      }).then((res) => {
        this.maintainFormData = res.data;
      })
    },
    maintainDeleteClick (row) { //保养清单 点击删除
      this.deleteDialog = true;
      this.deleteId = row.maintain_id;
    },
    maintainCancel () { //保养清单弹窗的取消按钮
      this.maintainFormData = {
        device_id: this.currentRow.device_id
      }
      this.compileAddDialog = false;
    },
    maintainConfirm () { //保养清单弹窗的确定按钮
      if (this.maintainType === 'add') {
        this.$post('java', 'elcm/addMaintain', this.maintainFormData).then((res) => {
          if (res.status === 200) {
            this.$message.success(res.msg);
            this.maintainWorkOrder();
            this.maintainCancel();
          } else {
            this.$message.error(res.msg)
          }
        })
      } else if (this.maintainType === 'compile') {
        this.$post('java', 'elcm/updateMaintain', this.maintainFormData).then((res) => {
          if (res.status === 200) {
            this.$message.success(res.msg);
            this.maintainWorkOrder();
            this.maintainCancel();
          } else {
            this.$message.error(res.msg)
          }
        })
      }
    },
    maintainAdd () { //新增保养清单按钮
      this.compileAddDialog = true;
      this.compileAddTitle = '新增保养部位'
      this.maintainType = 'add'
    },
    argumentCompileClick (row) { //技术参数编辑
      this.compileAddDialog = true;
      this.argumentType = 'compile';
      this.compileAddTitle = '编辑参数'
      this.$post('java', 'elcm/getTechnicalParamById', {
        param_id: row.id
      }).then((res) => {
        this.argumentFormData = res.data;
        this.argumentFormData.device_id = this.currentRow.device_id;
      })
    },
    argumentDeleteClick (row) { //技术参数删除
      this.deleteDialog = true;
      this.deleteId = row.id;
    },
    argumentCancel () { //技术参数dialog的取消按钮
      this.argumentFormData = {
        device_id: this.currentRow.device_id
      };
      this.compileAddDialog = false;
    },
    argumentConfirm () { //技术参数dialog的确定按钮
      this.$refs['argumentForm'].validate((valid) => {
        if (valid) {
          if (this.argumentType === 'add') {
            this.$post('java', 'elcm/addTechnicalParam', this.argumentFormData).then((res) => {
              if (res.status === 200) {
                this.$message.success(res.msg);
                this.scienceArgumentData();
                this.argumentCancel();
              } else {
                this.$message.error(res.msg)
              }
            })
          } else if (this.argumentType === 'compile') {
            this.$post('java', 'elcm/updateTechnicalParam', this.argumentFormData).then((res) => {
              if (res.status === 200) {
                this.$message.success(res.msg);
                this.scienceArgumentData();
                this.argumentCancel();
              } else {
                this.$message.error(res.msg)
              }
            })
          }
        } else {
          console.log('error submit!!');
          return false;
        }
      });
    },
    addArgument () { //点击新增按钮
      this.compileAddDialog = true;
      this.argumentType = 'add';
      this.compileAddTitle = '新增参数'
    },
    componentsData () { //组成元件的数据
      this.$post('java', 'elcm/getComponentList', {
        device_id: this.currentRow.device_id,
        pageNum: this.pagenation.currentPage,
        pageSize: this.pagenation.pageSize
      }).then((res) => {
        this.loadLock = false;
        if(res.status === 200){
          this.componentsArr = res.data.recordList;
          this.pagenation.total = res.data.count;
        }
      })
    },
    scienceArgumentData () { //获取技术参数的数据
      this.$post('java', 'elcm/getTechnicalParamList', {
        device_id: this.currentRow.device_id,
        pageNum: this.pagenation.currentPage,
        pageSize: this.pagenation.pageSize
      }).then((res) => {
        this.loadLock = false;
        if(res.status === 200){
          this.scienceArgumentArr = res.data.recordList;
          this.pagenation.total = res.data.count;
        }
      })
    },
    judgeTab () { //根据tab按需加载
      if (this.activeName === '组成元件') {
        return this.componentsData();
      } else if (this.activeName === '技术参数') {
        return this.scienceArgumentData();
      } else if (this.activeName === '维保记录') {
        this.setDefaultTime();
        return this.maintenanceRecord();
      } else if (this.activeName === '保养清单') {
        return this.maintainWorkOrder();
      } else if (this.activeName === '设备资料') {
        return this.deviceDatum();
      } else if (this.activeName === '基础信息') {
        this.loadLock = false;
      }
    },
    handleClick (tab, event) { //tab切换
      this.loadLock = true;
      //重置分页信息
      this.pagenation.currentPage = 1;
      this.judgeTab();
    },
    setDefaultTime () { //设置默认时间
      let date1 = new Date();
      let month = date1.getMonth() + 1;
      this.dateStart = date1.getFullYear() + '-' + '01' + '-' + '01';
      this.dateOver = date1.getFullYear() + "-" + month + "-" + date1.getDate();
    },
    maintenanceRecord () { //维保记录数据
      this.$post('java', 'elcm/getMaintenanceRecordList', {
        device_id: this.currentRow.device_id,
        startTime: this.dateStart,
        endTime: this.dateOver,
        pageNum: this.pagenation.currentPage,
        pageSize: this.pagenation.pageSize
      }).then((res) => {
        this.maintenanceStatus = res.data.counting;
        this.maintenanceTableData = res.data.recordList;
        this.pagenation.total = res.data.count;
        this.loadLock = false;
      })
    },
    maintainWorkOrder () { //保养清单数据
      this.$post('java', 'elcm/getMaintainList', {
        device_id: this.currentRow.device_id,
        pageNum: this.pagenation.currentPage,
        pageSize: this.pagenation.pageSize
      }).then((res) => {
        this.loadLock = false;
        if(res.status === 200){
          this.maintainTableData = res.data.recordList;
          this.pagenation.total = res.data.count;
        }
      })
    },
    deviceDatum () { //设备资料
      this.$post('java', 'elcm/getMaterialList', {
        device_id: this.currentRow.device_id,
      }).then((res) => {
        this.deviceDatumData = res.data;
        this.loadLock = false;
      })
    },
    datumDel (id) { //删除资料
      this.deleteDialog = true;
      this.deleteId = id;
    },
    uploadData () { //文件先上传到七牛云 这里获取token
      this.$post('java', 'qiniu/getUpToken').then((res) => {
        this.uploadParams.token = res.data.upToken;
      })
    },
    handleSuccess (req, file, list) { //上传成功
      this.$post('java', 'elcm/addMaterial', this.addMaterialParams).then((res) => {
        if (res.status === 200) {
          this.$message.success(res.msg);
          this.deviceDatum();
        } else {
          this.$message.error(res.msg);
        }
      })
    },
    beforeUpload (file) { //文件上传前
      var timestamp = Date.parse(new Date());
      this.uploadParams.key = timestamp + file.name;
      this.addMaterialParams.device_id = this.currentRow.device_id;
      this.addMaterialParams.file_name = file.name;
      this.addMaterialParams.file_path = getQiNiuHost() + this.uploadParams.key;
    },

    dateChange () { //时间改变的时候
      this.maintenanceRecord();
    },
    compileBeforeClose () { //dialog关闭前
      switch (this.activeName) {
      case '组成元件':
        this.componentsCurrentKeyArr = [];
        this.componentsDisabled = false;
        return this.componentsCancel();
      case '技术参数':
        return this.argumentCancel();
      case '保养清单':
        return this.maintainCancel();
      default:
        break;
      }
    },
    addComponents () { // 元件的 新增按钮点击
      this.compileAddDialog = true;
      this.componentsType = 'add';
      this.compileAddTitle = '新增组成元件'
    },
    componentsUploadData () { //图片先上传到七牛云 这里获取token
      return this.$post('java', 'qiniu/getUpToken')
    },
    componentsProgress (req, file, list) { //元件图片上传时
      var timestamp = Date.parse(new Date());
      let fileName = file.name.replace(/&/g, "").replace(/,/g, "");
      this.componentsUploadParams.key = fileName + timestamp;
    },
    async upFileBefore (file) { //上传之前做一个筛选
      if (file.size / 1024 / 1024 > 2) {
        this.$message.error('文件不能大约2MB');
        //这里还可以判断是否有重名文件，如果有也可以用下面的方法禁止出现在文件列表中
        this.$refs['upload'].uploadFiles.splice(this.$refs.upload.uploadFiles.length - 1, 1)
      } else {
        let res = await this.componentsUploadData();
        this.componentsUploadParams.token = res.data.upToken;
      }
    },
    componentsSuccess (req, file, list) { // 上传成功了 就给他的key加到数组里
      let fileUrl = getQiNiuHost() + req.key;
      this.currentKeyArr.push({name: file.name, url: fileUrl});
      this.getCurrentKeyArrToString();
    },
    getCurrentKeyArrToString () { //给图片路径转成字符串传给后台
      let keyArr = [];
      keyArr.push(this.currentKeyArr.map((item) => {
        return item.url
      }))
      this.componentsFromData.component_url = keyArr.toString();
    },
    componentsRemove (file, list) { //删除图片
      this.currentKeyArr = list;
      this.getCurrentKeyArrToString();
    },
    componentsConfirm () { //元件的dialog中的确定
      this.$refs['componentsForm'].validate((valid) => {
        if (valid) {
          this.componentsFromData.device_id = this.currentRow.device_id;
          if (this.componentsType == 'add') {
            this.$post('java', 'elcm/addComponent', this.componentsFromData).then((res) => {
              if (res.status === 200) {
                this.$message.success(res.msg);
                this.componentsData();
                this.componentsCancel();
              } else {
                this.$message.error(res.msg)
              }
            })
          } else if (this.componentsType == 'compile') {
            this.$post('java', 'elcm/updateComponent', this.componentsFromData).then((res) => {
              if (res.status === 200) {
                this.$message.success(res.msg);
                this.componentsData();
                this.componentsCancel();
              } else {
                this.$message.error(res.msg)
              }
            })
          }
        } else {
          console.log('error submit!!');
          return false;
        }
      });
    },
    componentsCancel () { //元件的dialog中的取消
      this.compileAddDialog = false;
      this.componentsCurrentKeyArr = [];
      this.currentKeyArr = [];
      this.componentsFromData = {
        device_id: this.currentRow.device_id
      };
    },
    componentsLookClick (row) { //元件查看
      this.componentsDisabled = true;
      this.compileAddDialog = true;
      this.componentsType = 'look';
      this.compileAddTitle = '查看组成元件详情'
      this.getComponentById(row.component_id);
    },
    getComponentById (id) { //查看
      this.$post('java', 'elcm/getComponentById', {
        component_id: id,
      }).then((res) => {
        if (res.status === 200 && this.componentsType !== 'add') {
          this.componentsCurrentKeyArr = [];
          this.componentsFromData = res.data;
          this.componentsFromData.device_id = this.currentRow.device_id;
          let fileUrl = res.data.component_url ? res.data.component_url.split(",") : [];
          fileUrl.forEach((item) => {
            var obj = {}
            let index = item.lastIndexOf('\/');
            let fileName = item.substring(index + 1, item.length); //最后的文件名截取出来
            this.$set(obj, 'name', fileName);
            this.$set(obj, 'url', item); //修改files里面的结构（name,url）
            this.componentsCurrentKeyArr.push(obj);
            this.currentKeyArr.push(obj);
          })
        }
      })
    },
    componentsCompileClick (row) { //元件编辑
      this.compileAddDialog = true;
      this.componentsType = 'compile';
      this.compileAddTitle = '编辑组成元件'
      this.getComponentById(row.component_id);
    },
    componentsDeleteClick (row) { //元件删除
      this.deleteDialog = true;
      this.deleteId = row.component_id;
    },
    setPageInfo(type) {
      this.judgeTab();
    },
  }
}
</script>

<style lang='scss'>
.deviceFile {
    width: 100%;
    .el-table__row {
      .cell {
        .el-link {
          margin: 0 5px;
        }
      }
    }
    .tabWrap {
        width: 100%;
        margin-top: 3%;
        .el-tabs__nav-wrap {
          position: absolute;
          top: -40px;
          left: 0%;
        }
        .el-tabs__nav-wrap::after {
            position: static !important;
        }
        .el-tabs__item  {
            color: #999999;
            font-size: 12px;
        }
        .el-tabs__item:hover {
            color: #ffffff;
        }
        .is-active {
            color: #ffffff;
        }
    }
    .el-form{
      .el-form-item__content{
        .el-upload {
          width: 100px;
          height: 100px;
          position: relative;
          .el-icon-plus {
            position: absolute;
            top: 38%;
            left: 36%;
          }
        }

        .el-upload-list--picture-card .el-upload-list__item {
          width: 100px;
          height: 100px;
        }
      }
      .el-input--suffix{
        width: 184px;
      }
    }
    .none-upload{
      .el-upload{
        display: none;
      }
    }
  .el-divider {
      background: #000;
      margin: 0 0 5px 0;
  }
}

</style>
<style lang='scss' scoped>
.deviceFile {
    width: 98%;
    margin: 0 0 0 10px;
    .deviceTitle {
        height: 45px;
        line-height: 45px;
        .primaryTitle {
          font-size: $font-size-small;
        }
    }
    .maintain_intervals_unit {
      display: inline-block;
      width: 60px;
      /deep/ .el-select {
        width: 100%;
        .el-input {
          width: 100%;
        }
      }
    }
    .maintenanceTop {
      font-size: $font-size-small;
      margin: 10px 0;
      .pdfHint {
        font-size: $font-size-mini;
        color: #999999;
        display: inline-block;
        position: absolute;
        left: 72.8%;
        top: 18%;
      }
      .uploadBtn {
        margin-right: 15px !important;
      }
    }
    .DatumLink {
      a {
        margin-left: 15px;
      }
      .el-col {
        margin-top: 10px;
      }
    }
    .detail-dialog{
      .dialog-content{
        max-height: 70vh;
        overflow: auto;
        .el-form{
          text-align: left;
        }
        .small-size{
          width: 150px;
        }
        .light-span{
          color: $light
        }
        .detail-row{
          margin-top: 10px;
          .detail-hr{
            height: 1px;
            border: none;
            border-top: 1px solid #555555;
          }
          .detail-image{
            width: 100px; height: 100px;margin-right: 10px
          }
        }
        .dialog-each{
          margin-right: 10px;
        }
      }
    }
}
.block {
  margin-top: 10px;
}
.blueRod {
  background: #7BF8FA;
  display: inline-block;
  width: 2px;
  height: 12px;
}
.subTitle {
  font-size: $font-size-small;
  font-weight: 800;
  display: inline-block;
}
.subBtn {
  float: right;
  margin-top: 10px;
  margin-right: 20px;
}
.unit {
  color: #fff;
  margin-left: 8px;
}
</style>
