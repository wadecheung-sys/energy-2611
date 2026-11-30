<template>
    <div class="con_wrap" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <div class="bar_wrap clear">
        <!-- <el-button v-for="item in type_list" :class="['left','type_btn',item.id == type?'selected_btn':'']" @click="changeType(item.id)">{{item.name}}</el-button> -->
        <el-select class="left select_con" v-model="fid" placeholder="请选择厂区">
          <el-option v-for="item in factory_list" :key="item.id" :value="item.id" :label="item.name"></el-option>
        </el-select>
        <el-button v-for="item in date_list" :class="['left','type_btn',item.id == date_type?'selected_btn':'']" @click="changeDate(item.id)">{{item.name}}</el-button>
        <div class="left select_wrap">
          <span class="select_name left">选择日期：</span>
          <div class="left">
            <el-date-picker
              v-model="date_from"
              type="date"
              placeholder="选择开始日期"
              align="right"
              :type="date_des"
              :format='date_format'
              :value-format="date_format"
              :picker-options="pickerOptions0">
            </el-date-picker>
            <span class="split_line">—</span>
            <el-date-picker
              v-model="date_to"
              type="date"
              placeholder="选择结束日期"
              align="right"
              :type="date_des"
              :format='date_format'
              :value-format="date_format"
              :picker-options="pickerOptions1">
            </el-date-picker>
        </div>
      </div>
        <el-button class="left" type="primary" @click="query">查询</el-button>
      </div>
      <div class="box_con">
        <div class="select_wrap">
          <el-button :class="['left', 'l_btn', cate_type == 1?'selected_btn':'']" @click="changeCateType(1)" v-if="isTsg">分公司</el-button>
          <!-- <el-button :class="['left', 'r_btn', cate_type == 3?'selected_btn':'']" @click="changeCateType(3)">支路</el-button> -->
          <el-select class="select_con" v-model="cate_id" @change="query">
            <el-option v-for="item in cate_list" :value="item.category_id" :key="item.category_id" :label="item.category_name"></el-option>
          </el-select>
        </div>
        <h3 class="con_title">{{title}}</h3>
        <div class="chart_box clear">
          <div class="flow_chart left" id="flow_chart" v-if="flow_data == '1'"></div>
          <div class="empty-data-warp left" v-else-if="flow_data == '2'">
            <div class="empty-warp">
              <img src="../../assets/images/common/chart_empty.png" class="empty-img"></img>
              <span class="empty-text">所选时段{{flow_des}}能耗为0</span>
            </div>
          </div>
          <div class="empty-data-warp left" v-else>
            <empty-data></empty-data>
          </div>
          <p class="unit_p">单位：tce</p>
          <p class="tip">注：能流图未显示的分项/支路能耗为0</p>
          <div class="left pie_wrap">
            <!-- <div> -->
              <!-- <div class="pie_chart" id="pie_chart" v-if="pie1_data"></div> -->
              <!--<div>-->
                <!-- <empty-data class="pie_chart" v-else></empty-data> -->
              <!--</div>-->
            <!-- </div> -->
            <!-- <div> -->
              <!-- <div class="pie_chart" id="pie_chart2" v-if="pie2_data"></div> -->
              <!--<div class="pie_chart" v-else>-->
                <!-- <empty-data class="pie_chart" v-else></empty-data> -->
              <!--</div>-->
            <!-- </div> -->

          </div>
        </div>
      </div>
    </div>
</template>

