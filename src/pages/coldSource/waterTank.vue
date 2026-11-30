<template>
    <div class="con_wrap clear" v-loading="loadLock"
         element-loading-text="模型加载中......"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <div id="container1" class="container"></div>
      <div id="container2" class="container"></div>
      <i class="iconfont return_btn" @click="backPage">&#xe624;</i>

      <div class="data_wrap tank_data">
        <h3 class="data_title">软化水箱</h3>
        <ul>
          <li class="clear" v-for="item in tank_data">
            <span class="name_wrap left">{{item.name}}</span>
            <span class="val_wrap left">{{item.val}}</span>
          </li>
        </ul>
      </div>
      <div class="legend_wrap right clear">
        <span class="legend_box left alerm_bg"></span>
        <span class="legend_name left">设备故障</span>
        <span class="legend_box left close_bg"></span>
        <span class="legend_name left">设备待机</span>
      </div>

      <div class="data_wrap pump_wrap" v-if="show_pump">
        <i class="iconfont" @click="show_pump = false">&#xe608;</i>
        <h3 class="data_title">软化水泵</h3>
        <el-tabs v-model="tower_active" type="card" @tab-click="handleClick" class="three_tab">
          <el-tab-pane label="1#软化水泵" name="pump1">
            <ul>
              <li class="clear" v-for="item in pump_one">
                <span class="name_wrap left">{{item.name}}</span>
                <span class="val_wrap left">{{item.val}}</span>
              </li>
            </ul>
          </el-tab-pane>
          <el-tab-pane label="2#软化水泵" name="pump2">
            <ul>
              <li class="clear" v-for="item in pump_two">
                <span class="name_wrap left">{{item.name}}</span>
                <span class="val_wrap left">{{item.val}}</span>
              </li>
            </ul>
          </el-tab-pane>
        </el-tabs>
      </div>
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
          model1: null,
          scene: null,
          scene1: null,
          camera: null,
          renderer: null,
          renderer1: null,
          axesHelper: null,
          controls: null,
          controls1: null,
          light: null,
          light1: null,
          model_arr: [],
          model_arr1: [],
          model: null,
          model1: null,
          transformControls: null,
          tank_data: [],
          show_pump: false,
          tower_active: 'pump1',
          pump_one: [],
          pump_two: [],
          soft_pump1_status: '',
          soft_pump2_status: '',
        }
      },
      mounted() {
        this.loadLock = true;
        this.init();
        this.getData();
        this.interval();
      },
      destroyed() {
        clearInterval(this.timer);
      },
      methods: {
        getData(){
          this.$post('php','cooling_system/getWaterTankData',{})
            .then((response) => {
              /*表格*/
              let temp_table_name = response.data.device.soft_water_tank;
              let data_val = response.data.real_data;
              this.tank_data = [];
              for(let i in temp_table_name){
                if(temp_table_name.hasOwnProperty(i)){
                  let temp_name = temp_table_name[i];
                  let temp_val = data_val[i] == 0 ? '正常': '高';
                  this.tank_data.push({
                    name: temp_name,
                    val: temp_val
                  })
                }
              }

              let temp_pump_name = response.data.device.soft_water_pump;
              this.formatData(temp_pump_name,'pump',data_val);


              //判断模型状态
              this.judgeStatus(data_val, 'TG277:a1_b1:rhsf1', 'TG277:a1_b1:rhss1', 'soft_pump1', 'softpump1');
              this.judgeStatus(data_val, 'TG277:a1_b1:rhsf2', 'TG277:a1_b1:rhss2', 'soft_pump2', 'softpump2');
            })
        },
        judgeStatus(data_val, alarm_tag, status_tag, name, model_name){
          let status_name = name+'_status';
          if(data_val[alarm_tag] == 1){
            this[status_name] = model_name+'_alarm';
          }else{
            if(data_val[status_tag] == 0){
              this[status_name] = model_name+'_close';
            }else{
              this[status_name] = model_name;
              console.log(status_name, this[status_name])
            }
          }
        },
        formatData(name_data, device_name,data_val){
          for(let j in name_data){
            if(name_data.hasOwnProperty(j)){
              let data_name = device_name+'_'+j;
              this[data_name] = [];
              let con_data = name_data[j];
              for(let q in con_data){
                if(con_data.hasOwnProperty(q)){
                  let temp_name = con_data[q];
                  let temp_val = data_val[q];
                  if(temp_name.indexOf('故障') != -1){
                    if(temp_val == 1){
                      temp_val = '故障'
                    }else{
                      temp_val = '正常'
                    }
                  }else if(temp_name.indexOf('运行') != -1){
                    if(temp_val == 0){
                      temp_val = '待机'
                    }else{
                      temp_val = '运行'
                    }
                  }else if(temp_name.indexOf('液位') != -1){
                    if(temp_val == 0){
                      temp_val = '正常'
                    }else{
                      temp_val = '高'
                    }
                  }
                  this[data_name].push({
                    name: temp_name,
                    val: temp_val
                  })
                }
              }
            }
          }
        },
        handleClick(tab, event) {
          console.log(tab, event);
        },
        init() {
          let container = document.getElementById('container1');
          let container1 = document.getElementById('container2');
          //创建场景
          this.scene = new THREE.Scene();
          this.scene.background = new THREE.Color(0x0b0e20);
//				this.scene.fog = new THREE.Fog(0xa0a0a0, 600, 5000); //场景加入雾化，200 - 1000的距离衰变雾化

          this.scene1 = new THREE.Scene();
          this.scene1.background = new THREE.Color(0x0b0e20);

          this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 10000);
          this.camera.position.set(0,1000,800); //0,100,-1800

          this.camera1 = new THREE.PerspectiveCamera(45, container1.clientWidth / container1.clientHeight, 1, 10000);
          this.camera1.position.set(0,1000,800);

          this.renderer = new THREE.WebGLRenderer({
            antialias: true
          });
          this.renderer.setPixelRatio(window.devicePixelRatio);
          this.renderer.setSize(container.clientWidth, container.clientHeight);
          this.renderer.shadowMap.enabled = true; //渲染器接收阴影渲染
          container.appendChild(this.renderer.domElement);


          this.renderer1 = new THREE.WebGLRenderer({
            antialias: true
          });
          this.renderer1.setPixelRatio(window.devicePixelRatio);
          this.renderer1.setSize(container1.clientWidth, container1.clientHeight);
          this.renderer1.shadowMap.enabled = true; //渲染器接收阴影渲染
          container1.appendChild(this.renderer1.domElement);

          //window.addEventListener('resize', this.onWindowResize, false);

          this.axesHelper = new THREE.AxesHelper(1000); //每个轴的长度
//				  this.scene.add(this.axesHelper);

          this.controls = new OrbitControls(this.camera, container);
          this.controls.target.set(0,100,0);
          this.controls.update();

          this.controls1 = new OrbitControls(this.camera1, container1);
          this.controls1.target.set(0,100,0);
          this.controls1.update();


          //灯光
          this.light = new THREE.HemisphereLight(0xffffff, 0x888888, .2);
          this.light.position.set(0, 0, 0);
          this.light1 = new THREE.HemisphereLight(0xffffff, 0x888888, .2);
          this.light1.position.set(0, 0, 0);
          this.scene.add(this.light);
          this.scene1.add(this.light1);

          this.light = new THREE.AmbientLight(0xffffff, 1);
          this.light1 = new THREE.AmbientLight(0xffffff, 1);
          this.scene.add(this.light);
          this.scene1.add(this.light1);

          this.loadModel();
          document.getElementById('container1').addEventListener('mousedown', this.getModel, false);
          this.animate();

        },
        animate() {
          requestAnimationFrame(this.animate);
          this.renderer.render(this.scene,this.camera); //在这之前改变状态
          this.renderer1.render(this.scene1,this.camera1); //在这之前改变状态
          TWEEN.update();
          for(let i in this.model_arr){
            if(this.model_arr.hasOwnProperty(i)){
              let obj = this.model_arr[i];
              let name = obj.name;
              if(name.indexOf('softpump') != -1){
                obj.visible = false;
              }
              if(name == this.soft_pump1_status || name == this.soft_pump2_status){
                obj.visible = true;
              }
            }
          }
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
          let canvas = document.getElementById('container1');
          let x = ((event.clientX - canvas.getBoundingClientRect().left) / canvas.offsetWidth) * 2 - 1;
          let y = -((event.clientY - canvas.getBoundingClientRect().top) / canvas.offsetHeight) * 2 + 1; // 标准设备纵坐标
          let standardVector = new THREE.Vector3(x, y, 1);
          let worldVector = standardVector.unproject(_this.camera);
          let ray = worldVector.sub(_this.camera.position).normalize();
          let rayCaster = new THREE.Raycaster(_this.camera.position, ray);
          intersects = rayCaster.intersectObjects(_this.scene.children, true);
          if(intersects.length > 0) {
            let name = intersects[0].object.name;
//            let position = intersects[0].object.position;
            if(name.indexOf('softpump1') != -1 || name == 'name1'){
              this.tower_active = 'pump1';
              this.show_pump = true;
            }else if(name.indexOf('softpump2') != -1 || name == 'name2'){
              this.tower_active = 'pump2';
              this.show_pump = true;
            }
          }
        },
        interval() {
          let _this = this;
          this.timer = setInterval(function () {
            _this.getData();
          }, 3000);
        },
        loadModel() {
          let _this = this;
          _this.model_arr = [];
          _this.model_arr1 = [];
          let onProgress = function (xhr) {
            if (xhr.lengthComputable) {
              let percentComplete = xhr.loaded / xhr.total * 100;
              console.log(Math.round(percentComplete, 2) + '% downloaded');
            }
          };
          let onError = function (xhr) {};
          //	    	THREE.Loader.Handlers.add(/\.dds$/i, new THREE.DDSLoader());
          new MTLLoader()
            .setPath('./static/models/leftTank/')
            .load('leftTank.mtl', function (materials) {
              materials.preload();
              new OBJLoader()
                .setMaterials(materials)
                .setPath('./static/models/leftTank/')
                .load('leftTank.obj', function (object) {
                  let sc = 8;
                    object.updateMatrixWorld(true);
                    object.traverse(function (child) {
                      if (child.isMesh) {
                        child.scale.set(sc, sc, sc);
                        child.material.transparent = true;
                        _this.model_arr.push(child);
                        console.log(child.name)
                      }
                    });
                  _this.model = object;
                  _this.model.position.set(0,0,0);
                  _this.scene.add(_this.model);
//                  _this.loadLock = false;
                })
            })

          new MTLLoader()
            .setPath('./static/models/rightTank/')
            .load('rightTank.mtl', function (materials) {
              materials.preload();
              new OBJLoader()
                .setMaterials(materials)
                .setPath('./static/models/rightTank/')
                .load('rightTank.obj', function (object) {
//                  let sc = 0.8;
                  let sc = 100;
                  object.updateMatrixWorld(true);
                  object.traverse(function (child) {
                    if (child.isMesh) {
                      child.scale.set(sc, sc, sc);
                      child.material.transparent = true;
                      _this.model_arr1.push(child);
                    }
                  });
                  _this.model1 = object;
                  _this.model1.position.set(0,0,0);
                  _this.scene1.add(_this.model1);
                  _this.loadLock = false;
                })
            })

        },
        onWindowResize() {
          this.camera.aspect = document.getElementById('container1').style.width / document.getElementById('container1').style.height;
          this.camera.updateProjectionMatrix(); //更新相机投影矩阵

          this.camera1.aspect = document.getElementById('container2').style.width / document.getElementById('container2').style.height;
          this.camera1.updateProjectionMatrix();
        },
        backPage(){
//          document.querySelector('.tags-warp .active span i').click();
          this.$router.push({
            path: '/coldSourceSystem'
          });

        }
      }
    }
