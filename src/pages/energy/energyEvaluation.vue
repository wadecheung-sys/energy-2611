<template>
  <div class="energy-evaluation-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
<!--        <el-form-item label="区域：">-->
<!--          <el-select v-model="formInline.fid" width="30%" @change="onChangeSelect('park')">-->
<!--            <el-option v-for="item in factory_list" :key="item.id" :value="item.id"-->
<!--                       :label="item.category_name"></el-option>-->
<!--          </el-select>-->
<!--        </el-form-item>-->
<!--        <el-form-item label="公司/部门：" class="title-height">-->
<!--          <el-select v-model="formInline.areaId" placeholder="请选择" @change="onChangeSelect('part')">-->
<!--            <el-option v-for="item in areaList" :key="item.id" :value="item.id"-->
<!--                       :label="item.text"></el-option>-->
<!--          </el-select>-->
<!--        </el-form-item>-->
        <el-form-item label="设备类型：" class="title-height">
          <el-select v-model="formInline.buildingId" placeholder="请选择">
            <el-option v-for="item in buildinglist" :key="item.id" :value="item.id"
                       :label="item.text"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态：" class="title-height">
          <el-select v-model="formInline.status" placeholder="请选择" style="width: 120px">
            <el-option v-for="item in statusList" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="周期：" class="title-height">
          <el-select v-model="formInline.dateType" placeholder="请选择" @change="changeDate()" style="width: 80px">
            <el-option v-for="item in dateTypeList" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="年份：" class="title-height">
          <el-date-picker
            v-model="formInline.date"
            :type="date_des"
            :format='date_format'
            :value-format="date_format"
            :picker-options="formInline.pickerOptions"
            placeholder="结束日期"
            :clearable="false"
          ></el-date-picker>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="query">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="content-block">
      <el-row :gutter="5">
        <el-col :sm="4" :md="4">
          <div class="left-bar">
            <div class="name">
              {{leftData.title}}
            </div>
            <div id="pie-chart-box"></div>
            <div class="block-default">
              <div>
                与上一年同期相比
                <br>
                总能耗
              </div>
              <div>{{leftData.pre.text}}：<span class="doxi">{{leftData.pre.value}} tce</span>
                <span v-show="leftData.pre.status === 1" class="arrow iconfont up">&#xe716;</span>
                <span v-show="leftData.pre.status === -1"  class="arrow iconfont down">&#xe738;</span>
              </div>
            </div>
            <div class="cut-line"></div>
            <div class="block-default" v-show="formInline.dateType === 1">
              <div>
                与上个月相比
                <br>
                总能耗
              </div>
              <div>{{leftData.last.text}}：<span class="doxi">{{leftData.last.value}} tce</span>
                <span v-show="leftData.last.status===1" class="arrow iconfont up">&#xe716;</span>
                <span v-show="leftData.last.status===-1" class="arrow iconfont down">&#xe738;</span></div>
            </div>

          </div>

        </el-col>
        <el-col :sm="20" :md="20">
          <div class="right-bar">
            <div class="top-bar">
              <div class="box-title">
                {{curTitle}}
              </div>
              <div class="right">
                <el-button v-for="item in typeList" :class="['default_btn', item.id == formInline.typeId?'selected':'']"
                           @click="onchangeType(item.id)">{{item.name}}
                </el-button>
              </div>
            </div>
            <div class="box-list">

              <ul v-if="contentList.length>0">
                <li class="box-item" v-for="item in contentList">
                  <div class="grid-content bg-purple">
                    <p class="name">
                      {{item.merchant_name}}
                    </p>
                    <el-progress type="circle" :stroke-width="item.width" :width="progressWidth" :percentage="item.percent" :color="colors"
                                 ></el-progress>
                    <ul>
                      <li class="item">
                        <div class="title">预设定额</div>
                        <div class="val">{{item.set}} {{curUnit}} /万吨</div>
                      </li>
                      <li class="item">
                        <div class="title">实际能耗</div>
                        <div class="val">{{item.real}} {{curUnit}} /万吨</div>
                      </li>
                      <li class="item">
                        <div class="title">状态</div>
                        <div class="val">
                          <div class="status-block" :class="item.status|formatStatusClassName">
                            {{item.status | formatStatusName}}
                          </div>

                        </div>
                      </li>
                    </ul>
                  </div>
                </li>
              </ul>
              <empty-data v-else></empty-data>

            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script>
  import {getSession, getNowFormatDate, formatUnitByType, getEnergyFactoryList} from '@/utils/tools'
  import emptyData from '@/pages/common/empty'

  let that = this;

  export default {
    name: 'energyEvaluation',
    components: {emptyData},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),

        leftData: {
          title: '能耗考核总概况',
          elecNum: 0,
          waterNum: 0,
          gasNum: 0,
          pre: {
            status:0,
            text:'',
            value:0
          },
          last: {
            status:0,
            text:'',
            value:0
          },
        },

        //筛选表单项
        formInline: {
          fid: '',
          typeId: 1,
          date: '',//年报表结束时间
          pickerOptions: {
            disabledDate: (time) => {
              if (this.date != "") {
                return time.getTime() > new Date().getTime();
              }
            }
          },
          status: 0,
          areaId: 0,
          buildingId: 0,
          dateType: 1,

        },
        factory_list: [],
        typeList: [
          {
            id: 1,
            name: '电'
          },
          // {
          //   id: 2,
          //   name: '水'
          // },
          // {
          //   id: 3,
          //   name: '气'
          // },
          // {
          //   id: 4,
          //   name: '油'
          // }
        ],
        dateTypeList: [
          {
            id: 1,
            name: '月'
          },
          {
            id: 2,
            name: '年'
          }
        ],
        areaList: [],
        buildinglist: [],
        curUnit: '',
        curTitle: '各单位能耗达标情况',
        date_format: 'yyyy-MM-dd',
        date_des: 'date',
        statusList: [
          {
            id: 0,
            name: '全部'
          },
          {
            id: 1,
            name: '正常'
          },
          {
            id: 2,
            name: '即将超限'
          },
          {
            id: 3,
            name: '已超限'
          }
        ],

        progressStatus: '',
        progressWidth: 100,
        colors: [
          {color: '#1fdcd5', percentage: 86},//<=85
          {color: '#efaf34', percentage: 101},//<=100
          {color: '#ff7950', percentage: 1000000},//>100
        ],
        contentList: [],
        statusMap: {
          1: {name: '正常', className: 'nomal'},
          2: {name: '即将超限', className: 'warning'},
          3: {name: '已超限', className: 'alerm'},
        },
        test: '能耗'
      }
    },
    beforeCreate: function () {
      that = this;
    },
    mounted() {
      let $this = this;

      this.changeDate();
      this.$nextTick(() => {
        this.energyPieCharts();
      })
      getEnergyFactoryList().then(function (response) {
        $this.factory_list = response.data.data_list;
        //筛选表单区域默认
        $this.formInline.fid = $this.factory_list[0].id;

        //分区列表
        $this.getCategoryListByType('park', $this.formInline.fid).then(function (json) {
          $this.areaList = json.data.data_list;
          $this.formInline.areaId = $this.areaList[0].id;

          //建筑名称列表
          $this.getCategoryListByType('part', $this.formInline.areaId).then(function (json1) {
            $this.buildinglist = json1.data.data_list;
            $this.formInline.buildingId = $this.buildinglist[0].id;


            setTimeout(function () {
              $this.query();
            }, 0)
          });
        });

      })
    },

    filters: {
      formatStatusName: function (status) {
        return that.statusMap[status]?that.statusMap[status].name:'';
      },
      formatStatusClassName: function (status) {
        return that.statusMap[status]?that.statusMap[status].className:'';
      },
    },
    methods: {

      query: function () {
        let $this = this;
        this.loadLock = true;
        this.$post('php', 'Energy_assessment/index', $this.buildQueryCondition())
          .then((response) => {
            $this.loadLock = false;
            if (response.status === 200) {
              $this.contentList=[];
              response.data.list.forEach((item)=>{
                if(item.status === 3){
                  item["width"]=9;
                }else{
                  item["width"]=7;
                }

                 $this.contentList.push(item);
              })
              $this.curUnit = response.data.unit;
              $this.curTitle = response.data.title;
            } else {
              $this.contentList = [];
            }
          })
        $this.getOverviewData();
      },
      energyPieCharts() {
        console.log('饼图');
        let pieChart = this.$echarts.init(document.getElementById('pie-chart-box'));
        console.log(pieChart);
        pieChart.setOption({
            tooltip: {
                  trigger: 'item',
                  formatter: '{a} <br/>{b}: {c} ({d}%)'
              },
              title: [
                  {
                      text: '能耗考核情况',
                      top: '1%',
                      left:'center',
                      textStyle:{
                          color:'#FFFFFF',
                          fontWeight:'normal',
                          fontSize:14,
                      }
                  },
              ],
              legend: {
                  top: '90%',
                  left: 'center',
                  data: ['二公司', '集装箱',],
                  itemWidth: 6,  // 设置宽度
                  itemHeight: 6, // 设置高度
                  textStyle:{//图例文字的样式
                      color:'#fff',
                      fontSize: 12
                  },
              },
              series: [
                  {
                      name: '',
                      type: 'pie',
                      radius: ['20%', '70%'],
                      avoidLabelOverlap: false,
                      label: {
                        normal: {
                          show: false,
                        }
                      },
                      emphasis: {
                          label: {
                              show: false,
                              fontSize: '30',
                              fontWeight: 'bold'
                          }
                      },
                      labelLine: {
                          show: false
                      },
                      data: [
                          {value: 300, name: '合格率'},
                          {value: 300, name: '不合格率'},
                      ]
                  }
              ],
              color:[ //自定义的颜色
                    '#5A84F7',
                    '#60C7F8',
                ]
        });
      },

      getOverviewData: function () {
        let $this = this;
        this.$post('php', 'Energy_assessment/overview', {
          factory_category_id: $this.formInline.fid,
          date_type: $this.date_tip,
          date: $this.formInline.date,
        })
          .then((response) => {
            $this.loadLock = false;
            let data = response.data;
            if (response.status === 200) {
              $this.leftData.elecNum = data.elec_num;
              $this.leftData.waterNum = data.water_num;
              $this.leftData.gasNum = data.gas_num;

              $this.leftData.title = data.title;


              $this.leftData.pre = data.tce.sub_pre;
              $this.leftData.last = data.tce.sub_last?data.tce.sub_last:{};
            } else {
              $this.contentList = [];
            }
          })
      },
      getCategoryListByType: function (type, id) {
        let obj = {};
        obj.room_type = 1;
        obj.room_id = 0;
        obj.parent_category_id = 0;
        obj.category_type = 63;
        return this.$post('php', 'Common/get_category_tree2',
          obj);
      },
      buildQueryCondition: function () {
        let obj = {};
        obj.cat_id_0 = this.formInline.fid;
        obj.cat_id_1 = this.formInline.areaId;
        obj.cat_id_2 = this.formInline.buildingId;
        obj.data_type = this.formInline.typeId;
        obj.date_type = this.date_tip;
        obj.date = this.formInline.date;
        obj.status = this.formInline.status;
        return obj;
      },
      changeDate: function () {
        if (this.formInline.dateType == 1) {
          this.date_format = 'yyyy-MM';
          this.date_des = 'month';
          this.date_tip = 'month_data';
          this.formInline.date = getNowFormatDate('month') + '';
        } else if (this.formInline.dateType == 2) {
          this.date_format = 'yyyy';
          this.date_des = 'year';
          this.date_tip = 'year_data';
          this.formInline.date = getNowFormatDate('year') + '';
        }

      },
      onChangeSelect: function (type) {
        let $this = this;
        if (type === 'part') {
          //建筑名称列表
          $this.getCategoryListByType('part', $this.formInline.areaId).then(function (json1) {
            $this.buildinglist = json1.data.data_list;
            $this.formInline.buildingId = $this.buildinglist[0].id;


          });
        } else {
          //分区列表
          $this.getCategoryListByType('park', $this.formInline.fid).then(function (json) {
            $this.areaList = json.data.data_list;
            $this.formInline.areaId = $this.areaList[0].id;

            //建筑名称列表
            $this.getCategoryListByType('part', $this.formInline.areaId).then(function (json1) {
              $this.buildinglist = json1.data.data_list;
              $this.formInline.buildingId = $this.buildinglist[0].id;


            });
          });
        }
      },
      onchangeType: function (tid) {
        this.formInline.typeId = tid;
        this.query();
      },
    }
  }
