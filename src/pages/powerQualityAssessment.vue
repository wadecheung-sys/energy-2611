<template>
	<div class="con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
		<div class="box">
			<div class="condition_wrap">
				<p class="box-title">
					曲线分析
					<el-tooltip class="item" :content="change_tooltip" placement="top-start">
						<el-button class="fun_btn right" @click="change_model">多选</el-button>
					</el-tooltip>
				</p>
				<div class="select_wrap clear">
					<!-- <span class="left select_name">切换厂区：</span>
					<el-select v-model="factory_id" placeholder="请选择" class="left" @change="change_room">
						<el-option v-for="item in factory_list" :key="item.id" :label="item.name" :value="item.id">
						</el-option>
					</el-select> -->
					<span class="left select_name">选择配电室：</span>
					<el-select v-model="room_id" placeholder="请选择" class="left" @change="change_route">
						<el-option v-for="item in room_list" :key="item.id" :label="item.name" :value="item.id">
						</el-option>
					</el-select>
					<span class="left select_name">选择查看线路：</span>
					<el-select v-model="route_id" placeholder="请选择" class="left" @change='changeLastRoute'>
						<el-option v-for="item in route_list" :key="item.device_id" :label="item.device_desc" :value="item.device_id">
						</el-option>
					</el-select>
					<span class="left select_name">时间范围：</span>
					<div class="left">
					    <el-date-picker
					      	v-model="date_from"
					      	type="datetime"
					      	placeholder="选择日期时间"
					      	align="right"
					      	format='yyyy-MM-dd HH:mm'
					      	value-format="yyyy-MM-dd HH:mm"
					      	:picker-options="pickerOptions0"
                  :clearable=false
					      	@change="setStartDate">
					    </el-date-picker>
					    <span class="split_line">—</span>
					    <el-date-picker
					      	v-model="date_to"
					      	type="datetime"
					      	placeholder="选择日期时间"
					      	align="right"
					      	format='yyyy-MM-dd HH:mm'
					      	value-format="yyyy-MM-dd HH:mm"
					      	:picker-options="pickerOptions1"
                  :clearable=false
					      	 @change="setRange">
					    </el-date-picker>
					</div>
				</div>
				<div class="select_wrap clear">
					<span class="left select_name">选择查看信息：</span>
					<div class="left" v-if="change_token == false">
						<el-radio-group v-model="info_value" class="left">
							<el-radio-button v-for="item in info_list" :label="item.id" :key="item.id">{{item.name}}</el-radio-button>
						</el-radio-group>
					</div>
					<div class="left" v-else>
						<el-checkbox-group v-model="info_value_arr" class="left">
							<el-checkbox-button v-for="item in info_list" :label="item.id" :key="item.id">{{item.name}}</el-checkbox-button>
						</el-checkbox-group>
					</div>

					<el-button type="primary"  @click="query" style="margin-left: 20px;">查询</el-button> 

					<!-- <div class="left clear " v-if="change_token == false">
						<span class="left select_name">电压谐波：</span>
						<el-radio-group v-model="rate_value" class="left">
							<el-radio-button v-for="item in rate_v_list" :label="item.id" :key="item.id">{{item.name}}</el-radio-button>
						</el-radio-group>
					</div>
					<div class="left clear" v-else>
						<span class="left select_name">电压谐波：</span>
						<el-checkbox-group v-model="rate_v_value" class="left">
							<el-checkbox-button v-for="item in rate_v_list" :label="item.id" :key="item.id">{{item.name}}</el-checkbox-button>
						</el-checkbox-group>
					</div> -->
				</div>
				<!-- <div class="select_wrap clear">
					<div class="left clear " v-if="change_token == false">
						<span class="left select_name">电流谐波：</span>
						<el-radio-group v-model="rate_value" class="left">
							<el-radio-button v-for="item in rate_i_list" :label="item.id" :key="item.id">{{item.name}}</el-radio-button>
						</el-radio-group>
					</div>
					<div class="left clear" v-else>
						<span class="left select_name">电流谐波：</span>
						<el-checkbox-group v-model="rate_i_value" class="left">
							<el-checkbox-button v-for="item in rate_i_list" :label="item.id" :key="item.id">{{item.name}}</el-checkbox-button>
						</el-checkbox-group>
					</div>

					<el-select v-model="times_num" multiple collapse-tags placeholder="选择谐波次数" class="left times_wrap">
						<el-option v-for="item in times_list" :key="item.id" :label="item.label" :value="item.id">
						</el-option>
					</el-select>
					 -->
				<!-- </div>  -->
			</div>
		</div>
		<div class="box">
			<div class="loap_wrap">
				<p class="box-title">
					 {{last_route_name}}
					<el-button type="reverse" @click="printChart({title:'曲线对比',selector:'#load_box'})" class='right'>打印</el-button>
					<el-button type="reverse" @click="downLoad({title:'曲线对比',selector:'#load_box'})" class="right">下载</el-button>
				</p>
				<div class="mark_line_box clear">
					<span class="mark_name left">标线：</span>
					<template v-for='item in markline_data'>
						<p class="clear left" v-for='item1 in item'>
							<span class="left mark_legend" :style="{background:item1.color}"></span>
							<span class="mark_name left">{{item1.name}}</span>
						</p>
					</template>
				</div>
				<div class="chart_box" id="load_box"></div>

			</div>
		</div>
		<!-- <div class="box">
			<div class="rate_wrap">
				<p class="box-title">
					 {{last_route_name}} 三相不平衡曲线
					<el-button type="reverse" @click="printChart({title:'三相不平衡曲线',selector:'#rate_box'})" class='right'>打印</el-button>
					<el-button type="reverse" @click="downLoad({title:'三相不平衡曲线',selector:'#rate_box'})" class="right">下载</el-button>
				</p>
			</div>
			<div class="chart_box" id="rate_box"></div>
		</div> -->
	</div>