</script>

<style scoped lang="scss">
    .con_wrap {
      width: 100%;
      position: relative;
      .container {
        width: 50%;
        height: 760px;
        position: relative;
        z-index: 0;
        float: left;
      }
      .legend_wrap {
        position: absolute;
        top: 20px;
        right: 20px;
        .legend_box {
          width: 10px;
          height: 13px;
          margin: 2px 5px;
          &.close_bg{
            background: #989898;
          }
        }
        .legend_name {
          color: $light;
          margin-right: 10px;
        }

        .round_shape {
          border-radius: 50%;
          width: 14px;
        }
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
      .data_wrap{
        position: absolute;
        border: 1px solid #00D8FF;
        color: $light;
        background: #1B1F36;
        padding: 0 10px 10px;
        width: 350px;
        .iconfont{
          position: absolute;
          font-size: 18px;
          color: #074da0;
          top: 2px;
          right: 10px;
          cursor: pointer;
        }
        .data_title{
          background: url("../../assets/images/three/title_bg.png") no-repeat;
          background-position-y: bottom;
          height: 45px;
          line-height: 45px;
          margin:0;
          font-size: 18px;
          font-weight: normal;
          letter-spacing: 1px;
        }
        ul{
          padding: 0;
          li{
            height: 25px;
            line-height: 25px;
            .name_wrap{
              width: 180px;
              margin-right: 30px;
              text-align: right;

            }
            .val_wrap{
              color: #00D8FF;
            }
          }
        }
        &.tank_data{
          top: 50px;
          left: 80px;
        }
        &.pump_wrap{
          top: 50px;
          left: 550px;
        }

      }
    }
</style>
