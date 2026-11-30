<template>
    <div class="con_wrap" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <div id="container"></div>
      <i class="iconfont return_btn" @click="backPage">&#xe624;</i>
      <div class="select_wrap">
        切换电梯：
        <el-select v-model="lift_id" @change="getData">
          <el-option v-for="item in elevator_list" :key="item.id" :value="item.id" :label="item.name"></el-option>
        </el-select>
      </div>

      <gradient-box>
        <div class="monitor_wrap">
          <p class="item_title clear"><span class="left"></span>{{lift_title}}</p>
          <ul class="clear info_wrap">
            <li class="left">当前楼层：<span class="floor_num">{{floor_num}}</span>层</li>
            <li class="left">载重：{{capacity}}kg</li>
            <li class="left">额定速度：{{rated}}m/s</li>
            <li class="left">累计运行时间：{{running_time}}h</li>
            <li class="left">正常运行：{{alarm_status}}</li>
            <li class="left">电梯型号：{{type}}</li>
          </ul>
        </div>
      </gradient-box>
      <!--<el-button @click="showBuilding" :class="['toggle_btn',show_building?'hide':'show']">{{btn_text}}</el-button>-->
    </div>
</template>

<script>
    import * as THREE from 'three'
    import OrbitControls from 'three-orbitcontrols'
    import { OBJLoader } from 'three-obj-mtl-loader'
    import { MTLLoader } from 'three-obj-mtl-loader'
    import TWEEN from '@tweenjs/tween.js'
    import gradientBox from '../../components/gradientBox'
    export default {
      name: 'elevatorMonitor',
      components:{
        gradientBox
      },
      data(){
        return{
          loadLock: false,
          lift_id: this.$route.query.id,
          lift_title: '',
          lift_name: '',
          floor_num: '',
          capacity: '',
          running_time: '',
          alarm_status: '',
          rated: '',
          show_building: false,
          type: '',
          btn_text: '显示大厦外观',
          model_arr: [],
          elevator_list: [],

        }
      },
      mounted() {
        this.loadLock = true;
        this.initSelect();
        this.init();
        this.interval();
      },
      destroyed() {
        clearInterval(this.timer);
      },
      methods: {
        initSelect(){
          this.$post('php', 'elevator/get_raw_type_list', {})
            .then((response) => {
              this.elevator_list = [];
              let temp_number = response.data.data_list.relation;
              for(let i in temp_number){
                if(temp_number.hasOwnProperty(i)) {
                  this.elevator_list.push({id:temp_number[i].id,name:temp_number[i].location})
                }
              }
              this.getData(this.lift_id);
            })
            .catch((response) => {})
        },
        getData(lift_id){
          this.$post('php', 'Elevator/get_current_data', {
            id: lift_id
          })
          .then((response) => {
            let temp_data = response.data[0];
            let now_floor;
            if(temp_data.DS_DX == 0 && temp_data.Lou_Ceng != 0){
              now_floor = '-'+temp_data.Lou_Ceng;
            }else{
              now_floor = temp_data.Lou_Ceng;
            }
            let alarm_status = temp_data.Y_N == 1 ? '是' : '否';
            this.lift_title = temp_data.location;
            this.lift_name = temp_data.number;
            this.floor_num = now_floor;
            this.alarm_status = alarm_status;
            this.running_time = temp_data.vtss;
            this.capacity =  temp_data.capacity;
            this.rated =  temp_data.rated;
            this.type = temp_data.type;

          })
          .catch((response) => {})
        },
        init() {
          let container = document.getElementById('container');
          //创建场景
          this.scene = new THREE.Scene();
          this.scene.background = new THREE.Color(0x0b0e20);
//				this.scene.fog = new THREE.Fog(0xa0a0a0, 600, 5000); //场景加入雾化，200 - 1000的距离衰变雾化

          this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 10000);
          this.camera.position.set(300,50,-200); //0,100,-1800

          this.renderer = new THREE.WebGLRenderer({
            antialias: true
          });
          this.renderer.setPixelRatio(window.devicePixelRatio);
          this.renderer.setSize(container.clientWidth, container.clientHeight);
          this.renderer.shadowMap.enabled = true; //渲染器接收阴影渲染
          container.appendChild(this.renderer.domElement);

          //window.addEventListener('resize', this.onWindowResize, false);

          this.axesHelper = new THREE.AxesHelper(1000); //每个轴的长度
//				this.scene.add(this.axesHelper);

          this.controls = new OrbitControls(this.camera, container);
          this.controls.target.set(120,80,0);
          this.controls.update();

          //灯光
          this.light = new THREE.HemisphereLight(0xffffff, 0x888888, .3);
          this.light.position.set(0, 0, 0);
          this.scene.add(this.light);

          this.light = new THREE.AmbientLight(0xffffff, 2);
          this.scene.add(this.light);

          this.loadModel();
          //document.getElementById('container').addEventListener('mousedown', this.getModel, false);
          this.animate();

        },
        animate() {
          requestAnimationFrame(this.animate);
          this.renderer.render(this.scene,this.camera); //在这之前改变状态
          TWEEN.update();
            for(let i in this.model_arr){
              let obj = this.model_arr[i];
              let name = obj.name;
              let jing = this.lift_name + '_diantijing';
              if(name == 'gxds' || name == 'gxds_kuangjia' || name == 'gxds_kuangjia2' || name == jing){
                obj.visible = true;
                obj.renderOrder = 10;
              }else if(name == this.lift_name){
                obj.visible = true;
                obj.renderOrder = 1;
                if(this.floor_num == 1){
                  obj.position.y = 1
                }else if(this.floor_num == 2){
                  obj.position.y = 10
                }else if(this.floor_num == 3){
                  obj.position.y = 25
                }else if(this.floor_num == 5){
                  obj.position.y = 40
                }else if(this.floor_num == 6){
                  obj.position.y = 47
                }else if(this.floor_num == 7){
                  obj.position.y = 55
                }else if(this.floor_num == 8){
                  obj.position.y = 64
                }else if(this.floor_num == 9){
                  obj.position.y = 72
                }else if(this.floor_num == 10){
                  obj.position.y = 82
                }else if(this.floor_num == 11){
                  obj.position.y = 90
                }else if(this.floor_num == 12){
                  obj.position.y = 99
                }else if(this.floor_num == 15){
                  obj.position.y = 108
                }else if(this.floor_num == 16){
                  obj.position.y = 117
                }else if(this.floor_num == 17){
                  obj.position.y = 126
                }else if(this.floor_num == 18){
                  obj.position.y = 135
                }else if(this.floor_num == 19){
                  obj.position.y = 143
                }else if(this.floor_num == 20){
                  obj.position.y = 152
                }else if(this.floor_num == 21){
                  obj.position.y = 160
                }else if(this.floor_num == 22){
                  obj.position.y = 170
                }else if(this.floor_num == 23){
                  obj.position.y = 178
                }else if(this.floor_num == -2){
                  obj.position.y = -23
                }else if(this.floor_num == -1){
                  obj.position.y = -10
                }else{
                  obj.position.y = 1
                }
              }else{
                obj.visible = false;
              }
          }
        },
        loadModel() {
          let _this = this;
          _this.model_arr = [];
          let onProgress = function (xhr) {
            if (xhr.lengthComputable) {
              let percentComplete = xhr.loaded / xhr.total * 100;
              console.log(Math.round(percentComplete, 2) + '% downloaded');
            }
          };
          let onError = function (xhr) {
          };
          //	    	THREE.Loader.Handlers.add(/\.dds$/i, new THREE.DDSLoader());
          new MTLLoader()
            .setPath('./static/models/lift/')
            .load('lift.mtl', function (materials) {
              materials.preload();
              new OBJLoader()
                .setMaterials(materials)
                .setPath('./static/models/lift/')
                .load('lift.obj', function (object) {
                  let sc = 0.03;
                    object.updateMatrixWorld(true);
                    object.traverse(function (child) {
                      if (child.isMesh) {
                        child.scale.set(sc, sc, sc);
                        child.material.transparent = true;
                        _this.model_arr.push(child);
                      }
                    });
                  _this.model = object;
                  _this.scene.add(_this.model);
                  _this.loadLock = false;
                })
            })

        },
        interval() {
          let _this = this;
          this.timer = setInterval(function () {
            _this.getData(_this.lift_id);
          }, 3000);
        },
        onWindowResize() {
          this.camera.aspect = document.getElementById('container').style.width / document.getElementById('container').style.height;
          this.camera.updateProjectionMatrix(); //更新相机投影矩阵
        },
        showBuilding(){
          this.show_building = !this.show_building;
          if(this.show_building){
            this.btn_text = '隐藏大厦外观'
          }else{
            this.btn_text = '显示大厦外观'
          }
        },
        backPage(){
          document.querySelector('.tags-warp .active span i').click();
          this.$router.push({
            path: '/elevatorMonitorList'
          });

        }
      }
    }
