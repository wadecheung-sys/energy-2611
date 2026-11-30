<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="模型较大，对浏览器内存占用较大，若加载失败，请刷新页面重新加载"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div id="container"></div>
    <router-link to="/threeOperator">
			<el-button class="return_btn"> 返回 </el-button>
		</router-link>
    
  </div>
</template>

<script>
  import * as THREE from 'three'
  import OrbitControls from 'three-orbitcontrols'
  import {OBJLoader} from 'three-obj-mtl-loader'
  import {MTLLoader} from 'three-obj-mtl-loader'
  import TWEEN from '@tweenjs/tween.js'
  export default{
    name: 'park',
    components:{
    	THREE,
    	OrbitControls,
    	OBJLoader,
    	MTLLoader,
    	TWEEN
    },
    data(){
      return{
      	loadLock: true,
        camera: null,
        scene: null,
        renderer: null,
        light: null,
        axesHelper: null,
        controls: null,
        model: null,
      }
    },
    methods:{
      init(){
        let container = document.getElementById('container');
        //创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x383634);
//      this.scene.fog = new THREE.Fog(0xa0a0a0, 600, 5000); //场景加入雾化，200 - 1000的距离衰变雾化

        this.camera = new THREE.PerspectiveCamera(45, container.clientWidth/container.clientHeight, 1, 10000);
        this.camera.position.set(0,1000,1000);

        let geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        let material = new THREE.MeshNormalMaterial();

        this.mesh = new THREE.Mesh(geometry, material);
        this.scene.add(this.mesh);

        this.renderer = new THREE.WebGLRenderer({antialias: true});
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = true; //渲染器接收阴影渲染
        container.appendChild(this.renderer.domElement);

        //window.addEventListener('resize', this.onWindowResize, false);


        this.axesHelper = new THREE.AxesHelper( 1000 )//每个轴的长度
//      this.scene.add(this.axesHelper);

        this.controls = new OrbitControls(this.camera,container);
        this.controls.target.set(0,100,0);
        this.controls.update();

        //灯光
        this.light = new THREE.HemisphereLight(0xffffff, 0x888888, .3);
        this.light.position.set(0,0,0);
        this.scene.add(this.light);

        this.light = new THREE.AmbientLight(0xffffff, 1);
        this.scene.add(this.light);


        this.loadModel();
        //document.addEventListener('mousedown', this.getModel, false);
        this.animate();

      },
      animate() {
        requestAnimationFrame(this.animate);
        this.renderer.render(this.scene, this.camera);    //在这之前改变状态
        TWEEN.update();
      },
      loadModel(){
        let _this = this;
        let onProgress = function(xhr){
          if(xhr.lengthComputable){
            let percentComplete = xhr.loaded / xhr.total * 100;
            console.log(Math.round(percentComplete,2)+'% downloaded');
          }
        };
        let onError = function(xhr){ };
//	    	THREE.Loader.Handlers.add(/\.dds$/i, new THREE.DDSLoader());
        new MTLLoader()
          .setPath('./static/models/factory/')
          .load('factory.mtl',function(materials){
            materials.preload();
            new OBJLoader()
              .setMaterials(materials)
              .setPath('./static/models/factory/')
              .load('factory.obj',function(object){
                let sc = 1.8;
                object.updateMatrixWorld(true);
                object.traverse(function(child){
                  if(child.isMesh){
                    child.scale.set(sc,sc,sc);
                    child.material.transparent = true;
                  }
                });
                _this.model = object;
                _this.scene.add(_this.model);
                _this.loadLock = false;
              })
          })
      },
      onWindowResize(){
        this.camera.aspect = document.getElementById('container').style.width/document.getElementById('container').style.height;
        this.camera.updateProjectionMatrix();              //更新相机投影矩阵
      },

    },
    mounted() {
      this.init();
//    	this.animate()
    }
  }
</script>

<style scoped lang="scss">
  .con_wrap{
    position: relative;
    width: 100%;
    height: 100vh;
    #container{
      width: 100%;
      height: 938px;
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      right: 0;
      z-index: 0;

    }
    .return_btn{
      position: absolute;
      top: 2%;
      left: 10px;
      background: #252424;
      color: #fff;
      border: none;
    }
    .enviroment_wrap{
      background: rgba(0,0,0,0.5);
      width: 250px;
      padding: 20px 0 20px 30px;
      position: absolute;
      right: 0;
      top: 2%;
      li{
        width: 100px;
        color: #fff;
        font-size: 20px;
        p{
          height: 35px;
          line-height: 35px;
          margin: 0;
        }
        .environment_num{
          font-size: 24px;
        }
      }

    }

  }

</style>
