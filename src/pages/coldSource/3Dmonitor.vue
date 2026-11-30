<template>
    <div class="con_wrap" v-loading="loadLock"
         element-loading-text="模型对浏览器内存占用较大，若长时间未出现画面，请关掉页面重新打开"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <div id="container">

      </div>
      <div class="btn_wrap">
        <el-button type="primary" @click="goPage('coldSource')">冷源</el-button>
        <!--<el-button type="primary" @click="goPage('coolingTower')">冷却塔</el-button>-->
        <!--<el-button type="primary" @click="goPage('waterTank')">水箱</el-button>-->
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
          scene: null,
          camera: null,
          renderer: null,
          axesHelper: null,
          controls: null,
          light: null,
          model_arr: [],
          model: null,
        }
      },
      mounted() {
        this.loadLock = true;
        this.init();
      },
      methods: {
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
          this.controls.target.set(70,80,0);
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
            .setPath('./static/models/building/')
            .load('gxds.mtl', function (materials) {
              materials.preload();
              new OBJLoader()
                .setMaterials(materials)
                .setPath('./static/models/building/')
                .load('gxds.obj', function (object) {
                  let sc = 0.025;
                    object.updateMatrixWorld(true);
                    object.traverse(function (child) {
                      if (child.isMesh) {
                        child.scale.set(sc, sc, sc);
                        child.material.transparent = true;
                        _this.model_arr.push(child);
                        let name = child.name;
                        if(name == 'gxds'){
                          child.renderOrder = 10;
                        }else if(name == 'Plane') {
                          child.renderOrder = 5;
                        }else{
                          child.renderOrder = 1;
                        }
                      }
                    });
                  _this.model = object;
                  _this.scene.add(_this.model);
                  _this.loadLock = false;
                })
            })

        },
        onWindowResize() {
          this.camera.aspect = document.getElementById('container').style.width / document.getElementById('container').style.height;
          this.camera.updateProjectionMatrix(); //更新相机投影矩阵
        },
        goPage(name){
//          document.querySelector('.tags-warp .active span i').click();
          this.$router.push({
            path: '/'+name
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
        height: 820px;
        position: relative;
        z-index: 0;
      }
      .btn_wrap{
        position: absolute;
        top: 30px;
        left: 30px;
        font-size: 30px;
        font-weight: bold;
        color: $light;
        cursor: pointer;
      }
    }
</style>
