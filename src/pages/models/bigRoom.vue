<template>
	<div class="con_wrap" v-loading="loadLock"
       :element-loading-text="load_text"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
		<div id="container"></div>
		<router-link to="/threeOperator">
			<el-button class="return_btn"> 返回 </el-button>
		</router-link>
		<div class=" box_wrap swiper_wrap" v-show='show_transform_info'>
			<div class="box_con">
				<!--<el-carousel trigger="click" height="500px" :interval="3000" ref="trans_carousel">
					<el-carousel-item :key="item.id" v-for="item in transform_list" :name="'trans_'+item.id">-->
						<h4>{{transformer_name}}</h4>
						<ul class="data_wrap clear">
							<li class="alerm_item">
								<span class="alerm_item_name">Ta（℃）:</span>
								<span class="alerm_item_val">{{ta}}</span>
							</li>
							<li class="alerm_item">
								<span class="alerm_item_name">Tb（℃）:</span>
								<span class="alerm_item_val">{{tb}}</span>
							</li>
							<li class="alerm_item">
								<span class="alerm_item_name">Tc（℃）:</span>
								<span class="alerm_item_val">{{tc}}</span>
							</li>
							<li class="alerm_item">
								<span class="alerm_item_name">有功功率:</span>
								<span class="alerm_item_val">{{p}}Kw</span>
							</li>
							<li class="alerm_item">
								<span class="alerm_item_name">无功功率:</span>
								<span class="alerm_item_val">{{q}}Kw</span>
							</li>
							<li class="alerm_item">
								<span class="alerm_item_name">电压等级:</span>
								<span class="alerm_item_val">{{voltage_level}}</span>
							</li>
						</ul>
						<div class="rate_wrap">
							<div class="box-title">变压器负载率</div>
							<div class="chart_box" id="chart_box"></div>
						</div>
					<!--</el-carousel-item>
				</el-carousel>-->
			</div>
		</div>
		<!--<div class="box_wrap monitor_wrap">-->
			<!--<div class="box_con">-->
				<!--<div class="alerm_item clear">-->
					<!--<el-button class="left" type="primary" @click="hidePanel">{{panel_des}}</el-button>-->
					<!--<el-button class="left" type="primary" @click="resetPosition">复位</el-button>-->
				<!--</div>-->
				<!--<div class="alerm_item clear">-->
					<!--<span class="alerm_item_name">管线及桥架:</span>-->
					<!--<el-button class="left" :type="bridge_status?'primary':'info'" @click="bridge_status=true">显示</el-button>-->
					<!--<el-button class="left" :type="bridge_status?'info':'primary'" @click="bridge_status=false">隐藏</el-button>-->
				<!--</div>-->
				<!--<div class="alerm_item clear">-->
					<!--<span class="alerm_item_name">墙壁:</span>-->
					<!--<el-button class="left" :type="wall_status?'primary':'info'" @click="wall_status = true">显示</el-button>-->
					<!--<el-button class="left" :type="wall_status?'info':'primary'" @click="wall_status = false">隐藏</el-button>-->
				<!--</div>-->
				<!--<div class="alerm_item clear">-->
					<!--<span class="alerm_item_name">门禁:</span>-->
					<!--<el-button class="left" type="primary" @click="controlDoor">开</el-button>-->
				<!--</div>-->
				<!--<div class="alerm_item clear">-->
					<!--<el-button class="left" :type="showFire?'primary':'info'" @click="showFireMonitor">电气火灾</el-button>-->
					<!--<el-button class="left" type="primary" @click="showWater">渗水</el-button>-->
					<!--<el-button class="left" type="primary" @click="showSmoke">烟感</el-button>-->

				<!--</div>-->
				<!--<div class="alerm_item clear">-->
					<!--<el-button class="left" type="primary" @click="showHighCabinet">高压柜</el-button>-->
					<!--<el-button class="left" type="primary" @click="showLowCabinet">低压柜</el-button>-->
					<!--<el-button class="left" type="primary" @click="showTransform">变压器</el-button>-->
					<!--&lt;!&ndash;<el-button class="left" type="primary" @click="showAirCondition">空调</el-button>&ndash;&gt;-->
				<!--</div>-->
			<!--</div>-->
		<!--</div>-->
    <!--温湿度-->
    <popover-box class="box_wrap enviroment_wrap" v-show="!hide_panel" title="温湿度监控">
      <ul>
        <li class="temp-item title">
          <div class="left">
            传感器
          </div>
          <div class="left">
            温度
          </div>
          <div class="left">
            湿度
          </div>
        </li>
        <li class="temp-item" v-for="item in tempData">
          <div class="left">
            {{item.desc !== ""?item.desc:"--"}}
          </div>
          <div class="left">{{item.t ? item.t : '--'}}℃
          </div>
          <div class="left">{{item.sd ? item.sd : '--'}}%
          </div>
        </li>

      </ul>
    </popover-box>
    <popover-box class="box_wrap power_wrap" :title='room_id+"#配电室"'>
      <ul>
        <li class="temp-item">
          <div class="left">
            当日总能耗：
          </div>
          <div class="left">{{power}} kWh
          </div>
        </li>

      </ul>
    </popover-box>
		<div class=" box_wrap fire_monitor_wrap" v-show='showFire'>
			<div class="box_con">
				<h4>电气火灾监控</h4>
				<ul>
					<li>
						<p class="left">
							监测回路
						</p>
						<p class="left item_val" style="color: #fff;">
							温度
						</p>
						<p class="left item_val" style="color: #fff;">
							电流
						</p>
					</li>
					<li v-for="item in fire_data_list" class="clear">
						<p class="left">
							{{item.name}}
						</p>
						<p class="left item_val">
							{{item.t}}℃
						</p>
						<p class="left item_val">
							{{item.i}}mA
						</p>
					</li>
				</ul>
				<div class="bottom_wrap">
					<el-button type="danger" @click='resetFire'>复位</el-button>
				</div>
			</div>

		</div>
		<div class="box_wrap air_panel" id="air_panel" v-show ='show_air'>
			<div class="box_con">
				<i class="iconfont" @click="closeAirWrap">&#xe608;</i>
				<h4 class="item_title">空调</h4>
				<div class="alerm_item clear">
					<span class="alerm_item_name">空调状态：</span>
					<el-button type="success" class="left" style="cursor: default;">{{air_status}}</el-button>
				</div>
				<div class="alerm_item clear">
					<span class="alerm_item_name">空调控制：</span>
					<el-button type="primary" class="left" @click="getAirData('do3',1)">开</el-button>
					<el-button type="info" class="left"  @click="getAirData('do3',0)">关</el-button>
				</div>
				<div class="alerm_item clear">
					<span class="alerm_item_name">运行电流：</span>
					<span class="alerm_item_val">{{air_i}}A</span>
				</div>
				<div class="alerm_item clear">
					<span class="alerm_item_name">送风口温度：</span>
					<span class="alerm_item_val">{{air_t1}}℃</span>
				</div>
				<div class="alerm_item clear">
					<span class="alerm_item_name">室温温度：</span>
					<span class="alerm_item_val">{{air_t2}}℃</span>
				</div>
				<div class="alerm_item clear">
					<span class="alerm_item_name">制冷模式：</span>
					<el-input v-model="air_cold" class="left"  @blur="getAirData('do1',air_cold)"></el-input>
					<img src="../../assets/images/three/edit.png" alt="" class="left"/>
					<span class="alerm_item_val">℃</span>
				</div>
				<div class="alerm_item clear">
					<span class="alerm_item_name">制热模式：</span>
					<el-input v-model="air_hot" class="left" @blur="getAirData('do2',air_hot)"></el-input>
					<img src="../../assets/images/three/edit.png" alt="" class="left"/>
					<span class="alerm_item_val">℃</span>
				</div>
			</div>

		</div>
		<!--回路名称-->
		<div class="box_wrap route_wrap" v-show='show_route_info'>
			<div class="box_con">
				<h4>{{route_name}}
					<!--<span class="iconfont right" @click="closePanel">&#xe608;</span>-->
				</h4>
				<ul class="info_list data_wrap clear">
					<li v-for="item in route_info_list" class="alerm_item">
						<span class="alerm_item_name">{{item.name}}:</span>
						<span class="alerm_item_val">{{item.val}}</span>
					</li>
				</ul>
			</div>
		</div>
		<div class="box_wrap alerm_wrap">
			<div class="box_con">
				<h4>报警详情</h4>
				<el-carousel trigger="click" height="355px" :interval="3000" ref="carousel">
					<el-carousel-item v-for="item in alerm_list" :id="item.id" :name="item.id">         <!-- :key="'alerm_'+item.id"-->
						<div class="alerm_item clear">
							<span class="alerm_item_name">等级：</span>
							<span class="alerm_item_val">{{item.level}}</span>
						</div>
						<div class="alerm_item clear">
							<span class="alerm_item_name">报警类别：</span>
							<span class="alerm_item_val">{{item.alerm_type}}</span>
						</div>
						<div class="alerm_item clear">
							<span class="alerm_item_name">区域：</span>
							<span class="alerm_item_val">{{item.area}}</span>
						</div>
						<div class="alerm_item clear">
							<span class="alerm_item_name">报警位置：</span>
							<span class="alerm_item_val">{{item.location}}</span>
						</div>
						<div class="alerm_item clear">
							<span class="alerm_item_name">报警时间：</span>
							<span class="alerm_item_val">{{item.time}}</span>
						</div>
						<div class="alerm_item clear">
							<span class="alerm_item_name">报警值：</span>
							<span class="alerm_item_val">{{item.val}}</span>
						</div>
						<div class="alerm_item clear">
							<span class="alerm_item_name">操作：</span>
							<router-link to="/alermManage">
								<el-button type="primary" class="left">去处理</el-button>
							</router-link>
						</div>
					</el-carousel-item>
				</el-carousel>
			</div>

		</div>
		<el-dialog title="您正在进行的是开门操作" :visible.sync="door_flag" @close="clear_form" class="gg-dialog">
			<el-form status-icon ref="door_form" class="demo-ruleForm">
				<div class="clear box_body">
					<el-form-item label="密  码：" prop="door_psd" class="label_name">
						<span> </span>
						<el-input type="password" v-model="door_form.door_psd" autocomplete="off" class="input_box"></el-input>
					</el-form-item>
					<el-form-item label="开门时间：" prop="door_interval" class="label_name">
						<span>秒</span>
						<el-input type="text" v-model="door_form.door_interval" class="input_box"></el-input>
					</el-form-item>
				</div>
				<div class="box_footer clear">
					<el-button type="text" size="small" @click="formSubmit" class="right">确定</el-button>
					<el-button type="text" size="small" @click="clear_form" class="right">取消</el-button>
				</div>
			</el-form>
		</el-dialog>
		<div class="camera_wrap">
			<div class="videoDetails_warp" @mousedown="move" v-if='vedio_status'>
			    <!-- 视频窗口 -->
			    <video class="myPlayer" id="myPlayer" controls playsInline webkit-playsinline autoplay>
	                <source :src="videoPath" type=""/>
	           </video>
	           <span class="iconfont" @click="closeVideo">&#xe608;</span>
	       </div>
		</div>
		<!--柜子信息-->
		<div class="box_wrap cabinet_wrap" v-show='show_cabinet_info'>
			<div class="box_con">
				<h4>{{panel_name}}
					<span class="iconfont" @click="closePanel">&#xe608;</span>
				</h4>
				<ul class="info_list data_wrap clear">
					<li v-for="item in cabinet_route_list" class="alerm_item">
						<!--<span class="alerm_item_name">{{item.name}}:</span>-->
						<span class="alerm_item_val">{{item}}</span>
					</li>
				</ul>
			</div>
		</div>
	</div>
