<template>
	<div class="index_con_wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
		<div class="project_name">北京某园区</div>
		<div class="chart_con_wrap clear" :class="show_status?'show_all':'hidden_all'">
			<div class="chart_wrap left">
				<h3>北京某园区</h3>
				<div id="electricty_box" class="chart_box"></div>
			</div>
			<div class="chart_wrap left">
				<h3>北京某园区</h3>
				<div id="water_box" class="chart_box"></div>
			</div>
			<div class="toggle_btn" @click="togglePanel">{{toggle_text}}</div>
		</div>
		<div class="days_wrap">
			<p>安全运行<span> {{safe_days}} 天</span></p>
			<!-- <p>总能耗：<span>{{total_power}}tce</span></p> -->
		</div>
		<div class="index_toggle" @click='changeIndex'></div>
	</div>
</template>

<script>
	export default {
		name: 'threeIndex',
		data() {
			return {
				loadLock: false,
				factory_id: '',
				safe_days: '',
				total_power: '',
				ele_xAxis: [],
				ele_chart_last_data: [],
				ele_chart_current_data: [],
				ele_chart_rate_data: [],
				water_xAxis: [],
				water_chart_last_data: [],
				water_chart_current_data: [],
				water_chart_rate_data: [],
				show_status: true,
				toggle_text: '收起',
			}
		},
		mounted(){
			this.init();
		},
		methods: {
			init(){
				this.loadLock = true;
				this.$post('php', 'synthesize_energy_3d/factory_3d_index', {
					factory_id: this.factory_id
				})
				.then((response) => {
					this.loadLock = false;
					let data = response.data;
					this.safe_days = data.project_safe_run_day;
					this.total_power = data.all_type_energy_sum;

					var xAxis = [];
          data.elec_chart.title.forEach(function (item) {
            xAxis.push(item+'月');
          })
					this.ele_xAxis = xAxis;
					this.ele_chart_last_data = data.elec_chart.last_year_value;
					this.ele_chart_current_data = data.elec_chart.current_year_value;
					this.ele_chart_rate_data = data.elec_chart.base_year_rate;
					this.water_xAxis = xAxis;
					this.water_chart_last_data = data.water_chart.last_year_value;
					this.water_chart_current_data = data.water_chart.current_year_value;
					this.water_chart_rate_data = data.water_chart.base_year_rate;
					this.buildChart();
				},err=>{

				})
			},
			togglePanel(){
				if(this.show_status){
					this.toggle_text = '展开'
				}else{
					this.toggle_text = '收起'
				}
				this.show_status = !this.show_status;
			},
			buildChart() {
				let electricty_box = this.$echarts.init(document.getElementById('electricty_box'));
				let water_box = this.$echarts.init(document.getElementById('water_box'));
				let $this = this;
				let ele_chart_data = [
			    	{
		    			name:'上年用电量',
		              	type: 'bar',
		              	barWidth: 7,
		              	itemStyle: {
		                	normal: {
		                  		color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
		                    	[
			                      	{offset: 0, color: '#39dcde'},
			                      	{offset: 1, color: '#49b4f0'}
		                    	]),
		                    	barBorderRadius: 5
		                	},
			                emphasis: {
			                  	color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
		                    	[
		                      		{offset: 0, color: '#39dcde'},
		                      		{offset: 1, color: '#49b4f0'}
		                    	]),
		                    	barBorderRadius: 5
			                }
		              	},
		              	data: this.ele_chart_last_data
		            },
			        {
			            name:'当年用电量',
			            type: 'bar',
		              	barWidth: 7,
		              	itemStyle: {
		                	normal: {
		                  		color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
		                    	[
			                      	{offset: 0, color: '#FF8C6B'},
			                      	{offset: 1, color: '#FF618F'}
		                    	]),
		                    	barBorderRadius: 5
		                	},
			                emphasis: {
			                  	color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
		                    	[
		                      		{offset: 0, color: '#FF8C6B'},
		                      		{offset: 1, color: '#FF618F'}
		                    	]),
		                    	barBorderRadius: 5
			                }
		              	},
		              	data:this.ele_chart_current_data
			        },
			        {
			        	name:'同比增长率',
        				type:'line',
        				yAxisIndex: 1,
        				data:this.ele_chart_rate_data
			        }
			    ];
			    let water_chart_data = [
			    	{
		    			name:'上年用水量',
		              	type: 'bar',
		              	barWidth: 7,
		              	itemStyle: {
		                	normal: {
		                  		color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
		                    	[
			                      	{offset: 0, color: '#39dcde'},
			                      	{offset: 1, color: '#49b4f0'}
		                    	]),
		                    	barBorderRadius: 5
		                	},
			                emphasis: {
			                  	color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
		                    	[
		                      		{offset: 0, color: '#39dcde'},
		                      		{offset: 1, color: '#49b4f0'}
		                    	]),
		                    	barBorderRadius: 5
			                }
		              	},
		              	data: this.water_chart_last_data
		            },
			        {
			            name:'当年用水量',
			            type: 'bar',
		              	barWidth: 7,
		              	itemStyle: {
		                	normal: {
		                  		color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
		                    	[
			                      	{offset: 0, color: '#FF8C6B'},
			                      	{offset: 1, color: '#FF618F'}
		                    	]),
		                    	barBorderRadius: 5
		                	},
			                emphasis: {
			                  	color: new $this.$echarts.graphic.LinearGradient(0, 0, 0, 1,
		                    	[
		                      		{offset: 0, color: '#FF8C6B'},
		                      		{offset: 1, color: '#FF618F'}
		                    	]),
		                    	barBorderRadius: 5
			                }
		              	},
		              	data:this.water_chart_current_data
			        },
			        {
			        	name:'同比增长率',
        				type:'line',
        				yAxisIndex: 1,
        				data:this.water_chart_rate_data
			        }
			    ];
				let option ={
					backgroundColor: null,
				    tooltip: {
				        trigger: 'axis',
				        axisPointer: {
				            type: 'cross',
				            crossStyle: {
				                color: '#999'
				            }
				        }
				    },
				    grid: [
				        {x: '15%', y: '10%'}
				    ],
				    legend: {
				    	y: 'bottom',
				        data:['上年用电量','当年用电量','同比增占率'],
				        textStyle:{//图例文字的样式
				            color:'#fff'
				       	},
				       	icon: "circle"
				    },
				    xAxis: [
				        {
				            type: 'category',
				            data: this.ele_xAxis,
				            axisPointer: {
				                type: 'shadow'
				            },
				            axisLabel: {
				              	textStyle: {
				                	color: '#fff'
				              	}
				            }
				        }
				    ],
				    yAxis: [
				        {
				            type: 'value',
				            name: 'kWh',
				            min: 0,
				            splitLine:{
					            show:true,
					            lineStyle:{
							    	color:'#202A46',
							   	 	width: 1
							    }
					        },
				            axisLabel: {
				                formatter: '{value}',
				                textStyle: {
				                	color: '#fff'
				              	}
				            },
				            axisLine: {
					            lineStyle: {
					                color: '#39dcde',
					            }
					        },
					        yAxisIndex: 0
				        },
				        {
				            type: 'value',
				            name: '%',
				            min: 0,
				            splitLine:{
					            show:true  ,
					            lineStyle:{
							    	color:'#202A46',
							   	 	width: 1
							    }
					        },
				            axisLabel: {
				                formatter: '{value}',
				                textStyle: {
				                	color: '#fff'
				              	}
				            },
				            axisLine: {
					            lineStyle: {
					                color: '#FF8C6B',
					            }
					        },
				        }
				    ],
				    series: ele_chart_data
				}

				electricty_box.clear();
				electricty_box.setOption(option);
				water_box.clear();
				option.legend.data = ['上年用水量','当年用水量','同比增占率'];
				option.xAxis.data = this.water_xAxis;
				option.yAxis[0].name = '吨(t)';
			    option.series = water_chart_data;
				water_box.setOption(option);
			},
			changeIndex(){
		        this.$router.push('/colligation');
		        let close_btn = document.querySelectorAll('.tag-list .tags-li a');
		        for(let i =0;i<=close_btn.length-1;i++){
		        	if(close_btn[i].innerText == '3D首页'){
		        		document.querySelectorAll('.tags-li .close-current-tag')[i].click()
		        	}
		        }
			}
		}
	}