</script>
<style scoped lang="scss">
  .energy-evaluation-wrap {
    width: 100%;
    color: $light;

    .condition-warp {
      padding: 10px;
      background-color: $stable;
      width: 100%;
      .title-height{
        // margin-left:16px;
        // margin-right:8px;
      }
      .grid-row {
        margin: 5px;
      }
    }
    ul {
      padding: 0;
      margin: 0;
    }
    //按钮
    .default_btn {
      background: #0C1424;
      color: $light;
      border: none;
      padding: 10px 25px;
      margin-left: 10px;
      &.selected {
        background: $positive;
      }
      &:hover {
        background: $positive;
      }
    }
    .left-bar, .right-bar {
      background-color: $stable;
    }

    .content-block {
      margin-top: $box-outer-gap;
      #pie-chart-box {
        width: 100%;
        height: 200px;
      }
      .left-bar {
        padding: 10px 0;
        background-color: rgba(9,3,0,0.45);
        .cut-line {
          height: 1px;
          margin: 0 30px;
          background-color: #353C4A;
        }

        .name {
          margin: 0 auto;
          font-size: $font-size-base;
          text-align: center;
        }

        .block-default {
          position: relative;
          text-align: center;
          margin: 29px 40px 0;
          padding: 5px 0 10px;
          font-size: $font-size-base;
          border-radius: 4px;
          width: 200px;
          &:last-child {
            margin-top: 10px;
          }

          .type-name{
            position: absolute;
            top:7px;
            left:15px;
          }

          div {
            margin: 6px 0;
          }

          .sum {
            margin-top: 3px;
            font-size: 26px;
          }

          .arrow {
            margin-left: 3px;

            &.up {
              color: $alerm;
            }
            &.down {
              color: $normal;
            }
          }

          .doxi {
            color: $positive-fa;
          }

          i.iconfont {
            font-size: $font-size-larger;
          }

          &.elec {
            @include gradual-background-color(bottom, #B9ACEB, #8163F4);
          }

          &.water {
            @include gradual-background-color(bottom, #68C9E3, #6385F5);
          }

          &.gas {
            @include gradual-background-color(bottom, #68D4BF, #35A9C8);
          }
        }
      }

      .right-bar {
        padding: 15px 0;
        height: 890px;

        .box-title {
          margin-left: 10px;
          display: inline-block;
        }

        .top-bar {
          overflow: hidden;
          .right {
            padding-right: 20px;
          }
        }
      }

      .box-list {
        ul {
          overflow: hidden;
          .box-item {
            display: inline-block;
            width: 16.666%;
            height: 306px;
            float: left;

            .grid-content {
              margin: 17px 16px;
              padding: 10px 5px;
              // background-color: $bg;
              background-color: rgba(9,3,0,0.25);
              text-align: center;

              /deep/ path:first-child{
                stroke: rgba(123, 248, 250, 0.1);
              }

              .name {
                font-size: $font-size-base;
              }

              .item {
                margin: 10px 5px;
                overflow: hidden;

                .title, .val {
                  float: left;
                  width: 50%;
                }
                .title {
                  padding-right: 10px;
                  text-align: right;
                }
                .val {
                  padding-left: 1px;
                  text-align: left;

                  .status-block {
                    float: left;
                    width: 50%;
                    height: 24px;
                    line-height: 24px;
                    text-align: center;
                    border-radius: 2px;
                    &.nomal {
                      background-color: #01b882;
                    }
                    &.warning {
                      background-color: #efaf34;
                    }
                    &.alerm {
                      background-color: #ff7950;
                    }
                  }
                }

              }
            }
          }
        }

      }
    }

  }
</style>