</template>

<script>
	import * as THREE from 'three'
	import OrbitControls from 'three-orbitcontrols'
	import { OBJLoader } from 'three-obj-mtl-loader'
	import { MTLLoader } from 'three-obj-mtl-loader'
	import TWEEN from '@tweenjs/tween.js'
	import "../../assets/js/jquery.min.js"
	import "../../assets/js/ezuikit.js"

  import popoverBox from '@/components/popoverBox';
	export default {
		name: 'bigRoom',
		components: {
			THREE,
			OrbitControls,
			OBJLoader,
			MTLLoader,
			TWEEN,
      popoverBox
		},
		data() {
			return {
				loadLock: false,
				load_text: '数据加载中……',
				panel_des:'隐藏面板',
        power:0,
				camera: null,
				scene: null,
				renderer: null,
				light: null,
				axesHelper: null,
				controls: null,
				model: null,
				drawer_arr:['a1_b3','a1_b4','a1_b5','a1_b6','a1_b7','a1_b9','a1_b10','a1_b11','a1_b12','a1_b13','a1_b14','a1_b15','a1_b16','a2_b2','a2_b3','a2_b4','a2_b5','a2_b7','a2_b8','a2_b9','a2_b10','a2_b13','a2_b14','a2_b15','a2_b16','a2_b17','a1_b3_baojing','a1_b4_baojing','a1_b5_baojing','a1_b6_baojing','a1_b7_baojing','a1_b9_baojing','a1_b10_baojing','a1_b11_baojing','a1_b12_baojing','a1_b13_baojing','a1_b14_baojing','a1_b15_baojing','a1_b16_baojing','a2_b1_baojing','a2_b2_baojing','a2_b3_baojing','a2_b4_baojing','a2_b5_baojing','a2_b7_baojing','a2_b8_baojing','a2_b9_baojing','a2_b10_baojing','a2_b13_baojing','a2_b14_baojing','a2_b15_baojing','a2_b16_baojing','a2_b17_baojing'],
				door_arr:['a1_b1','a1_b2','a1_b8','a1_b17','a2_b6','a2_b11','a2_b12','a1_b1_baojing','a1_b2_baojing','a1_b8_baojing','a1_b17_baojing','a2_b6_baojing','a2_b11_baojing','a2_b12_baojing'],
				other_arr: ['a5_b4','a5_b5','a5_b6'],
				alerm_drawer: [],
				alerm_panel: [],
				alerm_other: [],
				alerm_fire: [],
				token_arr: [],
				//项目信息
				project_id: 32,
				factory_id: 36,
				room_id: 8,          //目前写死
				fire_data_list: [
				  {
						index: 1,
						t: '--',
						i: '--'
					},
					{
						index: 2,
						t: '--',
						i: '--'
					},
					{
						index: 3,
						t: '--',
						i: '--'
					},
					{
						index: 4,
						t: '--',
						i: '--'
					}
				],
				air_status: '',
				air_i: '',
				air_t1: '',
				air_t2: '',
				air_cold: 0,
				air_hot: 0,
				door_status: true,
				door_flag: false,
				door_obj: {},
				door_control_flag: 0,
				door_form: {
					door_psd: '',
					door_interval: ''
				},
				showFire: false,
				back_arr: [],
				transform_arr: [],
				//温湿度
				tem_num: 23,
        tempData:[],
				humidity_num: 50,
				alerm_list: [],				//报警信息
				transform_list: [],     //变电器信息
				//设备信息
				air_device_name: '',
				air_tg_name: '',
				tc_key: '',
				first_token: true,
				model_arr: [],
				bridge_des: '显示管线及桥架',
				bridge_status: false,
				wall_status: false,
				bridge_arr: [],
				positionX: 0,
				positionY: 0,
				videoPath:'',
				videoPath1:'',
				videoPath2:'',
				videoPath3:'',
				timer: null,
				other_obj: [],
				loadrate: 100,
				alarm_type_id:'',
				alarm_id: '',
				vedio_index: 1,
				vedio_status: false,
				show_high: false,
				temp_show_high: false,
				show_low: false,
				show_transform: false,
				temp_show_transform: false,
				hide_panel: false,
				trans_flag_11: false,
				trans_flag_12: false,
				route_data: [],
				route_list: [],
				panel_name: '',
				route_name: '',
				route_info_list: [],
				status_list: [],
				show_route_info: false,
				show_air: false,
				status_arr:[],
				show_cabinet_info: false,
				cabinet_route_list: [],
				transformer_name: '',
				ta: '',
				tb: '',
				tc: '',
				p: '',
				q: '',
				voltage_level: '',
				show_transform_info: false,
				show_transform_flag: '',
				tranform_id: '',
        handle_arr: [],
        temp_transformer_list: []
			}
		},
    beforeDestroy(){
      document.removeEventListener('mousedown', this.getModel, false);
    },
		mounted() {
		  this.loadLock = true;
			this.getData();
      this.init();
//      this.interval();
//      this.getJudgeStatus()

		},
		watch: {
		    videoPath(val){
		      	this.$nextTick(function(){
		        	new EZUIKit.EZUIPlayer('myPlayer');
		    	})
	      	},
		    loadrate(){
		    	if(!this.first_token){
		    		this.buildChart(this.loadrate);
		    	}
        }
		},
		destroyed(){
        clearInterval(this.timer);
    },
		methods: {
			//获取数据
			getData() {
				this.$post('php', 'park_overview_3d/transformerroomData', {
          room_id: this.room_id,
          room_type:1
				})
				.then((response) => {
          this.tempData = response.data.meterList;
          this.power = response.data.power;
//					//配电室信息
//					this.project_id = response.data.project_id;
//					this.factory_id = response.data.factory_id;
//					this.room_id = response.data.room_id;
//					//重置
//					this.alerm_list = [];
//					this.alerm_drawer = [];
//					this.transform_list = [];
//					let _this = this;
//					//报警信息
//					let temp_alerm_list = response.data.alarm_list;
//
//					for(let i = 0;i<temp_alerm_list.length;i++){
//						this.alerm_list.push({
//							id: temp_alerm_list[i].device_tag_name,
//							level: temp_alerm_list[i].level,
//							alerm_type: temp_alerm_list[i].category_name,
//							area: temp_alerm_list[i].room_name,
//							location: temp_alerm_list[i].devcie_name,     //参数名拼写错误
//							time: temp_alerm_list[i].log_time,
//							val: temp_alerm_list[i].value
//						});
//						if( temp_alerm_list[i].alerm_type_id == 2){
//							this.alerm_drawer.push(temp_alerm_list[i].device_tag_name);
//							this.alerm_drawer.push(temp_alerm_list[i].device_tag_name+'_baojing');
//						}
//						//浸水、烟感
//						if(temp_alerm_list[i].alerm_type_id == 4 || temp_alerm_list[i].alerm_type_id == 5 ){
//							this.alerm_other.push(temp_alerm_list[i].device_tag_name);
//							this.alerm_other.push(temp_alerm_list[i].device_tag_name+'_baojing');
//						}
//						if(temp_alerm_list[i].alerm_type_id == 6){
//							this.alerm_fire.push(temp_alerm_list[i].device_tag_name+temp_alerm_list[i].tag)
//						}
//						if(!_this.hide_panel){
//							if(temp_alerm_list.length == 0){
//								document.querySelector('.alerm_wrap').style.cssText = 'display:none'
//							}else{
//								document.querySelector('.alerm_wrap').style.cssText = 'display:block'
//							}
//						}
//					}
//          this.temp_transformer_list = response.data.transformer_list;
//
//					setTimeout(function(){
//						//第一次加载的时候
//						if(_this.first_token){
//							//回路信息
//							_this.route_data = response.data.device_meter_list.elec;
//							_this.route_list = [];
//							for(let i in _this.route_data){
//								if(_this.route_data.hasOwnProperty(i)){
//									let temp_data = _this.route_data[i].child;
//									for(let j in temp_data){
//										if(temp_data.hasOwnProperty(j)){
//											_this.route_list.push({device:temp_data[j].device_name,panel:temp_data[j].panel_desc,name:temp_data[j].description})
//										}
//									}
//								}
//							}
//							_this.first_token = false;
//
//						}
//					},0);
//
//					//获取空调信息
//					let air_data =  response.data.device_meter_list.air_conditioner;
//					for(let i in air_data){
//						if(air_data.hasOwnProperty(i)){
//							_this.air_device_name = air_data[i].device_name;
//							_this.air_tg_name = air_data[i].tg_name;
//						}
//					}
//					//电气火灾、环境监控
//					let tc_data = response.data.device_meter_list.humiture;
//					for(let i in tc_data){
//						this.tc_key = tc_data[i].tg_name+":"+tc_data[i].device_name;
//					}
//					this.general_monitor();
//					this.getJudgeStatus();


				}).catch((response) => {
					console.log(response);
				})
			},
			init() {
				let container = document.getElementById('container');
				//创建场景
				this.scene = new THREE.Scene();
				this.scene.background = new THREE.Color(0x0b0e20);
//				this.scene.fog = new THREE.Fog(0xa0a0a0, 600, 5000); //场景加入雾化，200 - 1000的距离衰变雾化

				this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 10000);
				this.camera.position.set(0, 1000, 1000); //0,100,-1800

				this.renderer = new THREE.WebGLRenderer({
					antialias: true
				});
				this.renderer.setPixelRatio(window.devicePixelRatio);
				this.renderer.setSize(container.clientWidth, container.clientHeight);
				this.renderer.shadowMap.enabled = true; //渲染器接收阴影渲染
				container.appendChild(this.renderer.domElement);

				//window.addEventListener('resize', this.onWindowResize, false);

				this.axesHelper = new THREE.AxesHelper(1000) //每个轴的长度
//				this.scene.add(this.axesHelper);

				this.controls = new OrbitControls(this.camera, container);
				this.controls.target.set(0, 100, 0);
				this.controls.update();

				//灯光
				this.light = new THREE.HemisphereLight(0xffffff, 0x888888, .3);
				this.light.position.set(0, 0, 0);
				this.scene.add(this.light);

				this.light = new THREE.AmbientLight(0xffffff, 1);
				this.scene.add(this.light);

				this.loadModel();
				//document.getElementById('container').addEventListener('mousedown', this.getModel, false);
				this.animate();

			},
      interval(){
        let _this = this;
        this.timer = setInterval(function () {
          _this.getData();
        }, 5000);
      },
			animate() {
				let _this = this;
				requestAnimationFrame(this.animate);
				this.renderer.render(this.scene, this.camera); //在这之前改变状态
				TWEEN.update();
				for(let i in _this.model_arr) {
          if (_this.model_arr.hasOwnProperty(i)) {
            let obj = _this.model_arr[i];
            let name = obj.name;
            if(!_this.show_high && !_this.show_low && !_this.show_transform){
              /*this.trans_flag_11 = false;
              this.trans_flag_12 = false;*/
              if (name.indexOf('show') != '-1' || name.indexOf('baojing') != '-1') {
                obj.visible = false;
              }else{
                obj.visible = true;
              }
            }
            //显示高压柜
            if (_this.show_high) {
              if((name.indexOf('high_v') != -1  && name.indexOf('baojing') == -1)|| name == 'a3_b1' || name == 'a6_b1'){
                obj.visible = true;
              }else{
                obj.visible = false;
              }
            }
            //显示低压柜
            if (_this.show_low) {
              if((name.indexOf('low_v') != -1 && name.indexOf('baojing') == -1)||name.indexOf('a1_b') != -1 || name.indexOf('a2_b') != -1 ||name.indexOf('a5_b') != -1||name.indexOf('dianlan') != -1 || name == 'aa13_5'){
                if( name.indexOf('baojing') == -1 && name.indexOf('show') == -1) {
                  obj.visible = true;
                }
              }else{
                obj.visible = false;
              }
            }
            //变压器
            if (_this.show_transform) {
              if (name.indexOf('bian') == -1 || name.indexOf('baojing') != -1 || name.indexOf('status') != -1) {
                obj.visible = false;
              }else{
                obj.visible = true;
              }
            }
            if (name == 'bian1') {
              obj.visible = !_this.trans_flag_11;
            }
            if (name == 'bian2') {
              obj.visible = !_this.trans_flag_12;
            }


            //抽屉、门的位置
            let len = _this.token_arr.length - 1;
            let now_name = _this.token_arr[len] + '_show';
            if (name == now_name) {
              if ((_this.drawer_arr.indexOf(_this.token_arr[len]) != -1 && _this.door_arr.indexOf(_this.token_arr[len]) == '-1') || _this.token_arr[len] == 'a2_b1') {
                obj.position.z = 30;
              }
              if (_this.door_arr.indexOf(_this.token_arr[len]) != -1 && obj.rotation.y == 0 && _this.drawer_arr.indexOf(_this.token_arr[len]) == -1) {
                _this.door_rotate(obj)
              }
              obj.visible = true;
            }else{
              if(name.indexOf('show') != -1 && name != now_name){
                obj.visible = false;
              }
            }
            //桥架
            if (name == 'qiao1' || name == 'qiao2' || name == 'guanxian') {
              obj.visible = _this.bridge_status;
            }
            //墙
            if (name.indexOf('wall') != -1) {
              obj.visible = _this.wall_status;
            }
            //电气火灾
            if (name.indexOf('_back') != -1) {
              obj.visible = !_this.showFire
            }
            //渗水、烟感
            if(name.indexOf('a5_b4') != -1 || name.indexOf('a5_b5') != -1) {
              if(_this.alerm_other.indexOf(name) != -1){
                obj.visible = true;
              }
            }
            if(name.indexOf('a2_b18') != -1){
              if(_this.alerm_fire.indexOf(name) != -1){
                obj.visible = true;
              }
            }
            //实时刷新门的状态
            if(name == 'men'){
              if(_this.door_status == 0 && obj.rotation.y == 0){
                obj.position.x = 475;
                obj.position.z = -116;
                obj.rotateY(Math.PI * (-0.25));
              }
              if(_this.door_status == 1 && obj.rotation.y != 0) {
                obj.position.x = 0;
                obj.position.z = 0;
                obj.rotateY(Math.PI * (0.25));
              }
            }
            //把手
            if ((name.indexOf('_handle') != -1 && name.indexOf('a2_b11') == -1 && name.indexOf('a2_b12') == -1)|| name == 'a2_b1_handle') {
              let temp_name = name.split('_handle')[0];
              if (_this.token_arr.indexOf(temp_name) != -1 || _this.alerm_drawer.indexOf(temp_name) != -1) {
                obj.position.z = 30;
              } else {
                obj.position.z = 0
              }
            }

            if(!_this.show_high && !_this.show_transform) {
              //显示报警
              if(_this.alerm_drawer.indexOf(name) != -1 || _this.alerm_other.indexOf(name) != -1|| _this.token_arr.indexOf(name) != -1){
                obj.visible = true;
              }
              for (let q in _this.status_list) {          //di值的数组
                //位置
                if (name.indexOf(q) != -1) {
                  //门
                  if (_this.door_arr.indexOf(q) != -1 && _this.drawer_arr.indexOf(q) == -1) {
                    if (_this.token_arr.indexOf(q) != -1 || _this.alerm_drawer.indexOf(q) != -1) {
                      if (obj.rotation.y == 0) {
                        _this.door_rotate(obj);
                      }
                    } else {
                      if (obj.rotation.y != 0) {
                        obj.rotateY(Math.PI * 0.5);
                        obj.position.x = 0;
                        obj.position.z = 0;
                      }
                    }
                  }
                  if (_this.drawer_arr.indexOf(q) != '-1' && _this.door_arr.indexOf(q) == -1 ) {
                    if (_this.alerm_drawer.indexOf(q) != -1 || _this.token_arr.indexOf(q) != -1) {
                      if (obj.position.z == 0) {    //灯
                        obj.position.z = 30;
                      }
                    } else {
                      if (obj.position.z != 0) {
                        obj.position.z = 0;
                      }
                    }
                  }
                  //状态
                  if (_this.status_list[q].di == 0) {
                    if (name == q + '_status0_alarm' || name == q + '_status1') {
                      obj.visible = true;
                    }
                    if (name == q + '_status0' || name == q + '_status1_alarm') {
                      obj.visible = false;
                    }
                    //把手
//                    if (name.indexOf('_handle') != -1) {
                      if (name == q + '_handle' && obj.rotation.z == 0) {
                        obj.rotateZ(Math.PI / 2);
                        if (name == 'a1_b1_handle') {
                          obj.position.x = -198;
                          obj.position.y = 435;
                        } else if (name == 'a1_b3_handle') {
                          obj.position.x = -73;
                          obj.position.y = 357;
                        } else if (name == 'a1_b4_handle') {
                          obj.position.x = -90;
                          obj.position.y = 340;
                        } else if (name == 'a1_b5_handle') {
                          obj.position.x = -112;
                          obj.position.y = 320;
                        } else if (name == 'a1_b6_handle') {
                          obj.position.x = -143;
                          obj.position.y = 286;
                        } else if (name == 'a1_b7_handle') {
                          obj.position.x = -175;
                          obj.position.y = 256;
                        } else if (name == 'a1_b9_handle') {
                          obj.position.x = 18;
                          obj.position.y = 265;
                        } else if (name == 'a1_b10_handle') {
                          obj.position.x = -5;
                          obj.position.y = 242;
                        } else if (name == 'a1_b11_handle') {
                          obj.position.x = -35;
                          obj.position.y = 210;
                        } else if (name == 'a1_b12_handle') {
                          obj.position.x = -67;
                          obj.position.y = 182;
                        } else if (name == 'a1_b13_handle') {
                          obj.position.x = 62;
                          obj.position.y = 220;
                        } else if (name == 'a1_b14_handle') {
                          obj.position.x = 38;
                          obj.position.y = 195;
                        } else if (name == 'a1_b15_handle') {
                          obj.position.x = 7;
                          obj.position.y = 165;
                        } else if (name == 'a1_b16_handle') {
                          obj.position.x = -23;
                          obj.position.y = 135;
                        } else if (name == 'a2_b1_handle') {
                          obj.position.x = 165;
                          obj.position.y = 114;
                        } else if (name == 'a2_b2_handle') {
                          obj.position.x = 150;
                          obj.position.y = 98;
                        } else if (name == 'a2_b3_handle') {
                          obj.position.x = 133;
                          obj.position.y = 82;
                        } else if (name == 'a2_b4_handle') {
                          obj.position.x = 104;
                          obj.position.y = 60;
                        } else if (name == 'a2_b5_handle') {
                          obj.position.x = 73;
                          obj.position.y = 30;
                        } else if (name == 'a2_b7_handle') {
                          obj.position.x = 257;
                          obj.position.y = 22;
                        } else if (name == 'a2_b8_handle') {
                          obj.position.x = 232;
                          obj.position.y = 0;
                        } else if (name == 'a2_b9_handle') {
                          obj.position.x = 202;
                          obj.position.y = -30;
                        } else if (name == 'a2_b10_handle') {
                          obj.position.x = 172;
                          obj.position.y = -60;
                        } else if (name == 'a2_b11_handle') {
                          obj.position.x = 298;
                          obj.position.y = -65;
                        } else if (name == 'a2_b13_handle') {
                          obj.position.x = 381;
                          obj.position.y = -190;
                        } else if (name == 'a2_b14_handle') {
                          obj.position.x = 362;
                          obj.position.y = -205;
                        } else if (name == 'a2_b15_handle') {
                          obj.position.x = 337;
                          obj.position.y = -226;
                        }
                      }
//                    }
                  }
                  if (_this.status_list[q].di == 1) {
                    if (name == q + '_status1_alarm' || name == q + '_status0') {
                      obj.visible = true;
                    }
                    if (name == q + '_status1' || name == q + '_status0_alarm') {
                      obj.visible = false;
                    }
                    if (name.indexOf('_handle') != -1 && obj.rotation.z != 0) {
                      obj.rotateZ(-Math.PI / 2);
                      obj.position.x = 0;
                      obj.position.y = 0;
                    }
                  }
                }

              }
            }
          }
        }
			},
			loadModel() {
				let _this = this;
				let onProgress = function(xhr) {
					if(xhr.lengthComputable) {
						let percentComplete = xhr.loaded / xhr.total * 100;
						console.log(Math.round(percentComplete, 2) + '% downloaded');
					}
				};
				let onError = function(xhr) {};
				//	    	THREE.Loader.Handlers.add(/\.dds$/i, new THREE.DDSLoader());
				new MTLLoader()
					.setPath('./static/models/bigRoom/')
					.load('dapeidianshi.mtl', function(materials) {
						materials.preload();
						new OBJLoader()
							.setMaterials(materials)
							.setPath('./static/models/bigRoom/')
							.load('dapeidianshi.obj', function(object) {
								let sc = 0.14;
								object.updateMatrixWorld(true);
								_this.load_text = '模型加载中……';
                _this.model_arr = [];
                object.traverse(function(child) {
                  if(child.isMesh) {
                    _this.model_arr.push(child);
                    child.scale.set(sc, sc, sc);
                    child.material.transparent = true;
                  }
                });
                _this.loadLock = false;
								_this.model = object;
								_this.scene.add(_this.model);
							})
					})
			},
			onWindowResize() {
				this.camera.aspect = document.getElementById('container').style.width / document.getElementById('container').style.height;
				this.camera.updateProjectionMatrix(); //更新相机投影矩阵
			},
			updateTest(){

			},
			//获取分合闸状态
			getJudgeStatus(){
				this.$post('php', 'park_overview_3d/transformerroom_device_tag_values', {
					factory_id: this.factory_id,
					room_id: this.room_id,
					tg_device_names: "",
					device_tags:'di'
				})
				.then((response) => {
					this.status_list = response.data.redis_keys_list;
				})
				.catch((response) => {
					console.log(response);
				})
			},
			//柜门旋转
			door_rotate(obj){
			  if(obj.rotation.y == 0){
          if(obj.name.indexOf('a1_b17') != '-1'){
            obj.rotateY(Math.PI*(-0.5));
            obj.position.x = -405;
            obj.position.z = -325;
          }else if(obj.name.indexOf('a1_b8') != '-1' ){
            obj.rotateY(Math.PI*(-0.5));
            obj.position.x = -542;
            obj.position.z = -182;
          }else if(obj.name== 'a1_b2'|| obj.name == 'a1_b2_baojing' || obj.name == 'a1_b2_show' || obj.name == 'a1_b2_handle'){
            obj.rotateY(Math.PI*(-0.5));
            obj.position.x = -650;
            obj.position.z = -80;
          }else if(obj.name == 'a1_b1'|| obj.name == 'a1_b1_baojing' || obj.name == 'a1_b1_show' || obj.name == 'a1_b1_handle'){
            obj.rotateY(Math.PI*(-0.5));
            obj.position.x = -710;
            obj.position.z = -18;
          }else if(obj.name.indexOf('a2_b6') != '-1'){
            obj.rotateY(Math.PI*(-0.5));
            obj.position.x = -305;
            obj.position.z = -421;
          }else if(obj.name.indexOf('a2_b11') != '-1'){
              obj.rotateY(Math.PI*(-0.5));
              obj.position.x = -212;
              obj.position.z = -513;
          }else if(obj.name.indexOf('a2_b12') != '-1'){
            obj.rotateY(Math.PI*(-0.5));
            obj.position.x = -150;
            obj.position.z = -575;
          }
        }

			},
			//获取回路信息
			getRouteInfo(device_name){
				let tg_device_names = this.air_tg_name+':'+device_name;
				this.$post('php', 'park_overview_3d/transformerroom_device_tag_values', {
					factory_id: this.factory_id,
					room_id: this.room_id,
					tg_device_names: tg_device_names,
					device_tags:'ia,ib,ic,uab,ubc,uca'
				})
				.then((response) => {
					let data =  response.data.redis_keys_list;
					this.route_info_list = [];
					if(typeof data != 'undefined'){
						for(let i in data){
							if(i == device_name){
								for(let j in data[i]){
									if(data[i].hasOwnProperty(j)){
										if(j.indexOf('i') != -1){
											data[i][j] = data[i][j]+'(A)'
										}
										if(j.indexOf('u') != -1){
											data[i][j] = data[i][j]+'(V)'
										}
										this.route_info_list.push({name:j,val:data[i][j]});
									}
								}
							}
						}
						for(let i in this.route_list){
							if(device_name == this.route_list[i].device){
								this.route_name = this.route_list[i].name;
							}
						}
					}else{
//						this.show_cabinet_info = false;
						this.show_route_info = false;
					}

				})
				.catch((response) => {
					console.log(response);
				})
			},
			getModel(event) {
				event.preventDefault();
				let _this = this;
//				clearInterval(_this.timer)
				let mouse = new THREE.Vector2();
				let raycaster = new THREE.Raycaster();
				mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
				mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
				raycaster.setFromCamera(mouse, _this.camera);
				let intersects = raycaster.intersectObjects(_this.scene.children);
				let canvas = document.getElementById('container');
				let x = ((event.clientX - canvas.getBoundingClientRect().left) / canvas.offsetWidth) * 2 - 1;
				let y = -((event.clientY - canvas.getBoundingClientRect().top) / canvas.offsetHeight) * 2 + 1; // 标准设备纵坐标
				let standardVector = new THREE.Vector3(x, y, 1);
				let worldVector = standardVector.unproject(_this.camera);
				let ray = worldVector.sub(_this.camera.position).normalize();
				let rayCaster = new THREE.Raycaster(_this.camera.position, ray);
				intersects = rayCaster.intersectObjects(_this.scene.children, true);
				if(intersects.length > 0) {
					let name = intersects[0].object.name;
					console.log(name,intersects[0].object.position);
					if(name == 'kongtiao') {
						document.getElementById('air_panel').style.cssText = 'display:block';
						_this.getAirData();
					}

					if(name == 'a3_b1'  || name == 'a6_b1'){
						_this.show_cabinet_info = false;
						_this.show_route_info = true;
						_this.getRouteInfo(name);
					}else if(name.indexOf('baojing') != -1){
						let normal_name = name.split('_baojing')[0];
						_this.getRouteInfo(normal_name);
					}else if(name.indexOf('show') != -1){
						let normal_name = name.split('_show')[0];
						_this.getRouteInfo(normal_name);
					}else{
						_this.getRouteInfo(name);
					}
					//有报警的时候
					if(name.indexOf('baojing') != '-1' || name.indexOf('show') != '-1'){
						let normal_name;
						if(name.indexOf('baojing') != '-1'){
							normal_name = name.split('_baojing')[0];
						}else{
							normal_name = name.split('_show')[0];
						}
						for(let j in _this.model_arr){
							if(_this.model_arr[j].name == normal_name && ((_this.drawer_arr.indexOf(normal_name) != '-1' && this.door_arr.indexOf(normal_name) == '-1') || normal_name == 'a2_b1') ){
								_this.MoveDrawer(normal_name,_this.model_arr[j]);
							}
							if(_this.model_arr[j].name == normal_name && _this.door_arr.indexOf(normal_name) != '-1'){
								_this.moveDoor(normal_name,_this.model_arr[j]);
							}
							//切换报警轮播
							_this.$refs.carousel.setActiveItem(normal_name)
						}
					}else{

            _this.MoveDrawer(name,intersects[0].object);
            _this.moveDoor(name,intersects[0].object);

          }
					if(name.indexOf('low_v') != -1){
						_this.show_route_info = false;
						_this.show_cabinet_info = true;
						_this.cabinet_route_list=[];
						let cabinet_name = name.split('low_v_')[1];
						for(let i in _this.route_data){
							if(_this.route_data.hasOwnProperty(i)){
								if(i == cabinet_name){
									_this.panel_name = _this.route_data[i].panel_desc;
									for(let j in _this.route_data[i].child){
										let temp_data = _this.route_data[i].child
										if(temp_data.hasOwnProperty(j)){
											_this.cabinet_route_list.push(temp_data[j].description)
										}
									}
								}
							}
						}
					}
					//高压进线信息
					if(name.indexOf('high_v') != -1){
						_this.show_route_info = false;
						_this.show_cabinet_info = false;
						/*_this.cabinet_route_list=[];
						let cabinet_name = name.split('high_v')[1];
						for(let i in _this.route_data){
							if(_this.route_data.hasOwnProperty(i)){
								if(i == cabinet_name){
									_this.panel_name = _this.route_data[i].panel_desc;
									for(let j in _this.route_data[i].child){
										let temp_data = _this.route_data[i].child
										if(temp_data.hasOwnProperty(j)){
											_this.cabinet_route_list.push(temp_data[j].description)
										}
									}
								}
							}
						}*/
					}
					//摄像头
					if(name.indexOf('shexiangtou') != '-1'){
						let deviceSerial = '';
						if(name == 'shexiangtou_02'){
							deviceSerial = 'C86935103';
						}else if(name == 'shexiangtou_01'){
							deviceSerial = 'C86935197';
						}else if(name == 'shexiangtou_03'){
							deviceSerial = 'C86935175';
						}
						this.$post('php', 'video/getLiveDeviceListv3', {
							appKey: 'e6349f336ef549a3bcc7f8d49ec2fbcf',
							appSecret: '2e87a2c8859e4cb520054205f2168d47',
							deviceSerial: deviceSerial
						})
						.then((response) => {
							if(response.data.length != 0){
								_this.videoPath =response.data[0].rtmp;
							}else{
								this.$message({
					              	type: 'error',
					              	message: '暂时无法连接'
					           });
							}
							document.querySelector('.camera_wrap').style.cssText = 'display:block';
							_this.vedio_status = true;
						})
						.catch((response) => {
							console.log(response)
						})
					}
					//变压器
					if(name.indexOf('bian') != '-1'){
						if(name == 'bian1'){
							_this.trans_flag_11 = true;
							_this.show_transform_flag = 11;
							_this.show_transform_info = true;
						}else if(name == 'bian2'){
							_this.trans_flag_12 = true;
							_this.show_transform_info = true;
							_this.show_transform_flag = 12;
						}else if(name == 'bian1_neibu'){
							_this.trans_flag_11 = false;
							_this.show_transform_info = false;
						}else if(name == 'bian2_neibu'){
							_this.trans_flag_12 = false;
							_this.show_transform_info = false;
						}
            //变压器信息
            if(_this.show_transform_info){

              for(let j in this.temp_transformer_list){
                if(this.temp_transformer_list.hasOwnProperty(j)){
                  let now_transform = '';
                  if(_this.show_transform_flag == 11){
                    now_transform = 11;
                  }else if(_this.show_transform_flag == 12){
                    now_transform = 12;
                  }
                  if(this.temp_transformer_list[j].id == now_transform){
                    _this.transformer_name = this.temp_transformer_list[j].transformer_name,
                      _this.tranform_id = this.temp_transformer_list[j].id,
                      _this.ta = this.temp_transformer_list[j].ta,
                      _this.tb = this.temp_transformer_list[j].tb,
                      _this.tc = this.temp_transformer_list[j].tc,
                      _this.p = this.temp_transformer_list[j].p,
                      _this.q = this.temp_transformer_list[j].q,
                      _this.voltage_level = this.temp_transformer_list[j].voltage_level,
                      _this.time = this.temp_transformer_list[j].log_time,
                      _this.val = this.temp_transformer_list[j].value,
                      _this.loadrate = this.temp_transformer_list[j].loadrate;
                  }

                }
              }
              //_this.buildChart(_this.loadrate);
            }

					}
					//断路器
					if(name.indexOf('dlq') != -1){
						_this.show_route_info = false;
						_this.show_cabinet_info = false;
            if(intersects[0].object.rotation.y == 0){
              intersects[0].object.rotateY(Math.PI*(-0.5));
              if(name.indexOf('AA2') != '-1'){
                intersects[0].object.position.x = -650;
                intersects[0].object.position.z = -75;
              }else if(name.indexOf('AA4') != '-1'){
                intersects[0].object.position.x = -545;
                    intersects[0].object.position.z = -180;
              }else if(name.indexOf('AA7') != '-1'){
                intersects[0].object.position.x = -410;
                    intersects[0].object.position.z = -325;
              }else if(name.indexOf('AA9') != '-1'){
                intersects[0].object.position.x = -302;
                    intersects[0].object.position.z = -423;
              }else if(name.indexOf('AA12') != '-1'){
                intersects[0].object.position.x = -150;
                    intersects[0].object.position.z = -576;
              }
            }else{
              intersects[0].object.rotateY(Math.PI*0.5);
              intersects[0].object.position.x = 0;
              intersects[0].object.position.z = 0;
            }

          }
				}
			},
			MoveDrawer(name,object){
				let _this = this;
				if((_this.drawer_arr.includes(name) && !_this.door_arr.includes(name))|| name == 'a2_b1'){
          if(object.position.z ==0 ){
						_this.show_cabinet_info = false;
						_this.show_route_info = true;
              new TWEEN.Tween(object.position).to({
                z: 30
              }, 500)
            .easing(TWEEN.Easing.Linear.None).start().onUpdate(this.updateTest);
            for(let i in _this.model_arr){
              if( _this.model_arr[i].name.indexOf(name+'status') != -1){
                _this.model_arr[i].position.z = 30
              }
            }
          }else{
            _this.show_route_info = false;
            new TWEEN.Tween(object.position).to({
              z: 0
            }, 500)
            .easing(TWEEN.Easing.Linear.None).start().onUpdate(this.updateTest);
            for(let i in _this.model_arr){
              if(_this.model_arr[i].name.indexOf(name+'status') != -1){
                _this.model_arr[i].position.z = 0
              }
            }
          }
          _this.setToken(name)
					if(name.indexOf('baojing') != -1){
						let normal_name = name.split('_baojing')[0];
						_this.setToken(normal_name)
					}
        }

			},
			moveDoor(name,obj){
				let _this = this;
				if(_this.door_arr.includes(name)){
          if(obj.rotation.y == 0){
            if(_this.show_cabinet_info){
              this.$message({
                type: 'error',
                message: '请先关闭配电柜信息框'
              });
            }else{
              _this.show_route_info = true;
              _this.door_rotate(obj);
            }
          }else{
            _this.show_route_info = false;
            obj.rotateY(Math.PI*0.5);
            obj.position.x = 0;
            obj.position.z = 0;
          }
          _this.setToken(name);
					if(name.indexOf('baojing') != -1){
						let normal_name = name.split('_baojing')[0];
						_this.setToken(normal_name)
					}

				}

			},
			//保存位置token
			setToken(name){
				let _this = this;
				if(_this.token_arr.length == 0){
					_this.token_arr.push(name);
				}else{
					let now_index =  _this.token_arr.indexOf(name);
					if( now_index == -1){
						_this.token_arr.push(name);
					}else{
						_this.token_arr.splice(now_index,1);
					}
				}
			},
			//负载率
			buildChart(loadrate) {
				let transformer = this.$echarts.init(document.getElementById('chart_box'));
				let $this = this;
				let remain_loadrate = 100 - loadrate;
				let transform_data = [
					{
						value: loadrate,
						name: '实时负载率'
					},
					{
						value: remain_loadrate,
						name: '剩余可支配容量比'
					}];
				let option = {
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
					animation: false,
					color: ['#ff6782', '#6da0ff'],
					legend: {
						x: 'center',
						y: 'bottom',
						icon: "circle",
						data: ['实时负载率', '剩余可支配容量比'],
						textStyle: { //图例文字的样式
							color: '#fff'
						}
					},
					series: [{
						name: '访问来源',
						type: 'pie',
						radius: ['40%', '60%'],
						avoidLabelOverlap: false,
						label: {
							normal: {
								show: true,
								position: 'outside', //出线的时候去掉
								formatter:'{d}%'
							}
						},
						labelLine: {
							normal: {
								show: true,
								length:0,
                				length2:0
							}
						},
						data: transform_data
					}]
				}

				transformer.clear();
				transformer.setOption(option);
			},
			//获取空调状态
			getAirData(device_tag,set_temp){
				this.$post('php', 'park_overview_3d/air_conditioner', {
					factory_id: this.factory_id,
					room_type: 'transformerroom',          //目前是写死的
					room_id: this.room_id,
					device_name: this.air_device_name,
					device_tag: device_tag,
					tg_name: this.air_tg_name,
					set_temp: set_temp,
				})
				.then((response) => {
					let data = response.data.redis_keys_list;
					this.air_status = data.di1 == '1' ? '开' : '关';
					this.air_i = data.ia;
					this.air_t1 = data.t1;
					this.air_t2 = data.t2;
					let info = response.data.set_response.rss
					this.$message({
		              	type: 'success',
		              	message: info
		            });
				}).catch((response) => {
					console.log(response);
				});
			},
			closeAirWrap() {
				document.getElementById('air_panel').style.cssText = 'display:none';
			},
			controlDoor() {
				if(this.door_status == 0) {
					this.$message({
		              	type: 'error',
		              	message: '门已处于打开状态'
		        	});
				}else{
					this.door_flag = !this.door_flag;
					this.door_control_flag = this.door_control_flag + 1;
				}
			},
			clear_form() {
				this.door_flag = false;
				this.door_form.door_psd = "";
				this.door_form.door_interval = "";
				this.$refs['door_form'].resetFields(); //表单重置
			},
			//远程控制开关门
			formSubmit() {
				let _this = this;
				if(!this.door_form.door_psd) {
					this.$message.warning('请输入密码！');
					return false;
				}
				if(!this.door_form.door_interval) {
					this.$message.warning('请输入开门时间！');
					return false;
				}
				let psw = this.door_form.door_psd ? this.$md5(this.door_form.door_psd) : "";
				let doorId = 2; //门的id
				this.$post('php', 'entrance_guard_monitor/controlDoor', {
						doorId: doorId,
						transformerroomId: _this.room_id,
						oper_pwd: psw,
						interval: this.door_form.door_interval,
						status: 1
					})
					.then((response) => {
						let msg = response.msg;
						if(msg == '操作密码有误！'){
							this.$message({
				              	type: 'error',
				              	message: msg
				            });
							this.psw_val = '';
						}else if(msg == 'error'){
							this.$message({
				              	type: 'error',
				              	message: '下置失败！'
				            });
							this.psw_val = '';
						}else {
							this.$message({
				              	type: 'success',
				              	message: '下置成功'
				            });
							this.clear_form();
						}

					}).catch((response) => {
						console.log(response);
					});
			},
			//门的状态
			getDoorStatus(){
				this.$post('php','entrance_guard_monitor/getDoorState',{
					tg_name: 'TG232',
					tag: 'a8_b1_di'
				})
				.then((response) => {
					this.door_status = response.data.data_list.val
				})
			},
			//电气火灾旋转视角
			showFireMonitor() {
				this.showFire = !this.showFire;
				let target = 'target';
				let pos = [];
				let pos2 = [];
				let _this = this;
				if(this.showFire) {
					pos = [0, 150, -1100];
					pos2 = [50, 100, 100];
					new TWEEN.Tween(_this.camera.position).to({
						x: pos[0],
						y: pos[1],
						z: pos[2]
					}, 3000)
					.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
						_this.controls.target.set(...pos2)
						_this.camera.lookAt(new THREE.Vector3(...pos2));
					}).onComplete(() => {});
				}else{
					pos = [0, 1000, 1000];
					pos2 = [0, 100, 0];
					new TWEEN.Tween(_this.camera.position).to({
						x: pos[0],
						y: pos[1],
						z: pos[2]
					}, 3000)
					.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
						_this.controls.target.set(...pos2)
						_this.camera.lookAt(new THREE.Vector3(...pos2));
					}).onComplete(() => {});
				}
			},
			//渗水旋转
			showWater(){
				this.show_high = false;
				this.show_low = false;
				this.show_transform = false;
				let target = 'target';
				let pos = [250, 300, -100];
				let pos2 = [500, 0, -500];   //X轴是左右，左+右- Y是上下，上是+(俯视)  z+远(负轴)
				let _this = this;
				new TWEEN.Tween(_this.camera.position).to({
					x: pos[0],
					y: pos[1],
					z: pos[2]
				}, 3000)
				.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
					_this.controls.target.set(...pos2)
					_this.camera.lookAt(new THREE.Vector3(...pos2));
				}).onComplete(() => {});
			},
			showSmoke(){
				this.show_high = false;
				this.show_low = false;
				this.show_transform = false;
				let target = 'target';
				let pos = [0, 180, -200];
				let pos2 = [0, 250, -350];
				let _this = this;
				new TWEEN.Tween(_this.camera.position).to({
					x: pos[0],
					y: pos[1],
					z: pos[2]
				}, 3000)
				.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
					_this.controls.target.set(...pos2)
					_this.camera.lookAt(new THREE.Vector3(...pos2));
				}).onComplete(() => {});
			},
			resetPosition(){
				this.show_high = false;
				this.show_low = false;
				this.show_transform = false;
				this.trans_flag_11 = false;
				this.trans_flag_12 = false;
				this.show_route_info = false;
				this.token_arr = [];
				/*this.temp_show_high = false;
				this.temp_show_transform = false;*/
				let target = 'target';
				let pos = [0, 1000, 1000];
				let pos2 = [0, 100, 0];
				let _this = this;
				new TWEEN.Tween(_this.camera.position).to({
					x: pos[0],
					y: pos[1],
					z: pos[2]
				}, 3000)
				.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
					_this.controls.target.set(...pos2)
					_this.camera.lookAt(new THREE.Vector3(...pos2));
				}).onComplete(() => {});
			},
			showHighCabinet(){
				this.show_high = true;
				this.show_low = false;
				this.show_transform = false;
        this.trans_flag_11 = false;
        this.trans_flag_12 = false;
				this.showFire = false;
				this.token_arr = [];
				let target = 'target';
				let pos = [-150, 200, -120];
				let pos2 = [-220, 200, 800];
				let _this = this;
				new TWEEN.Tween(_this.camera.position).to({
					x: pos[0],
					y: pos[1],
					z: pos[2]
				}, 3000)
				.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
					_this.controls.target.set(...pos2)
					_this.camera.lookAt(new THREE.Vector3(...pos2));
				}).onComplete(() => {
					this.show_high = true;
				});
			},
			showLowCabinet(){
				this.show_high = false;
				this.show_low = true;
				this.show_transform = false;
				let target = 'target';
				let pos = [0, 80, 200];
				let pos2 = [0, 50, -80];
				let _this = this;
				new TWEEN.Tween(_this.camera.position).to({
					x: pos[0],
					y: pos[1],
					z: pos[2]
				}, 3000)
				.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
					_this.controls.target.set(...pos2)
					_this.camera.lookAt(new THREE.Vector3(...pos2));
				}).onComplete(() => {
          this.trans_flag_11 = true;
          this.trans_flag_12 = true;
//					this.show_low = true;
				});
			},
			showTransform(){
				this.show_high = false;
				this.show_low = false;
				this.show_transform = false;
        this.trans_flag_11 = false;
        this.trans_flag_12 = false;
				this.token_arr = [];
				/*this.temp_show_high = true;
				this.temp_show_transform = true;*/
				let target = 'target';
				let pos = [0, 80, 600];
				let pos2 = [0, 50, -350];
				let _this = this;
				new TWEEN.Tween(_this.camera.position).to({
					x: pos[0],
					y: pos[1],
					z: pos[2]
				}, 3000)
				.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
					_this.controls.target.set(...pos2)
					_this.camera.lookAt(new THREE.Vector3(...pos2));
				}).onComplete(() => {
					this.show_transform = true;
				});
			},
			showAirCondition(){
				this.show_high = false;
				this.show_low = false;
				this.show_transform = false;
				/*this.temp_show_high = true;
				this.temp_show_transform = true;*/
				this.show_air = true;
				let target = 'target';
				let pos = [-850,300,170];
				let pos2 =[916,0,259] ;       //X轴是左右，左+右- Y是上下，上是+(俯视)  z+远(负轴)
				let _this = this;
				new TWEEN.Tween(_this.camera.position).to({
					x: pos[0],
					y: pos[1],
					z: pos[2]
				}, 3000)
				.easing(TWEEN.Easing.Linear.None).start().onUpdate(function() {
					_this.controls.target.set(...pos2)
					_this.camera.lookAt(new THREE.Vector3(...pos2));
				}).onComplete(() => {});
			},
			//电气火灾复位
			resetFire(){
				this.$post('php', 'fire/resetv3', {
					project_id: this.project_id,
					factory_id: this.factory_id,
					transformerroom_id: this.room_id
				})
				.then((response) => {
					let msg = response.data.msg;
					this.$message({
		              	type: 'info',
		              	message: msg
		            });
				}).catch((response) => {
					console.log(response);
				});

			},
			hidePanel(){
				this.hide_panel = !this.hide_panel;
				if(this.hide_panel){
					this.panel_des='显示面板'
				}else{
					this.panel_des='隐藏面板'
				}
			},
			//温湿度 && 电气火灾监控
			general_monitor() {
				this.$ajax.all([
					this.$post('php', 'environment/get_transformerroom_tc', {
						tc_key: this.tc_key
					}),
					this.$post('php', 'fire/getDatav3', {
						project_id: this.project_id,
						factory_id: this.factory_id,
						transformerroom_id: this.room_id
					})
				])
				.then(this.$ajax.spread((enviroment_data, fire_data) => {
					//环境
					if(enviroment_data.data.data_list.sd){
						this.humidity_num = enviroment_data.data.data_list.sd;
						this.humidity_num = Number(this.humidity_num).toFixed(2);
					}else{
						this.humidity_num = '--'
					}
					if(enviroment_data.data.data_list.t){
						this.tem_num = enviroment_data.data.data_list.t;
						this.tem_num = Number(this.tem_num).toFixed(2);
					}else{
						this.tem_num = '--'
					}

					//火灾
					let fire_temp_data = fire_data.data;
					this.fire_data_list= [];
					let name= ['','AA4电子楼动力','AA6-2金顺星宾馆','AA9机房动力','AA13-1龙福宫宾馆大表'];
					for(let j = 1;j<=4;j++){
						let tem_t = 'a2_b18_t'+j;
						let tem_i = 'a2_b18_i'+j;
						this.fire_data_list.push({index:j,name:name[j],t:fire_temp_data[tem_t].val,i:fire_temp_data[tem_i].val});
					}

				}))
			},
			move(e){
				let odiv = e.target;// 获取目标元素
				let close_btn = document.querySelector('.videoDetails-warp span');
				//计算出鼠标相对点击元素的位置,e.clientX获取的是鼠标的位置，OffsetLeft是元素相对于外层元素的位置
				let x = e.clientX - odiv.offsetLeft;
				let y = e.clientY - odiv.offsetTop;
				document.onmousemove = (e) => {
					// 获取拖拽元素的位置
					let left = e.clientX - x;
					let top = e.clientY - y;
					this.positionX = left;
					this.positionY = top;
					// 把拖拽元素 放到 当前的位置
					if (left <= 0) {
						left = 250;
					} else if (left >= document.documentElement.clientWidth - odiv.offsetWidth){
						left = document.documentElement.clientWidth - odiv.offsetWidth -350;
					}

					if (top <= 0) {
						top = 0;
					} else if (top >= document.documentElement.clientHeight - odiv.offsetHeight){
						top = document.documentElement.clientHeight - odiv.offsetHeight

					}
					odiv.style.left = left + "px";
					odiv.style.top = top + "px";
				}
                // 为了防止 火狐浏览器 拖拽阴影问题
				document.onmouseup = (e) => {
					document.onmousemove = null;
          			document.onmouseup = null
				}
			},
			closeVideo(){
				this.vedio_status = false;
				document.querySelector('.camera_wrap').style.cssText = 'display:none';
			},
			closePanel(){
				this.show_cabinet_info = false;
			}
		}

	}