</template>

<script>
	import gradientBox from '../components/gradientBox';
	import {getLastDay} from '../utils/tools';
	import {getNowFormatDate} from '../utils/tools';

	export default {
		name: 'powerQualityAssessment',
		components: {
			gradientBox
		},
		/*created(){
			this.init_factory();
		},*/
		mounted() {
		  this.initTime();
			this.init_factory();
		},
		data() {
			return {
				loadLock: false,
				project_id: '',
				factory_id: '',
				factory_list: [],
				room_id: '',
				room_list: [],
				route_id: '',
				route_name: '',
				last_route_name: '',
				route_list: [],
				now_day: getNowFormatDate(),
				last_day: getLastDay(),
				start_time: '',
				end_time: '',
				date_from: '',
				date_to: '',
				pickerOptions0: {
	                disabledDate: (time) => {
                        return time.getTime() > Date.now();
	                }
	            },
	            pickerOptions1: {
	                disabledDate: (time) => {
	                	if (this.date_from != "") {
	                        return time.getTime() < this.start_time || time.getTime() > Date.now();
	                    } else {
	                        return time.getTime() > Date.now();
	                    }
	                }
	            },
				info_value: 'uLine',
				info_value_arr: ['uLine'],
				info_list: [ {
					id: 'uLine',
					name: 'U线'
				}, {
					id: 'I',
					name: 'I'
				}],
				rate_value: 'va',
				rate_v_value: ['va'],
				rate_v_list: [{
					name: 'thd-va',
					id: 'va'
				}, {
					name: 'thd-vb',
					id: 'vb'
				}, {
					name: 'thd-vc',
					id: 'vc'
				}],
				rate_i_value: [],
				rate_i_list: [{
					name: 'thd-ia',
					id: 'ia'
				}, {
					name: 'thd-ib',
					id: 'ib'
				}, {
					name: 'thd-ic',
					id: 'ic'
				}],
				change_tooltip: '点击可多选',
				change_token: false, // fasle是单选
				times_num: [],
				times_list: [{
					id: 0,
					label: '谐波总量'
				}, {
					id: 2,
					label: '2次谐波含量'
				}, {
					id: 3,
					label: '3次谐波含量'
				}, {
					id: 4,
					label: '4次谐波含量'
				}, {
					id: 5,
					label: '5次谐波含量'
				}, {
					id: 6,
					label: '6次谐波含量'
				}, {
					id: 7,
					label: '7次谐波含量'
				}, {
					id: 8,
					label: '8次谐波含量'
				}, {
					id: 9,
					label: '9次谐波含量'
				}, {
					id: 10,
					label: '10次谐波含量'
				}, {
					id: 11,
					label: '11次谐波含量'
				}, {
					id: 12,
					label: '12次谐波含量'
				}, {
					id: 13,
					label: '13次谐波含量'
				}, {
					id: 14,
					label: '14次谐波含量'
				}, {
					id: 15,
					label: '15次谐波含量'
				}, {
					id: 16,
					label: '16次谐波含量'
				}, {
					id: 17,
					label: '17次谐波含量'
				}],
				colors: ['#5793f3', '#d14a61', '#675bba'],
				yAxis1:[{            //U+谐波
			        type: 'value',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        name: '电压',
			        position: 'left',
			        axisLine: {
			            lineStyle: {
			                color: '#5793f3',
			            }
			        },
			        axisLabel: {
			            formatter: '{value} V'
			        }
		    	},
			    {
			        type: 'value',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        name: '谐波含量',
			        position: 'right',
			        axisLine: {
			            lineStyle: {
			                color: '#675bba'
			            }
		        	},
			        axisLabel: {
			            formatter: '{value} %'
			        }
			    }],
		    	yAxis2:[{            //I+谐波
			        type: 'value',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        name: '电流',
			        position: 'left',
			        axisLine: {
			            lineStyle: {
			                color: '#d14a61'
			            }
		        	},
			        axisLabel: {
			            formatter: '{value} A'
			        }
	    		},
			    {
			        type: 'value',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        name: '谐波含量',
			        position: 'right',
			        axisLine: {
			            lineStyle: {
			                color: '#675bba'
			            }
			        },
			        axisLabel: {
			            formatter: '{value} %'
			        }
		    	}],
		    	yAxis3:[{            //U+I+谐波
			        type: 'value',
			        name: '电压',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        position: 'left',
			        axisLine: {
			            lineStyle: {
			                color: '#5793f3'
			            }
			        },
			        axisLabel: {
			            formatter: '{value} V'
			        }
	    		},{
			        type: 'value',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        name: '电流',
			        position: 'left',
			        offset: 70,
			        axisLine: {
			            lineStyle: {
			                color: '#d14a61'
			            }
		        	},
			        axisLabel: {
			            formatter: '{value} A'
			        }
	    		},{
			        type: 'value',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        name: '谐波含量',
			        position: 'right',
			        axisLine: {
			            lineStyle: {
			                color: '#675bba'
			            }
			        },
			        axisLabel: {
			            formatter: '{value} %'
			        }
		    	}],
		    	yAxis4:[{            //无I、无thd
			        type: 'value',
			        name: '电压',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        position: 'left',
			        axisLine: {
			            lineStyle: {
			                color: '#5793f3',
			            }
			        },
			        axisLabel: {
			            formatter: '{value} V'
			        }
		    	}],
		    	yAxis5:[{            //只有I
			        type: 'value',
			        name: '电压',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        position: 'left',
			        axisLine: {
			            lineStyle: {
			                color: '#d14a61',
			            }
			        },
			        axisLabel: {
			            formatter: '{value} A'
			        }
		    	}],
		    	yAxis6:[{            //只有谐波
			        type: 'value',
			        name: '谐波含量',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        position: 'left',
			        axisLine: {
			            lineStyle: {
			                color: '#675bba',
			            }
			        },
			        axisLabel: {
			            formatter: '{value} %'
			        }
		    	}],
		    	yAxis7:[{            //U+I
			        type: 'value',
			        name: '电压',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        position: 'left',
			        axisLine: {
			            lineStyle: {
			                color: '#5793f3'
			            }
			        },
			        axisLabel: {
			            formatter: '{value} V'
			        }
	    		},{
			        type: 'value',
			        name: '电流',
			        splitLine:{
			            show:true  ,
			            lineStyle:{
					    	color:'#202A46',
					   	 	width: 1
					    }
			        },
			        position: 'right',
			        axisLine: {
			            lineStyle: {
			                color: '#d14a61'
			            }
		        	},
			        axisLabel: {
			            formatter: '{value} A'
			        }
	    		}],
		    	load_yAxis: '',                   //叠加的Y轴
		    	load_xAxis_data: [],
		    	load_legend: [],
		    	load_series_data : [],
		    	rate_xAxis_data: [],
		    	rate_legend: [],
		    	rate_box_token: true,
		    	rate_series_data: [],
		    	params_arr: [],
		    	line_data: [],
		    	query_token: true,              //初始化的时候自动调用query
		    	query_start_token: true,
		    	query_end_token: true,
		    	markline_data: [],
          device_name: ''
			}
		},
		methods: {
		  initTime(){
        let now_time = new Date();
        let now_h = now_time.getHours();
        let now_min = now_time.getMinutes();
        /*let last_min;
        for(let i = 0;i<= 11;i++){
          let start_num = 5*i+1;
          let end_num = 5*i+4;
          if(now_min == 0 || now_min == 5*1){
            last_min = now_min
          }else{
            if(now_min >= start_num && now_min <= end_num){
              last_min = 5*i
            }
          }
        }*/
        this.date_from = this.last_day + ' ' + this.formatTime(now_h) + ':' + this.formatTime(now_min);
        this.date_to = this.now_day + ' ' + this.formatTime(now_h) + ':' + this.formatTime(now_min);
      },
			//初始化数据
			init_factory() {
				//获取厂区列表
				this.$post('php', 'common/get_factory_by_project', {})
				.then((response) => {
					this.factory_list = response.data.data_list;
					this.factory_id = this.factory_list[0].id;
					this.change_room(this.factory_id);
				}).catch((response) => {
					console.log(response);
				});
			},
			//根据厂区切换配电室
			change_room(val) {
				this.$post('php', 'common/get_room_by_factory', {
					room_type: 1,
					is_all:1,
				})
				.then((response) => {
					this.room_list = response.data.data_list;
					this.room_id = this.room_list[0].id;
					this.change_route(this.room_id);
				}).catch((response) => {
					console.log(response);
				});
			},
			//选择进线
			change_route(val) {
				this.$post('php', 'curve_analysis/get_room_device', {
						factory_id: this.factory_id,
						room_id: val,
						room_type: 1
					})
					.then((response) => {
						this.route_list = response.data.data_list;
						if(this.route_list.length != 0){
							this.route_id = this.route_list[0].device_id;
							this.route_name = this.route_list[0].device_desc;
							this.device_name = this.route_list[0].device_name;
						}else{
							this.route_id = '';
							this.route_name = '';
              this.device_name = ''
						}
						this.project_id = response.data.project_id;
						if(this.query_token){
							this.query();
						}

					}).catch((response) => {
						console.log(response);
					});
			},
			changeLastRoute(){
				for(let i in this.route_list){
					if(this.route_id == this.route_list[i].device_id){
						this.route_name = this.route_list[i].device_desc;
            this.device_name = this.route_list[i].device_name;
					}
				}
			},
			//单选、多选切换
			change_model() {
				this.change_token = !this.change_token;
				if(this.change_token) {
					this.change_tooltip = '点击取消多选';
					this.rate_value = 'va';
					this.info_value = 'uLine';
				} else {
					this.change_tooltip = '点击可多选';
					this.info_value = 'uLine';
					this.info_value_arr = ['uLine'];
					this.rate_v_value = ['va'];
				}
			},
			query() {
				this.query_token = false;
				this.judge_y();
				this.setRange();
				this.setStartDate();
				if(this.query_start_token && this.query_end_token){
					this.loadLock = true;
					this.$post('php', 'curve_analysis/index', {
						room_type: 1,
						room_id: this.room_id,
						device_id: this.route_id,
            			device_name: this.device_name,
						params_arr: this.params_arr,
						thdNum_arr: this.times_num,
						date_from: this.date_from,
						date_to: this.date_to,
					})
					.then((response) => {
						this.loadLock = false;
						var load_chart_data = response.data.chart_list.res1;
						this.load_xAxis_data = load_chart_data.xAxis;
						this.load_legend = load_chart_data.legend;


						var rate_chart_data = response.data.chart_list.res2;
						this.rate_xAxis_data = rate_chart_data.xAxis;
						this.rate_legend = rate_chart_data.legend;
						this.formatRateChart(rate_chart_data);
						// this.build_rate_chart();
						this.last_route_name = this.route_name;

						//Markline数据
						this.markline_data = [];
						let markline_list = response.data.chart_list.mark_line;
						for(let i in markline_list){
							let temp_data = [];
							for(let j in markline_list[i]){
								markline_list[i][j].xAxis = 0;
//								markline_list[i][j].name = markline_list[i][j].name;
								markline_list[i][j].yAxis = markline_list[i][j].value;
								markline_list[i][j].lineStyle = {
									color: markline_list[i][j].color
								}
								temp_data.push(markline_list[i][j]);
							}
							this.markline_data.push(temp_data);
						}
						this.build_chart_data(load_chart_data);


					},err=>{
						this.loadLock = false;
					})
				}

			},
			//生成折线的数据
			build_chart_data(data){
				if( data.data.length == 0 ){
					this.$message({
		              	type: 'error',
		              	message: '暂无数据'
		        	});
		           this.load_series_data = [];
		           this.load_chart();
				}else{
					this.load_series_data = [];
					var temp = data.data;
					var info_value_arr_len = this.info_value_arr.length;
					for (let i in temp) {
						temp[i].type='line';
						temp[i].symbol = "none";
						temp[i].itemStyle = {
                                normal : {
                                    lineStyle:{
                                        color: temp[i].color
                                    }
                                }
                            };
						if(temp[i].name.indexOf('thd') != -1){   //有谐波的时候
							if( info_value_arr_len == 0){     //只有谐波
								temp[i].yAxisIndex= 0;
							}else if(info_value_arr_len == 1){
								temp[i].yAxisIndex= 1;         //u+谐波/i+谐波
							}else if(info_value_arr_len == 2 && temp[i].name.indexOf('i')==-1){			//u+谐波
								temp[i].yAxisIndex= 1;
							}else{			 // u+i+谐波
								temp[i].yAxisIndex= 2;
							}
						}else{//不是谐波的情况：只有U、只有I、同时有U/I、同时有U/I/谐波
							//有U的情况
							if(temp[i].name.indexOf('ua')!=-1 || temp[i].name.indexOf('ub')!=-1 || temp[i].name.indexOf('uc')!=-1){
								temp[i].yAxisIndex= 0;
							}
							if(temp[i].name.indexOf('i')!=-1){
								//只有I
								if(info_value_arr_len == 1){
									temp[i].yAxisIndex= 0;
								}else{
									temp[i].yAxisIndex= 1;
								}
							}
						}

						//生成markline
						if(temp[i].name.indexOf('ua') != '-1'){
							temp[i].markLine= {
								label: {
				                    normal: {
				                        show: false,
//				                        position: 'middle',
//				                        formatter: '{b}:{c}',
				                    },
				                },
				                data: this.markline_data[0]
							}
						}
						if(temp[i].name.indexOf('ia') != '-1'){
							temp[i].markLine= {
								label: {
				                    normal: {
				                        show: false,
//				                        position: 'middle',
//				                        formatter: '{b}:{c}',
				                    },
				                },
				                data: this.markline_data[1]
							}
						}
						this.load_series_data.push(temp[i]);
					}

					this.load_chart();
				}


			},
			load_chart() {
				let lineChart = this.$echarts.init(document.getElementById('load_box'));
				let option = {
				    tooltip: {
				        trigger: 'axis',
				        axisPointer: {
				            type: 'cross'
				        },
				        formatter:function(params){	//根据条件修改
						   	let unit;
						   	var relVal = params[0].name;
						   	for (let i = 0; i < params.length; i++) {
						       	if(params[i].seriesId.indexOf('thd') != '-1' ){
						       		unit = '%'
						       	} else{
						       		if(params[i].seriesId.indexOf('u') != '-1'){
						       			unit = 'V'
						       		}else{
						       			unit = 'A'
						       		}
						       	}
						       	relVal += '<div class="circle"><span style="background:'+params[i].color+';width:10px;height:10px;display:inline-block;border-radius:50%;margin-right:3px;"></span>'+ params[i].seriesName + ' : ' + params[i].value+unit+"</div>";
						   	}
						   	return relVal;
						}
				    },
				    grid: {
				        right: '20%'
				    },
				    toolbox: {
				        feature: {
				            dataView: {show: false},
				            restore: {show: false},
				            saveAsImage: {show: false}
				        }
				    },
				    legend: {
				    	textStyle:{//图例文字的样式
				            color:'#fff'
				       	},
				        data:this.load_legend
				    },
				     grid: {
			            left: 100,
			            top: 70,
			            right: 70,
			            bottom: 40
			        },
				    xAxis: [
				        {
				            type: 'category',
				            axisTick: {
				                alignWithLabel: true
				            },
				            axisLabel: {
				              	textStyle: {
				                	color: '#fff'
				              	}
				            },
				            data: this.load_xAxis_data
				        }
				    ],
				    yAxis: this.load_yAxis,
				    dataZoom: [{
			            startValue: ''
			        }, {
			            type: 'inside'
			        }],
				    series: this.load_series_data
				};
				lineChart.clear();
				lineChart.setOption(option);
			},
			//判断Y轴
			judge_y(){
				if(this.change_token) {  //多选
					this.params_arr = [];
					var rate_arr = this.rate_v_value.concat(this.rate_i_value);
					this.params_arr = this.info_value_arr.concat(rate_arr); //参数列表
					var i_token = this.info_value_arr.indexOf('I');      //是否包含i
					var info_value_arr_len= this.info_value_arr.length;
					var rate_arr_len= rate_arr.length;
					if(rate_arr_len == 0){ //没有谐波
						if(i_token == -1){ //不包含I
							this.load_yAxis = this.yAxis4
						}else{
							if(info_value_arr_len == 1){     //包含但是info_value_arr长度为1
								this.load_yAxis = this.yAxis5
							}else{
								this.load_yAxis = this.yAxis7
							}
						}
					}else{        //有谐波
						if(info_value_arr_len == 0){        //只有谐波
							this.load_yAxis = this.yAxis6
						}else{
							if(i_token == -1){ //不包含I，u+谐波
								this.load_yAxis = this.yAxis1
							}else{
								if(info_value_arr_len >=2 ){     //u+i+谐波
									this.load_yAxis = this.yAxis3
								}else{
									this.load_yAxis = this.yAxis2    //i+谐波
								}
							}
						}

					}
				}else {
					this.params_arr = [];
					this.params_arr.push(this.info_value);
					this.params_arr.push(this.rate_value);
					if(this.info_value == 'I'){
						this.load_yAxis = this.yAxis2
					}else{
						this.load_yAxis = this.yAxis1
					}
				}
			},
			build_rate_chart(){
				let lineChart = this.$echarts.init(document.getElementById('rate_box'));
				let colors = ['#e8ec48', '#65bf52', '#e74449'];
				let option = {
				    color: colors,
				    tooltip: {
				        trigger: 'axis',
				        axisPointer: {
				            type: 'cross'
				        },
				        formatter:function(params){	//根据条件修改
					   		let unit = '%';
					   		var relVal = params[0].name;
					   		for (var i = 0; i < params.length; i++) {
					       		relVal += '<div class="circle" ><span style="background:'+params[i].color+';width:10px;height:10px;display:inline-block;border-radius:50%;margin-right:3px;"></span>'+ params[i].seriesName + ' : ' + params[i].value+unit+"</div>";
					   		}
					   		return relVal;
						},
				    },
				    grid: {
				        left: 60,
			            top: 70,
			            right: 60,
			            bottom: 40
				    },
				    toolbox: {
				        feature: {
				            dataView: {show: false},
				            restore: {show: false},
				            saveAsImage: {show: false}
				        }
				    },
				    legend: {
				    	textStyle:{//图例文字的样式
				            color:'#fff'
				       	},
				        data:this.rate_legend
				    },
				    xAxis: [
				        {
				            type: 'category',
				            axisTick: {
				                alignWithLabel: true
				            },
				            axisLabel: {
				              	textStyle: {
				                	color: '#fff'
				              	}
				            },
				            data: this.rate_xAxis_data
				        }
				    ],
				    yAxis: [{            //只有谐波
				        type: 'value',
				        name: '不平衡率',
				        position: 'left',
				        axisLine: {
				            lineStyle: {
				                color: '#675bba',
				            }
				        },
				        splitLine:{
				            show:true  ,
				            lineStyle:{
						    	color:'#202A46',
						   	 	width: 1
						    }
				        },
				        axisLabel: {
				            formatter: '{value} %'
				        }
			    	}],
				    dataZoom: [{
			            startValue: ''
			        }, {
			            type: 'inside'
			        }],
				    series: this.rate_series_data
				};
				lineChart.clear();
				lineChart.setOption(option);
			},
			//格式化不平衡率的数据
			formatRateChart(data){
				this.rate_series_data = [];
				var temp = data.data;
				for(let i in temp){
					temp[i].type = 'line';
					temp[i].symbol = "none";
					this.rate_series_data.push(temp[i]);
				}

			},
			//设置时间间隔
			setRange(){
        this.getRange();
        let range = this.end_time.getTime() - this.start_time.getTime();
				let max_range = 24 * 60 * 60 * 1000;
				if(range > max_range){
					this.query_end_token = false;
					this.$message({
              type: 'error',
              message: '时间范围不能超过24小时！'
          });
//					this.date_to = this.now_day + ' ' + this.formatTime(start_h) + ':' + this.formatTime(start_min)
				}else{
					this.query_end_token = true;
				}
			},
			setStartDate(){
			  this.getRange();
        let range = this.start_time.getTime() - this.end_time.getTime();
				if(range > 0){
					this.query_start_token = false;
					this.$message({
              type: 'error',
              message: '开始日期不能大于结束日期！'
          });
				}else{
					this.query_start_token = true;
				}
			},
      getRange(){
        let start_y = this.date_from.split(" ")[0].split('-')[0];
        let start_m = (this.date_from.split(" ")[0].split('-')[1])-1;
        let start_d = this.date_from.split(" ")[0].split('-')[2];
        let start_h = this.date_from.split(" ")[1].split(':')[0];
        let start_min = this.date_from.split(" ")[1].split(':')[1];
        this.start_time = new Date(start_y,start_m,start_d,start_h,start_min,0);
        let end_y = this.date_to.split(" ")[0].split('-')[0];
        let end_m = (this.date_to.split(" ")[0].split('-')[1])-1;
        let end_d = this.date_to.split(" ")[0].split('-')[2];
        let end_h = this.date_to.split(" ")[1].split(':')[0];
        let end_min = this.date_to.split(" ")[1].split(':')[1];
        this.end_time = new Date(end_y,end_m,end_d,end_h,end_min,0);
      },
			printChart: function (option) {
        this.printHtml({'htmlTitle': option.title, 'selector': option.selector,'type':'canvas',bgColor:'#000'});
      },
      downLoad:function (option) {
        this.getPdf({'htmlTitle': option.title, 'selector': option.selector,bgColor:'#000'});
      },
      formatTime(num){
			  if(num > 0 && num <= 9){
			    num = '0'+num
        }
        return num;
      }
		}
	}
