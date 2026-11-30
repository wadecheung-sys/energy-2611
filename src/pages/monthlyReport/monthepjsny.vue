<template>
<!-- 月报表 -->
<div class="con_wrap" v-loading="loadLock" element-loading-text="拼命加载中" element-loading-spinner="el-icon-loading" element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="select_wrap condition-warp">
        <el-form :inline="true">
            <!-- <el-form-item label="单位名称：">
                <el-input placeholder="请输入公司名称" v-model="companyName" style="width: 200px"></el-input>
              </el-form-item> -->
            <el-form-item label="选择日期：">
                <el-date-picker v-model="date_from" type="year" placeholder="请选择" align="right" format='yyyy' value-format="yyyy" :picker-options="pickerOptions0">
                </el-date-picker>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" class="btn left" @click="query(1)">查询</el-button>
            </el-form-item>

            <div class="tool-box right">
                <ul class="tool-list">
                    <el-button class="tool-item download" type="primary" :loading="loadingBtnFlag === '2'" @click="download">下载
                    </el-button>
                </ul>
            </div>

        </el-form>
    </div>
    <div class="table_wrap">
        <div class="top-bar">
            <p>能耗（单位：tce）</p>
        </div>
        <el-table id="alermTable" :data="tableData" height="670" border style="width: 100%;margin-bottom: 40px;"

                  :span-method="arraySpanMethod" :row-class-name="tabRowClassName">
            <el-table-column prop="name" fixed="left" label="单位名称" width="120">
                    <template slot-scope="scope">
                        <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['name']" placeholder="请输入内容"></el-input>
                        <span v-else>{{scope.row.name}}</span>
                    </template>
                </el-table-column>
            <el-table-column prop="date" label="各单位主要能源月份消耗统计表" width="100%">



                <el-table-column prop="date" label="分类" width="">
                    <el-table-column prop="date" label="月份" width="">
                        <el-table-column prop="date" label="单位" width="">
                        </el-table-column>
                    </el-table-column>
                </el-table-column>

                <el-table-column prop="sum" label="电" width="">
                    <el-table-column prop="sum" label="1月份" width="">
                        <el-table-column prop="elecyue1" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue1']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue1}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue1_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue1_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue1_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="2月份" width="">
                        <el-table-column prop="elecyue2" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue2']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue2}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue2_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue2_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue2_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="3月份" width="">
                        <el-table-column prop="elecyue3" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue3']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue3}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue3_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue3_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue3_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="4月份" width="">
                        <el-table-column prop="elecyue4" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue4']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue4}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue4_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue4_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue4_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="5月份" width="">
                        <el-table-column prop="elecyue5" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue5']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue5}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue5_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue5_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue5_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="6月份" width="">
                        <el-table-column prop="elecyue6" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue6']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue6}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue6_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue6_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue6_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="7月份" width="">
                        <el-table-column prop="elecyue7" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue7']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue7}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue7_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue7_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue7_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="8月份" width="">
                        <el-table-column prop="elecyue8" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue8']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue8}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue8_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue8_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue8_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="9月份" width="">
                        <el-table-column prop="elecyue9" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue9']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue9}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue9_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue9_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue9_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="10月份" width="">
                        <el-table-column prop="elecyue10" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue10']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue10}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue10_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue10_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue10_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="11月份" width="">
                        <el-table-column prop="elecyue11" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue11']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue11}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue11_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue11_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue11_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="12月份" width="">
                        <el-table-column prop="elecyue12" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue12']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue12}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="elecyue12_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['elecyue12_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.elecyue12_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum" label="合计" width="">
                        <el-table-column prop="sum" label="万度" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="sum_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                </el-table-column>

                <el-table-column prop="sum_water" label="外购新水" width="">
                    <el-table-column prop="sum_water" label="1月份" width="">
                        <el-table-column prop="wateryue1" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue1']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue1}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue1_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue1_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue1_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="2月份" width="">
                        <el-table-column prop="wateryue2" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue2']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue2}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue2_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue2_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue2_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="3月份" width="">
                        <el-table-column prop="wateryue3" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue3']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue3}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue3_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue3_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue3_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="4月份" width="">
                        <el-table-column prop="wateryue4" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue4']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue4}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue4_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue4_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue4_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="5月份" width="">
                        <el-table-column prop="wateryue5" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue5']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue5}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue5_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue5_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue5_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="6月份" width="">
                        <el-table-column prop="wateryue6" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue6']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue6}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue6_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue6_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue6_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="7月份" width="">
                        <el-table-column prop="wateryue7" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue7']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue7}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue7_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue7_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue7_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="8月份" width="">
                        <el-table-column prop="wateryue8" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue8']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue8}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue8_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue8_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue8_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="9月份" width="">
                        <el-table-column prop="wateryue9" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue9']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue9}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue9_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue9_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue9_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="10月份" width="">
                        <el-table-column prop="wateryue10" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue10']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue10}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue10_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue10_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue10_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="11月份" width="">
                        <el-table-column prop="wateryue11" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue11']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue11}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue11_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue11_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue11_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="12月份" width="">
                        <el-table-column prop="wateryue12" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue12']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue12}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="wateryue12_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['wateryue12_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.wateryue12_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_water" label="合计" width="">
                        <el-table-column prop="sum_water" label="吨" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_water']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_water}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="sum_water_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_water_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_water_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                </el-table-column>

                <el-table-column prop="sum_cy" label="柴油" width="">
                    <el-table-column prop="sum_cy" label="1月份" width="">
                        <el-table-column prop="cyyue1" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue1']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue1}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue1_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue1_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue1_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="2月份" width="">
                        <el-table-column prop="cyyue2" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue2']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue2}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue2_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue2_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue2_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="3月份" width="">
                        <el-table-column prop="cyyue3" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue3']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue3}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue3_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue3_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue3_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="4月份" width="">
                        <el-table-column prop="cyyue4" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue4']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue4}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue4_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue4_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue4_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="5月份" width="">
                        <el-table-column prop="cyyue5" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue5']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue5}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue5_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue5_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue5_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="6月份" width="">
                        <el-table-column prop="cyyue6" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue6']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue6}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue6_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue6_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue6_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="7月份" width="">
                        <el-table-column prop="cyyue7" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue7']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue7}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue7_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue7_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue7_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="8月份" width="">
                        <el-table-column prop="cyyue8" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue8']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue8}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue8_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue8_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue8_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="9月份" width="">
                        <el-table-column prop="cyyue9" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue9']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue9}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue9_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue9_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue9_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="10月份" width="">
                        <el-table-column prop="cyyue10" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue10']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue10}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue10_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue10_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue10_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="11月份" width="">
                        <el-table-column prop="cyyue11" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue11']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue11}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue11_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue11_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue11_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="12月份" width="">
                        <el-table-column prop="cyyue12" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue12']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue12}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="cyyue12_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['cyyue12_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.cyyue12_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_cy" label="合计" width="">
                        <el-table-column prop="sum_cy" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_cy']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_cy}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="sum_cy_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_cy_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_cy_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                </el-table-column>

                <el-table-column prop="sum_qy" label="汽油" width="">
                    <el-table-column prop="sum_qy" label="1月份" width="">
                        <el-table-column prop="qyyue1" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue1']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue1}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue1_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue1_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue1_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="2月份" width="">
                        <el-table-column prop="qyyue2" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue2']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue2}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue2_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue2_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue2_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="3月份" width="">
                        <el-table-column prop="qyyue3" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue3']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue3}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue3_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue3_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue3_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="4月份" width="">
                        <el-table-column prop="qyyue4" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue4']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue4}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue4_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue4_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue4_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="5月份" width="">
                        <el-table-column prop="qyyue5" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue5']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue5}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue5_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue5_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue5_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="6月份" width="">
                        <el-table-column prop="qyyue6" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue6']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue6}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue6_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue6_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue6_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="7月份" width="">
                        <el-table-column prop="qyyue7" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue7']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue7}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue7_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue7_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue7_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="8月份" width="">
                        <el-table-column prop="qyyue8" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue8']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue8}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue8_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue8_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue8_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="9月份" width="">
                        <el-table-column prop="qyyue9" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue9']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue9}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue9_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue9_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue9_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="10月份" width="">
                        <el-table-column prop="qyyue10" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue10']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue10}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue10_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue10_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue10_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="11月份" width="">
                        <el-table-column prop="qyyue11" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue11']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue11}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue11_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue11_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue11_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="12月份" width="">
                        <el-table-column prop="qyyue12" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue12']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue12}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="qyyue12_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['qyyue12_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.qyyue12_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_qy" label="合计" width="">
                        <el-table-column prop="sum_qy" label="升" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_qy']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_qy}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="sum_qy_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_qy_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_qy_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                </el-table-column>

                <el-table-column prop="sum_trq" label="天然气" width="">
                    <el-table-column prop="sum_trq" label="1月份" width="">
                        <el-table-column prop="trqyue1" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue1']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue1}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue1_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue1_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue1_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="2月份" width="">
                        <el-table-column prop="trqyue2" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue2']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue2}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue2_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue2_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue2_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="3月份" width="">
                        <el-table-column prop="trqyue3" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue3']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue3}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue3_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue3_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue3_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="4月份" width="">
                        <el-table-column prop="trqyue4" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue4']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue4}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue4_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue4_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue4_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="5月份" width="">
                        <el-table-column prop="trqyue5" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue5']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue5}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue5_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue5_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue5_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="6月份" width="">
                        <el-table-column prop="trqyue6" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue6']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue6}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue6_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue6_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue6_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="7月份" width="">
                        <el-table-column prop="trqyue7" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue7']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue7}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue7_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue7_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue7_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="8月份" width="">
                        <el-table-column prop="trqyue8" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue8']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue8}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue8_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue8_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue8_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="9月份" width="">
                        <el-table-column prop="trqyue9" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue9']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue9}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue9_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue9_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue9_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="10月份" width="">
                        <el-table-column prop="trqyue10" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue10']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue10}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue10_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue10_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue10_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="11月份" width="">
                        <el-table-column prop="trqyue11" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue11']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue11}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue11_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue11_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue11_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="12月份" width="">
                        <el-table-column prop="trqyue12" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue12']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue12}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="trqyue12_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['trqyue12_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.trqyue12_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                    <el-table-column prop="sum_trq" label="合计" width="">
                        <el-table-column prop="sum_trq" label="万立方米" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_trq']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_trq}}</span>
                          </template>
                        </el-table-column>
                        <el-table-column prop="sum_trq_tce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['sum_trq_tce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.sum_trq_tce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                </el-table-column>

                <el-table-column prop="zhtce" label="综合能耗" width="">
                    <el-table-column prop="zhtce" :label="label_month" width="">
                        <el-table-column prop="zhtce" label="tce" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['zhtce']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.zhtce}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>

                </el-table-column>

                <el-table-column prop="kb" label="实际能耗" width="">
                    <el-table-column prop="kb" :label="label_month" width="">
                        <el-table-column prop="kb" label="tce/相关量" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['kb']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.kb}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>

                </el-table-column>

                <el-table-column prop="month_power" label="综合能耗预算指标" width="">
                    <el-table-column prop="month_power" :label="label_month" width="">
                        <el-table-column prop="month_power" label="相关量" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['month_power']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.month_power}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>

                </el-table-column>

                <el-table-column prop="jcb" label="节超比" width="">
                    <el-table-column prop="jcb" :label="label_month" width="">
                        <el-table-column prop="jcb" label="%" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['jcb']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.jcb}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>

                </el-table-column>

                <el-table-column prop="date" label="备注" width="">
                    <el-table-column prop="date" label="" width="">
                        <el-table-column prop="date" label="" width="">
                          <template slot-scope="scope">
                            <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['date']" placeholder="请输入内容"></el-input>
                            <span v-else>{{scope.row.date}}</span>
                          </template>
                        </el-table-column>
                    </el-table-column>
                </el-table-column>
                <el-table-column prop="power" label="年度目标指标" width="">
                  <el-table-column prop="power" label="" width="">
                      <el-table-column prop="power" label="" width="">
                        <template slot-scope="scope">
                          <el-input v-if="isEdit&&editRowIndex==scope.$index" v-model="tableData[scope.$index]['power']" placeholder="请输入内容"></el-input>
                          <span v-else>{{scope.row.power}}</span>
                        </template>
                      </el-table-column>
                  </el-table-column>
              </el-table-column>
            </el-table-column>
            <el-table-column fixed="right" label="操作" width="100">
                <template slot-scope="scope">
                    <el-button type="primary" v-if="isEdit&&editRowIndex==scope.$index" @click="saveRow(scope.row)">保存</el-button>
                    <el-button type="primary" v-if="!isEdit&&scope.$index<12" @click="editRow(scope.$index)">修改</el-button>
                </template>
            </el-table-column>

            <!-- <el-table-column label="合计" >
              </el-table-column> -->
        </el-table>
        <!-- <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
                           :current-page.sync="currentPage" :page-size="size_num" layout="total, prev, pager, next, jumper"
                           :total="total_num">
            </el-pagination> -->
    </div>
    <el-dialog
  title="操作密码验证"
  :visible.sync="pwdDialogVisible"
  width="30%"
  :before-close="handleClose">
  <div class="pwd_dialog">
    <el-input placeholder="请输入密码" v-model="operPassword" show-password></el-input>
  </div>
  <span slot="footer" class="dialog-footer">
    <el-button @click="pwdDialogVisible = false">取 消</el-button>
    <el-button type="primary" @click="confirmPwd">确 定</el-button>
  </span>
