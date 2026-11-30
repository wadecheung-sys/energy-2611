<template>
  <div
    class="energy_comparison_wrap"
    v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <div class="grid-content">
      <el-button
        v-for="item in category_list"
        :class="['default_btn', item.id == curCategoryId?'selected':'']"
        @click="changeCategory(item)"
      >{{item.name}}
      </el-button>
    </div>

    <el-row :gutter="5" class="left-bar">
      <el-col :sm="6" :md="4">
        <div class="grid-content">
          <el-select v-model="type_id" @change="getTab">
            <el-option
              v-for="item in type_list"
              :value="item.id"
              :label="item.name"
              :key="item.id"
            ></el-option>
          </el-select>
          <p class="title-height">能源分项</p>
          <el-select v-model="fid" @change="changeFactory">
            <el-option
              v-for="item in factory_list"
              :key="item.category_id"
              :value="item.category_id"
              :label="item.text"
            ></el-option>
          </el-select>
          <p class="title-height">能源类型</p>
          <el-select v-model="tab_id" @click="changeTab(item.id)">
            <el-option
              v-for="item in tab_list"
              :value="item.id"
              :label="item.category_name"
              :key="item.id"
            ></el-option>
          </el-select>
          <p class="title-height">单位</p>
          <el-select v-model="unitId">
            <el-option
              v-for="item in unitList[type_id]"
              :value="item.id"
              :label="item.name"
              :key="item.id"
            ></el-option>
          </el-select>

          <p class="title-height">单位区域筛选</p>
          <category-tree :treeData="treeData" ref="categroyTree"></category-tree>
        </div>
      </el-col>
      <el-col :sm="18" :md="20" class="right-bar">
        <div class="select-bar">
          <div class="grid-content">
            <div class="date_wrap">
              <el-button
                v-for="item in date_list"
                :class="['default_btn', item.id == date_type?'selected':'']"
                @click="changeDate(item.id)"
              >{{item.name}}
              </el-button>
              <span class="select_name">时间范围：</span>
              <el-date-picker
                v-model="date_from"
                type="date"
                placeholder="选择开始日期"
                align="right"
                :type="date_des"
                :format="date_format"
                :value-format="date_format"
                :picker-options="pickerOptions0"
              ></el-date-picker>
              <span class="split_line">—</span>
              <el-date-picker
                v-model="date_to"
                type="date"
                placeholder="选择结束日期"
                align="right"
                :type="date_des"
                :format="date_format"
                :value-format="date_format"
                :picker-options="pickerOptions1"
              ></el-date-picker>
              <el-button class="default_btn selected" @click="getData">查询</el-button>
            </div>
          </div>
        </div>

        <div class="table_wrap">
          <el-row :gutter="10" v-if="curCategoryId === 2">
            <el-col :span="12">
              <div class="grid-content">
                <div class="title-wrap">
                  <el-tabs v-model="activeEnergy" @tab-click="hanldEnergyClick" stretch ref="tabs">
                    <el-tab-pane name="highEnergy"
                    >
                      <span slot="label" :class="['default_energy', energyIsShow == 0?'selected':'']">最高能耗</span>
                      <ul class="grid-block" v-if="energyIsShow===0">
                        <li class="block-item">
                          <div class="left param">能耗总量：</div>
                          <div class="left val">
                            <span
                              class="val-left"
                            >{{houseHold.high.amount.name}}</span>
                            <span
                              class="val-right"
                            >{{houseHold.high.amount.val}} {{lineYUnit}}</span>
                          </div>
                        </li>
                        <li class="block-item">
                          <div class="left param">单位能耗：</div>
                          <div class="left val"><span class="val-left">{{houseHold.high.per_square.name}}</span>
                            <span>{{houseHold.high.per_square.val}} {{lineYUnit}}</span>
                          </div>
                        </li>
                        <li class="block-item">
                          <div class="left param">人均能耗：</div>
                          <div class="left val">       <span
                            class="val-left"
                          >{{houseHold.high.per_population.name}}</span>
                            <span>{{houseHold.high.per_population.val}} {{lineYUnit}}</span>
                          </div>
                        </li>
                      </ul>
                    </el-tab-pane>
                    <el-tab-pane name="lowEnergy"
                    ><span slot="label" :class="['default_energy', energyIsShow == 1?'selected':'']">最低能耗</span>
                      <ul class="grid-block" v-if="energyIsShow===1">
                        <li class="block-item">
                          <div class="left param">能耗总量：</div>
                          <div class="left val">
                            <span class="val-left">{{houseHold.low.amount.name}}</span>
                            <span>{{houseHold.low.amount.val}} {{lineYUnit}}</span>
                          </div>
                        </li>
                        <li class="block-item">
                          <div class="left param">单位能耗：</div>
                          <div class="left val"><span class="val-left">{{houseHold.low.per_square.name}}</span>
                            <span>{{houseHold.low.per_square.val}} {{lineYUnit}}</span>
                          </div>
                        </li>
                        <li class="block-item">
                          <div class="left param">人均能耗：</div>
                          <div class="left val"><span class="val-left">{{houseHold.low.per_population.name}}</span>
                            <span>{{houseHold.low.per_population.val}} {{lineYUnit}}</span>
                          </div>
                        </li>
                      </ul>
                    </el-tab-pane>
                    <el-tab-pane name="avgEnergy"
                    ><span slot="label" :class="['default_energy', energyIsShow == 2?'selected':'']">平均能耗</span>
                      <ul class="grid-block" v-if="energyIsShow===2">
                        <li class="block-item">
                          <div class="left param">能耗总量：</div>
                          <div class="left val"><span class="val-left">{{houseHold.avg.amount}} {{lineYUnit}}</span>
                          </div>
                        </li>
                        <li class="block-item">
                          <div class="left param">单位能耗：</div>
                          <div class="left val"><span class="val-left">{{houseHold.avg.per_square}} {{lineYUnit}}</span>
                          </div>
                        </li>
                        <li class="block-item">
                          <div class="left param">人均能耗：</div>
                          <div class="left val"><span
                            class="val-left">{{houseHold.avg.per_population}} {{lineYUnit}}</span>
                          </div>
                        </li>
                      </ul>
                    </el-tab-pane>

                  </el-tabs>
                </div>
              </div>
            </el-col>
            <!-- 右边边的 -->
            <el-col :span="12">
              <div class="grid-content">
                <el-table
                  :data="energyTable"
                  :row-style="{height:'54px'}"
                  :cell-style="{padding:'0px'}"
                  :header-row-style="{height:'46px'}"
                  style="width: 100%;"
                  v-if="curCategoryId===2"
                >
                  <el-table-column prop="lx" label="类型"></el-table-column>
                  <el-table-column prop="count" label="统计数量"></el-table-column>
                  <el-table-column prop="highNumber" label="高于平均分户数量"></el-table-column>
                  <el-table-column prop="lowNumber" label="低于平均分户数量"></el-table-column>
                </el-table>
              </div>
            </el-col>
          </el-row>

          <div class="panel-bg">
            <div class="box-title">能耗总量对比</div>
            <div class="y-unit">({{lineYUnit}})</div>
            <div class="tool-box">
              <el-button
                type="reverse"
                @click="downLoad({title:'能耗同比柱状图',selector:'#bar-total-chart'})"
              >下载
              </el-button>
              <el-button
                type="reverse"
                @click="print({title:'能耗同比柱状图',selector:'#bar-total-chart'})"
              >打印
              </el-button>
            </div>
            <div class="bar-chart-box" id="bar-total-chart" v-if="barTotalChartData"></div>
            <div class="empty-data-warp bar-data" v-else>
              <empty-data></empty-data>
            </div>
          </div>

          <div class="panel-bg">
            <div class="box-title">平均能耗对比</div>
            <div class="y-unit">({{lineYUnit}})</div>
            <div class="tool-box">
              <el-button
                type="reverse"
                @click="downLoad({title:'平均能耗对比柱状图',selector:'#bar-cell-chart'})"
              >下载
              </el-button>
              <el-button
                type="reverse"
                @click="print({title:'平均能耗对比柱状图',selector:'#bar-cell-chart'})"
              >打印
              </el-button>
            </div>
            <div class="bar-chart-box" id="bar-cell-chart" v-if="barCellChartData"></div>
            <div class="empty-data-warp bar-data" v-else>
              <empty-data></empty-data>
            </div>
          </div>

          <!-- <div class="panel-bg">
            <div class="box-title">人均能耗对比</div>
            <div class="y-unit">({{lineYUnit}})</div>
            <div class="tool-box">
              <el-button
                type="reverse"
                @click="downLoad({title:'人均能耗对比状图',selector:'#bar-per-chart'})"
              >下载
              </el-button>
              <el-button
                type="reverse"
                @click="print({title:'人均能耗对比柱状图',selector:'#bar-per-chart'})"
              >打印
              </el-button>
            </div>
            <div class="bar-chart-box" id="bar-per-chart" v-if="barPerChartData"></div>
            <div class="empty-data-warp bar-data" v-else>
              <empty-data></empty-data>
            </div>
          </div> -->

          <div class="panel-bg table-content">
            <el-table
              v-if="tableData.length>0"
              border
              :data="tableData"
              tooltip-effect="dark"
              style="width: 100%"
            >
              <el-table-column
                :prop="$index"
                :label="item"
                v-for="(item,$index) in tableHeader"
              ></el-table-column>
            </el-table>
            <empty-data v-else></empty-data>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
  import emptyData from "@/pages/common/empty";
  import categoryTree from "@/components/categoryTree3";
  import {
    getFactoryList,
    getNowFormatDate,
    getLastDay,
    formatDate
  } from "@/utils/tools";

  export default {
    name: "energyComparison",
    data() {
      return {
        empty_token: false,
        loadLock: false,

        fid: "",
        factory_list: [],

        category_list: [
          {
            id: 1,
            name: "单位/部门"
          },
          // {
          //   id: 2,
          //   name: "分户能耗对比"
          // }
        ],
        curCategoryId: 1,
        date_type: 2,
        date_list: [
          // {
          //   id: 1,
          //   name: "日"
          // },
          {
            id: 2,
            name: "月"
          },
          {
            id: 3,
            name: "年"
          }
        ],
        date_format: "yyyy-MM",
        date_des: "month",
        date_tip: "month_data",
        date_from: "",
        date_to: "",
        pickerOptions0: {
          disabledDate: time => {
            if (this.date_to) {
              return (
                time.getTime() > new Date(this.date_to).getTime()
              );
            } else {
              return time.getTime() > Date.now();
            }
          }
        },
        pickerOptions1: {
          disabledDate: time => {
            let beginDateVal = this.date_from;
            if (beginDateVal) {
              return (
                time.getTime() <
                new Date(beginDateVal).getTime() -
                1 * 24 * 60 * 60 * 1000 +
                1 ||
                time.getTime() >
                Date.now() - 1 * 24 * 60 * 60 * 1000
              );
            } else {
              return (
                time.getTime() >
                Date.now() - 1 * 24 * 60 * 60 * 1000
              );
            }
          }
        },

        // 分户能耗对比界面控制最高和最低能耗显示和隐藏
        energyIsShow: 0, // 默认是最高的显示
        tab_id: 0,
        tab_list: [],

        type_id: 1,
        type_list: [
          {
            id: 1,
            name: "电"
          },
          // {
          //   id: 2,
          //   name: "水"
          // },
          // {
          //   id: 3,
          //   name: "气"
          // },
          {
            id: 4,
            name: "油"
          }
        ],
        unitId: 2,
        unitList: {
          1: [
            // {
            //   id: 1,
            //   name: "tce"
            // },
            {
              id: 2,
              name: "kWh"
            }
          ],
          2: [
            // {
            //   id: 1,
            //   name: "tce"
            // },
            {
              id: 2,
              name: "t"
            }
          ],
          3: [
            // {
            //   id: 1,
            //   name: "tce"
            // },
            {
              id: 2,
              name: "m³"
            }
          ],
          4: [
            // {
            //   id: 1,
            //   name: "tce"
            // },
            {
              id: 2,
              name: "L"
            }
          ]
        },
        usage: 0,

        houseHold: {
          high: {
            // 最高能耗
            amount: {
              val: 1.35,
              name: " "
            },
            per_square: {
              val: 0.03,
              name: " "
            },
            per_population: {
              val: 0.14,
              name: " "
            }
          },
          low: {
            // 最低能耗
            amount: {
              val: 0,
              name: ""
            },
            per_square: {
              val: 0,
              name: ""
            },
            per_population: {
              val: 0,
              name: ""
            }
          },
          avg: {
            // 平均能耗
            amount: 0,
            per_square: 0,
            per_population: 0
          }
        },
        //lineYUnit: 'tce',
        energyTable: [
          {lx: "能耗总量", count: "", highNumber: "", lowNumber: ""},
          {lx: "人均能耗", count: "", highNumber: "", lowNumber: ""},
          {lx: "单位能耗", count: "", highNumber: "", lowNumber: ""}
        ],
        activeEnergy: 'highEnergy',
        barTotalChartData: "1",
        barCellChartData: "1",
        barPerChartData: "1",
        tableData: ["1"],
        tableHeader: [],

        //tree
        //树结构数据
        treeData: [],
        defaultCheckedTreeKey: [],
        currentSelectedDis: '',
        obj:{},
        factory_id:0
      };
    },
    components: {
      emptyData,
      categoryTree
    },
    watch: {
    },
    computed: {
      lineYUnit: function () {
        let name = "tce";
        this.unitList[this.type_id].forEach(item => {
          if (item.id === this.unitId) {
            name = item.name;
          }
        });
        return name;
      }
    },
    created() {
      this.getTab();
      // this.getFactory();
      this.initDate();

    },
    mounted() {
      // 绑定监听事件
      window.addEventListener("resize", this.resizeHandler);

    },
    methods: {

      resizeHandler: function () {
        this.$echarts
          .init(document.getElementById("bar-total-chart"))
          .resize();
        this.$echarts
          .init(document.getElementById("bar-cell-chart"))
          .resize();
        // this.$echarts
          // .init(document.getElementById("bar-per-chart"))
          // .resize();
      },
      initDate() {
        if (this.date_type == 1) {
          //日
          this.date_from = getLastDay("", "month") + "-01";
          this.date_to = getLastDay();
        } else if (this.date_type == 2) {
          //月
          this.date_from = getLastDay("", "year") + "-01";
          this.date_to = getLastDay("", "month");
        }
        if (this.date_type == 3) {
          //年
          this.date_from = getLastDay("", "year").toString();
          this.date_to = getLastDay("", "year").toString();
        }
      },
      getTab(id) {
        let tab_id = "";
        if (id) {
          tab_id = id;
        } else {
          tab_id = this.type_id;
        }
        this.$post("php", "efficiency_data/get_tab_title", {
          data_type: tab_id
        }).then(response => {
          this.tab_list = response.data.data_list;
          this.tab_id = this.tab_list[0].id;
          this.getFactory()
        });
      },

      getTree(isRefreshChartFlag) {
        console.log('----------'+this.fid)
        this.$post("php", "common/get_category_tree2", {
          room_type: this.type_id,
          room_id : 0, 
          category_type: 63,
          parent_category_id: this.fid
        
        }).then(response => {
          this.treeData = response.data.data_list;
          // let ids = this.getTreeChildId(response.data.data_list);
          // console.log('++++++')
          // console.log(ids)
          // ids.forEach((item, index) => {
          //   this.defaultCheckedTreeKey.push(item);
          // });
          // console.log(this.defaultCheckedTreeKey)
          if (isRefreshChartFlag) {
            setTimeout(() => {
              this.getData();
            });
          }
        });
      },
      // getTree (obj) {
      //   getTreeListByParams(obj).then((res) => {
      //     if (res.status === 200) {
      //       this.treeData = res.data.data_list;
      //       let ids = this.getTreeChildId(res.data.data_list);
      //       ids.forEach((item, index) => {
      //         this.defaultCheckedTreeKey.push(item);
      //       });

      //       this.getData();
      //     }

      //   });
      // },
      getTreeChildId: function (data) {
        let result = [];
        let rr = function (arr) {
          arr.forEach(function (item, i) {
            result.push(item.id);
            if (item.nodes.length > 0) {
              rr(item.nodes);
            }
          });
        };
        rr(data);

        return result;
      },
      hanldEnergyClick(tab, event) {

        if (tab.name == "highEnergy") {

          this.energyIsShow = 0

        } else if (tab.name == "lowEnergy") {
          this.energyIsShow = 1
        } else if (tab.name == "avgEnergy") {
          this.energyIsShow = 2
        }
      },

      getData() {
        this.loadLock = true;
        this.$post(
          "php",
          "Efficiency_compare/index",
          this.buildCondition()
        ).then(response => {
          if (response.status === 200) {
            let data = response.data;

            this.barTotalChartData = data.data_list.amount.data;
            this.barCellChartData = data.data_list.per_square.data;
            // this.barPerChartData = data.data_list.per_population.data;
            // let xAxisData=[]
            // data.data_list.table_content.forEach((item,i)=>{
            //   xAxisData.push(''+item.area+'-'+business_name)
            // })
            this.renderChartByType(
              "bar-total-chart",
              data.data_list.amount
            );
            this.renderChartByType(
              "bar-cell-chart",
              data.data_list.per_square
            );
            // this.renderChartByType(
            //   "bar-per-chart",
            //   data.data_list.per_population
            // );

            if (this.curCategoryId === 2) {
              this.houseHold = data.data_list.detail;

              this.energyTable[0]["count"] =
                data.data_list.detail.count.amount;

              this.energyTable[0].highNumber =
                data.data_list.detail.avg_higher.amount;
              this.energyTable[0].lowNumber =
                data.data_list.detail.avg_lower.amount;

              this.energyTable[1].count =
                data.data_list.detail.count.per_square;
              this.energyTable[1].highNumber =
                data.data_list.detail.avg_higher.per_square;
              this.energyTable[1].lowNumber =
                data.data_list.detail.avg_lower.per_square;

              this.energyTable[2].count =
                data.data_list.detail.count.per_population;
              this.energyTable[2].highNumber =
                data.data_list.detail.avg_higher.per_population;
              this.energyTable[2].lowNumber =
                data.data_list.detail.avg_lower.per_population;
            }
            this.tableHeader = data.data_list.table_title;
            this.tableData = data.data_list.table_content;
          }

          this.loadLock = false;
        });
      },
      buildCondition: function () {
        let obj = {};
        //特殊处理能耗分类为“全部”时，选择总用电/水/气量的useage均为0，能耗分类值对应电/水/气即data_type为1/2/3；
        let dataType = this.type_id,
          usage = this.tab_id;
        if (this.type_id === 0 && this.tab_id !== 0) {
          dataType = this.tab_id;
          usage = 0;
        }

        obj.factory_category_id = this.fid;
        obj.rank_type = '2';
        obj.data_type = this.type_id;
        obj.unit_type = this.unitId;
        obj.usage = usage;
        // if (this.$refs.tree.getCheckedKeys().length > 0) {
        //   let allNode = [];
        //   console.log('-------------------')
        //   console.log(this.$refs.tree.getCheckedKeys());
        //   console.log('-------------------22222222222222222')
        //   console.log(this.$refs.tree.getHalfCheckedKeys());

        //   allNode = this.$refs.tree.getCheckedKeys().concat(this.$refs.tree.getHalfCheckedKeys()).join(',');
        //   obj.select_category_ids = allNode;
        // } else {
        //   obj.select_category_ids = '';
        // }
        obj.select_category_ids = this.$refs.categroyTree.getTreeIdStr();
        obj.date_type = this.date_tip;
        obj.date_from = this.date_from;
        obj.date_to = this.date_to;
        return obj;
      },
      renderChartByType: function (container, json) {
        let $this = this;
        let barChart = this.$echarts.init(
          document.getElementById(container)
        );

        //初始化平均值
        let avgData = [],
          len = json.data.length;
        for (let i = 0; i < len; i++) {
          avgData.push(json.avg);
        }

        let option = {
          title: {
            text: "",
            subtext: ""
          },
          legend: {
            orient: "horizontal",
            //            right: "240",
            icon: "circle",
            textStyle: {
              //图例文字的样式
              color: "#fff"
            },
            data: json.legend
          },
          color: ["#7BF8FA", "#FFFF00", "#8fcb26"],
          tooltip: {
            trigger: "axis",
            formatter: function (params) {
              let res = params[0].name + "<br/>";
              let seriesName = "",
                seriesData = 0;
              let i = 0;
              for (i; i < params.length; i++) {
                if (params[i].seriesName === "平均值") {
                  let difference = (
                    params[0].data - params[i].data
                  ).toFixed(2);
                  if (difference > 0) {
                    seriesName = "高于" + params[i].seriesName;
                  } else if (difference < 0) {
                    seriesName = "低于" + params[i].seriesName;
                  } else {
                    seriesName = "等于" + params[i].seriesName;
                  }
                  //差值取绝对值
                  seriesData = Math.abs(difference);
                } else {
                  seriesData = params[i].data;
                  seriesName = params[i].seriesName;
                }
                res +=
                  params[i].marker +
                  seriesName +
                  "：" +
                  seriesData +
                  "（" +
                  $this.lineYUnit +
                  "）" +
                  "<br>";
              }
              return res;
            }
          },
          xAxis: {
            type: "category",
            boundaryGap: true,
            data: json.xAxis,
            axisLabel: {
              interval:0,
              rotate:-30,
              textStyle: {
                color: "#fff"
              }
            }
          },
          grid: {
            left: 60,
            top: 70,
            right: 80,
            bottom: 40
          },
          yAxis: {
            axisLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              textStyle: {
                color: "#FFFEFE"
              }
            },
            splitLine: {
              show: true,
              lineStyle: {
                //设置刻度线粗度(粗的宽度)
                width: 1,
                //颜色数组，数组数量要比刻度线数量大才能不循环使用
                color: "#222A44"
              }
            }
          },
          dataZoom: [
            {
              type: "inside"
            }
          ],
          series: [
            {
              // For shadow
              type: "bar",
              barWidth: 8,
              name: json.legend[0],
              data: json.data,
              animation: false,
              itemStyle: {
                barBorderRadius: [5, 5, 0, 0]
              }
            },
            {
              name: json.legend[1],
              type: "line",
              data: avgData,
              lineStyle: {
                width: 3,
                type: "dashed"
              }
            },
            {
              type: "bar",
              barWidth: 8,
              name: json.legend[2],
              data: json.mubiao,
              animation: false,
              itemStyle: {
                barBorderRadius: [5, 5, 0, 0]
              }
            },
          ]
        };

        barChart.setOption(option);
      },
      getFactory() {
        this.$post("php", "Common/get_category_tree2", {
          room_type: this.type_id,
          room_id : 0, 
          category_type: 63
        }).then(
          response => {
            // response.data.data_list.pop()//删除第二条
            this.factory_list = response.data.data_list;
            // this.factory_id = response.data.project_id;
            this.fid = this.factory_list[0].category_id;
            console.log('======'+this.fid)

            this.getTree(true);
          }
        );
      },
      getNameBytype(id) {
        let name = "";
        this.tab_list.forEach(function (item) {
          if (item.id === id) {
            name = item.category_name;
          }
        });

        return name;
      },
      changeFactory: function (id) {
        this.fid = id
        this.getTree();
      },
      changeDate(date_id) {
        if (date_id == 1) {
          //日
          this.date_format = "yyyy-MM-dd";
          this.date_des = "date";
          this.date_tip = "day_data";
        } else if (date_id == 2) {
          this.date_format = "yyyy-MM";
          this.date_des = "month";
          this.date_tip = "month_data";
        } else if (date_id == 3) {
          this.date_format = "yyyy";
          this.date_des = "year";
          this.date_tip = "year_data";
        }
        this.date_type = date_id;
        this.initDate();
      },
      changeCategory: function (curItem) {
        this.curCategoryId = curItem.id;
        this.getTree();
      },
      getIdsByTree: function (data) {
        this.checkTreeId = data;
      },
      changeTab(tab_id) {
        this.tab_id = tab_id;
      },
      getEnergyData(flag) {
        if (flag === 0) {
          this.energyIsShow = 0;
          console.log(0);
        } else if (flag === 1) {
          this.energyIsShow = 1;
          console.log(1);
        } else {
          this.energyIsShow = 2;
          console.log(2);
        }
      },
      print: function (option) {
        this.printHtml({
          htmlTitle: option.title,
          selector: option.selector,
          type: "canvas",bgColor:'#000'
        });
      },
      downLoad: function (option) {
        this.getPdf({htmlTitle: option.title, selector: option.selector,bgColor:'#000'});
      }
    }
  };