</script>

<style scoped lang="scss">
	.con_wrap {
		position: relative;
    .box{
      background: $stable;
      position: relative;
      padding: $box-inner-gap;
      margin-top: $box-outer-gap;

      &:first-child{
        margin-top: 0;
      }
    }
		.box-title {
			border-left: none;
      margin: 0 0 $box-inner-gap;
			span {
				width: 4px;
				height: 16px;
				background: $positive-fa;
				border-radius: 4px;
			}
			.el-button {
				margin-right: 10px;
			}
		}
		.select_wrap {
			height: 32px;
			margin-bottom: 15px;
			.select_name {
				color: $light;
				text-align: left;
				padding-left: 10px;
				height: 30px;
				line-height: 30px;
				margin-left: 10px;
			}
			.times_wrap{
				margin:0 20px;
			}
			.el-radio-group{
				margin-bottom: 10px;
			}
		}
		.chart_box {
			height: 300px;
			width: 100%;
		}
		.mark_line_box{
			position: absolute;
			top: 10px;
			left: 250px;
			p{
				height: 20px;
				line-height: 20px;
				margin: 0;
				.mark_legend{
					width: 10px;
					height: 10px;
					border-radius: 50%;
					margin: 5px 5px 0;
				}
			}
			.mark_name{
				color:$light;
				height: 20px;
				line-height: 20px;
			}
		}
		.fun_btn {
			background: $btn_default_bg;
			color: $light;
			border: none;
		}
	}

	.el-radio-button--small .el-radio-button__inner {
		background: $btn_default_bg;
		color: $light;
		border: none;
	}
</style>
