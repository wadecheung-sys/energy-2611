<template>
	<div class="three_con_wrap">
		<p class="project_name">北京某园区</p>
		<img src="../../assets/images/three/operator/compass.png" alt="" class="compass_img" />
		<div class="power_wrap" v-if="show_power">
			<h4>能耗</h4>
			<p><span class="left alerm_bg"></span>20,000,000kWh以上</p>
			<p><span class="left warn_bg"></span>10,000,000kWh~20,000,000kWh</p>
			<p><span class="left normal_bg"></span>10,000,000kWh以下</p>
		</div>
		<!--<router-link to="/threeIndex">-->
			<!--<el-button class="return_btn"> >> </el-button>-->
		<!--</router-link>-->
		<ul class="legend_wrap">
			<li class="normal">
				<span class="icon_span"></span>正常运行
			</li>
			<li class="alerm">
				<span class="icon_span"></span>发生报警
			</li>
		</ul>
    <ul>
      <li></li>
    </ul>
		<div class="building_wrap">
		</div>
		<div class="info_wrap">
			<div class="info_box zrgy" id="building_567">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">西直门梧桐自如寓</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box bjlfgbg" id="building_558">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">北京龙福宫宾馆</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box ytcb" id="building_558">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">悠堂串吧</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box lrg" id="building_613">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">驴肉馆</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box jdc" id="building_613">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">聚点串</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box sttd" id="building_616">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">视通天地</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box wdm" id="building_565">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">味多美</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box dshf" id="building_561">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">稻盛和夫</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box msyh" id="building_572">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">中商民生银行</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box jsx" id="building_566">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">金顺星宾馆</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box zds" id="aa6">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">招待所</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="info_box sbshb" id="aa7">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">孙博士汉堡</p>
				<ul class="building_info">
					<li>当月用水量：<span class="water_num">--</span></li>
					<li>当月用电量：<span class="ele_num">--</span></li>
				</ul>
			</div>
			<div class="room_local zp" id="room_8">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<router-link to="/bigRoom">
					<p class="building_name">总配电室</p>
				</router-link>
			</div>
			<!--<div class="room_local xb">
				<img src="../assets/images/three/operator/local.png" alt=""/>
				<p class="building_name">箱变配电室</p>
			</div>-->
			<div class="room_local dz" id="room_9">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<router-link to="/smallRoom">
					<p class="building_name">电子楼配电室</p>
				</router-link>
			</div>
			<div class="room_local dz1" id="room_9">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<router-link to="/smallRoom">
					<p class="building_name">电子楼配电室</p>
				</router-link>
			</div>
			<div class="room_local dz2" id="room_9">
				<img src="../../assets/images/three/operator/local.png" alt=""/>
				<router-link to="/smallRoom">
					<p class="building_name">电子楼配电室</p>
				</router-link>
			</div>
			<div class="room_local xlkbs route_box">
				<p class="building_name">西路开闭所</p>
			</div>
			<div class="room_local dlkbs route_box">
				<p class="building_name">东路开闭所</p>
			</div>
		</div>
		<div class="topo_wrap" v-if="show_topo">
			<img src="../../assets/images/three/operator/topo.png" alt="" />
			<div class="dianzi" @mouseover='showDianziScope' @mouseleave="resetScope"></div>
			<div class="zongpei" @mouseover='showZongpeiScope' @mouseleave="resetScope"></div>
			<el-button @click="show_topo = !show_topo">返回</el-button>
		</div>
    <!-- <div class="hide_wrap">
      <div :class="['monitor_control_wrap',show_status?'show_all':'hidden_all']">
        <h3 class="wrap_title">选项</h3>
        <ul class="wrap_con">
          <li class="clear">
            <i class="iconfont left">&#xe6ed;</i>
            <span class="con_title left">温湿度：</span>
            <el-switch
              v-model="show_environment_info"
              active-text=""
              inactive-text="" @change="showEnvironmentInfo">
            </el-switch>
          </li>
          <li class="clear">
            <i class="iconfont left">&#xe741;</i>
            <span class="con_title left">气体检测：</span>
            <el-switch
              v-model="show_gas_info"
              active-text=""
              inactive-text="" @change="showGasInfo">
            </el-switch>
          </li>
          <li class="clear">
            <i class="iconfont left">&#xe9c7;</i>
            <span class="con_title left">停车场：</span>
            <el-switch
              v-model="show_park"
              active-text=""
              inactive-text="" @change="">
            </el-switch>
          </li>
          <li class="clear">
            <i class="iconfont left">&#xe634;</i>
            <span class="con_title left">门禁：</span>
            <el-switch
              v-model="show_door_info"
              active-text=""
              inactive-text="" @change="showInfo">
            </el-switch>
          </li>
        </ul>
        <span class="slide_btn" @click="togglePanel">{{toggle_text}}</span>
      </div>
    </div> -->

    <div class="monitor_wrap p_wrap">
        <span class="monitor_icon iconfont" @click="show_park=true">
          P
        </span>
      <div class="monitor_info top_info clear" v-if="show_park">
        <i class="iconfont close_icon" @click="closeInfo('show_park')">&#xe608;</i>
        <ul class="left w50">
          <li class="data">136</li>
          <li class="des">全部车位</li>
        </ul>
        <ul class="left w50">
          <li class="data">70</li>
          <li class="des">剩余车位</li>
        </ul>
      </div>
    </div>

    <div v-for="item in enviroment_list" :class="'monitor_wrap enviroment_wrap'+item.index">
        <span class="monitor_icon iconfont" @click="showDataInfo('show_enviroment'+item.index)">
          &#xe6ed;
        </span>
      <div class="monitor_info bottom_info clear" v-if="getSatus('show_enviroment'+item.index)">
        <i class="iconfont close_icon" @click="closeInfo('show_enviroment'+item.index)">&#xe608;</i>
        <ul class="left w50">
          <li class="data">{{item.temp}}</li>
          <li class="des">温度（℃）</li>
        </ul>
        <ul class="left w50">
          <li class="data">{{item.humidity}}</li>
          <li class="des">湿度（%）</li>
        </ul>
      </div>
    </div>
    <div v-for="item in gas_list" :class="'monitor_wrap gas_wrap'+item.index">
        <span class="monitor_icon iconfont" @click="showDataInfo('show_gas'+item.index)">
          &#xe741;
        </span>
      <div class="monitor_info top_info clear" v-show="getSatus('show_gas'+item.index)">
        <i class="iconfont close_icon" @click="closeInfo('show_gas'+item.index)">&#xe608;</i>
        <ul class="left w50">
          <li class="data">{{item.pm}}</li>
          <li class="des">PM2.5(μg/m³)</li>
        </ul>
        <ul class="left w50">
          <li class="data">{{item.formaldehyde}}</li>
          <li class="des">甲醛(mg/m³)</li>
        </ul>
      </div>
    </div>
		<!-- <div class="bottom_wrap">
			<i class="iconfont left">&#xe66e;</i>
			<el-carousel height="75px" direction="vertical" :autoplay="true" :interval="3000" class="alerm_info left">
			    <el-carousel-item v-for="item in alerm_list" :key="item.index">
			    	<router-link :to="item.room_url">
			    		{{item.room_name}}{{item.location}}{{item.alerm_val}}
						<span>{{item.info}}</span>
			    	</router-link>

			    </el-carousel-item>
		  	</el-carousel>
			<div class="right switch_wrap">
				潮流图：
				<el-switch
				  v-model="show_wire"
				  active-text=""
				  inactive-text=""  @change="showLine">
				</el-switch>
			</div>
			<div class="right switch_wrap">
				商户信息：
				<el-switch
				  v-model="show_merchant_info"
				  active-text=""
				  inactive-text="" @change="showInfo">
				</el-switch>
			</div>
			<el-button type="primary" class="right control_btn" @click="showPower">能耗分布</el-button>
			<el-button type="primary" class="right control_btn" @click="show_topo = !show_topo">拓扑图</el-button>
			<router-link to="/park">
				<el-button type="primary" class="right control_btn">3D园区</el-button>
			</router-link>


		</div> -->

	</div>
