<template>
  <div class="con_wrap" v-loading="loadLock"
       :element-loading-text="load_text"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div id="container" class="freshAir-model"></div>
    <!--<i class="iconfont return_btn" @click="backPage">&#xe624;</i>-->
    <!--图例-->
    <div class="legend_wrap right clear">
      <p class="clear">
        <span class="legend_box left alerm_bg"></span>
        <span class="legend_name left">设备故障</span>
        <span class="legend_box left close_bg"></span>
        <span class="legend_name left">设备待机</span>
      </p>
      <p class="legend_name"><span class="alerm_color">注</span>：可点击文字或相应模型查看具体监测数据</p>
    </div>
    <!--层数-->
    <!--<el-select v-model="floor_num" class="select_wrap" placeholder="请选择" @change="getData">-->
      <!--<el-option v-for="item in floor_arr" :value="item.value" :key="item.value" :label="item.label"></el-option>-->
    <!--</el-select>-->
    <!--标题-->
    <h3 class="page_title">新风机组</h3>
    <!--风阀-->
    <div class="data_wrap airvalve_wrap" v-if="show_airvalve">
      <h3 class="data_title">
        风阀
        <i class="iconfont" @click="show_airvalve = false">&#xe608;</i>
      </h3>
      <div class="bg_wrap"></div>
      <ul class="three_tab">
        <li class="clear" v-for="item in airvalve_arr">
          <span class="name_wrap left">{{item.name}}</span>
          <span class="val_wrap left">{{item.val}}</span>
        </li>
      </ul>
    </div>
    <!--除尘-->
    <div class="data_wrap dust_wrap" v-if="show_dust">
      <h3 class="data_title">除尘
        <i class="iconfont" @click="show_dust = false">&#xe608;</i>
      </h3>
      <div class="bg_wrap"></div>
      <ul class="three_tab">
        <li class="clear" v-for="item in dust_arr">
          <span class="name_wrap left">{{item.name}}</span>
          <span class="val_wrap left">{{item.val}}</span>
        </li>
      </ul>
    </div>
    <!--风机-->
    <div class="data_wrap fan_wrap" v-if="show_fan">
      <h3 class="data_title">
        风机<i class="iconfont" @click="show_fan = false">&#xe608;</i>
      </h3>
      <div class="bg_wrap"></div>
      <ul class="three_tab">
        <li class="clear" v-for="item in fan_arr">
          <span class="name_wrap left">{{item.name}}</span>
          <span class="val_wrap left">{{item.val}}</span>
        </li>
      </ul>
    </div>
    <!--防冻、压差、加湿-->
    <div class="data_wrap hum_wrap" v-if="show_hum">
      <h3 class="data_title">防冻、压差、加湿
        <i class="iconfont" @click="show_hum = false">&#xe608;</i>
      </h3>
      <div class="bg_wrap"></div>
      <ul class="three_tab">
        <li class="clear" v-for="item in hum_arr">
          <span class="name_wrap left">{{item.name}}</span>
          <span class="val_wrap left">{{item.val}}</span>
        </li>
      </ul>
    </div>
    <!--走廊风机-->
    <div class="data_wrap corridor_wrap">
      <!--<i class="iconfont">&#xe608;</i>-->
      <h3 class="data_title">走廊风机</h3>
      <div class="bg_wrap"></div>
      <ul class="three_tab">
        <li class="clear" v-for="item in corridor_arr">
          <span class="name_wrap left">{{item.name}}</span>
          <span class="val_wrap left">{{item.val}}</span>
        </li>
      </ul>
    </div>
    <!--温湿度-->
    <div class="data_wrap env_wrap">
      <!--<i class="iconfont">&#xe608;</i>-->
      <h3 class="data_title">温湿度</h3>
      <div class="bg_wrap"></div>
      <ul class="three_tab">
        <li class="clear" v-for="item in env_arr">
          <span class="name_wrap left">{{item.name}}</span>
          <span class="val_wrap left">{{item.val}}</span>
        </li>
      </ul>
    </div>
    <!--水阀-->
    <div class="data_wrap water_wrap" v-if="show_water">
      <h3 class="data_title">
        水阀<i class="iconfont" @click="show_water = false">&#xe608;</i>
      </h3>
      <div class="bg_wrap"></div>
      <ul class="three_tab">
        <li class="clear" v-for="item in water_arr">
          <span class="name_wrap left">{{item.name}}</span>
          <span class="val_wrap left">{{item.val}}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
  import * as THREE from 'three';
  import OrbitControls from 'three-orbitcontrols';
  import { OBJLoader } from 'three-obj-mtl-loader';
  import { MTLLoader } from 'three-obj-mtl-loader';
  import TWEEN from '@tweenjs/tween.js';
  import gradientBox from '../../components/gradientBox';

  export default {
    name: 'pool',
    components: {
      gradientBox
    },
    data () {
      return {
        loadLock: false,
        load_text: '模型加载中……',
        floor_arr: [{
          value: '2F',
          label: '2层新风机组'
        }, {
          value: '3F',
          label: '3层新风机组'
        }, {
          value: '5F',
          label: '5层新风机组'
        }, {
          value: '6F',
          label: '6层新风机组'
        }, {
          value: '7F',
          label: '7层新风机组'
        }, {
          value: '8F',
          label: '8层新风机组'
        }, {
          value: '9F',
          label: '9层新风机组'
        }, {
          value: '10F',
          label: '10层新风机组'
        }, {
          value: '11F',
          label: '11层新风机组'
        }, {
          value: '12F',
          label: '12层新风机组'
        }, {
          value: '15F',
          label: '15层新风机组'
        }, {
          value: '16F',
          label: '16层新风机组'
        }, {
          value: '17F',
          label: '17层新风机组'
        }, {
          value: '18F',
          label: '18层新风机组'
        }, {
          value: '19F',
          label: '19层新风机组'
        }, {
          value: '20F',
          label: '20层新风机组'
        }
        ],
        camera: null,
        scene: null,
        renderer: null,
        light: null,
        axesHelper: null,
        controls: null,
        model: null,
        env_data: [],
        airvalve_status: '',
        dust_status: '',
        fan_status: '',
        show_airvalve: false,
        show_dust: false,
        show_hum: false,
        show_fan: false,
        show_water: false,
        model_arr: [],
        timer: null,
        floor_num: '2F',
        airvalve_arr: [],
        fan_arr: [],
        dust_arr: [],
        hum_arr: [],
        corridor_arr: [],
        env_arr: [],
        water_arr: [],
        now_status: '',
        page_title: ''
      };
    },
    mounted () {
      this.loadLock = true;
      this.init();
      this.getData('2F');
//      this.interval();
    },
    destroyed () {
      clearInterval(this.timer);
    },
    beforeDestroy(){
      document.removeEventListener('mousedown', this.getModel, false);
    },
    methods: {
      changeData () {

      },
      getData (floor_num) {
        this.loadLock = true;
        this.load_text = '数据加载中……';
//        this.$post('php','cooling_system/freshAir',{
//          floor_num: floor_num
//        })
//        .then((response) => {
        let response = {
          'status': 200,
          'msg': 'Success',
          'data': {
            'device': {
              'cc': {
                'TG829:f5_b1:xfcc1yx': '除尘运行'
              },
              'ff': {
                'TG829:f5_b1:xfff1kzt': '风阀状态'
              },
              'fj': {
                'TG829:f5_b1:xffj1yx': '风机运行',
                'TG829:f5_b1:xffj1gz': '风机故障'
              },
              'fdycjs': {
                'TG829:f5_b1:xffd1kg': '防冻开关',
                'TG829:f5_b1:xfyc1kg': '压差开关',
                'TG829:f5_b1:xfjs1qd': '加湿启动'
              },
              'zl': {
                'TG829:f5_b1:xfzlfj1yx': '走廊风机运行',
                'TG829:f5_b1:xfzlfj1gz': '走廊风机故障'
              },
              'wsd': {
                'TG829:f5_b1:xf1t': '温度',
                'TG829:f5_b1:xf1sd': '湿度'
              },
              'sf': {
                'TG829:f5_b1:xfsf1kd': '水阀开度'
              }
            },
            'alarm': {
              'fj': {
                'TG829:f5_b1:xffj1gz': '风机故障'
              },
              'zl': {
                'TG829:f5_b1:xfzlfj1gz': '走廊风机故障'
              }
            },
            'status': {
              'fj': {
                'TG829:f5_b1:xffj1yx': '风机运行'
              },
              'zl': {
                'TG829:f5_b1:xfzlfj1yx': '走廊风机运行'
              },
              'cc': {
                'TG829:f5_b1:xfcc1yx': '除尘运行'
              },
              'ff': {
                'TG829:f5_b1:xfff1kzt': '风阀状态'
              }
            },
            'real_data': {
              'TG829:f5_b1:xfcc1yx': 0,
              'TG829:f5_b1:xfff1kzt': 1,
              'TG829:f5_b1:xfff1gzt': 1,
              'TG829:f5_b1:xffj1yx': 1,
              'TG829:f5_b1:xffj1gz': 0,
              'TG829:f5_b1:xffd1kg': 0,
              'TG829:f5_b1:xfyc1kg': 0,
              'TG829:f5_b1:xfzlfj1yx': 0,
              'TG829:f5_b1:xfzlfj1gz': 0,
              'TG829:f5_b1:xf1t': 19.3209,
              'TG829:f5_b1:xf1sd': 13.0208,
              'TG829:f5_b1:xfsf1kd': 0,
              'TG829:f5_b1:xfjs1qd': 1
            },
            'floor': '2F'
          }
        };
        let data_val = response.data.real_data;
        /*风阀*/
        let temp_airvalve = response.data.device.ff;
        this.formatData(temp_airvalve, 'airvalve', data_val);
        let ff_status = Object.keys(response.data.status.ff)[0];
        this.airvalve_status = data_val[ff_status] == 1 ? 'airvalve' : 'airvalve_close';
        /*除尘*/
        let temp_dust = response.data.device.cc;
        this.formatData(temp_dust, 'dust', data_val);
        let cc_status = Object.keys(response.data.status.cc)[0];
        this.dust_status = data_val[cc_status] == 1 ? 'dustcollector' : 'dustcollector_close';

        /*风机*/
        let temp_fan = response.data.device.fj;
        this.formatData(temp_fan, 'fan', data_val);
        let fj_status = Object.keys(response.data.status.fj)[0];
        let fj_alarm = Object.keys(response.data.alarm.fj)[0];
        this.fan_status = data_val[fj_alarm] == 1 ? 'draughtfan_alarm' : (data_val[fj_status] == 1 ? 'draughtfan' : 'draughtfan_close');
        /*防冻*/
        let temp_hum = response.data.device.fdycjs;
        this.formatData(temp_hum, 'hum', data_val);
        /*走廊*/
        let temp_corridor = response.data.device.zl;
        this.formatData(temp_corridor, 'corridor', data_val);
        /*水阀*/
        let temp_water = response.data.device.sf;
        this.formatData(temp_water, 'water', data_val);
        /*环境*/
        let temp_env = response.data.device.wsd;
        this.formatData(temp_env, 'env', data_val);
        /*标题*/
        this.page_title = this.floor_num.split('F')[0] + '层新风机组';
        this.loadLock = false;

//        })
      },
      judgeStatus (data_val, alarm_tag, status_tag, name, model_name) {
        let status_name = name + '_status';
        if (data_val[alarm_tag] == 1) {
          this[status_name] = model_name + '_alarm';
        } else {
          if (data_val[status_tag] == 0) {
            this[status_name] = model_name + '_close';
          } else {
            this[status_name] = model_name;
          }
        }
      },
      formatData (name_data, device_name, data_val) {
        let data_name = device_name + '_arr';
        this[data_name] = [];
//            let con_data = name_data;
        for (let q in name_data) {
          if (name_data.hasOwnProperty(q)) {
            let temp_name = name_data[q];
            let temp_val = data_val[q];
            if (temp_name.indexOf('故障') != -1) {
              if (temp_val == 1) {
                temp_val = '有';
              } else {
                temp_val = '无';
              }
            } else if (temp_name.indexOf('运行') != -1) {
              if (temp_val == 0) {
                temp_val = '待机';
              } else {
                temp_val = '运行';
              }
            } else if (temp_name.indexOf('风阀') != -1) {
              if (temp_val == 0) {
                temp_val = '关';
              } else {
                temp_val = '开';
              }
            } else if (temp_name.indexOf('开状态') != -1) {
              if (temp_val == 0) {
                temp_val = '关';
              } else {
                temp_val = '开';
              }
            } else if (temp_name.indexOf('开') != -1) {
              if (temp_val == 0) {
                temp_val = '关';
              } else {
                temp_val = '开';
              }
            } else if (temp_name.indexOf('开') != -1) {
              if (temp_val == 0) {
                temp_val = '关';
              } else {
                temp_val = '开';
              }
            } else if (temp_name.indexOf('启动') != -1) {
              if (temp_val == 0) {
                temp_val = '开';
              } else {
                temp_val = '开';
              }
            } else {
              temp_val = temp_val.toFixed(2);
            }
            this[data_name].push({
              name: temp_name,
              val: temp_val
            });
          }
        }
      },
      handleClick (tab, event) {
        console.log(tab, event);
      },
      interval () {
        let _this = this;
        this.timer = setInterval(function () {
          _this.getData();
        }, 3000);
      },
      init () {
        let container = document.getElementById('container');
        //创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0b0e20);
//      this.scene.fog = new THREE.Fog(0xa0a0a0, 600, 5000); //场景加入雾化，200 - 1000的距离衰变雾化

        this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 10000);
        this.camera.position.set(0, 450, 150);

        let geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        let material = new THREE.MeshNormalMaterial();

        this.mesh = new THREE.Mesh(geometry, material);
//        this.scene.add(this.mesh);

        this.renderer = new THREE.WebGLRenderer({antialias: true});
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = true; //渲染器接收阴影渲染
        container.appendChild(this.renderer.domElement);
        this.axesHelper = new THREE.AxesHelper(1000);//每个轴的长度
//      this.scene.add(this.axesHelper);

        this.controls = new OrbitControls(this.camera, container);
        this.controls.target.set(0, 150, 0);
        this.controls.update();

        //灯光
        this.light = new THREE.HemisphereLight(0xffffff, 0x888888, .3);
        this.light.position.set(0, 0, 0);
        this.scene.add(this.light);

        this.light = new THREE.AmbientLight(0xffffff, 1);
        this.scene.add(this.light);

        this.loadModel();
        document.getElementsByClassName('freshAir-model')[0].addEventListener('mousedown', this.getModel, false);
        this.animate();

      },
      animate () {
        requestAnimationFrame(this.animate);
        this.renderer.render(this.scene, this.camera);    //在这之前改变状态
        TWEEN.update();
        for (let i in this.model_arr) {
          if (this.model_arr.hasOwnProperty(i)) {
            let obj = this.model_arr[i];
            let name = obj.name;
            if (name.indexOf('airvalve') != -1 || name.indexOf('dustcollector') != -1 || name.indexOf('draughtfan') != -1) {
              obj.visible = false;
            }
            if (name.indexOf('name') != -1) {
              obj.visible = true;
            }
            if (name == this.airvalve_status || name == this.dust_status || name == this.fan_status) {
              obj.visible = true;
            }
            if (this.airvalve_status == '' && name == 'airvalve') {
              obj.visible = true;
            } else if (this.dust_status == '' && name == 'dustcollector') {
              obj.visible = true;
            } else if (this.fan_status == '' && name == 'draughtfan') {
              obj.visible = true;
            }
//            console.log(this.tower1_status,this.tower2_status,this.tower3_status,this.tower4_status)
          }
        }
      },
      loadModel () {
        let _this = this;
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
          .setPath('./static/models/freshAir/')
          .load('xinfeng.mtl', function (materials) {
            materials.preload();
            new OBJLoader()
              .setMaterials(materials)
              .setPath('./static/models/freshAir/')
              .load('xinfeng.obj', function (object) {
                let sc = 0.5;
                object.updateMatrixWorld(true);
                object.traverse(function (child) {
                  if (child.isMesh) {
                    child.scale.set(sc, sc, sc);
                    child.material.transparent = true;
                    _this.model_arr.push(child);
//                    console.log(child.name);
                  }
                });
                _this.model = object;
                _this.scene.add(_this.model);
                _this.loadLock = false;
              });
          });
      },
      onWindowResize () {
        this.camera.aspect = document.getElementById('container').style.width / document.getElementById('container').style.height;
        this.camera.updateProjectionMatrix();              //更新相机投影矩阵
      },
      backPage () {
        this.$router.push({
          path: '/freshAirBuilding'
        });
      },
      getModel (event) {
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
        if (intersects.length > 0) {
          let name = intersects[0].object.name;
          console.log(name);
//            let position = intersects[0].object.position;
          if (name.indexOf('airvalve') != -1) {
            this.show_airvalve = true;
          } else if (name.indexOf('dustcollector') != -1) {
            this.show_dust = true;
          } else if (name.indexOf('draughtfan') != -1) {
            this.show_fan = true;
          } else if (name.indexOf('watervalve') != -1) {
            this.show_water = true;
          } else if (name.indexOf('humidifier') != -1) {
            this.show_hum = true;
          }
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .con_wrap {
    position: relative;
    width: 100%;
    background-color: $stable;
    #container {
      width: 100%;
      height: 750px;
      position: absolute;
      background-color: $stable;
      top: 0;
      left: 0;
      bottom: 0;
      right: 0;
      z-index: 0;

    }
    .return_btn {
      position: absolute;
      top: 30px;
      left: 30px;
      font-size: 30px;
      font-weight: bold;
      color: $light;
      cursor: pointer;
    }
    .legend_wrap {
      position: absolute;
      top: 20px;
      right: 20px;
      .legend_box {
        width: 10px;
        height: 13px;
        margin: 2px 5px;
        &.close_bg {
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
    .select_wrap {
      position: absolute;
      top: 80px;
      left: 50px;
      z-index: 20;
    }
    .page_title {
      text-align: center;
      color: #ffffff;
      font-size: 36px;
      letter-spacing: 5px;
      position: absolute;
      width: 100%;
      margin-top: 60px;
      font-weight: normal;
      z-index: 10;
    }
    .data_wrap {
      position: absolute;
      /*border: 1px solid #00D8FF;*/
      color: $light;
      /*background: #1B1F36;*/
      padding: 0 10px 10px;
      width: 350px;
      .data_title {
        /*background: url("../../assets/images/three/title_bg.png") no-repeat;
        background-position-y: bottom;
        height: 45px;
        line-height: 45px;
        margin:0;
        font-size: 18px;
        font-weight: normal;
        letter-spacing: 1px;*/
        width: 437px;
        height: 149px;
        background: url("../../assets/images/three/title_350.png") no-repeat;
        -webkit-background-size: 100% 100%;
        background-size: 100% 100%;
        line-height: 149px;
        color: $light;
        text-align: left;
        padding-left: 105px;
        font-size: 18px;
        font-weight: normal;
        margin: 0;
        position: absolute;
        z-index: 30;
        .iconfont {
          position: absolute;
          font-size: 18px;
          color: #0782a0;
          top: -9px;
          right: 60px;
          cursor: pointer;
          z-index: 60;
        }
      }
      .bg_wrap {
        color: #fff;
        background: rgba(21, 30, 49, 0.5);
        width: 348px;
        border: 1px solid #151E31;
        position: absolute;
        top: 79px;
        left: 49px;
        border-top: none;
        z-index: 20;
        padding: 20px 0 0;
      }
      .three_tab {
        position: absolute;
        top: 110px;
        left: 65px;
        z-index: 100;
        width: 315px;
      }
      ul {
        padding: 0;
        li {
          height: 25px;
          line-height: 25px;
          .name_wrap {
            width: 180px;
            margin-right: 30px;
            text-align: right;

          }
          .val_wrap {
            color: #00D8FF;
          }
        }
      }
      &.env_wrap {
        top: 70px;
        right: 100px;
        .bg_wrap {
          height: 100px;
        }
      }
      &.corridor_wrap {
        top: 235px;
        right: 100px;
        .bg_wrap {
          height: 100px;
        }
      }
      &.airvalve_wrap {
        top: 110px;
        left: -5px;
        .bg_wrap {
          height: 70px;
        }
      }
      &.dust_wrap {
        top: 270px;
        left: -5px;
        .bg_wrap {
          height: 70px;
        }
      }
      &.fan_wrap {
        top: 400px;
        right: 100px;
        .bg_wrap {
          height: 100px;
        }
      }
      &.hum_wrap {
        top: 410px;
        left: -5px;
        .bg_wrap {
          height: 120px;
        }
      }
      &.water_wrap {
        top: 560px;
        right: 100px;
        .bg_wrap {
          height: 70px;
        }
      }

    }

  }

</style>