<script>
  import {getFactoryList,getNowFormatDate,getLastDay} from '@/utils/tools'
  import {getSession} from '@/utils/tools'
  import emptyData from '@/pages/common/empty'
    export default {
        name: 'energyFlowDiagram',
        data() {
            return {
              title: getSession('company_name')=='集装箱'?'集装箱能流图':'唐山港能流图',
              isTsg:getSession('company_name')=='集装箱'?false:true,
              loadLock: false,
              fid: '',
              factory_list: [],
              date_from: '',
              date_to: '',
              pickerOptions0: {
                disabledDate: (time) => {
                  if(this.date_to){
                    return time.getTime() > new Date(this.date_to).getTime();
                  }else{
                    return time.getTime() > Date.now();
                  }

                }
              },
              pickerOptions1: {
                disabledDate: (time) => {
                  let beginDateVal = this.date_from;
                  if (beginDateVal) {
                    return time.getTime() < new Date(beginDateVal).getTime() - (1 * 24 * 60 * 60 * 1000)+1  || time.getTime() > Date.now();
                  }else{
                    return time.getTime() > Date.now();
                  }
                }
              },
              cate_id: '',
              cate_list: [],
              type_list:[
                {
                  name: '电',
                  id: 1
                },
//                {
//                  name: '水',
//                  id: 2
//                },
//                {
//                  name: '气',
//                  id: 3
//                }
              ],
              type: 1,
              date_list:[
                {
                  name: '日',
                  id: 1
                },
                {
                  name: '月',
                  id: 2
                },
                {
                  name: '年',
                  id: 3
                }
              ],
              date_type: 1,
              date_format:'yyyy-MM-dd',
              date_des: 'date',
              now_date_type: 'day_data',
              cate_type: 1,
              flow_data: 1,
              flow_nodes: [],
              flow_links: [],
              pie1_legend: [],
              pie1_data: [],
              pie1_title: '',
              pie2_legend: [],
              pie2_data: [1],
              pie2_title: '',
              flow_des: ''
            }
        },
      components: {
        emptyData
      },
        mounted() {
          this.loadLock = true;
          this.initDate();
          getFactoryList().then((response)=>{
            this.factory_list = response.data.data_list;
            this.fid = this.factory_list[0].id;
            this.initSelected();
            this.query();
          });
        },
        methods: {
          initDate() {
            if (this.date_type == 1) {//日
              this.date_from = getLastDay('',"month") + "-01";
              this.date_to = getLastDay();
            } else if (this.date_type == 2) {//月
              this.date_from = getLastDay('',"year") + "-01";
              this.date_to = getLastDay('',"month");
            }
            if (this.date_type == 3) {//年
              this.date_from = getLastDay('','year').toString();
              this.date_to = getLastDay('','year').toString();
            }
          },
          initSelected(){
            this.$post('php', 'energy_flow/get_select_list', {
              factory_id: this.fid,
              data_type: this.type,
              category_type: this.cate_type
            })
            .then((response) => {
              this.cate_list = response.data.data_list;
              this.cate_id = this.cate_list[0].category_id;
            })
          },
          changeCateType(cate_type){
            this.cate_type = cate_type;
            this.initSelected();
            this.cate_id = 0;
            this.query();
          },
          changeDate(date_type){
            if(date_type == 1){   //日
              this.date_format = 'yyyy-MM-dd';
              this.date_des = 'date';
              this.now_date_type = 'day_data';
            }else if(date_type == 2){
              this.date_format = 'yyyy-MM';
              this.date_des = 'month';
              this.now_date_type = 'month_data';
            }else if(date_type == 3){
              this.date_format = 'yyyy';
              this.date_des = 'year';
              this.now_date_type = 'year_data';
            }
            this.date_type = date_type;
            this.initDate();
          },
          changeType(type_id){
            this.type = type_id;
            this.initSelected();
          },
          query(){
            this.loadLock = true;
            this.$post('php', 'energy_flow/index', {
              factory_id: this.fid,
              date_type: this.now_date_type,
              data_type: this.type,
              category_type: this.cate_type,
              category_id: this.cate_id,
              date_from: this.date_from,
              date_to: this.date_to
            })
            .then((response) => {
              let data = response.data.data_list;
              this.flow_nodes =data.flow.nodes;
              this.flow_links = data.flow.links;

              this.pie1_legend = data.accumulation.legend;
              this.pie1_data = data.accumulation.data;
              this.pie1_title = data.accumulation.title.toString();
              this.pie2_legend = data.rate.legend;
              this.pie2_data = data.rate.data;
//              console.log(this.pie2_data);
              this.pie2_title = data.rate.title.toString();
              let total = data.total;
              let len = this.flow_links.length-1;
              if(total != 0){
                this.flow_data = 1;
                let _this = this;
                setTimeout(function(){
                  _this.buildFlow();
                  if(document.querySelector('#flow_chart div')){
                    document.querySelector('#flow_chart div').style.cssText = 'display:block';
                  }
                },0);
              }else{
                if(this.flow_links[len]){
                  if(this.flow_links[len].source.indexOf('能耗') == -1){
                    this.flow_des = this.flow_links[len].source;
                  }else{
                    this.flow_des = this.flow_links[len].source.split('能耗')[0];
                  }
                }

                this.flow_data = 2;
                if(document.querySelector('#flow_chart div')){
                  document.querySelector('#flow_chart div').style.cssText = 'display:none';
                }
              }
              // this.buildPie();
              this.loadLock = false;
            });

          },
          buildFlow(){

            //设置颜色值
            /*   渐变色
            for(var i=0;i<this.flow_links.length;i++){
             var color= new this.$echarts.graphic.LinearGradient(0, 0, 1, 0, [{
                  offset: 0,
                  color: color_group[this.flow_links[i].source]
                },{
                  offset: 1,
                  color: color_group[this.flow_links[i].target]
                }]
              )
            }*/
            let color_arr = ['#4A9DFE','#4CF9FB','#C0C3F1','#FCC76A','#33FD88','#ffcd1e','#ff996c','#ff996c','#ff8282','#77fdcf'];
            let len =  this.flow_nodes.length-1;
            let temp_arr = color_arr;
            let color_list = [];
            let color_group = {};
            let loop = Math.ceil(len/10);
            if(color_arr.length<len){
              for(let i = 0;i<loop;i++){
                color_arr = color_arr.concat(temp_arr);
              }
            }
            color_list.push({
              name: this.flow_nodes[len].name,
              itemStyle:{
                color: color_arr[0],
                opacity: 1
              }
            });
            color_group[this.flow_nodes[len].name] = color_arr[0];
            for(let i = len-1;i>=0;i--){
              color_list.push({
                name: this.flow_nodes[i].name
              });
              color_group[this.flow_nodes[i].name] = '';
            }
            for(let i = 1;i<=len;i++){
              color_list[i].itemStyle = {
                color: color_arr[i],
                opacity: 1
              }
              color_group[color_list[i].name] = color_arr[i];
            }
            let data = [];
            for(var i=0;i<this.flow_links.length;i++){
             var color= new this.$echarts.graphic.LinearGradient(0, 0, 1, 0, [{
                offset: 0,
                color: color_group[this.flow_links[i].source]
              },{
                offset: 1,
                color: color_group[this.flow_links[i].source]
              }]
            )
            data.push({
              source: this.flow_links[i].source,
              target: this.flow_links[i].target,
              value: this.flow_links[i].value,
              lineStyle: {
                color:color,
                opacity: 0.7
              }
            })
          }
            let flowChart = this.$echarts.init(document.getElementById('flow_chart'));
            let option = {
              title: {
                text: ''
              },
              tooltip: {
                trigger: 'item',
                triggerOn: 'mousemove'
              },
              series: [
                {
                  type: 'sankey',
                  data: color_list,         //this.flow_nodes, color_list
                  links: data,              //this.flow_links,data
                  focusNodeAdjacency: true,
                  label: {
                    show: true,
                    textStyle:{
                      color:'#fff'
                    },
//                    formatter: '{b}:{c}'
                  },
                  itemStyle: {
                    borderWidth: 0
                  },
                  lineStyle: {
                    opacity:1,
                    curveness: 0.5
                  }
                }
              ]
            };
            flowChart.clear();
            flowChart.setOption(option);
          },
          buildPie(){
            let _this = this;
            let pie1 = this.$echarts.init(document.getElementById('pie_chart'));

            let unit;
            if(this.type == 1){
              unit = ' kW·h'
            }else if(this.type == 2){
              unit = ' t'
            }else if(this.type == 3){
              unit = ' m³'
            }
            let option = {
                title : {
                  text: this.pie1_title,
                  x:'center',
                  textStyle:{
                    color:'#fff',
                    fontSize: 16,
                    fontWeight: 'normal'
                  }
                },
              tooltip: {
                trigger: 'item',
                formatter: "{b}: {c}"+unit+" ({d}%)"
              },
              legend: {
                orient: 'vertical',
                x: 'left',
                y: 30,
                data:this.pie1_legend,
                formatter:function(name) {
                  var total = 0;
                  var target;
                  let data = _this.pie1_data;
                  for (var i = 0, l = data.length; i < l; i++) {
                    total += data[i].value;
                    if (data[i].name == name) {
                      target = data[i].value;
                    }
                  }
                  let arr = [
                    '{a|'+name+'}',
                    '{b|'+target + unit + '}'
                  ];
                  return arr.join('\n')
                },
                textStyle: {
                  rich: {
                    a: {
                      width: '100%',
                      fontSize: 14,
                      verticalAlign: 'top',
                      align: 'left',
                      padding: [0, 0, 10, 0],
                      color: '#fff',
                      lineHeight: 30,
                    },
                    b: {
                      width: '100%',
                      fontSize: 18,
                      align: 'left',
                      padding: [0, 10, 0, 0],
                      lineHeight: 25,
                      color: '#7BF8FA'
                    }
                  }
                }
              },
              series: [
                {
                  name:'',
                  type:'pie',
                  radius: ['50%', '65%'],
                  center: ['70%', '50%'],
                  avoidLabelOverlap: false,
                  label: {
                    normal: {
                      show: false,
                      position: 'center'
                    },
                    emphasis: {
                      show: true,
                      /*textStyle: {
                        fontSize: '30',
                        fontWeight: 'bold'
                      }*/
                    }
                  },
                  labelLine: {
                    normal: {
                      show: false
                    }
                  },
                  data: this.pie1_data
                }
              ]
            };
            option.series[0].data[0].itemStyle = {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 1,
                y2: 1,
                colorStops: [
                  {
                       offset: 0, color: '#FBC118' // 0% 处的颜色
                  },
                  {
                    offset: 1, color: '#CA7217' // 100% 处的颜色
                  }],
                globalCoord: true
            }};
            option.series[0].data[1].itemStyle = {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 1,
                y2: 1,
                colorStops: [
                  {
                    offset: 0, color: '#3374F6' // 0% 处的颜色
                  },
                  {
                    offset: 1, color: '#5F19CA' // 100% 处的颜色
                  }],
                globalCoord: true
              }};
            if(option.series[0].data[2]){
              option.series[0].data[2].itemStyle = {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 1,
                  colorStops: [
                    {
                      offset: 0, color: '#39DCDE' // 0% 处的颜色
                    },
                    {
                      offset: 1, color: '#49B3F0' // 100% 处的颜色
                    }],
                  globalCoord: true
                }};
            }
            if(option.series[0].data[3]){
              option.series[0].data[3].itemStyle = {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 1,
                  colorStops: [
                    {
                      offset: 0, color: '#00FF32' // 0% 处的颜色
                    },
                    {
                      offset: 1, color: '#6EC063' // 100% 处的颜色
                    }],
                  globalCoord: true
                }};
            }
            if(option.series[0].data[4]){
              option.series[0].data[4].itemStyle = {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 1,
                  y2: 1,
                  colorStops: [
                    {
                      offset: 0, color: '#FE8E20' // 0% 处的颜色
                    },
                    {
                      offset: 1, color: '#FD6421' // 100% 处的颜色
                    }],
                  globalCoord: true
                }};
            }
            pie1.clear();
            pie1.setOption(option);
            if(this.pie2_data){
              console.log(this.pie2_data)
              let pie2 = this.$echarts.init(document.getElementById('pie_chart2'));
              let option1={
                title : {
                  text: this.pie2_title,
                  x:'center',
                  textStyle:{
                    color:'#fff',
                    fontSize: 18,
                    fontWeight: 'normal'
                  }
                },
                tooltip: {
                  trigger: 'item',
                  formatter: "{b}<br/>{c}"+unit+" ({d}%)",
                  show: true
                },
                legend: {
                  orient: 'vertical',
                  x: 'left',
                  y: 30,
                  icon: "circle",
                  data:this.pie2_legend,
                  textStyle:{
                    color: '#fff'
                  },
                  show: true,
                  formatter: function(name) {
                    var data = _this.pie2_data;
                    var total = 0;
                    var tarValue;
                    for (var i = 0, l = data.length; i < l; i++) {
                      total += data[i].value;
                      if (data[i].name == name) {
                        tarValue = data[i].value;
                        console.log(tarValue);
                      }
                    }
                    var p ;
                    if(total == 0){
                      p = 0;
                    }else{
                      p = (tarValue / total * 100).toFixed(2);
                    }
//                    var p = (tarValue / total * 100).toFixed(2);
                    return name + ' ' + '(' + p + '%)';
                  }
                 /* formatter:function(name) {
                    var total = 0;
                    var target;
                    let data = _this.pie1_data;
                    for (var i = 0, l = data.length; i < l; i++) {
                      total += data[i].value;
                      if (data[i].name == name) {
                        target = data[i].value;
                      }
                    }
                    let arr = [
                      '{a|'+name+'}',
                      '{b|'+target + unit + '}'
                    ];
                    return arr.join('\n')
                  }*/
                },
                series: [
                  {
                    name:'',
                    type:'pie',
                    radius: ['50%', '65%'],
                    center: ['70%', '60%'],
                    avoidLabelOverlap: false,
                    label: {
                      normal: {
                        show: false,
                        formatter(value){
                          let data = value.data;
  //                        let str = data.name+':'+data.value;
                          let str = data.name;
                          if(str.length >= 10){
                            return str.slice(0,10)+'\n'+str.slice(10)+'\n'+data.value+unit;
                          }else{
                            return data.name+':'+data.value+unit;
                          }
  //                        return data.name+'\n'+data.value+unit;
                        }, //: "{b}:{d}%", //{b}名字
  //                      formatter: "{b}:{d}%",
                        textStyle:{
                          color: '#fff'
                        },
                        width: 100
  //                      position: 'center'
                      },
                      emphasis: {
                        show: false
                      }
                    },
                    labelLine: {
                      normal: {
                        show: false,

                      }
                    },
                    data: this.pie2_data
                  }
                ]
              };
              option1.series[0].data = this.pie2_data;
              if(option1.series[0].data[0]){
                option1.series[0].data[0].itemStyle = {
                  color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 1,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0, color: '#FBC118' // 0% 处的颜色
                      },
                      {
                        offset: 1, color: '#CA7217' // 100% 处的颜色
                      }],
                    globalCoord: true
                  }};
              }

              if(option1.series[0].data[1]){
                option1.series[0].data[1].itemStyle = {
                  color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 1,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0, color: '#3374F6' // 0% 处的颜色
                      },
                      {
                        offset: 1, color: '#5F19CA' // 100% 处的颜色
                      }],
                    globalCoord: true
                  }};
              }

              if(option1.series[0].data[2]){
                option1.series[0].data[2].itemStyle = {
                  color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 1,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0, color: '#39DCDE' // 0% 处的颜色
                      },
                      {
                        offset: 1, color: '#49B3F0' // 100% 处的颜色
                      }],
                    globalCoord: true
                  }};
              }
              if(option1.series[0].data[3]){
                option1.series[0].data[3].itemStyle = {
                  color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 1,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0, color: '#00FF32' // 0% 处的颜色
                      },
                      {
                        offset: 1, color: '#6EC063' // 100% 处的颜色
                      }],
                    globalCoord: true
                  }};
              }
              if(option1.series[0].data[4]){
                option1.series[0].data[4].itemStyle = {
                  color: {
                    type: 'linear',
                    x: 0,
                    y: 0,
                    x2: 1,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0, color: '#FE8E20' // 0% 处的颜色
                      },
                      {
                        offset: 1, color: '#FD6421' // 100% 处的颜色
                      }],
                    globalCoord: true
                  }};
              }
              pie2.clear();
              pie2.setOption(option1);
            }
          }
        }
    }