</script>

<style scoped lang="scss">
    .con_wrap {
      width: 100%;
      position: relative;
      #container {
        width: 100%;
        height: 760px;
        position: relative;
        z-index: 0;
      }
      .return_btn{
        position: absolute;
        top: 30px;
        left: 30px;
        font-size: 30px;
        font-weight: bold;
        color: $light;
        cursor: pointer;
      }
      .select_wrap{
        position: absolute;
        top: 100px;
        left:30px;
        color: $light;
        font-size: 16px;
      }
      .line_wrap{
        position: absolute;
        left: 30px;
        top: 150px;
        .monitor_wrap{
          height: 240px;
          width: 500px;
          .item_title{
            color: $light;
            padding: 5px;
            height: 30px;
            line-height: 30px;
            font-size: 16px;
            span{
              background: #47B9EE;
              height: 16px;
              width: 4px;
              -webkit-border-radius: 2px;
              -moz-border-radius: 2px;
              border-radius: 2px;
              margin: 5px 10px;
            }
          }
          .info_wrap{
            li{
              width: 50%;
              color: $light;
              height: 40px;
              line-height: 40px;
              font-size: 16px;
              margin-bottom: 12px;
              .floor_num{
                color: #FF9000;
              }
            }
          }
        }
      }
      .toggle_btn{
        position: absolute;
        top: 20px;
        right: 20px;
        border: none;
        &.show{
          background: #376cf2;
          color: #fff;
        }
        &.hide{
          background: #f5f5f5;
        }
      }
    }
</style>