</script>

<style scoped lang="scss">
	.con_wrap {
		position: relative;
		width: 100%;
    height: 100vh;
		#container {
			width: 100%;
			height: 938px;
			position: absolute;
			top: 0;
			left: 0;
			bottom: 0;
			right: 0;
			z-index: 0;
		}
		.return_btn {
			position: absolute;
			top: 2%;
			left: 10px;
			background: #252424;
			color: #fff;
			border: none;
		}
		.box_wrap{
      position: absolute;

      background-size: 100% 100%;
      padding: 0 3px;
			.box_con{
				h4 {
					color: #fff;
				    font-size: 18px;
				    /*background: #1b1f36;*/
				    margin: 3px 5px;
				    padding: 10px 0 10px 20px;
				    text-align: left;
				    font-weight: normal;
				}
				.alerm_item{
					width: 350px;
					margin-bottom: 10px;
					span{
						height: 30px;
						line-height: 30px;
						float: left;
						color: #fff;
						font-size: 16px;
					}
					.alerm_item_name{
						text-align: right;
						width: 125px;
						margin-right: 15px;
					}
					.alerm_item_val{
						width: 210px;
						text-align: left;
						color: #01f1ea;
					}
				}
			}

		}
		.swiper_wrap {
			width: 250px;
			height: 525px;
			position: absolute;
			left: 10px;
			top: 7%;
			.data_wrap {
				padding: 0;
				margin-bottom: 10px;
				li {
					.alerm_item_val {
						display: inline-block;
						width: auto;
					}
				}
			}
			.rate_wrap{
				border-top: 1px solid #0e8ba5;
				padding-top: 5px;
			}
			.chart_box {
				width: 240px;
				height: 240px;
			}
		}
		.monitor_wrap {
			padding: 20px 25px!important;
			left: 10px;
			bottom: 5%;
			.box_con{
				.alerm_item{
					width: auto;
					.alerm_item_name{
						width: auto;
					}
				}
			}
		}

    .temp-item {
      color: #fff;
      overflow: hidden;
      margin-top: 7px;
      font-size: $font-size-small;

      &.title {
        font-size: $font-size-large;
      }
      p {
        height: 40px;
        line-height: 40px;
        margin: 0;
      }

      .left {
        width: 30%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        text-align: center;
      }
      .environment_num {
        font-size: 24px;
      }
    }

    .enviroment_wrap {
      background-size: 100% 100%;
      position: fixed;
      right: 0;
      bottom: 5%;
    }
    .power_wrap{
      position: fixed;
      right: 0;
      top: 15%;
    }
		.fire_monitor_wrap{
			width: 350px;
			/*padding: 20px 0 10px 30px;*/
			right: 10px;
			top: 450px;
			ul {
				padding: 0;
				li {
					width: 100%;
					p {
						margin: 0;
						height: 35px;
						line-height: 35px;
						width: 50%;
						color: #fff;
						font-size: 15px;
						span{
							color: #01f1ea;
						}
					}
					.item_val{
						color:#01f1ea;
						width: 25%;
					}
				}
			}
			.bottom_wrap{
				padding:10px 0;
			}
		}

		.door_btn {
			position: absolute;
			right: 10px;
			bottom: 20px;
		}
		.bridge_btn{
			position: absolute;
			right: 10px;
			bottom: 70px;
		}
		.route_wrap{
			top: 30px;
			left: 375px;
			.info_list{
				padding: 0;
			}
			.iconfont{
				margin-right: 15px;
				cursor: pointer;
			}
		}
		.alerm_wrap{
			top: 20px;
			right: 10px;
			width: 350px;
			display: none;
			.box_con{
				.alerm_item{
					span{
						line-height: 15px;
					}
				}
			}
		}
		.air_panel {
			width: 300px;
			position: absolute;
			right: 400px;
    		top: 20px;
    		display: none;
			.box_con{
				i {
					position: absolute;
				    top: 13px;
				    right: 40px;
				    color: #9e9e9e;
				    cursor: pointer;
				    font-size: 20px;
				}
				.alerm_item{
					color: #fff;
					margin-bottom: 18px;
					.el-input{
						width: 50px;
						margin-right: 6px;
					}
					img{
						margin-right: 10px;
					}
					.alerm_item_val{
						color: #fff;
						width: auto;
					}
				}
			}
		}
		.camera_wrap{
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			display: none;
			.videoDetails_warp{
				position: absolute;
				top: 200px;
				left: 400px;
				padding: 20px;
				background: #12162b;
				.myPlayer {
		        	position: absolute;
		          	width: 600px;
		          	height: 450px;
		          	z-index: 85000;
		          	top: 22px;
		          	left: 22px;
		        }
		        span{
	          		color: #8a8080;
	          		position: absolute;
	          		top: 3px;
    				left: 617px;
	          		z-index: 850000;
	          		cursor: pointer;
	          	}
			}
		}
		.cabinet_wrap{
			top: 30px;
    		left: 375px;
		    width: 350px;
		    .iconfont{
		    	float: right;
		    	margin-right: 15px;
		    	cursor: pointer;
		    }
		    .info_list {
		    	.alerm_item{
					.alerm_item_val{
						width: 100%;
					}
				}
		    }
		}

	}

	/*模态框*/
	.el-dialog__wrapper {
		z-index: 9999999;
	}

	.el-dialog {
		.el-dialog__header {
			padding: 15px 20px;
		}
		.box_body {
			width: 80%;
			margin: 0 auto;
			.el-form-item--small.el-form-item {
				color: #fff;
			}
			label {
				float: left;
				width: 15%!important;
			}
			.el-input--small {
				float: right;
				width: 73%;
			}
			span {
				float: right;
				width: 10%;
				height: 30px;
			}
		}
		.box_footer {
			width: 100%;
			.el-button {
				width: 80px;
				float: right;
			}
		}
	}
</style>
