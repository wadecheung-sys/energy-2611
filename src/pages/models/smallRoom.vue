<template>
  <div class="con_wrap" v-loading="loadLock"
       :element-loading-text="load_text"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div id="container"></div>
    <router-link to="/threeOperator">
      <el-button class="return_btn"> 返回 </el-button>
    </router-link>
    <!--操作按钮-->
    <!--<div class="box_wrap monitor_wrap">-->
      <!--<div class="box_con">-->
        <!--<div class="alerm_item clear">-->
          <!--<el-button type="primary" @click="resetPosition">复位</el-button>-->
          <!--<el-button type="primary" @click="hidePanel">{{panel_des}}</el-button>-->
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
          <!--<el-button class="left" type="primary" @click="showWater">渗水</el-button>-->
          <!--<el-button class="left" type="primary" @click="showSmoke">烟感</el-button>-->
        <!--</div>-->
      <!--</div>-->
    <!--</div>-->
    <!--温湿度-->
    <popover-box class="box_wrap enviroment_wrap" title="温湿度监控">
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

    <div class="box_wrap alerm_wrap" id="alerm_wrap">
      <div class="box_con">
        <h4>报警详情</h4>
        <el-carousel trigger="click" height="355px" :interval="3000" ref="carousel">
          <el-carousel-item v-for="item in alerm_list" :id="item.id" :name="item.id">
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
    <!--回路名称-->
    <div class="box_wrap route_wrap" v-show='show_route_info'>
      <div class="box_con">
        <h4>{{route_name}}
        </h4>
        <ul class="info_list data_wrap clear">
          <li v-for="item in route_info_list" class="alerm_item">
            <span class="alerm_item_name">{{item.name}}:</span>
            <span class="alerm_item_val">{{item.val}}</span>
          </li>
        </ul>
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
    <div class="camera_wrap">
      <div class="videoDetails_warp" @mousedown="move">
        <!-- 视频窗口 -->
        <video class="myPlayer" id="myPlayer" controls playsInline webkit-playsinline autoplay>
          <source :src="videoPath" type=""/>
        </video>
        <div class=""></div>
        <span class="iconfont" @click="closeVideo">&#xe608;</span>
      </div>
    </div>
  </div>
</template>

