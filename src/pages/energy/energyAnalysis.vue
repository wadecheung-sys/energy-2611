<template>
    <div
        class="energy_rank_wrap"
        v-loading="loadLock"
        element-loading-text="拼命加载中"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0.8)"
    >
        <!-- 这是最上面的两个tab选择按钮 建筑能耗排名  分户能耗排名-->
        <div class="grid-content">
            <!-- <el-button
                v-for="item in category_list"
                :class="['default_btn', item.id == curCategoryId?'selected':'']"
                @click="changeCategory(item)"
            >{{item.name}}
            </el-button> -->
            集装箱
        </div>

        <el-row :gutter="5" class="left-bar">
            <!-- 一行有两列 -->
            <!-- 第一列 -->
            <el-col :sm="6" :md="4">
                <div class="grid-content">
                  <p class="title-height">能耗类型</p>
                    <!-- 获取类型 的数据 -->
                    <el-select v-model="type_id" @change="getTab">
                        <el-option v-for="item in type_list" :value="item.id" :label="item.name"
                                   :key="item.id"></el-option>
                    </el-select>

                    <p  v-if="showElecData" class="title-height">配电室</p>
                    <el-select  v-if="showElecData" v-model="fid" @change="changeTree">
                        <el-option
                            v-for="item in factory_list"
                            :key="item.id"
                            :value="item.id"
                            :label="item.category_name"
                        ></el-option>
                    </el-select>
                    
                    <p class="title-height">能源分项</p>
                    <!-- 获取分享的数据 -->
                    <el-select v-model="tab_id" @change="changeTab">
                        <el-option
                            v-for="item in tab_list"
                            :value="item.id"
                            :label="item.category_name"
                            :key="item.id"
                        ></el-option>
                    </el-select>

                    <p class="title-height">单位</p>
                    <!-- 获取单位的数据 -->
                    <el-select v-model="unit_id">
                        <el-option
                            v-for="item in unit_listArr"
                            :value="item.id"
                            :label="item.name"
                            :key="item.id"
                            @change="getUnit"
                        ></el-option>
                    </el-select>
                    <p class="title-height">单位区域筛选：</p>
                    <category-tree :treeData="treeData" ref="categroyTree"></category-tree>
                </div>
            </el-col>
            <!-- 第二列 -->
            <el-col :sm="18" :md="20" class="right-bar">
                <div class="grid-content">
                    <!-- 这是右边第一行的日期的选择 -->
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

                <!-- 这是图表-->
                <div class="table_wrap">
                    <div class="panel_bg">
                        <div class="box-title">{{title}}</div>
                        <div class="y_unit">({{yUnit}})</div>
                        <div class="tool_box">
                            <el-button
                                type="reverse"
                                class="default_btn right"
                                @click="print({title:'能耗趋势分析',selector:'#chartContainer'})"
                            >打印
                            </el-button>
                            <el-button
                                type="reverse"
                                class="default_btn right"
                                @click="downLoad({title:'能耗趋势分析',selector:'#chartContainer'})"
                            >下载
                            </el-button>
                        </div>
                        <div id="chartContainer" class="chart_box" tooltip-effect="dark" v-show="chartData"></div>
                        <div class="empty-data-warp bar-data" v-show="!chartData">
                            <empty-data></empty-data>
                        </div>
                    </div>
                </div>
            </el-col>
        </el-row>
    </div>
</template>