</script>

<style scoped lang="scss">
    .con_wrap {
      .bar_wrap{
        width: 100%;
        background: $stable;
        padding: 15px;
        margin-bottom: $box-outer-gap;
        .type_btn{
          background: #0C1424;
          border: none;
          color: $light;
        }
        .selected_btn{
          background: $positive;
        }
        .select_con{
          margin: 0 20px;
        }
        .select_wrap{
          color: $light;
          height: 30px;
          line-height:30px;
          margin:0 20px;
          font-size: $font-size-small;
          .select_name{
            margin-left:8px;
          }
        }
      }
      .box_con{
        background: $stable;
        position: relative;
        padding: 30px 15px 30px;
        .select_wrap{
          margin-top: 10px;
          .l_btn,.r_btn{
            background: #0C1424;
            border: none;
            color: $light;
          }
          .l_btn{
            border-radius: 5px 0 0 5px;
          }
          .r_btn{
            border-radius: 0 5px 5px 0;
            margin: 0;
          }
          .selected_btn{
            background: $positive;
          }
          .el-select{
            margin-left: 20px;
          }
        }
        .con_title{
          color: $light;
          position: absolute;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 28px;
          letter-spacing: 3px;
          font-weight: normal;
        }
        .chart_box{
          width:100%;
          position: relative;
          .tip{
            color: $light;
            position: absolute;
            bottom: 20px;
            left:30px;
          }
          .unit_p{
            color: $light;
            position: absolute;
            top: 10px;
            left:30px;
          }
          .flow_chart,.empty-data-warp{
            width: 110%;
            margin-right: 3%;
            height: 565px;
            margin-top: 50px;
            .empty-warp{
              height: 100%;
              padding-top: 15%;
              border-radius: 10px;
              color: #849dc5;
              font-size: 16px;
              letter-spacing: 2px;
              span{
                margin-top: 15px;
              }
            }
          }
          .pie_wrap{
            width: 30%;
            .pie_chart{
              width: 100%;
              height: 300px;
              -webkit-border-radius: 10px;
              -moz-border-radius: 10px;
              border-radius: 10px;
              margin-bottom: 15px;
              padding: 25px 30px;
            }
          }

        }
      }
    }
</style>