<script>
  import * as THREE from 'three';
  import OrbitControls from 'three-orbitcontrols';
  import { OBJLoader } from 'three-obj-mtl-loader';
  import { MTLLoader } from 'three-obj-mtl-loader';
  import TWEEN from '@tweenjs/tween.js';

  import popoverBox from '@/components/popoverBox';

  export default {
    name: 'smallRoom',
    components: {
      THREE,
      OrbitControls,
      OBJLoader,
      MTLLoader,
      TWEEN,
      popoverBox
    },
    data () {
      return {
        loadLock: false,
        load_text: '数据加载中……',
        power:0,
        camera: null,
        scene: null,
        renderer: null,
        light: null,
        axesHelper: null,
        controls: null,
        model: null,
        drawer: [],
        doors: ['1_1', '2_1', '3_1'],
        token_arr: [],
        project_id: 32,
        factory_id: 36,
        room_id: 9,
        room_type: 'transformerroom',
        alarm_type_id: '',
        alarm_id: '',
        alerm_list: [],
        alerm_drawer: [],
        alerm_smoke: false,
        alerm_water: false,
        first_token: true,
        wall_status: false,
        tem_num: '',
        tempData:[],
        humidity_num: '',
        door_flag: false,
        door_form: {
          door_psd: '',
          door_interval: ''
        },
        videoPath: '',
        timer: null,
        door_status: 1,
        tc_key: '',
        status_list: [],
        show_route_info: false,
        show_cabinet_info: false,
        cabinet_route_list: [],
        route_data: [],
        tg_name: 'TG233',
        panel_name: '',
        route_name: '',
        route_info_list: [],
        hide_panel: true,
        panel_des: '显示面板',
      };
    },
    mounted () {
      //this.loadLock = true;
      this.getData();
//      this.interval();
      this.init();
    },
    watch: {
      videoPath (val) {
        this.$nextTick(function () {
          new EZUIKit.EZUIPlayer('myPlayer');
        });
      },
    },
    destroyed () {
      clearInterval(this.timer);
    },
    beforeDestroy(){
      document.removeEventListener('mousedown', this.getModel, false);
    },
    methods: {
      getData () {
        this.$post('php', 'park_overview_3d/transformerroomData', {
          room_id: this.room_id,
          room_type:1
        })
          .then((response) => {
          this.tempData = response.data.meterList;
          this.power = response.data.power;
            //配电室信息
//            this.project_id = response.data.project_id;
//            this.factory_id = response.data.factory_id;
//            this.room_id = response.data.room_id;
//            //重置
//            this.alerm_list = [];
//            this.alerm_drawer = [];
//            let _this = this;
//            //报警信息
//            let temp_alerm_list = response.data.alarm_list;
//            for(let i = 0; i < temp_alerm_list.length; i++) {
//              this.alerm_list.push({
//                id: temp_alerm_list[i].device_tag_name,
//                level: temp_alerm_list[i].level,
//                alerm_type: temp_alerm_list[i].category_name,
//                area: temp_alerm_list[i].room_name,
//                location: temp_alerm_list[i].device_name,
//                time: temp_alerm_list[i].log_time,
//                val: temp_alerm_list[i].value
//              });
//              if(temp_alerm_list[i].alerm_type_id == 2) {
//                this.alerm_drawer.push(temp_alerm_list[i].device_tag_name);
//                this.alerm_drawer.push(temp_alerm_list[i].device_tag_name + '_baojing');
//
//              }
//              //烟感
//              if(temp_alerm_list[i].alerm_type_id == 4) {
//                this.alerm_smoke = true;
//              }
//              //浸水
//              if(temp_alerm_list[i].alerm_type_id == 5) {
//                this.alerm_water = true;
//              }
//            }
//            let tc_data = response.data.device_meter_list.humiture;
//            for(let i in tc_data){
//              this.tc_key = tc_data[i].tg_name+":"+tc_data[i].device_name;
//            }
//            this.environment_monitor();
//            this.getJudgeStatus();
//            this.getDoorStatus();
//            setTimeout(function() {
//              //第一次加载的时候
//              if(_this.first_token) {
//                _this.route_data = response.data.device_meter_list.elec;
//                _this.route_list = [];
//                for(let i in _this.route_data){
//                  if(_this.route_data.hasOwnProperty(i)){
//                    let temp_data = _this.route_data[i].child;
//                    for(let j in temp_data){
//                      if(temp_data.hasOwnProperty(j)){
//                        _this.route_list.push({device:temp_data[j].device_name,panel:temp_data[j].panel_desc,name:temp_data[j].description})
//                      }
//                    }
//                  }
//                }
//                _this.first_token = false;
//              }
//            }, 0);

          }).catch((response) => {
          console.log(response);
        });
      },
      interval () {
        let _this = this;
        this.timer = setInterval(function () {
          _this.getData();
        }, 5000);
      },
      init () {
        let container = document.getElementById('container');
        //创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0b0e20);
        //      this.scene.fog = new THREE.Fog(0xa0a0a0, 600, 5000); //场景加入雾化，200 - 1000的距离衰变雾化

        this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 10000);
        this.camera.position.set(0, 1000, 1000);

        let geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        let material = new THREE.MeshNormalMaterial();

        this.mesh = new THREE.Mesh(geometry, material);
        this.scene.add(this.mesh);

        this.renderer = new THREE.WebGLRenderer({
          antialias: true
        });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = true; //渲染器接收阴影渲染
        container.appendChild(this.renderer.domElement);
        this.axesHelper = new THREE.AxesHelper(1000); //每个轴的长度
        //this.scene.add(this.axesHelper);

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
       // document.addEventListener('mousedown', this.getModel, false);
        this.animate();

      },
      animate () {
        let _this = this;
        requestAnimationFrame(this.animate);
        this.renderer.render(this.scene, this.camera); //在这之前改变状态
        TWEEN.update();

        for (let i in this.model_arr) {
          let name = this.model_arr[i].name;
          let obj = this.model_arr[i];
          if (name.indexOf('show') != '-1' || name.indexOf('baojing') != '-1') {
            obj.visible = false;
          } else {
            obj.visible = true;
          }
          if (_this.alerm_drawer.indexOf(name) != -1 || _this.token_arr.indexOf(name) != -1) {
            obj.visible = true;
            obj.position.z = 30;
          }
          let show_name = this.token_arr[len] + '_show';
          let len = this.token_arr.length - 1;
          if (name == show_name) {
            obj.position.z = 30;
            obj.visible = true;
          }

          //墙
          if (name == 'wall') {
            obj.visible = this.wall_status;
          }
          //烟感报警
          if (this.alerm_smoke) {
            if (name.indexOf('b2_b2') != -1) {
              obj.visible = true;
            }
          }
          //浸水报警
          if (this.alerm_water) {
            if (name.indexOf('b2_b1') != -1) {
              obj.visible = true;
            }
          }

          //分合闸
          for (let i in this.status_list) {
            if (name.indexOf(i) != -1) {
              //位置
              if (this.alerm_drawer.indexOf(i) != -1 || this.token_arr.indexOf(i) != -1) {
                if (obj.position.z == 0) {
                  obj.position.z = 30;
                }
              } else {
                if (obj.position.z != 0) {
                  obj.position.z = 0;
                }
              }
              //状态
              if (this.status_list[i].di == 0) {

                if (name == i + '_status0_alarm' || name == i + '_status1') {
                  obj.visible = true;
                }
                if (name == i + '_status0' || name == i + '_status1_alarm') {
                  obj.visible = false;
                }
                if (this.door_status == 0) {
                  if (name == 'door_left' && obj.rotation.y == 0) {
                    obj.rotateY(Math.PI * (-0.6));
                    obj.position.x = -75;
                    obj.position.z = 955;
                  }
                  if (name == 'door_right' && obj.rotation.y == 0) {
                    obj.rotateY(Math.PI * (0.6));
                    obj.position.x = -708;
                    obj.position.z = 385;
                  }
                } else {
                  if (name.indexOf('door') != -1 && obj.rotation.y != 0) {
                    obj.position.x = 0;
                    obj.position.z = 0;
                    if (name == 'door_right') {
                      obj.rotateY(Math.PI * (-0.6));
                    }
                    if (name == 'door_left') {
                      obj.rotateY(Math.PI * (0.6));
                    }
                  }
                }

                if (name.indexOf('handle') != -1 && obj.rotation.z == 0) {
                  obj.rotateZ(Math.PI / 2);
                  if (name == 'b1_b14_handle') {
                    obj.position.x = 145;
                    obj.position.y = 396;
                  }
                  else if (name == 'b1_b15_handle') {
                    obj.position.x = 7;
                    obj.position.y = 305;
                  } else if (name == 'b1_b16_handle') {
                    obj.position.x = 55;
                    obj.position.y = 257;
                  } else if (name == 'b1_b17_handle') {
                    obj.position.x = -23;
                    obj.position.y = 275;
                  }
                  else if (name == 'b1_b18_handle') {
                    obj.position.x = 25;
                    obj.position.y = 226;
                  }
                  else if (name == 'b1_b19_handle') {
                    obj.position.x = -53;
                    obj.position.y = 245;
                  }
                  else if (name == 'b1_b20_handle') {
                    obj.position.x = -5;
                    obj.position.y = 196;
                  }
                  else if (name == 'b1_b21_handle') {
                    obj.position.x = -83;
                    obj.position.y = 215;
                  }
                  else if (name == 'b1_b22_handle') {
                    obj.position.x = -35;
                    obj.position.y = 167;
                  }
                  else if (name == 'b1_b23_handle') {
                    obj.position.x = -112;
                    obj.position.y = 186;
                  }
                  else if (name == 'b1_b24_handle') {
                    obj.position.x = -64;
                    obj.position.y = 137;
                  }
                  else if (name == 'b1_b6_handle') {
                    obj.position.x = 280;
                    obj.position.y = 269;
                  }
                  else if (name == 'b1_b7_handle') {
                    obj.position.x = 250;
                    obj.position.y = 238;
                  }
                  else if (name == 'b1_b8_handle') {
                    obj.position.x = 219;
                    obj.position.y = 209;
                  }
                  else if (name == 'b1_b9_handle') {
                    obj.position.x = 190;
                    obj.position.y = 179;
                  }
                  else if (name == 'b1_b10_handle') {
                    obj.position.x = 148;
                    obj.position.y = 137;
                  }
                  else if (name == 'b1_b11_handle') {
                    obj.position.x = 101;
                    obj.position.y = 91;
                  }
                  else if (name == 'b1_b12_handle') {
                    obj.position.x = 70;
                    obj.position.y = 60;
                  }
                  else if (name == 'b1_b13_handle') {
                    obj.position.x = 42;
                    obj.position.y = 32;
                  }
                  else if (name == 'b1_b2_handle') {
                    obj.position.x = 294;
                    obj.position.y = 17;
                  }
                  else if (name == 'b1_b3_handle') {
                    obj.position.x = 265;
                    obj.position.y = -13;
                  }
                  else if (name == 'b1_b4_handle') {
                    obj.position.x = 235;
                    obj.position.y = -43;
                  }
                  else if (name == 'b1_b5_handle') {
                    obj.position.x = 175;
                    obj.position.y = -98;
                  }
                }
              } else if (this.status_list[i].di == 1) {
                if (name == i + '_status1_alarm' || name == i + '_status0') {
                  obj.visible = true;
                }
                if (name == i + '_status1' || name == i + '_status0_alarm') {
                  obj.visible = false;
                }
                if (name.indexOf('handle') != -1 && obj.rotation.z != 0) {
                  obj.rotateZ(-Math.PI / 2);
                  obj.position.x = 0;
                  obj.position.y = 0;
                }
              }

            }
          }
        }
      },
      loadModel () {
        for (let i = 1; i <= 24; i++) {
          this.drawer.push('b1_b' + i, 'b1_b' + i + '_baojing');
        }
        ;
        let _this = this;
        let onProgress = function (xhr) {
          if (xhr.lengthComputable) {
            let percentComplete = xhr.loaded / xhr.total * 100;
            console.log(Math.round(percentComplete, 2) + '% downloaded');
          }
        };
        let onError = function (xhr) {};
        //	    	THREE.Loader.Handlers.add(/\.dds$/i, new THREE.DDSLoader());
        new MTLLoader()
          .setPath('./static/models/smallRoom/')
          .load('xiaopeidianshi.mtl', function (materials) {
            materials.preload();
            new OBJLoader()
              .setMaterials(materials)
              .setPath('./static/models/smallRoom/')
              .load('xiaopeidianshi.obj', function (object) {
                let sc = 2;
                object.updateMatrixWorld(true);
                _this.load_text = '模型加载中……';
                _this.model_arr = [];
                object.traverse(function (child) {
                  if (child.isMesh) {
                    _this.model_arr.push(child);
                    child.scale.set(sc, sc, sc);
                    child.material.transparent = true;
                  }
                });
                _this.loadLock = false;
                _this.model = object;
                _this.scene.add(_this.model);
              });
          });
      },
      onWindowResize () {
        this.camera.aspect = document.getElementById('container').style.width / document.getElementById('container').style.height;
        this.camera.updateProjectionMatrix(); //更新相机投影矩阵
      },
      updateTest () {

      },
      getModel (event) {
        event.preventDefault();
        let _this = this;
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
        if (intersects.length > 0) {
          let name = intersects[0].object.name;
          let obj = intersects[0].object;
          console.log('this name:' + name);

          this.MoveDrawer(name, obj);
          //有报警的时候
          if (name.indexOf('baojing') != '-1' || name.indexOf('show') != '-1') {
            let normal_name;
            if (name.indexOf('baojing') != '-1') {
              normal_name = name.split('_baojing')[0];
            } else {
              normal_name = name.split('_show')[0];
            }
            if (this.drawer.indexOf(normal_name) != '-1') {
              this.MoveDrawer(normal_name, obj);
            }
            //切换报警轮播
            if (this.alerm_list.length != 0) {
              this.$refs.carousel.setActiveItem(normal_name);
            }

          }
          if (this.show_route_info) {
            if (name.indexOf('baojing') != -1 && this.drawer.indexOf(name) != -1) {
              let normal_name = name.split('_baojing')[0];
              this.getRouteInfo(normal_name);
            } else if (name.indexOf('show') != -1 && this.drawer.indexOf(name) != -1) {
              let normal_name = name.split('_show')[0];
              _this.getRouteInfo(normal_name);
            } else {
              this.getRouteInfo(name);
            }
          }

          if (name.indexOf('low_v') != -1) {
            this.show_route_info = false;
            this.show_cabinet_info = true;
            this.cabinet_route_list = [];
            let cabinet_name = name.split('low_v_')[1];
            for (let i in this.route_data) {
              if (this.route_data.hasOwnProperty(i)) {
                if (i == cabinet_name) {
                  this.panel_name = _this.route_data[i].panel_desc;
                  for (let j in this.route_data[i].child) {
                    let temp_data = _this.route_data[i].child;
                    if (temp_data.hasOwnProperty(j)) {
                      _this.cabinet_route_list.push(temp_data[j].description);
                    }
                  }
                }
              }
            }

          }
          //摄像头
          if (name.indexOf('shexiangtou') != '-1') {
            this.$post('java', 'video/getLiveDeviceListv3', {
              appKey: 'e6349f336ef549a3bcc7f8d49ec2fbcf',
              appSecret: '2e87a2c8859e4cb520054205f2168d47',
              deviceSerial: 'C86935110'
            })
              .then((response) => {
                if (response.data.length != 0) {
                  _this.videoPath = response.data[0].rtmp;
                  document.querySelector('.camera_wrap').style.cssText = 'display:block';
                } else {
                  this.$message({
                    type: 'error',
                    message: '暂时无法连接'
                  });
                }
              })
              .catch((response) => {
                console.log(response);
              });
          }
        }
      },
      setToken (name) {
        let _this = this;
        if (_this.token_arr.length == 0) {
          _this.token_arr.push(name);
        } else {
          let now_index = _this.token_arr.indexOf(name);
          if (now_index == -1) {
            _this.token_arr.push(name);
          } else {
            _this.token_arr.splice(now_index, 1);
          }
        }
      },
      MoveDrawer (name, object) {
        let _this = this;
        if (_this.drawer.includes(name)) {
          if (object.position.z == 0) {
            _this.show_cabinet_info = false;
            _this.show_route_info = true;
            new TWEEN.Tween(object.position).to({
              z: 30
            }, 500)
              .easing(TWEEN.Easing.Linear.None).start().onUpdate(this.updateTest);
            for (let i in _this.model_arr) {
              if (_this.model_arr[i].name.indexOf(name + '_status') != -1) {
                _this.model_arr[i].position.z = 30;
              }
            }
          } else {
            _this.show_route_info = false;
            new TWEEN.Tween(object.position).to({
              z: 0
            }, 500)
              .easing(TWEEN.Easing.Linear.None).start().onUpdate(this.updateTest);
            for (let i in _this.model_arr) {
              if (_this.model_arr[i].name.indexOf(name + '_status') != -1) {
                _this.model_arr[i].position.z = 0;
                console.log(_this.model_arr[i].name, _this.model_arr[i].position.z);
              }
            }
          }
          _this.setToken(name);
          if (name.indexOf('baojing') != -1) {
            let normal_name = name.split('_baojing')[0];
            _this.setToken(normal_name);
          }
        }

      },
      //保存位置token
      setToken (name) {
        let _this = this;
        if (_this.token_arr.length == 0) {
          _this.token_arr.push(name);
        } else {
          let now_index = _this.token_arr.indexOf(name);
          if (now_index == -1) {
            _this.token_arr.push(name);
          } else {
            _this.token_arr.splice(now_index, 1);
          }
        }
      },
      resetPosition () {
        let target = 'target';
        let pos = [0, 1000, 1000];
        let pos2 = [0, 100, 0];
        let _this = this;
        new TWEEN.Tween(_this.camera.position).to({
          x: pos[0],
          y: pos[1],
          z: pos[2]
        }, 3000)
          .easing(TWEEN.Easing.Linear.None).start().onUpdate(function () {
          _this.controls.target.set(...pos2);
          _this.camera.lookAt(new THREE.Vector3(...pos2));
        }).onComplete(() => {});
      },
      showWater () {
        let target = 'target';
        let pos = [250, 300, -100];
        let pos2 = [500, 0, -500];   //X轴是左右，左+右- Y是上下，上是+(俯视)  z+远(负轴)
        let _this = this;
        new TWEEN.Tween(_this.camera.position).to({
          x: pos[0],
          y: pos[1],
          z: pos[2]
        }, 3000)
          .easing(TWEEN.Easing.Linear.None).start().onUpdate(function () {
          _this.controls.target.set(...pos2);
          _this.camera.lookAt(new THREE.Vector3(...pos2));
        }).onComplete(() => {});
      },
      showSmoke () {
        let target = 'target';
        /*let pos = [20, 300, 300];
                let pos2 = [10, 10, -1000];*/
        let pos = [-100, 300, 300];
        let pos2 = [-10, 700, -1100];
        let _this = this;
        new TWEEN.Tween(_this.camera.position).to({
          x: pos[0],
          y: pos[1],
          z: pos[2]
        }, 3000)
          .easing(TWEEN.Easing.Linear.None).start().onUpdate(function () {
          _this.controls.target.set(...pos2);
          _this.camera.lookAt(new THREE.Vector3(...pos2));
        }).onComplete(() => {});
      },
      hidePanel () {
        this.hide_panel = !this.hide_panel;
        if (this.hide_panel) {
          this.panel_des = '显示面板';
        } else {
          this.panel_des = '隐藏面板';
        }
        if (!this.hide_panel) {
          if (this.alerm_list.length == 0) {
            document.getElementById('alerm_wrap').style.cssText = 'display:none';
          } else {
            document.getElementById('alerm_wrap').style.cssText = 'display:block';
          }
        }
      },
      //门禁
      controlDoor () {
        if (this.door_status == 0) {
          this.$message({
            type: 'error',
            message: '门已处于打开状态'
          });
        } else {
          this.door_flag = !this.door_flag;
          this.door_control_flag = this.door_control_flag + 1;
        }

      },
      clear_form () {
        this.door_flag = false;
        this.door_form.door_psd = '';
        this.door_form.door_interval = '';
        this.$refs['door_form'].resetFields(); //表单重置
      },
      //远程控制开关门
      formSubmit () {
        let _this = this;
        if (!this.door_form.door_psd) {
          this.$message.warning('请输入密码！');
          return false;
        }
        if (!this.door_form.door_interval) {
          this.$message.warning('请输入开门时间！');
          return false;
        }
        let psw = this.door_form.door_psd ? this.$md5(this.door_form.door_psd) : '';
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
            if (msg == '操作密码有误！') {
              this.$message({
                type: 'error',
                message: msg
              });
              this.psw_val = '';
            } else if (msg == 'error') {
              this.$message({
                type: 'error',
                message: '下置失败！'
              });
              this.psw_val = '';
            } else {
              this.$message({
                type: 'success',
                message: '下置成功'
              });
              this.clear_form();
              this.timer();
            }

          }).catch((response) => {
          console.log(response);
        });
      },
      //门的状态
      getDoorStatus () {
        this.$post('php', 'entrance_guard_monitor/getDoorState', {
          tg_name: 'TG232',
          tag: 'a8_b1_di'
        })
          .then((response) => {
            this.door_status = response.data.data_list.val;
          });
      },
      //获取回路信息
      getRouteInfo (device_name) {
        if (this.drawer.indexOf(device_name) != -1) {
          let tg_device_names = this.tg_name + ':' + device_name;
          this.$post('php', 'park_overview_3d/transformerroom_device_tag_values', {
            factory_id: this.factory_id,
            room_id: this.room_id,
            tg_device_names: tg_device_names,
            device_tags: 'ia,ib,ic,uab,ubc,uca'
          })
            .then((response) => {
              let data = response.data.redis_keys_list;
              this.route_info_list = [];
              for (let i in data) {
                if (i == device_name) {
                  for (let j in data[i]) {
                    if (data[i].hasOwnProperty(j)) {
                      if (j.indexOf('i') != -1) {
                        data[i][j] = data[i][j] + '(A)';
                      }
                      if (j.indexOf('u') != -1) {
                        data[i][j] = data[i][j] + '(V)';
                      }
                      this.route_info_list.push({name: j, val: data[i][j]});
                    }
                  }
                }
              }
              for (let i in this.route_list) {
                if (device_name == this.route_list[i].device) {
                  this.route_name = this.route_list[i].name;
                }
              }
            })
            .catch((response) => {
              console.log(response);
            });
        }
      },
      //获取分合闸状态
      getJudgeStatus () {
        this.$post('php', 'park_overview_3d/transformerroom_device_tag_values', {
          factory_id: this.factory_id,
          room_id: this.room_id,
          tg_device_names: '',
          device_tags: 'di'
        })
          .then((response) => {
            this.status_list = response.data.redis_keys_list;
          })
          .catch((response) => {
            console.log(response);
          });
      },
      //温湿度监控
      environment_monitor () {
        this.$post('php', 'environment/get_transformerroom_tc', {
          tc_key: this.tc_key
        })
          .then((response) => {
            //环境
            if (response.data.data_list.sd) {
              this.humidity_num = response.data.data_list.sd;
            } else {
              this.humidity_num = '--';
            }
            if (response.data.data_list.t) {
              this.tem_num = response.data.data_list.t;
            } else {
              this.tem_num = '--';
            }
          })
          .catch((response) => {
            console.log(response);
          });
      },
      move (e) {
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
          } else if (left >= document.documentElement.clientWidth - odiv.offsetWidth) {
            left = document.documentElement.clientWidth - odiv.offsetWidth - 350;
          }

          if (top <= 0) {
            top = 0;
          } else if (top >= document.documentElement.clientHeight - odiv.offsetHeight) {
            top = document.documentElement.clientHeight - odiv.offsetHeight;

          }
          odiv.style.left = left + 'px';
          odiv.style.top = top + 'px';
        };
        // 为了防止 火狐浏览器 拖拽阴影问题
        document.onmouseup = (e) => {
          document.onmousemove = null;
          document.onmouseup = null;
        };
      },
      closeVideo () {
        document.querySelector('.camera_wrap').style.cssText = 'display:none';
      },
      closePanel () {
        this.show_cabinet_info = false;
      }

    },

  };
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
    .box_wrap {
      position: absolute;

      background-size: 100% 100%;
      padding: 0 3px;
      .box_con {
        h4 {
          color: #fff;
          font-size: 18px;
          /*background: #1b1f36;*/
          margin: 3px 5px;
          padding: 10px 0 10px 20px;
          text-align: left;
          font-weight: normal;
        }
        .alerm_item {
          width: 350px;
          margin-bottom: 10px;
          span {
            height: 30px;
            line-height: 30px;
            float: left;
            color: #fff;
            font-size: 16px;
          }
          .alerm_item_name {
            text-align: right;
            width: 125px;
            margin-right: 15px;
          }
          .alerm_item_val {
            width: 210px;
            text-align: left;
            color: #01f1ea;
          }
        }
      }

    }
    .alerm_wrap {
      top: 20px;
      right: 10px;
      width: 350px;
      display: none;
      .box_con {
        .alerm_item {
          span {
            line-height: 15px;
          }
        }
      }
    }
    .monitor_wrap {
      background-size: 100% 100%;
      padding: 20px 25px !important;
      left: 10px;
      bottom: 5%;
      .box_con {
        .alerm_item {
          width: auto;
          .alerm_item_name {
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

    .camera_wrap {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: none;
      .videoDetails_warp {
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
          top: 0;
          left: 0;
        }
        span {
          color: #8a8080;
          position: absolute;
          top: 3px;
          left: 617px;
          z-index: 850000;
          cursor: pointer;
        }
      }
    }
    .route_wrap {
      top: 30px;
      left: 375px;
      .info_list {
        padding: 0;
      }
      .iconfont {
        margin-right: 15px;
        cursor: pointer;
      }
    }
    .cabinet_wrap {
      top: 30px;
      left: 375px;
      width: 350px;
      .iconfont {
        float: right;
        margin-right: 15px;
        cursor: pointer;
      }
      span.alerm_item_val {
        width: 100%;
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
        width: 15% !important;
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