<script>
  import emptyData from "@/pages/common/empty";
  import categoryTree from "@/components/categoryTree2";
  import { getFactoryList, getNowFormatDate, getLastDay } from "@/utils/tools";

  export default {
    name: "energyAnalysis",
    data () {
      return {
        showElecData: 1,
        loadLock: false,
        fid: 6000,
        factory_list: [],
        // 之前是数组，现在成对象
        treeData: {},
        category_list: [
          {
            id: 1,
            name: "单位/部门"
          },
          // {
          //   id: 2,
          //   name: "分户能耗趋势分析"
          // }
        ],
        curCategoryId: 1,
        date_type: 1,
        date_list: [
          {
            id: 1,
            name: "日"
          },
          {
            id: 2,
            name: "月"
          },
          {
            id: 3,
            name: "年"
          }
        ],
        date_format: "yyyy-MM-dd",
        date_des: "date",
        date_tip: "day_data",
        date_from: "",
        date_to: "",
        pickerOptions0: {
          disabledDate: time => {
            if (this.date_to) {
              return time.getTime() > new Date(this.date_to).getTime();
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
                1 || time.getTime() > Date.now() - 1 * 24 * 60 * 60 * 1000
              );
            } else {
              return time.getTime() > Date.now() - 1 * 24 * 60 * 60 * 1000;
            }
          }
        },
        tab_id: "",
        tab_category_name: "",
        tab_list: [],
        type_id: 1, //能耗类型的ID
        unit_listArr: [],
        unit_id: 2, //单位的ID 当没有选择的时候默认显示的tce
        title: "",
        unit_type_name: "",
        xAxisData: [],
        barData: 1,
        chartData: [],
        flag: 1,
        factoryCategoryId:6000,
        type_list: [
          {
            id: 1,
            name: "电",
            unit_list: [
              { id: 1, name: "tce" },
              { id: 2, name: "kWh" }
            ]
          },
          {
            id: 2,
            name: "水",
            unit_list: [
              { id: 1, name: "tce" },
              { id: 2, name: "t" }
            ]
          },
          // {
          //   id: 3,
          //   name: "气",
          //   unit_list: [
          //     { id: 1, name: "tce" },
          //     { id: 2, name: "m³" }
          //   ]
          // },
          // {
          //   id: 4,
          //   name: "油",
          //   unit_list: [
          //     { id: 1, name: "tce" },
          //     { id: 2, name: "L" }
          //   ]
          // }
        ],

        usage: 0,
        yUnit: "tce"
      };
    },
    components: {
      emptyData,
      categoryTree
    },

    mounted () {
      let $this = this;
      $this.getFactory();
      $this.initUnit();
      $this.initDate();
      $this.getTab();

      //this.loadChartData(option);
      this.$nextTick(() => {
        // $this.getData();
      });
    },
    methods: {
      resizeHandler () {
        this.$echarts.init(document.getElementById("chartContainer")).resize();
      },
      changeTree (id) {
        this.factoryCategoryId = id
        this.getTree();
      },
      async getData () {
        let $this = this;
        this.loadLock = true;
        this.$post(
          "php",
          "Efficency_trend/index",
          await this.buildCondition()
        ).then(response => {
          this.loadLock = false;
          let data = response.data;
          this.chartData = response.data.list;
          document.getElementById("chartContainer").style.width = 1370 + "px";
          document.getElementById("chartContainer").style.height = 480 + "px";
          $this.renderEneryConsumChart("chartContainer", response.data);

        });

      },
      initUnit () {
        this.type_list.forEach(item => {
          if (item.id === this.type_id) {
            this.unit_listArr = item.unit_list;
          }
        });
      },
      // 格式时间
      initDate () {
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
      // 初始化能源分项
      getTab (id) {
        if(id==1){
          //电
          this.factoryCategoryId=6000
          this.showElecData = 1
        }else if(id==2){
          //水
          this.factoryCategoryId=203
          this.showElecData = 0
        }
        this.getTree(true);
        // 当第一个select选择框v-model的值改变时，发请求获取第二个数据框中的下拉列表
        let tab_id = "";
        this.type_list.forEach(item => {
          // 更改水电气  就变单位
          if (id === item.id) {
            this.unit_listArr = item.unit_list;
            this.unit_id = this.unit_listArr[1].id;
          }
        });
        this.$post("php", "Efficiency_data/get_tab_title", {
          //带着能源类型的id发请求
          data_type: this.type_id
        }).then(response => {
          this.tab_list = response.data.data_list; //tab_list是第二个下拉框中的要遍历的数据
          this.tab_id = this.tab_list[0].id; // 更新第二个select的id
        });
      },
      // 获取树
      getFactory () {
        this.$post("php", "Common/get_factory_category_list", {}).then(
          response => {
            //去掉最后一项
            // let popdata = response.data.data_list.pop();
            this.factory_list=response.data.data_list
            this.fid = this.factory_list[0].id;
            // this.getTree();
          }
        );
      },
      getTree (isRefreshChartFlag) {
        this.$post("php", "efficiency_data/get_area_tree", {
          factory_category_id: this.factoryCategoryId,
          is_merchant: this.curCategoryId === 1 ? 0 : 1,
          count: 0
        }).then(response => {
          this.treeData = response.data;
          if (isRefreshChartFlag) {
            setTimeout(() => {
              // this.getData();
            });
          }
        });
      },
      // 获取能源分项中的id
      changeTab (id) {
        this.tab_id = id;
        this.tab_list.forEach(item => {
          if (item.id === id) {
            this.tab_category_name = item.category_name;
          }
        });
      },
      // 单位选择的函数getUnit
      getUnit (id) {
        this.unit_listArr.forEach(item => {
          if (id === item.id) {
            this.unit_type_name = item.name;
            this.unit_id = item.id;
          }
        });
      },

      // 改变右边日期
      changeDate (date_id) {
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
      // tab切换按钮
      changeCategory: function (curItem) {
        this.curCategoryId = curItem.id;

        this.getTree(true);
      },
      renderEneryConsumChart (container, data) {
        this.resizeHandler();
        let $this = this;

        let eneryConsumChart = this.$echarts.init(
          document.getElementById(container)
        );
console.log(data.title);
        this.title = data.title;
        this.yUnit = data.unit;
        let yUnit = data.unit;

        let option = {
          color: [
            "#7BF8FA",
            "#3567E7",
            "#FE8281",
            "#FFAB01",
            "#CC4B08",
            "#6EC759",
            "#ff9374",
            "#85d1c1",
            "#ef7184",
            "#db96fb",
            "#3374f6"
          ],
          tooltip: {
            trigger: "axis",
            backgroundColor: "rgba(0,0,0,0.3)",
            extraCssText:'z-index:-1',
            position: function (point, params, dom, rect, size) {
              return [point[1], 30]
            },
            formatter: function (params) {
              let newParams = [];

              for (let i = 0; i < data.list.length; i++) {
                for (let j = 0; j < params.length; j++) {
                  if (data.list[i].name === params[j].seriesName) {
                    newParams.push(params[j]);
                  }
                }
              }

              newParams[0].name = newParams[0].name.replace(/\//g, "-");

              let res =
                newParams[0].name +
                " " +
                "  " +
                "      单位 :" +
                "  (" +
                yUnit +
                ") " +
                "<br/>";

              let str = '';
              str += res;
              str +=`<br/>`;
              // str += `<div style="display:inline-block;float:left;text-aligh:left">`
              newParams.forEach((m, index) => {
                // str +=  `<span class="chart-tooltip-color" style="display: inline-block; margin-right: 10px; background-color: ${m.color}; width: 10px; height: 10px; border-radius:100%; margin-right: 5px"></span>`;
                // str += `${m.seriesName}：${m.data}`;
                // // str += `</div>`
                // str += `${index % 4 === 0 ? '</div><br/><div >' : ''}`; //一排放几个可根据实际情况改变

                  str += `
                    <div style="display: block;height:20px;width: 33%;float:left;">
                      <i style="width: 10px;height: 10px;display: inline-block;background: ${m.color};border-radius: 10px;"></i>
                      <span>${m.seriesName}：${m.data}</span>
                    </div>`
              });
              return str;

              // newParams[0].name = newParams[0].name.replace(/\//g, "-");

              // let res =
              //   newParams[0].name +
              //   " " +
              //   "  " +
              //   "      单位 :" +
              //   "  (" +
              //   yUnit +
              //   ") " +
              //   "<br/>";
              // for (let i = 0; i < newParams.length; i++) {
              //   if (newParams[i].seriesName.indexOf("温度") != -1) {
              //     newParams[i].data = newParams[i].data + " " + "°C";
              //   } else {
              //     newParams[i].data = newParams[i].data;
              //   }

              //   res +=
              //     newParams[i].marker +
              //     newParams[i].seriesName +
              //     ":   " +
              //     "  " +
              //     newParams[i].data +
              //     "<br>";
              // }

              // return res;
            }
          },
          toolbox: {
            show: true
          },
          grid: {
            x: 35,
            y: 40,
            x2: 32,
            y2: 10,
            top: 50,
            containLabel: true
          },
          legend: {
            type: 'scroll',
            icon : 'rect',
            itemWidth: 12,
            itemHeight: 10,
            pageIconColor: '#fff',
            pageTextStyle: {
              color: '#fff'
            },
            itemGap: 20,
            data: data.list,
            icon: "circle",
            top: 0,
            textStyle: {
              color: "#fff"
            }
          },

          xAxis: [
            {
              type: "category",
              data: data.x_axis,
              axisLabel: {
                textStyle: {
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 300
                }
              },
              axisTick: {
                show: false
              }
            }
          ],
          yAxis: [
            {
              type: "value",
              axisLine: {
                show: false
              },
              position: "left",
              splitLine: {
                show: false,
                lineStyle: {
                  color: "#202A46"
                }
              },
              axisTick: {
                show: false
              },
              axisLabel: {
                textStyle: {
                  color: "#fff" //这是y轴的颜色
                },
                formatter: "{value}"
              }
            },
            {
              type: "value",
              axisLine: {
                show: false
              },
              position: "right",
              splitLine: {
                show: true,
                lineStyle: {
                  color: "#202A46"
                }
              },
              axisLabel: {
                textStyle: {
                  color: "#fff" // 这是y轴的颜色
                },
                formatter: "{value} "
              }
            }
          ],
          series: data.list
        };

        eneryConsumChart.setOption(option, true);

        eneryConsumChart.resize();
      },
      buildCondition () {
        let obj = {};
        obj.factory_category_id = this.factoryCategoryId;
        obj.trend_type = this.curCategoryId;
        obj.unit_type = this.unit_id;
        obj.usage = this.tab_id;
        obj.usagename = this.tab_category_name;
        obj.select_category_ids = this.$refs.categroyTree.getTreeIdStr();
        obj.date_type = this.date_type;
        obj.data_type = this.type_id
        obj.date_from = this.date_from;
        obj.date_to = this.date_to;
        return obj;
      },

      print: function (option) {
        this.printHtml({
          htmlTitle: option.title,
          selector: option.selector,
          type: "canvas",
          bgColor:'#000'
        });
      },
      downLoad: function (option) {
        this.getPdf({ htmlTitle: option.title, selector: option.selector ,bgColor:'#000'});
      }
    }
  };
</script>

<style scoped lang="scss">
    .energy_rank_wrap {
        color: $light;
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

        .grid-content {
            background-color: $stable;
            padding: $box-inner-gap;

            .select_name {
                margin-left: 8px;
            }
        }

        .left-bar {
            margin-top: $box-outer-gap;

            .title-height {
                margin-top: 16px;
                margin-bottom: 8px;
            }

            .category-tree {
                margin-top: 0;
            }
        }


        .panel_bg {
            background-color: $stable;
            position: relative;
            width: 100%;
            margin-bottom: 80px;
            padding: $box-inner-gap;
            margin-top: $box-outer-gap;

            .tool_box {
                position: absolute;
                right: 25px;
                top: 7px;
                z-index: 999;
            }
        }

        .y_unit {
            background-color: $stable;
            position: absolute;
            // color: #fff;
            z-index: 999;
            top: 60px;
            left: 40px;
        }

        .chart_box {
            margin-top: 10px;
            height: 490px;
            width: 100%;
        }
    }
</style>