</script>

<style scoped lang="scss">
	.index_con_wrap {
		background: url(../../assets/images/three/3d_index_bg.png) no-repeat;
		background-size: cover;
		position: relative;
		height: 98%;
		overflow: hidden;
		.project_name {
			position: absolute;
			top: 0;
			left: 45%;
			padding: 5px 20px;
			background: rgba(0, 0, 0, 0.5);
			font-size: 24px;
			color: #fff;
			letter-spacing: 2px;
			font-weight: bold;
		}
		/*图表样式*/
		.chart_con_wrap{
			width: 450px;
			background: rgba(0,0,0,0.5);
			transition: transform .5s;
			border: 1px solid #0dc5c2;
			&.show_all{
				transform: translateX(0px);
			}
			&.hidden_all{
				transform: translateX(-572px);
			}
			.chart_wrap {
				padding: 5px 10px;
				h3{
					color: #fff;
				    font-size: 20px;
				    text-align: center;
				    letter-spacing: 2px;
				    margin-bottom: -10px;
				}
				.chart_box{
					width: 550px;
					height: 300px;
					margin-bottom: 15px;
				}
			}
			.toggle_btn{
				position: absolute;
				top: 295px;
        left: 569px;
		        color: $light;
		        width: 33px;
		        height: 80px;
		        padding: 24px 7px;
		        z-index: 999;
		        text-align: center;
		        cursor: pointer;
		        background-image: url('../../assets/images/colligationEnergy/shou-left.png');
		        background-size: 100%;
		        background-position: center;
			}
		}
		.days_wrap{
			color: #fff;
			font-size: 22px;
			position: absolute;
			top: 0;
			right: 0;
			padding: 0 20px;
    		background: rgba(0,0,0,0.5);
			p{
				height: 30px;
				line-height: 30px;
				span{
					color: $positive-fa;
				}
			}
		}
		.index_toggle{
			width: 250px;
			height: 170px;
			border: 1px solid #0dc5c2;
			background: url(../../assets/images/three/map_index.png) no-repeat;
			background-size: cover;
			position: absolute;
			bottom: 0;
			right: 0;
			cursor: pointer;
		}
	}
</style>