</script>

<style scoped lang="scss">
  .energy_comparison_wrap {
    color: $light;
    ul {
      margin: 0;
      padding: 0;
    }

    .y-unit {
      position: absolute;
      top: 60px;
      left: 26px;
      color: #fff;
      z-index: 999;
    }

    //按钮
    .default_btn {
      background: #0c1424;
      color: $light;
      border: none;
      padding: 10px 25px;
      margin-left: 10px;

      &.selected {
        background: $positive;
      }
    }

    // 能耗
    .default_energy {
      color: $light;
      border: none;
      margin: 0 auto;
      padding: 10px 70px;
      border-right: 1px solid #0c1424;
      border-left: 1px solid #0c1424;
      border-bottom: 1px solid #0c1424;

      &.selected {
        background: $positive;
        width: 200px;
        height: 40px;
      }
    }

    .grid-content {
      background-color: $stable;

      padding: 10px;
      //padding-left: 10px;
      .title-wrap {
        text-align: center;

        .el-tabs__nav-wrap {
          /deep/ .el-tabs__nav-scroll {
            /*border:5px solid red !important;*/
          }

        }

        // line-height: 100%;
        .color-default {
          background-color: red;
          display: inline-block;
          /*width: 200px;*/
          /*height:40px;*/
        }

        /deep/ .el-tabs__nav {
          width: 669px;
          border: 2px solid $stable !important;

          .el-tabs__active-bar {
            width: 0 !important;

          }

        }

        /deep/ .el-tabs__item {
          height: 40px;
          padding: 0 0px;
          color: #fff;
          border-bottom-color: transparent;

        }

        .is-top {
          width: 0 !important;
        }


        margin-left: 0;

        .title {
          display: inline-block;
          width: 32.9%;
          min-height: 40px;
          margin-bottom: 3px;
          cursor: pointer;
        }

        .title-left,
        .title-middle {
          border-right: 1px solid #0c1424;
        }

        .title-right {
          margin-right: 0;
        }
      }

      .wrap-title {
        background-color: $positive;
      }

      .select-wrap {
        background-color: #0c1424;
        padding-right: 2px;
      }

      .title-wrap-right {
        text-align: center;
        min-height: 49px;
        line-height: 49px;
        margin-bottom: 3px;

        .title-right {
          display: inline-block;
          width: 20%;
          height: 30px;
          line-height: 30px;
        }
      }

      .select_name {
        margin-left: 8px;
      }

      .title-height {
        margin-top: 16px;
        margin-bottom: 8px;
      }
    }

    .left-bar {
      margin-top: $box-outer-gap;
    }

    .table_wrap,
    .tab_wrap {
      /*margin-top: 10px;*/
    }

    .table_wrap {
      overflow: hidden;

      .has-gutter {
        th {
          height: 50px;
        }
      }

      .grid-content {
        min-height: 205px;

        table {
          height: 100%;
        }

        .title {
          text-align: center;
          padding: 13px 0;
          border-bottom: 1px solid $bg;
        }

        .grid-block {
          overflow: hidden;
          margin-top: 10px;

          .block-item {
            overflow: hidden;
            margin: 8px 0;
            min-height: 37px;

            .left {
              &.param {
                margin-bottom: 3px;
                margin-left: 15px;
              }

              &.val {
                text-align: left;
                color: $positive-fa;
                display: inline-block;

                .val-left {
                  margin-left: 10px;
                  margin-right: 3px;
                  display: inline-block;
                  margin-top: 1px;
                }
              }
            }
          }
        }
      }

      .panel-bg {
        background-color: $stable;
        margin-top: $box-outer-gap;
        padding: $box-inner-gap;
        position: relative;

        .tool-box {
          position: absolute;
          right: 25px;
          top: 25px;
          z-index: 999;
        }

        .bar-chart-box {
          height: 360px;
          width: 100%;
        }

        &.table-content {
          padding: 10px;
          margin-bottom: 30px;
        }
      }
    }
  }
</style>
