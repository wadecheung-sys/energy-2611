<template>
    <div class="con_wrap" v-loading="loadLock"
         element-loading-text="模型对浏览器内存占用较大，若长时间未出现画面，请关掉页面重新打开"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <div id="container"></div>
      <i class="iconfont return_btn" @click="backPage">&#xe624;</i>
      <div class="data_wrap env_data">
        <h3 class="data_title">温度</h3>
        <ul>
          <li class="clear" v-for="item in env_data">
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
      <div class="data_wrap cool_pump" v-if="show_tower">
        <i class="iconfont" @click="show_tower = false">&#xe608;</i>
        <h3 class="data_title">冷却塔</h3>
        <el-tabs v-model="tower_active" type="card" @tab-click="handleClick" class="three_tab">
          <el-tab-pane label="1#冷却塔" name="tower1">
            <ul>
              <li class="clear" v-for="item in tower_one">
                <span class="name_wrap left">{{item.name}}</span>
                <span class="val_wrap left">{{item.val}}</span>
              </li>
            </ul>
          </el-tab-pane>
          <el-tab-pane label="2#冷却塔" name="tower2">
            <ul>
              <li class="clear" v-for="item in tower_two">
                <span class="name_wrap left">{{item.name}}</span>
                <span class="val_wrap left">{{item.val}}</span>
              </li>
            </ul>
          </el-tab-pane>
          <el-tab-pane label="3#冷却塔" name="tower3">
            <ul>
              <li class="clear" v-for="item in tower_three">
                <span class="name_wrap left">{{item.name}}</span>
                <span class="val_wrap left">{{item.val}}</span>
              </li>
            </ul>
          </el-tab-pane>
          <el-tab-pane label="4#冷却塔" name="tower4">
            <ul>
              <li class="clear" v-for="item in tower_four">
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
          scene: null,
          camera: null,
          renderer: null,
          axesHelper: null,
          controls: null,
          light: null,
          model_arr: [],
          model: null,
          env_data: [],
          tower_one: [],
          tower_two: [],
          tower_three: [],
          tower_four: [],
          tower_active: 'tower1',
          tower1_status: '',
          tower2_status: '',
          tower3_status: '',
          show_tower: false,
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
          this.$post('php','cooling_system/getCoolingTowerData',{})
          .then((response) => {
            /*表格*/
            let temp_table_name = response.data.device.environment.one;
            let data_val = response.data.real_data;
            this.env_data = [];
            for(let i in temp_table_name){
              if(temp_table_name.hasOwnProperty(i)){
                let temp_name = temp_table_name[i];
                let temp_val = data_val[i];
                this.env_data.push({
                  name: temp_name,
                  val: temp_val
                })
              }
            }

            let temp_tower_name = response.data.device.cooling_tower;
            this.formatData(temp_tower_name,'tower',data_val);

            //判断模型状态
            this.judgeStatus(data_val, 'TG277:a1_b1:lqtf1', 'TG277:a1_b1:lqts1', 'tower1', 'tower1');
            this.judgeStatus(data_val, 'TG277:a1_b1:lqtf2', 'TG277:a1_b1:lqts2', 'tower2', 'tower2');
            this.judgeStatus(data_val, 'TG277:a1_b1:lqtf3', 'TG277:a1_b1:lqts3', 'tower3', 'tower3');
            this.judgeStatus(data_val, 'TG277:a1_b1:lqtf4', 'TG277:a1_b1:lqts4', 'tower4', 'tower4');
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
                  }else if(temp_name.indexOf('水流') != -1){
                    if(temp_val == 0){
                      temp_val = '停止'
                    }else{
                      temp_val = '正常'
                    }
                  }else if(temp_name.indexOf('开状态') != -1){
                    if(temp_val == 0){
                      temp_val = '关'
                    }else{
                      temp_val = '开'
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
        interval() {
          let _this = this;
          this.timer = setInterval(function () {
            _this.getData();
          }, 3000);
        },
        init() {
          let container = document.getElementById('container');
          //创建场景
          this.scene = new THREE.Scene();
          this.scene.background = new THREE.Color(0x0b0e20);
//				this.scene.fog = new THREE.Fog(0xa0a0a0, 600, 5000); //场景加入雾化，200 - 1000的距离衰变雾化

          this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 10000);
          this.camera.position.set(0,1600,1200); //0,100,-1800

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
          this.controls.target.set(0,100,0);
          this.controls.update();

          //灯光
          this.light = new THREE.HemisphereLight(0xffffff, 0x888888, .3);
          this.light.position.set(0, 0, 0);
          this.scene.add(this.light);

          this.light = new THREE.AmbientLight(0xffffff, 2);
          this.scene.add(this.light);

          /*let sprite1 = this.makeTextSprite( " 1 ",
            {
              fontsize: 30,
              borderColor: {r:0, g:216, b:255, a:1},/!* 边框黑色 *!/
              backgroundColor: {r:27, g:31, b:54, a:0.9}/!* 背景颜色 *!/
            } );
          sprite1.center = new THREE.Vector2(0, 0);
          sprite1.position.set(-580, 500, -250);
          this.scene.add( sprite1 );

          let sprite2 = this.makeTextSprite( " 2 ",
            {
              fontsize: 30,
              borderColor: {r:0, g:216, b:255, a:1},/!* 边框黑色 *!/
              backgroundColor: {r:27, g:31, b:54, a:0.9}/!* 背景颜色 *!/
            } );
          sprite2.center = new THREE.Vector2(0, 0);
          sprite2.position.set(-150, 500, -250);
          this.scene.add( sprite2 );

          let sprite3 = this.makeTextSprite( " 3 ",
            {
              fontsize: 30,
              borderColor: {r:0, g:216, b:255, a:1},/!* 边框黑色 *!/
              backgroundColor: {r:27, g:31, b:54, a:0.9}/!* 背景颜色 *!/
            } );
          sprite3.center = new THREE.Vector2(0, 0);
          sprite3.position.set(250, 500, -250);
          this.scene.add( sprite3 );

          let sprite4 = this.makeTextSprite( " 4 ",
            {
              fontsize: 30,
              borderColor: {r:0, g:216, b:255, a:1},/!* 边框黑色 *!/
              backgroundColor: {r:27, g:31, b:54, a:0.9}/!* 背景颜色 *!/
            } );
          sprite4.center = new THREE.Vector2(0, 0);
          sprite4.position.set(600, 500, -250);
          this.scene.add( sprite4 );*/


          this.loadModel();
          document.getElementById('container').addEventListener('mousedown', this.getModel, false);
          this.animate();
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
//            let position = intersects[0].object.position;
            if(name.indexOf('tower1') != -1 || name == 'name1'){
              this.tower_active = 'tower1';
              this.show_tower = true;
            }else if(name.indexOf('tower2') != -1 || name == 'name2'){
              this.tower_active = 'tower2';
              this.show_tower = true;
            }else if(name.indexOf('tower3') != -1 || name == 'name3'){
              this.tower_active = 'tower3';
              this.show_tower = true;
            }else if(name.indexOf('tower4') != -1 || name == 'name4'){
              this.tower_active = 'tower4';
              this.show_tower = true;
            }
          }
        },
        animate() {
          requestAnimationFrame(this.animate);
          this.renderer.render(this.scene,this.camera); //在这之前改变状态
          TWEEN.update();
          for(let i in this.model_arr){
            if(this.model_arr.hasOwnProperty(i)){
              let obj = this.model_arr[i];
              let name = obj.name;
              if(name.indexOf('tower') != -1){
                obj.visible = false;
              }
              if(name == this.tower1_status || name == this.tower2_status ||name == this.tower3_status || name == this.tower4_status){
                obj.visible = true;
              }
              console.log(this.tower1_status,this.tower2_status,this.tower3_status,this.tower4_status)
            }
          }
//          this.render();
        },
        makeTextSprite(message, parameters) {

          if ( parameters === undefined ) parameters = {};

          var fontface = parameters.hasOwnProperty("fontface") ?
            parameters["fontface"] : "Arial";

          /* 字体大小 */
          var fontsize = parameters.hasOwnProperty("fontsize") ?
            parameters["fontsize"] : 18;

          /* 边框厚度 */
          var borderThickness = parameters.hasOwnProperty("borderThickness") ?
            parameters["borderThickness"] : 4;

          /* 边框颜色 */
          var borderColor = parameters.hasOwnProperty("borderColor") ?
            parameters["borderColor"] : { r:0, g:0, b:0, a:1.0 };

          /* 背景颜色 */
          var backgroundColor = parameters.hasOwnProperty("backgroundColor") ?
            parameters["backgroundColor"] : { r:255, g:255, b:255, a:1.0 };

          /* 创建画布 */
          var canvas = document.createElement('canvas');
          var context = canvas.getContext('2d');

          /* 字体加粗 */
          context.font = "Bold " + fontsize + "px " + fontface;

          /* 获取文字的大小数据，高度取决于文字的大小 */
          var metrics = context.measureText( message );
          var textWidth = metrics.width;

          /* 背景颜色 */
          context.fillStyle   = "rgba(" + backgroundColor.r + "," + backgroundColor.g + ","
            + backgroundColor.b + "," + backgroundColor.a + ")";

          /* 边框的颜色 */
          context.strokeStyle = "rgba(" + borderColor.r + "," + borderColor.g + ","
            + borderColor.b + "," + borderColor.a + ")";
          context.lineWidth = borderThickness;

          /* 绘制圆角矩形 */
          this.roundRect(context, borderThickness/2, borderThickness/2, textWidth + borderThickness, fontsize * 1.4 + borderThickness, 6);

          /* 字体颜色 */
          context.fillStyle = "rgba(255, 255, 255, 1.0)";
          context.fillText( message, borderThickness, fontsize + borderThickness);

          /* 画布内容用于纹理贴图 */
          var texture = new THREE.Texture(canvas);
          texture.needsUpdate = true;

          var spriteMaterial = new THREE.SpriteMaterial({ map: texture } );
          var sprite = new THREE.Sprite( spriteMaterial );

    //      console.log(sprite.spriteMaterial);

          /* 缩放比例 */
          sprite.scale.set(300,150,150);

          return sprite;

        },

        /* 绘制圆角矩形 */
        roundRect(ctx, x, y, w, h, r) {
          ctx.beginPath();
          ctx.moveTo(x+r, y);
          ctx.lineTo(x+w-r, y);
          ctx.quadraticCurveTo(x+w, y, x+w, y+r);
          ctx.lineTo(x+w, y+h-r);
          ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
          ctx.lineTo(x+r, y+h);
          ctx.quadraticCurveTo(x, y+h, x, y+h-r);
          ctx.lineTo(x, y+r);
          ctx.quadraticCurveTo(x, y, x+r, y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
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
            .setPath('./static/models/coolingTower/')
            .load('lengqueta.mtl', function (materials) {
              materials.preload();
              new OBJLoader()
                .setMaterials(materials)
                .setPath('./static/models/coolingTower/')
                .load('lengqueta.obj', function (object) {
                  let sc = 0.15;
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
                  _this.scene.add(_this.model);
                  _this.loadLock = false;
                })
            })
        },
        onWindowResize() {
          this.camera.aspect = document.getElementById('container').style.width / document.getElementById('container').style.height;
          this.camera.updateProjectionMatrix(); //更新相机投影矩阵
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
        &.env_data{
          top: 60px;
          right: 0;
        }
        &.cool_pump{
          top: 100px;
          left: 50px;
        }
        &.cold_pump{
          top: 400px;
          left: 50px;
        }
        &.cooler{
          top: 500px;
          right: 0;
        }
        .three_tab{
          margin-top: 10px;
        }

      }
    }
</style>