</el-dialog>
</div>
<!-- 月报表 -->
</template>

<script>
import emptyData from '@/pages/common/empty';
import { checkPwd } from '@/utils/tools.js';
export default {
    name: 'monthepkb',
    components: {
        emptyData
    },
    data: function () {
        return {
            // bg: contentBg,
            loadLock: false,
            pwdDialogVisible:false,
            operPassword:'',
            isEdit: false,
            label_month:'',
            editRowIndex: '',
            //样式
            is_dealed: false,
            disabled: 'disabled',
            btn: 'btn',
            left: 'left',
            tableOptions: [],
            tableData: [],
            pickerOptions0: {
                disabledDate: (time) => {
                    return time.getTime() > Date.now();
                }
            },
            //初始化下拉菜单
            cate_id: '请选择',
            cate_list: [],
            factory_id: '请选择',
            merchant_name: '',
            companyName: '',
            factory_list: '',
            merchant_list: [],
            handle_id: '',
            handle_list: [{
                id: '',
                name: '全部'
            }, {
                id: 1,
                name: '已解决'
            }, {
                id: 0,
                name: '未解决'
            }],
            status_val: '',
            date_from: '',
            date_to: '',
            loadingBtnFlag: '1', //'1':没有loading，'2'下载loading '3'打印loading
            //页码
            total_num: 1,
            currentPage: 1,
            size_num: 17, //每页多少条
            query_start_token: true
        };
    },
    created() {
        // this.query(1);
        // this.initSelect();
    },
    mounted() {
        // this.loadLock = true;
        this.initTable(1);
    },
    // watch: {
    //   tableData: {
    //     handler: function(newName, oldName) {
    //       this.$nextTick(() => {
    //         // 改变合计行样式
    //         const s_table = document.getElementsByClassName('el-table__footer-wrapper')[0]
    //         // console.log(s_table)
    //         s_table.setAttribute('style', 'background:rgba(9,3,0,0.15);color: white;')
    //         const child_tr = s_table.getElementsByTagName('tr')[0]
    //         // console.log(child_tr)
    //         child_tr.childNodes.forEach(item => {
    //           item.setAttribute('style', 'background:rgba(9,3,0,0.15);color: white;border-top: 1px solid #222a44;')
    //         })
    //       })
    //     },
    //     immediate: true,
    //     deep: true
    //   }
    // },
    methods: {
      confirmPwd(){
        checkPwd(this.operPassword).then((res) => {
          if (res.status === 200) {
            this.$message.success(res.msg);
            this.pwdDialogVisible = false;
            this.isEdit = true;
          } else {
            this.$message.error(res.msg);
          }
        });
      },
        editRow(index) {
            this.editRowIndex = index;
            this.operPassword=''
            this.pwdDialogVisible = true;
        },
        handleClose(){
          this.pwdDialogVisible = false;
        },
        saveRow(row) {
          this.$post('php', 'Tsg_report_js_ny/add_edit_report',row)
                .then((response) => {
                  this.query()
                  this.$message.success(response.msg);
                  this.isEdit = false;
                }).catch((response) => {
                    console.log(response);
                });

        },
        arraySpanMethod({
            row,
            column,
            rowIndex,
            columnIndex
        }) {
            if (columnIndex === 0) {
                return [1, 2];
            }
            if (columnIndex == 1) {
                //隐藏单元格，否则单元格会错位，必不可少
                return [0, 0];
            }
        },

        tabRowClassName({
            row,
            rowIndex
        }) {
            let index = rowIndex + 1;
            if (index % 2 == 0) {
                return 'warning-row'
            }
        },
        //初始化表数据
        initTable(pagNum) {
            this.loadLock = true;
            this.$post('php', 'Tsg_report_js_ny/index', )
                .then((response) => {
                    console.log(response);
                    this.loadLock = false;
                    this.label_month='1-'+response.data.month+'月份';
                    this.tableOptions = response.data.table_title;
                    this.tableData = response.data.table_content;
                    // let list = [];
                    // for (let item in response.data.table_content) {
                    //   let _cur = response.data.table_content[item];
                    //   list.push([])
                    //   for(let item2 in _cur){
                    //     list[item].push(_cur[item2]);
                    //   }
                    // }
                    // this.tableData = list;
                    // console.log(list)
                }).catch((response) => {
                    console.log(response);
                });
        },
        download() {
            let a = document.createElement('a');
            a.setAttribute('href', this.phpRootUrl + 'Tsg_report_js_ny/index?date_from=' + this.date_from + '&company_name=' + this.companyName);
            a.setAttribute('download', '');
            //以下代码为下载此图片功能
            document.body.appendChild(a);
            a.click();
            a.remove();
            this.loadingBtnFlag = '1';
        },
        //初始化下拉菜单
        initSelect() {
            this.$post('php', 'alerm/getCategoryAndRoom', {
                    factory_id: this.factory_id
                })
                .then((response) => {
                    this.cate_list = [{
                        id: 0,
                        categoryName: '全部'
                    }].concat(response.data.category);
                    this.factory_list = [{
                        id: 0,
                        name: '全部'
                    }].concat(response.data.factory);
                    if (response.data.businessNameList.length != 0) {
                        this.merchant_list = [{
                            business_name: '全部'
                        }].concat(response.data.businessNameList);
                        this.merchant_name = '全部';
                    }

                }).catch((response) => {
                    console.log(response);
                });
        },
        handleSizeChange(val) {
            console.log(`每页 ${val} 条`);
        },
        handleCurrentChange(val) {
            this.query(val);
        },
        //查询
        query(pagNum) {
            if (this.query_start_token) {
                this.loadLock = true;
                let temp_page_num = pagNum;
                var btime = this.date_from == undefined ? '' : this.date_from;
                var etime = this.date_to == undefined ? '' : this.date_to;
                let merchant_name = this.merchant_name == '全部' ? '' : this.merchant_name;
                // if(!this.companyName){
                //   this.$message({type: 'error',message: '请输入内容'});
                //   this.initTable(1);
                // }else{
                this.$post('php', 'Tsg_report_js_ny/index', {
                        company_name: this.companyName,
                        date_from: btime
                    })
                    .then((response) => {
                        // console.log(response);
                        this.loadLock = false;
                        this.label_month='1-'+response.data.month+'月份';
                        this.tableOptions = response.data.table_title;
                        this.tableData = response.data.table_content;

                        // this.currentPage = temp_page_num;
                    }).catch((response) => {
                        console.log(response);
                    });
            }
            // }
        },
        //处理
        handle(index, row) {
            var logid = row.id;
            this.$prompt('', '标记处理', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                inputType: 'textarea',
                customClass: 'gg-dialog',
                placeholder: '请输入内容'
            }).then((value) => {
                if (!value.value) {
                    this.$message({
                        type: 'error',
                        message: '请输入内容'
                    });
                    return false;
                } else {
                    this.$post('php', 'alerm/setDeal', {
                            logid: logid,
                            msg: value.value
                        })
                        .then((response) => {
                            if (response.status === 200) {
                                this.$message({
                                    message: response.msg,
                                    type: 'success'
                                });
                                this.query(this.currentPage);
                            } else {
                                this.$message({
                                    type: 'error',
                                    message: response.msg
                                });
                            }
                        }).catch((response) => {
                            console.log(response);
                        });
                }
            });
        },

    }
}
</script>

