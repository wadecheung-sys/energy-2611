<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="模型加载中……"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div id="container"></div>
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

    <!--墙壁管道的隐藏显示-->
    <!--<div class="button_wrap">-->
      <!--<el-button class="left " :type="show_wall?'primary':'info'" @click="show_wall=!show_wall">{{wall_des}}</el-button>-->
      <!--<el-button class="left " :type="show_pipe?'primary':'info'" @click="show_pipe=!show_pipe">{{pipe_des}}</el-button>-->
    <!--</div>-->


    <div class="data_wrap cx_pump" v-if="showPanel === 'dyg'">
      <h3 class="data_title">低压柜</h3>
      <div class="bg_wrap">
        <div class="three_tab">
          可靠性业界第一 <br>
          抗故障燃弧达到100KA，0.5S <br>
          抽屉柜垂直母线额定短时耐受电流（Icw/1s）最大至85KA <br>
          唯一智能主控系统，人工智能预警 业界第一 <br>
          提升安全可靠度30%，降低投资成本20% <br>
        </div>
      </div>
    </div>

    <div class="data_wrap cx_pump" v-if="showPanel === 'duq'">
      <h3 class="data_title">断路器</h3>
      <div class="bg_wrap">
        <div class="three_tab">
          产品包括：框架断路器（OW5系列）、塑壳断路器（OM5系列、OM6系列）、双电源断路器（ODS5-100、ODS5-250）<br>
          采用行业最领先的双断点技术  Icu=Ics=150kA  <br>
          性价比高，降低成本15% <br>
        </div>
      </div>
    </div>

    <div class="data_wrap cx_pump" v-if="showPanel === 'zyg'">
      <h3 class="data_title">中压柜</h3>
      <div class="bg_wrap">
        <div class="three_tab">
          智能合闸系统 <br>
          降低重大事故率80% <br>
          安全性业界第一 <br>
        </div>
      </div>
    </div>

    <div class="data_wrap cx_pump" v-if="showPanel === 'ups'">
      <h3 class="data_title">UPS</h3>
      <div class="bg_wrap">
        <div class="three_tab">
          UPS 不间断电源系统主要包括以下功能单元，用户亦可根据实际需求全部或部分单元进行有机组合：<br>
          包括：交流配电单元、充电模块单元、主监控单元、逆变单元、交流馈电单元、蓄电池组单元、静态转换开关单元、电池巡检单元（选配）、开关量检测单元（选配）
        </div>
        <ul class="three_tab" style="margin-top: 20px">
          <li class="clear" v-for="item in upsList">
            <span class="name_wrap left" :title="item.name">{{item.name}}：</span>
            <span class="val_wrap left">{{item.value}}</span>
          </li>
        </ul>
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
  import contentBg from '@/assets/images/newMenu/3D/reyuan_yuanli.png';

  export default {
    name: 'txl',
    components: {
      THREE,
      OrbitControls,
      OBJLoader,
      MTLLoader,
      TWEEN
    },
    data () {
      return {
        loadLock: false,
        load_text: '模型加载中……',

        percentage: 0,
        loadToken: false,
        loadingTime: null,
        modelToken: false,

        yuanliImg:contentBg,

        upsList:[
          {name:'辅助回路和控制回路额定短时工频耐受电压',value:'2kV'},
          {name:'使用环境温度',value:'-15℃~40℃'},
          {name:'使用海拔',value:'1000m（高原型可至3500m以上）'},
          {name:'环境湿度',value:'≤95%（日平均相对）、≤90%（月平均）'},
          {name:'地震烈度',value:'≤9度'},
          {name:'防护等级',value:'IP4X（外壳）、IP2X（隔室间）'},
        ],

        radioVal:'手动',
        showPanel:false,
        camera: null,
        scene: null,
        renderer: null,
        light: null,
        axesHelper: null,
        controls: null,
        model: null,
        cool_active: 'cool1',
        cool_one: [],
        cool_two: [],
        cool_three: [],
        cold_active: 'cold1',
        cold_one: [],
        cold_two: [],
        cold_three: [],
        cooler_active: 'cooler1',
        cooler_one: [],
        cooler_two: [],
        cooler_three: [],
        show_hot: true,
        show_cold: false,
        show_cool: false,
        token_arr: [],
        project_id: '',
        factory_id: 1,
        room_id: 3,
        room_type: 'transformerroom',
        alarm_type_id: '2',
        alarm_id: '',
        alerm_list: [],//报警列表
        device_list: [],//设备列表
        wall_status: true,
        tem_num: '',
        humidity_num: '',
        timer: null,
        tc_key: 'TG397:f3_b1,TG397:f3_b2,TG397:f3_b3,TG397:f3_b4',
        show_route_info: false,
        show_cabinet_info: false,
        cabinet_route_list: [],
        route_data: [],
        tg_name: 'TG397',
        panel_name: '',
        route_name: '',
        route_info_list: [],
        hide_panel: false,
        tempData: [],//温度数据
        panel_des: '显示面板',
        wall_des: '显示墙壁',
        pipe_des: '显示管道',
        newModel: {},//处理过父子关系后的模型对象
        lastClickModel: {},//上次点击的模型
        show_wall: false,
        show_pipe: false,
        show_control_panel:false,
        alermFlag: false,//报警面板
        show_transform_info:false,//变压器面板
        hotArr: ['m6_y1', 'm6_e1', 'm6_k1', 'm6_c1'],
      };
    },
    mounted () {
      //this.loadLock = true;
      //this.loading();
      this.getData();
      this.interval();
      this.init();

    },
    watch: {},
    destroyed () {
      clearInterval(this.timer);
    },
    methods: {
      alertSuccess (type) {
        this.$message({
          message: '操作成功',
          type: 'success'
        });
      },
      getData () {
        let response = {
          'status': 200,
          'msg': 'Success',
          'data': [
            {
              'val': 36.1762,
              'desc': '室内温度',
              'device': 'TG458:m6_b1:t'
            },
            {
              'val': 12.3119,
              'desc': '室内湿度',
              'device': 'TG458:m6_b1:s'
            },
            {
              'val': 0.0145,
              'desc': '供水阀开度',
              'device': 'TG458:m6_b1:gk'
            },
            {
              'val': 0.0036,
              'desc': '回水阀开度',
              'device': 'TG458:m6_b1:hk'
            },
            {
              'val': 1.9802,
              'desc': '热源水箱液位',
              'device': 'TG458:m6_b1:yw'
            },
            {
              'val': 0.0035,
              'desc': '冷源压差',
              'device': 'TG458:m6_b1:lyyc'
            },
            {
              'val': 19.9653,
              'desc': '冷源流量',
              'device': 'TG458:m6_b1:lyll'
            },
            {
              'val': 0.0036,
              'desc': '冷源旁通阀开度',
              'device': 'TG458:m6_b1:pk'
            },
            {
              'val': 2.4,
              'desc': '热源水箱水位高限设定',
              'device': 'TG458:m6_b1:sxhx'
            },
            {
              'val': 1,
              'desc': '热源水箱水位底限设定',
              'device': 'TG458:m6_b1:sxlx'
            },
            {
              'val': 40,
              'desc': '热源室内温度报警设定',
              'device': 'TG458:m6_b1:ts'
            },
            {
              'val': 95,
              'desc': '热源室内湿度报警设定',
              'device': 'TG458:m6_b1:ss'
            },
            {
              'val': 0,
              'desc': '冷源压差设定',
              'device': 'TG458:m6_b1:ys'
            },
            {
              'val': 0,
              'desc': '冷源旁通阀手动设定值',
              'device': 'TG458:m6_b1:ps'
            },
            {
              'val': 0,
              'desc': '运行中',
              'device': 'TG458:m6_b1:yxz'
            }
          ]
        };
        if (this.hotArr.indexOf(name) != -1) {
          this.hot_list = response.data;
        } else if (name == 'm6_b1') {

          this.cx_list = response.data;

        }
      },
      interval () {
        let _this = this;
        this.timer = setInterval(function () {
          _this.getData();
        }, 50000);
      },
      loading () {
        let _this = this;
        _this.loadToken = true;
        _this.loadingTime = setInterval(function () {
          if (_this.percentage < 99) {
            setTimeout(function () {
              _this.percentage++;
            }, 0);
          } else {
            if (_this.modelToken) {
              clearInterval(_this.loadingTime);
              setTimeout(function () {
                _this.percentage = 100;
                _this.loadToken = false;
                _this.loadLock = false;
              }, 1000);
              _this.interval();
            } else {
              _this.percentage = 99;
            }
          }
        }, 10);
      },

      init () {
        let container = document.getElementById('container');
        //创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0b0e20);
        //      this.scene.fog = new THREE.Fog(0xa0a0a0, 600, 5000); //场景加入雾化，200 - 1000的距离衰变雾化

        //透视摄像机
        this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 20000);
        this.camera.position.set(0,3300,3300);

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
//        this.scene.add(this.axesHelper);

        this.controls = new OrbitControls(this.camera, container);
        this.controls.target.set(0, 0, 0);
        this.controls.update();

        //灯光
        this.light = new THREE.HemisphereLight(0xffffff, 0x888888, .3);
        this.light.position.set(0, 0, 0);
        this.scene.add(this.light);

        this.light = new THREE.AmbientLight(0xffffff, 1);
        this.scene.add(this.light);

        this.loadModel();
        document.addEventListener('mousedown', this.getModel, false);
        this.animate();

      },

      findMeshByMeshName (parenteName, MeshName) {
        let mesh = {};

        if (this.newModel[parenteName] && this.newModel[parenteName].name === MeshName) {
          mesh = this.newModel[parenteName];
        } else {
          this.newModel[parenteName] && this.newModel[parenteName].children && this.newModel[parenteName].children.forEach(function (child) {

            if (child.name === MeshName) {
              mesh = child;
            }
          });
        }

        //墙
//        if (item.name == 'wall') {
//          item.visible = $this.wall_status;
//        }
        return mesh;
      },
      animate () {
        let _this = this;
        requestAnimationFrame(this.animate);
        this.renderer.render(this.scene, this.camera); //在这之前改变状态
        TWEEN.update();

        //是否报警
        //灯
        let $this = this;
        this.device_list.forEach((item) => {
          if ($this.modelToken) {

            //报警？
            if (item.alerm_flag) {
              $this.findMeshByMeshName(item.device_name, item.device_name + '_alarm').visible = true;
            }

            //灯
            if(item.di){
              if (item.di === 0) {
                let light = $this.findMeshByMeshName(item.device_name, item.device_name + '_redOn');
                light.visible = true;
                let lightOff = $this.findMeshByMeshName(item.device_name, item.device_name + '_redOff');
                lightOff.visible = false;
              } else {
                let light = $this.findMeshByMeshName(item.device_name, item.device_name + '_redOn');
                light.visible = false;
                let lightOff = $this.findMeshByMeshName(item.device_name, item.device_name + '_redOff');
                lightOff.visible = true;
              }
            }


            //储能灯 p1_b1 p1_b2
            if (item.thcn) {
              if (item.thcn === 0) {
                $this.findMeshByMeshName(item.device_name, item.device_name + '_orangeOn').visible = true;
              }
            }
          }

        });

      },
      loadModel () {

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
          .setPath('./static/models/intelligenceDevice/')
          .load('1.mtl', function (materials) {
            materials.preload();
            new OBJLoader()
              .setMaterials(materials)
              .setPath('./static/models/intelligenceDevice/')
              .load('1.obj', function (object) {
                let sc = 2;
                object.updateMatrixWorld(true);
                _this.load_text = '模型加载中……';

                _this.modelToken = true;
                _this.loadLock = false
                _this.model_arr = [];
                _this.formatModel(object);
                object.traverse(function (child) {
                  if (child.isMesh) {

                    _this.model_arr.push(child);
                    child.scale.set(sc, sc, sc);
                    //child.material.transparent = true;
                  }
                });
                _this.model = object;
                _this.scene.add(_this.model);

                _this.addModel('2');
                _this.addModel('3');

              });
          });
      },
      addModel(modelName){
        let _this = this;
        new MTLLoader()
          .setPath('./static/models/intelligenceDevice/')
          .load(modelName+'.mtl', function (materials) {
            materials.preload();
            new OBJLoader()
              .setMaterials(materials)
              .setPath('./static/models/intelligenceDevice/')
              .load(modelName+'.obj', function (object) {
                let sc = 2;
                object.updateMatrixWorld(true);
                _this.load_text = '模型加载中……';

                //_this.modelToken = true;

                _this.model_arr = [];
                _this.formatModel(object);
                object.traverse(function (child) {
                  if (child.isMesh) {

                    _this.model_arr.push(child);
                    child.scale.set(sc, sc, sc);
                    //child.material.transparent = true;
                  }
                });
                _this.model = object;
                _this.scene.add(_this.model);
              });
          });
      },
      formatModel: function (object) {
        let $this = this;

        //遍历object所有子节点
        object.traverse((child) => {

          if (child.isMesh) {

            let nameArr = child.name.split('_');

            //抽屉/柜子的tagId
            let key;
            let type = '';

            //以"_"命名的模型?
            if (nameArr.length > 1) {
              key = nameArr[0] + '_' + nameArr[1];



              //抽屉？柜子？
              if (nameArr[2] && (nameArr[2] === 'drawer' || nameArr[2] === 'door' || nameArr[2] === 'readOnly')) {
                type = nameArr[2];
              }
            } else {
              key = child.name;
            }

            if (child.name == 'wall') {
              child.visible = this.show_wall;
            }
//            if (child.name == 'pipe') {
//              child.visible = this.show_pipe;
//            }
            //蓝色和红色初始化隐藏
            if (child.name.indexOf('show') > -1 || child.name.indexOf('alarm') > -1) {
              child.visible = false;
            }




            //新增自定义属性标识当前配件你或者载体的类型;值为："drawer"/"door"/""
            child['curType'] = type;
            //新增自定义属性标识当前model的父模型名称
            child['parentName'] = key;

            //有父节点？
            if ($this.newModel.hasOwnProperty(key)) {
              $this.newModel[key].children.push(child);

              //更新父节点type,防止多个curtype只存在子节点中
              if (type) {
                $this.newModel[key].curType = type;
              }

            } else {
              $this.newModel[key] = child;
            }
          }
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
        event.stopPropagation();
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
          //有交互的模型
          let name = intersects[0].object.name;
          console.log(name);
          let position = intersects[0].object.position;
          if (name.indexOf('zhongyagui') != -1) {
            this.showPanel = 'zyg';
          } else if (name.indexOf('diyagui') != -1) {
            this.showPanel = 'dyg';
          } else if (name.indexOf('duanluqi') != -1) {
            this.showPanel = 'dlq';
          } else if (name.indexOf('c6_b1') != -1) {
            this.showPanel = 'ups';
          }
        }
      },
      //抽屉动画
      TweenAnimationDrawer: function (mesh, len) {
        return new TWEEN.Tween(mesh.position).to({
          z: len
        }, 500)
          .easing(TWEEN.Easing.Linear.None).start().onUpdate(this.updateTest);
      },
      //状态灯展示与隐藏
      /**
       *
       * @param mesh
       * @param status 抽屉的开关状态；'on'-开：绿灯亮，红灯灭；'off'-关：红灯亮，绿灯灭
       */
      lightAnimation: function (mesh, status) {
        let lightType = mesh.name.split('_')[2];
        let handle = {
          'greenOn': function (status) {
            mesh.visible = status === 'on' ? true : false;
          },
          'greenOff': function (status) {
            mesh.visible = status === 'off' ? true : false;
          },
          'redOn': function (status) {
            mesh.visible = status === 'off' ? true : false;
          },
          'redOff': function (status) {
            mesh.visible = status === 'on' ? true : false;
          }
        };
        if (handle[lightType]) {
          return handle[lightType](status);
        }

      },
      MoveDrawerOrDoor (name, object) {
        let _this = this;

        //当前点击物体所在载体-抽屉/柜门
        let vector = this.newModel[object.parentName];
        let curType = object.curType;

        //上次点击载体
        let lastClickModelParent = this.newModel[this.lastClickModel.parentName];

        //step1:判断之前是否点击过抽屉/柜门
        if (!lastClickModelParent) {
          //step2-1：执行动作
          this.drawerOrDoorAnimation(vector, curType);
        } else {
          //抽屉复位
          this.resetVector();
          //step2：执行动作
          this.drawerOrDoorAnimation(vector, curType);

        }

        this.lastClickModel = object;
      },
      //抽屉/柜门动作 打开/关闭
      drawerOrDoorAnimation: function (vectorObj) {

        //如果当前点击模型有类型或者父元素有类型
        if (vectorObj.curType || this.newModel[vectorObj.parentName].curType) {
          let curClickStatus = 'active', showMesh = {};

          //判断当前设备模型状态：选中/反选
          //判断父元素是不是状态模型
          if (vectorObj.name.indexOf('show') > 0) {
            curClickStatus = 'inactive';
            //vectorObj.position.z = -100;
            showMesh = vectorObj;
          } else {
            vectorObj.children.forEach((item) => {
              if (item.name.indexOf('show') > 0) {
                curClickStatus = 'inactive';
                //item.position.z = -100;
                showMesh = item;
              }
            });
          }

          if (curClickStatus === 'inactive') {
            showMesh.visible = true;
          } else {
            showMesh.visible = false;
          }
        }

      },
      //复位抽屉/柜门
      resetVector: function () {
        //上次点击载体-抽屉/柜门
        let lastType = this.lastClickModel.curType;
        let lastClickModelParent = this.newModel[this.lastClickModel.parentName];

        if (lastType) {
//          this.TweenAnimationDrawer(lastClickModelParent, 0);

          //所有子配件也需要设置
          lastClickModelParent.children.forEach((item) => {
            item.position.z = 0;

            //点击态[篮框]隐藏
            if (item.name.indexOf('show') > 0 || item.name.indexOf('alarm') > 0) {
              item.visible = false;
            } else {
              item.visible = true;
            }

          });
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
      //获取回路信息
      getRouteInfo (device_name) {
        let tgName = '';
        //找到当前设备对应的TGID
        this.device_list.forEach((item) => {
          if (item.device_name === device_name) {
            tgName = item.tg_id;
            this.route_name =item.name;
          }
        });
        let tg_device_names = tgName + ':' + device_name;
        if (!tgName) {
          return false;
        }

        //fixme
        //特殊处理变压器标签
        let device_tags= 'ia,ib,ic,uab,ubc,uca';
        if(device_name === 'p2_b3'||device_name ==='p2_b4'){
          device_tags='ta,tb,tc,td';
        }


        this.$post('php', 'park_overview_3d/transformerroom_device_tag_values', {
          factory_id: this.factory_id,
          room_id: this.room_id,
          tg_device_names: tg_device_names,
          device_tags: device_tags
        })
          .then((response) => {
            let data = response.data.redis_keys_list;
            if (data) {
              this.show_route_info = true;
              this.route_info_list = [];
              for (let i in data) {
                if (i == device_name) {
                  for (let j in data[i]) {
                    if (data[i].hasOwnProperty(j)) {
                      if (j.indexOf('i') != -1) {
                        data[i][j] = data[i][j] + '（A）';
                      }
                      if (j.indexOf('u') != -1) {
                        data[i][j] = data[i][j] + '（V）';
                      }
                      if (j.indexOf('ta') != -1||j.indexOf('tb') != -1||j.indexOf('tc') != -1||j.indexOf('td') != -1) {
                        data[i][j] = data[i][j] + '（℃）';
                      }
                      this.route_info_list.push({name: j, val: data[i][j]});
                    }
                  }
                }
              }
              for (let i in this.device_list) {
                if (device_name == this.device_list[i].device_name) {
                  this.route_name = this.device_list[i].description;
                }
              }
            } else {
              this.show_route_info = false;
            }

          })
          .catch((response) => {
            //console.log(response);
          });
      },

      //温湿度监控
      environment_monitor () {
        this.$post('php', 'environment/get_transformerroom_tc', {
          tc_key: this.tc_key
        })
          .then((response) => {
            if (response.data.data_list.length > 0) {
              this.hide_panel = false;
              this.tempData = response.data.data_list;
            } else {
              this.hide_panel = true;
            }

          })
          .catch((response) => {
            //console.log(response)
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
    /*width: 100%;*/
    min-height: 750px;
    overflow: auto;
    background: rgba(21, 30, 49, 0.5);

    li{
      padding: 0;
      margin: 0;
    }
    #container {
      margin-right: $box-inner-gap;
      width: 100%;
      height: 100%;
      position: absolute;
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
    .button_wrap {
      position: absolute;
      top: 50px;
      left: 100px;
      z-index: 100;
    }
    .data_wrap {
      position: absolute;
      /*border: 1px solid #00D8FF;*/
      color: $light;
      /*background: #1B1F36;*/
      padding: 0 10px 10px;
      min-width: 350px;

      .data_title {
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
          right: 80px;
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
      ul {
        padding: 0;
        li {
          height: 25px;
          line-height: 25px;
          text-align: center;
          .name_wrap {
            width: 100px;
            text-align: right;
            word-break:keep-all;
            white-space:nowrap;
            overflow:hidden;
            text-overflow:ellipsis;
          }
          .val_wrap {
            color: #00D8FF;
          }
        }
      }
      .three_tab {

        /deep/ .el-tabs__header {
          .el_tabs__nav-wrap {
            .el_tabs__nav-scroll {
              .el-tabs__nav {
                .el_tabs__item {
                  width: 120px;
                }
              }
            }
          }
        }

      }
      // /deep/.el-tabs--card .el-tabs__header .el-tabs__nav-wrap  .el-tabs__item {
      //       border: none;
      //       color: #fff;
      //       height: 30px;
      //       line-height: 30px;
      //       width: 120px;
      //       margin-right: 10px;
      //       text-align: center;
      //       padding: 0;
      //   }
      &.total_data {
        top: 60px;
        right: 0;
      }

      &.hot_pump {
        top: 100px;
        left: 20px;
        .bg_wrap {
          min-height: 400px;
        }
        .three_tab {
          width: 290px;
          height: 350px;
          overflow: auto;
          /deep/ .el-tabs__item .is-top .is-active {
            color: #FFFFFF;
            text-align: center;
            border: none;
            min-width: 80px;
          }
          /deep/ .el-tabs__item .is-top {
            color: #FFFFFF;
            text-align: center;
            border: none;
            min-width: 80px;
          }
        }

      }

      &.cx_pump {
        top: 100px;
        right: 100px;
        .bg_wrap {
          padding: 47px 10px 20px;
          overflow: auto;
        }
      }

      &.manifold {
        top: 80px;
        right: 100px;
        .bg_wrap {
          height: 175px;
        }
        .three_tab {
          top: 95px;
        }
      }
      &.separator {
        top: 330px;
        right: 100px;
        .bg_wrap {
          height: 145px;
        }
        .three_tab {
          top: 95px;
        }
      }

    }

  }

</style>