</template>

<script>
export default{
	name: 'three_operator',
	data(){
		return{
			factory_id: '',
			alerm_list:[],
			show_merchant_info: false,
			show_wire: false,
			show_power: false,
			img_arr:{
				zongpei:{
					normal: require('../../assets/images/three/operator/zongpei_normal.png'),
					warn: require('../../assets/images/three/operator/zongpei_warn.png'),
					alerm: require('../../assets/images/three/operator/zongpei_alerm.png'),
				},
				dianzi:{
					normal: require('../../assets/images/three/operator/dianzi_normal.png'),
					warn: require('../../assets/images/three/operator/dianzi_warn.png'),
					alerm: require('../../assets/images/three/operator/dianzi_alerm.png'),
				}
			},
			route_line: require('../../assets/images/three/operator/route_line.gif'),
			show_topo: false,
			z_index: 1,
			room_list: [],   //配电室列表
			merchant_list: [],
			energy_wrap: [],
			locate_icon: require('../../assets/images/three/operator/alerm_local.png'),
      enviroment_list:[
        {
          index: 1,
          temp : 23,
          humidity: 50
        },
        {
          index: 2,
          temp : 23,
          humidity: 50
        },
      ],
      gas_list:[
        {
          index: 1,
          pm: 105,
          formaldehyde: 0.05
        },
        {
          index: 2,
          pm: 105,
          formaldehyde: 0.05
        }
      ],
      show_status: true,
      toggle_text: '收起',
      show_environment_info: false,
      show_gas_info: true,
      show_door_info: false,
      show_enviroment1: true,
      show_enviroment2: false,
      show_gas1: false,
      show_gas2: false,
      show_park: false
		}
	},
	mounted(){
		this.getData();
	},
	methods:{
		showPower(){
			this.show_power = !this.show_power;
//			let bilding_arr = document.querySelectorAll('.building img');
			let bilding_arr = [
				{
					name: 'dianzi',
					val:2000000000
				},
				{
					name: 'zongpei',
					val: 150000000}
				]
			if(this.show_power){
				for(let i in this.img_arr){
					if (this.img_arr.hasOwnProperty(i)){
						for(let j in bilding_arr){
							if (bilding_arr.hasOwnProperty(j)){
								let name = bilding_arr[j].name;
								let val = bilding_arr[j].val;
								var append_img = document.createElement('img');
								if(i == name){
									if(val >= 200000000){
										append_img.setAttribute('src',this.img_arr[name].alerm);
									}else if(val <= 200000000 && val >= 100000000){
										append_img.setAttribute('src',this.img_arr[name].warn)
									}else{
										append_img.setAttribute('src',this.img_arr[name].normal)
									}
									append_img.style.cssText='position:absolute;top:0;left:0;bottom:0;right:0;z-index:'+this.z_index+';'
									document.querySelector('.building_wrap').appendChild(append_img);
									this.z_index = this.z_index+1;
								}
							}
						}
					}
				}
			}else{
				document.querySelector('.building_wrap').innerHTML = '';
				this.z_index =1;
			}

		},
		showInfo(){
			let indo_box_arr = document.getElementsByClassName('info_box');
			let _this = this;
			if(_this.show_merchant_info){
				for(let i=0;i<=indo_box_arr.length-1;i++){
					indo_box_arr[i].style.display = "block";
				}
			}else{
				for(let j=0;j<=indo_box_arr.length-1;j++){
					indo_box_arr[j].style.display = 'none';
				}
			}
		},
		showLine(){
			let route_box_arr = document.getElementsByClassName('route_box');
			if(this.show_wire){
				var append_img = document.createElement('img');
				append_img.setAttribute('src',this.route_line)
				append_img.style.cssText='position:absolute;top:0;left:0;bottom:0;right:0;z-index:2000;'
				document.querySelector('.building_wrap').appendChild(append_img);
				for(let i=0;i<=route_box_arr.length-1;i++){
					route_box_arr[i].style.display = "block";
				}

			}else{
				document.querySelector('.building_wrap').innerHTML = '';
				for(let i=0;i<=route_box_arr.length-1;i++){
					route_box_arr[i].style.display = "none";
				}			}

		},
		getData(){
			this.$post('php', 'park_overview_3d/index', {
					factory_id: this.factory_id
				})
				.then((response) => {
					let data = response.data;
					this.factory_id = response.data.factory_id;
					let _this = this;

					//获取配电室列表
					let ele_room = data.category_tree;
					for(let i in ele_room){
						if(ele_room.hasOwnProperty(i)){
							this.room_list.push({room_name:ele_room[i].text,room_id: ele_room[i].category_id});
							//获取商户列表
							let merchant_info_list = ele_room[i].children;
							for(let j in merchant_info_list){
								if(merchant_info_list.hasOwnProperty(j)){
//									console.log(merchant_info_list[j].text)
									this.merchant_list.push({room_name:merchant_info_list[j].text,room_id: merchant_info_list[j].category_id});
									let now_building = document.querySelector('#building_'+merchant_info_list[j].category_id+' .building_name')
									if(now_building){
										now_building.innerText= merchant_info_list[j].text;
									}
//									document.querySelector('#building_'+merchant_info_list[j].category_id+' .building_name').innerText(merchant_info_list[j].text);
								}
							}

						}
					}

					//获取商户的用电量、用水量                                     报警？？？
					let power_data = data.operation_data;
					for(let j = 0;j<=this.merchant_list.length-1;j++){
						for(let i in power_data){
							if(power_data.hasOwnProperty(i)){
								let now_building = document.querySelector('#building_'+i);
								if(now_building){
									if(power_data[i].water != undefined){
										document.querySelector('#building_'+i+' .water_num').innerHTML = power_data[i].water+power_data[i].water_unit;
									}
									if(power_data[i].elec != undefined){
										document.querySelector('#building_'+i+' .ele_num').innerHTML = power_data[i].elec+power_data[i].elec_unit;
									}
								}
							}
						}

					}


					//能耗范围
					let energy_info = data.energy_grade;
					for(let i in energy_info){
						if(energy_info.hasOwnProperty(i)){
							this.energy_wrap.push({energy_normal:i});
						}
					}

					//报警信息
					let alerm_info_list = data.alarm_list;
					for(let i in alerm_info_list){
						if(alerm_info_list.hasOwnProperty(i)){
							let room_url;
							//根据报警类别+room_id跳转
							if(alerm_info_list[i].room_type == 'transformerroom'){
								if(alerm_info_list[i].room_id == 8){
									room_url='/bigRoom';
									document.querySelector('.room_8 img').setAttribute('src',this.locate_icon)
									document.querySelector('.room_8').style.cssText='border:1px solid red;'
								}else if(alerm_info_list[i].room_id == 9){
									room_url='/smallRoom';
									document.querySelector('.room_9 img').setAttribute('src',this.locate_icon);
									document.querySelector('.room_9').style.cssText='border:1px solid red;'
								}else{
									room_url='';
								}
							};
							this.alerm_list.push({room_name:alerm_info_list[i].room_name,location:alerm_info_list[i].location,alerm_val: alerm_info_list[i].value,info:alerm_info_list[i].category_name,room_url:room_url});
						}
					}
				}).catch((response) => {
					console.log(response);
				});
		},
		showDianziScope(){
			var append_img = document.createElement('img');
			append_img.setAttribute('src',this.img_arr['dianzi'].alerm)
			append_img.style.cssText='position:absolute;top:0;left:0;bottom:0;right:0;z-index:1000;'
			document.querySelector('.building_wrap').appendChild(append_img);
			this.show_power = false;
		},
		showZongpeiScope(){
			var append_img = document.createElement('img');
			append_img.setAttribute('src',this.img_arr['zongpei'].alerm)
			append_img.style.cssText='position:absolute;top:0;left:0;bottom:0;right:0;z-index:1000;'
			document.querySelector('.building_wrap').appendChild(append_img);
			this.show_power = false;
		},
		resetScope(){
			document.querySelector('.building_wrap').innerHTML = '';
		},
    togglePanel(){
      if(this.show_status){
        this.toggle_text = '展开'
      }else{
        this.toggle_text = '收起'
      }
      this.show_status = !this.show_status;
    },
    closeInfo(box_name){
      this[box_name] = false;

    },
    getSatus(box_name){
      return this[box_name];
    },
    showEnvironmentInfo(){
      this.show_enviroment1 = this.show_environment_info;
      this.show_enviroment2 = this.show_environment_info;
    },
    showGasInfo(){
      this.show_gas1 = this.show_gas_info;
      this.show_gas2 = this.show_gas_info;
    },
    showDataInfo(box_name){
      this[box_name] = true;
    }
	}
}
</script>