<style lang="scss" scoped>
.pwd_dialog{
  >>>.el-input--small .el-input__inner {
    color: #000;
   }
 }
.timeModel {
    span {
        width: 52px;
        height: 32px;
        line-height: 32px;
        color: #FFFFFF;
        border-radius: 2px;
        display: inline-block;
        text-align: center;
    }

    .seled {
        background: #3374F6;
    }
}

.numwaper {
    padding: 0 10px;
}

.numwapers1 {
    width: 30%;
    display: inline-block;
}

.warning-row {
    background: #1B294F !important;
}

.con_wrap {
    height: 820px;

    .select_wrap {
        padding: $box-inner-gap;
        background: $stable;

        .select_name {
            color: $light;
            font-size: 14px;
            width: 71px;
            text-align: right;
            margin-left: 5px;
        }

        .area-select-box {
            margin-left: 10px;
            background: none;
            max-width: 150px;
        }

    }

    /*按钮样式*/
    .btn {
        width: 81px;
        background: #3374F6;
    }

    .is_deal,
    .is_register {
        background: #121E33;
        border-color: #494646;
    }

    .table_wrap {
        background: $stable;
        margin-top: $box-outer-gap;
        padding: $box-inner-gap;
        >>>.el-input--small .el-input__inner {
          color: #fff;
         }

        /deep/ .el-table__body-wrapper::-webkit-scrollbar {
            width: 6px; // 横向滚动条
            height: 10px; // 纵向滚动条 必写
        }

        margin-bottom: 10px;

        .top-bar {
            padding: 0 10px;
            color: #FFFFFF;
            font-size: 15px;
        }

        .el-table__body-wrapper {
            background: $stable;
        }

        .connect_line {
            color: #ddd;
        }

        .el-link.el-link--primary {
            margin: 0 7.5px;
        }
    }

    .detail_name,
    .detail_con {
        color: $light;
    }

    // .el-table--striped .el-table__body tr.el-table__row--striped td, .el-table {
    //   background: none;
    // }
    // .el-table--striped .el-table__body tr.el-table__row--striped td{background: #212D53!important;}
}

.el-table--striped .el-table__body tr.el-table__row--striped.el-table__row--striped.el-table__row--striped td {
    background-color: #03e9fe !important;
    /*替换为你需要的颜色，觉得优先级不够就加!important*/
}
</style>