<style s lang="scss">

.three_con_wrap{
	width: 100%;
	height: 124%;
	background: url(../../assets/images/three/operator/factory_bg.png) no-repeat;
	background-size: 100%;
	position: relative;
	.project_name{
		width: 30%;
		margin:0 auto;
		color: $light;
		font-size: 30px;
		height: 60px;
		line-height: 60px;
		text-align: center;
		letter-spacing: 2px;
		background: rgba(0,0,0,.5);
	}
	.compass_img{
		position: absolute;
		top: 15px;
		right: 5px;

	}
	.power_wrap{
		position: absolute;
		top: 20%;
		left: 0;
		background: rgba(0,0,0,0.5);
		padding: 30px 50px;
		h4{
			color: $light;
			font-size: 18px;
			margin: 0;
		}
		p{
			color: #ffffff;
		    height: 45px;
		    line-height: 45px;
		    text-align: left;
		    margin: 0;
		    font-size: 14px;
			span{
				display: inline-block;
				width: 30px;
				height: 15px;
				margin: 13px 15px;
			}
		}
	}
	.return_btn{
		position: absolute;
		left: 0;
		top: 48%;
		background: #121e33;
		color: $light;
		padding: 40px 10px;
	    border: none;
	    font-size: 25px;
	    z-index: 25000;
	}
	.legend_wrap{
		position: absolute;
		right: 0;
		top: 20%;
		padding:10px 35px 10px 20px;
		background: rgba(0,0,0,0.5);
		li{
			margin:0;
			height: 30px;
			line-height: 30px;
			.icon_span{
				display: inline-block;
				width: 10px;
				height: 10px;
				border-radius: 50%;
				margin: 0 10px;
			}
		}
		.normal{
			color: #3374F6;
			.icon_span{
				background: #3374F6;
			}
		}
		.alerm{
			color: $alerm;
			.icon_span{
				background: #f00;
			}
		}
	}
	.info_wrap{
		width: 100%;
		height: 100%;
		position: absolute;
		top: 0;
		left: 0;
		z-index: 20000;
		.building_name{
			background: rgba(0,0,0,0.8);
		    min-width: 165px;
		    height: 40px;
		    line-height: 40px;
		    font-size: 16px;
		    margin: 0;
		    border-bottom: 1px solid #3374F6;
		    color: #fff;
		    padding-left: 5px;
		}
		.room_local{
			position: absolute;
			border: 1px solid #3374F6;
			text-align: left;
			img{
				position: absolute;
    			left: -30px;
    			top: 5px;
			}
			.building_name{
				width: auto;
				min-width: 85px;
    			padding: 0 10px;
			}
		}
		.xb{
			top: 480px;
			left: 740px;
		}
		.zp{
			bottom: 63%;
    		right: 23.3%;
		}
		.dz{
			top: 18.8%;
    		left: 53%;
		}
		.dz1 {
			top: 25%;
    		left: 48.2%;
		}
		.dz2 {
			top: 17.8%;
    		left: 62%;
		}
		.xlkbs{
			bottom: 60px;
			right: 480px;
		}
		.dlkbs{
			top: 450px;
			left: 180px;
		}
		.info_box{
			position: absolute;
			border: 1px solid #3374F6;
			text-align: left;
			display: none;
			img{
				position: absolute;
    			left: -30px;
			}

			.building_info{
				background: rgba(0,0,0,0.8);
				color: #fff;
				padding: 5px 10px;
				li{
					height: 25px;
					line-height: 25px;
				}
			}
		}
		.route_box{
			display: none;
		}
		.zds{
			bottom: 158px;
    		right: 48px;
			img{
				left: 170px;
			}
		}
		.sbshb{
			bottom: 260px;
			right: 60px;
			img{
				bottom: 30px;
				left: 170px;
			}
		}
		.zrgy{
			bottom: 222px;
			right: 577px;
			img{
				left: 170px;
			}
		}
		.bjlfgbg{
			bottom: 340px;
			right: 520px;
			img{
				bottom: 0;
			}
		}
		.ytcb{
			bottom: 255px;
			left: 565px;
			img{
				left: 170px;
			}
		}
		.lrg{
			bottom: 310px;
			left: 820px;
		}
		.jdc{
			bottom: 335px;
			left: 305px;
			img{
				top:0;
				left: 170px;
			}
		}
		.sttd{
			top: 390px;
			left: 745px;
		}
		.wdm{
			top: 180px;
			left: 75px;
			img{
				left: 170px;
				bottom: 0;
			}
		}
		.dshf{
			top: 330px;
			left: 330px;
			img{
				left: 170px;
			}
		}
		.msyh{
			top: 265px;
			left: 580px;
			img{
				top: 0;
			}
		}
		.jsx{
			top: 140px;
			left: 430px;
			img{
				bottom: 0;
			}
		}
	}
	.building_wrap{
		width: 100%;
		height: 100%;
		position: absolute;
		top: 0;
		left: 0;
		bottom: 0;
		right: 0;
	}
	.topo_wrap{
	  	position: fixed;
    	top: 0;
    	left: 0;
    	right: 0;
    	bottom: 0;
    	background: rgba(0,0,0,0.5);
    	z-index: 300000;
    	.el-button{
    		position: absolute;
    		top: 30px;
    		left: 30px;
    	}
    	img{
    		position: absolute;
    		top: 0;
    		left: 0;
    	}
    	.zongpei{
    		position: absolute;
    		top: 55.1%;
    		left: 48.6%;
    		z-index: 999;
    		width: 190px;
    		height: 50px;
    		cursor: pointer;
    	}
    	.dianzi{
    		position: absolute;
    		top: 66.9%;
    		left: 52.3%;
    		z-index: 999;
    		width: 136px;
    		height: 50px;
    		cursor: pointer;
    	}
	}
  .monitor_wrap{
    position: absolute;
    z-index: 99999;
    .monitor_icon{
      border: 1px solid #016FF6;
      background: rgba(0,0,0,0.8);
      border-radius: 50%;
      width: 30px;
      height: 30px;
      line-height: 30px;
      position: absolute;
      text-align: center;
      color: $light;
      font-size: 20px;
      cursor: pointer;
    }
    .monitor_info{
      border: 1px solid #3374F6;
      border-radius: 3px;
      background: rgba(0,0,0,0.6);
      position: absolute;
      width: 246px;
      .close_icon{
        position: absolute;
        right: 10px;
        top: 10px;
        cursor: pointer;
        color: #f5f5f5;
      }
      ul{
        color: $light;
        text-align: center;
        margin: 0;
        padding: 10px 20px;

        li{
          height: 30px;
          line-height: 30px;
          &.data{
            font-size: 22px;
          }
          &.des{
            font-size: 14px;
          }
        }
      }
      &.top_info{
        position: absolute;
        left: -108px;
        bottom: 5px;
      }
      &.bottom_info{
        position: absolute;
        left: -108px;
        top: 35px;
      }
    }
    &.p_wrap{
      top: 708px;
      left: 1265px;
    }
    &.enviroment_wrap1{
      left: 18.8%;
      top: 4.5%;
    }
    &.enviroment_wrap2{
      bottom: 69.5%;
      left: 16%;
    }
    &.gas_wrap1{
      bottom: 475px;
      left:785px;
    }
    &.gas_wrap2{
      bottom: 360px;
      right:420px;
    }
  }
  .hide_wrap{
    overflow: hidden;
    position: absolute;
    right: 10px;
    top: 275px;
    z-index: 99999;
    width: 300px;
    .monitor_control_wrap{
      width: 270px;
      float: right;
      &.show_all{
        transform: translateX(0px);
      }
      &.hidden_all{
        transform: translateX(270px);
      }
      .wrap_title{
        background: url("../../assets/images/three/3d_title.png") no-repeat;
        background-size: 100% 100%;
        color: $light;
        font-size: 20px;
        font-weight: normal;
        height: 45px;
        line-height: 45px;
        text-align: left;
        padding-left: 20px;
        letter-spacing: 2px;
        margin: 0;
      }
      .wrap_con{
        border: 1px solid #00D8FF;
        border-top :none;
        background: rgba(0,0,0,0.6);
        padding: 20px 0;
        li{
          width: 100%;
          color: $light;
          height: 45px;
          line-height: 45px;
          i{
            font-size: 22px;
            font-weight: normal;
            margin: 0 20px;
          }
          .con_title{
            width: 90px;
            text-align: right;
            font-size: 15px;
          }
        }
      }
      .slide_btn{
        position: absolute;
        top: 95px;
        left: -31px;
        color: $light;
        width: 33px;
        height: 80px;
        padding: 24px 7px;
        z-index: 999;
        text-align: center;
        cursor: pointer;
        background-image: url('../../assets/images/colligationEnergy/shou-right.png');
        background-size: 100%;
        background-position: center;
      }
    }
  }

	.bottom_wrap{
		position: absolute;
		bottom: 0;
		width: 100%;
		height: 75px;
		line-height: 75px;
		background: rgba(0,0,0,0.5);
		z-index: 99999;
		/*display: none;*/
		.ggiconfont{
			color: #f00;
			font-size: 30px;
			margin: 0 20px;
		}
		.alerm_info{
			width: 45%;
			a{
				color: #fff;
				text-decoration: none;
			}
			.el-carousel__item{
				color: #fff;
				font-size: 18px;
				text-align: left;
				cursor: pointer;
				span{
					color: #f00;
				}
			}
		}
		.el-carousel__indicator{
			display: none;
		}
		.control_btn{
			min-width: 90px;
			margin-top: 17px;
			margin-right: 30px;
			font-size: 14px;
		}
		.switch_wrap{
			height: 75px;
			line-height: 75px;
			color: #fff;
			font-size: 20px;
			margin-right: 20px;
			.el-switch__core{
				height: 32px;
				width: 70px!important;
				border-radius: 30px;
			}
			.el-switch__core:after{
				width: 32px;
    			height: 32px;
    			top: -1px;
			}
			.el-switch.is-checked .el-switch__core::after{
				left: 81%;
			}
		}
	}
  .w50{
    width: 50%;
  }
}
</style>
