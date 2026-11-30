<template>
  <div class="con_wrap" v-loading="loadLock"
       element-loading-text="模型较大，请稍后……"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div id="container" class="coldSource-model"></div>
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
    <div class="button_wrap">
      <el-button class="left " :type="show_wall?'primary':'info'" @click="clickControlBtn('show_wall')">{{wall_des}}</el-button>
      <el-button class="left " :type="show_pipe?'primary':'info'" @click="clickControlBtn('show_pipe')">{{pipe_des}}</el-button>
    </div>

    <div class="desc-box">
      <h3>智能控制策略</h3>
      当供水或回水温度高于本机设定标准温度，当实际温度与设定问出现变差，且偏差持续增大时，增大冷机压缩机作功，使冷机负荷（制冷量）增大，直至达到100%。<br>
      当供水或回水温度接近于本机设定温度时，维持冷机压缩机作功不变，使冷机负荷（制冷量）不变。<br>
      当供水或回水温度低于本机设定温度时，减小冷机压缩机作功，使冷机负荷（制冷量）减小。<br>
    </div>

    <!--冷却泵-->
    <div class="data_wrap cool_pump" v-if="show_cool">
      <h3 class="data_title">冷却泵
        <i class="iconfont" @click="show_cool = false">&#xe608;</i>
      </h3>
      <div class="bg_wrap"></div>
      <el-tabs v-model="cool_active" type="card" @tab-click="handleClick" class="three_tab">
        <el-tab-pane label="1#冷却泵" name="cool1">
          <ul>
            <li class="clear">
              <span class="name_wrap left">冷却回水温度：</span>
              <span class="val_wrap left">12.34</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却水工作温度设定：</span>
              <span class="val_wrap left">
                <el-input style="width: 70px" size="mini" value="35℃"
                          placeholder="请输入内容"></el-input></span>
            </li>
            <li class="note-box">
              <span class="name_wrap left">冷却泵手自动控制：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">允许根据智能策略远程自动控制冷却泵状态</div>
            </li>

            <li class="clear">
              <span class="name_wrap left">冷却泵运行：</span>
              <span class="val_wrap left">待机</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却泵故障：</span>
              <span class="val_wrap left">无</span>
            </li>

            <li class="clear">
              <span class="name_wrap left">冷却回水流：</span>
              <span class="val_wrap left">停止</span>
            </li>
            <div class="btns">
              <el-button size="small" @click="show_cool = false">关闭</el-button>
              <el-button size="small" type="primary" @click="alertSuccess('lqb')">提交</el-button>
            </div>
          </ul>
        </el-tab-pane>
        <el-tab-pane label="2#冷却泵" name="cool2">
          <ul>
            <li class="clear">
              <span class="name_wrap left">冷却回水温度：</span>
              <span class="val_wrap left">13.34</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却水工作温度设定：</span>
              <span class="val_wrap left">
                <el-input style="width: 70px" size="mini" value="35℃"
                          placeholder="请输入内容"></el-input></span>
            </li>
            <li class="note-box">
              <span class="name_wrap left">冷却泵手自动控制：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">允许根据智能策略远程自动控制冷却泵状态</div>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却泵运行：</span>
              <span class="val_wrap left">待机</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却泵故障：</span>
              <span class="val_wrap left">无</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却回水流：</span>
              <span class="val_wrap left">停止</span>
            </li>
            <div class="btns">
              <el-button size="small" @click="show_cool = false">关闭</el-button>
              <el-button size="small" type="primary" @click="alertSuccess('lqb')">提交</el-button>
            </div>
          </ul>
        </el-tab-pane>
        <el-tab-pane label="3#冷却泵" name="cool3">
          <ul>
            <li class="clear">
              <span class="name_wrap left">冷却回水温度：</span>
              <span class="val_wrap left">12.66</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却水工作温度设定：</span>
              <span class="val_wrap left">
                <el-input style="width: 70px" size="mini" value="35℃"
                          placeholder="请输入内容"></el-input></span>
            </li>
            <li class="note-box">
              <span class="name_wrap left">冷却泵手自动控制：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">允许根据智能策略远程自动控制冷却泵状态</div>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却泵运行：</span>
              <span class="val_wrap left">待机</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却泵故障：</span>
              <span class="val_wrap left">无</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却回水流：</span>
              <span class="val_wrap left">停止</span>
            </li>
            <div class="btns">
              <el-button size="small" @click="show_cool = false">关闭</el-button>
              <el-button size="small" type="primary" @click="alertSuccess('lqb')">提交</el-button>
            </div>
          </ul>
        </el-tab-pane>
      </el-tabs>
    </div>
    <!--冷冻泵-->
    <div class="data_wrap cold_pump" v-if="show_cold">
      <h3 class="data_title">冷冻泵
        <i class="iconfont" @click="show_cold = false">&#xe608;</i>
      </h3>
      <div class="bg_wrap"></div>
      <el-tabs v-model="cold_active" type="card" @tab-click="handleClick" class="three_tab">
        <el-tab-pane label="1#冷冻泵" name="cold1">
          <ul>
            <li class="clear">
              <span class="name_wrap left">变频器变频反馈：</span>
              <span class="val_wrap left">12.66</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">变频器变频设定：</span>
              <span class="val_wrap left">
                <el-input style="width: 70px" size="mini" value="35℃"
                          placeholder="请输入内容"></el-input></span>
            </li>
            <li class="note-box">
              <span class="name_wrap left">冷冻泵手自动运行：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">允许远程控制冷冻泵</div>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵运行：</span>
              <span class="val_wrap left">待机</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵故障：</span>
              <span class="val_wrap left">无</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵水流：</span>
              <span class="val_wrap left">停止</span>
            </li>
            <div class="btns">
              <el-button size="small" @click="show_cold = false">关闭</el-button>
              <el-button size="small" type="primary" @click="alertSuccess('lqb')">提交</el-button>
            </div>
          </ul>
        </el-tab-pane>
        <el-tab-pane label="2#冷冻泵" name="cold2">
          <ul>
            <li class="clear">
              <span class="name_wrap left">变频器变频反馈：</span>
              <span class="val_wrap left">12.66</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">变频器变频设定：</span>
              <span class="val_wrap left">
                <el-input style="width: 70px" size="mini" value="35℃"
                          placeholder="请输入内容"></el-input></span>
            </li>
            <li class="note-box">
              <span class="name_wrap left">冷冻泵手自动运行：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">允许远程控制冷冻泵</div>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵运行：</span>
              <span class="val_wrap left">待机</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵故障：</span>
              <span class="val_wrap left">无</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵水流：</span>
              <span class="val_wrap left">停止</span>
            </li>
            <div class="btns">
              <el-button size="small" @click="show_cold = false">关闭</el-button>
              <el-button size="small" type="primary" @click="alertSuccess('lqb')">提交</el-button>
            </div>
          </ul>
        </el-tab-pane>
        <el-tab-pane label="3#冷冻泵" name="cold3">
          <ul>
            <li class="clear">
              <span class="name_wrap left">变频器变频反馈：</span>
              <span class="val_wrap left">12.66</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">变频器变频设定：</span>
              <span class="val_wrap left">
                <el-input style="width: 70px" size="mini" value="35℃"
                          placeholder="请输入内容"></el-input></span>
            </li>
            <li class="note-box">
              <span class="name_wrap left">冷冻泵手自动运行：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">允许远程控制冷冻泵</div>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵运行：</span>
              <span class="val_wrap left">待机</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵故障：</span>
              <span class="val_wrap left">无</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷冻泵水流：</span>
              <span class="val_wrap left">停止</span>
            </li>
            <div class="btns">
              <el-button size="small" @click="show_cold = false">关闭</el-button>
              <el-button size="small" type="primary" @click="alertSuccess('lqb')">提交</el-button>
            </div>
          </ul>
        </el-tab-pane>
      </el-tabs>
    </div>
    <!--冷机-->
    <div class="data_wrap cooler" v-if="show_cooler">
      <h3 class="data_title">冷机
        <i class="iconfont" @click="show_cooler = false">&#xe608;</i>
      </h3>
      <div class="bg_wrap"></div>
      <el-tabs v-model="cooler_active" type="card" @tab-click="handleClick" class="three_tab">
        <el-tab-pane label="1#冷机" name="cooler1">
          <ul>
            <li class="clear">
              <span class="name_wrap left">冷却回水温度：</span>
              <span class="val_wrap left">11.00</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却水回水温度设定：</span>
              <span class="val_wrap left">
                <el-input style="width: 70px" size="mini" value="35℃"
                          placeholder="请输入内容"></el-input></span>
            </li>
            <li class="note-box">
              <span class="name_wrap left">机组冷却电动阀远程控制：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">开启后可以远程控制机组运行</div>
            </li>
            <li class="note-box">
              <span class="name_wrap left">机组冷却电动阀手自动控制：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">允许根据智能策略远程自动控制冷冻阀状态</div>
            </li>
            <li class="clear">
              <span class="name_wrap left">机组运行状态：</span>
              <span class="val_wrap left">待机</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">机组故障状态：</span>
              <span class="val_wrap left">无</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却阀开度反馈：</span>
              <span class="val_wrap left">3.23</span>
            </li>
            <div class="btns">
              <el-button size="small" @click="show_cooler = false">关闭</el-button>
              <el-button size="small" type="primary" @click="alertSuccess('lqb')">提交</el-button>
            </div>
          </ul>
        </el-tab-pane>
        <el-tab-pane label="2#冷机" name="cooler2">
          <ul>
            <li class="clear">
              <span class="name_wrap left">冷却回水温度：</span>
              <span class="val_wrap left">12.66</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却水回水温度设定：</span>
              <span class="val_wrap left">
                <el-input style="width: 70px" size="mini" value="35℃"
                          placeholder="请输入内容"></el-input></span>
            </li>
            <li class="note-box">
              <span class="name_wrap left">机组冷却电动阀远程控制：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">开启后可以远程控制机组运行</div>
            </li>
            <li class="note-box">
              <span class="name_wrap left">机组冷却电动阀手自动控制：</span>
              <span class="val_wrap left">
                <el-radio-group v-model="radioVal">
                  <el-radio label="手动"></el-radio>
                  <el-radio label="自动"></el-radio>
                </el-radio-group>
              </span>
              <div class="note-content">允许根据智能策略远程自动控制冷冻阀状态</div>
            </li>
            <li class="clear">
              <span class="name_wrap left">机组运行状态：</span>
              <span class="val_wrap left">待机</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">机组故障状态：</span>
              <span class="val_wrap left">无</span>
            </li>
            <li class="clear">
              <span class="name_wrap left">冷却阀开度反馈：</span>
              <span class="val_wrap left">3.23</span>
            </li>
            <div class="btns">
              <el-button size="small" @click="show_cooler = false">关闭</el-button>
              <el-button size="small" type="primary" @click="alertSuccess('lqb')">提交</el-button>
            </div>
          </ul>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div v-if="show_control_panel" class="data_wrap control-panel">
      <i class="iconfont" @click="show_control_panel = false">&#xe608;</i>
      <img :src="yuanliImg" alt="">
    </div>
    <!--集水器-->
    <!--<div class="data_wrap manifold" v-if="show_manifold">-->
      <!--<h3 class="data_title">集水器-->
        <!--<i class="iconfont" @click="show_manifold = false">&#xe608;</i>-->
      <!--</h3>-->
      <!--<div class="bg_wrap"></div>-->
      <!--<el-tabs v-model="manifold_active" type="card" @tab-click="handleClick" class="three_tab">-->
        <!--&lt;!&ndash;<el-tab-pane label="集水器" name="manifold1">&ndash;&gt;-->
        <!--<ul>-->
          <!--<li class="clear" v-for="item in manifold_one">-->
            <!--<span class="name_wrap left">{{item.name}}</span>-->
            <!--<span class="val_wrap left">{{item.val}}</span>-->
          <!--</li>-->
        <!--</ul>-->
        <!--&lt;!&ndash;</el-tab-pane>&ndash;&gt;-->
      <!--</el-tabs>-->
    <!--</div>-->
    <!--&lt;!&ndash;分水器&ndash;&gt;-->
    <!--<div class="data_wrap separator" v-if="show_separator">-->
      <!--<h3 class="data_title">分水器-->
        <!--<i class="iconfont" @click="show_separator = false">&#xe608;</i>-->
      <!--</h3>-->
      <!--<div class="bg_wrap"></div>-->
      <!--<el-tabs v-model="separator_active" type="card" @tab-click="handleClick" class="three_tab">-->
        <!--&lt;!&ndash;<el-tab-pane label="分水器" name="separator1">&ndash;&gt;-->
        <!--<ul>-->
          <!--<li class="clear" v-for="item in separator_one">-->
            <!--<span class="name_wrap left">{{item.name}}</span>-->
            <!--<span class="val_wrap left">{{item.val}}</span>-->
          <!--</li>-->
        <!--</ul>-->
        <!--&lt;!&ndash;</el-tab-pane>&ndash;&gt;-->
      <!--</el-tabs>-->
    <!--</div>-->
  </div>
</template>

<script>
  import * as THREE from 'three';
  import OrbitControls from 'three-orbitcontrols';
  import { OBJLoader } from 'three-obj-mtl-loader';
  import { MTLLoader } from 'three-obj-mtl-loader';
  import TWEEN from '@tweenjs/tween.js';
  import contentBg from '@/assets/images/newMenu/3D/lengyuan_yuanli.png';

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
        radioVal:'自动',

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
        show_cooler: false,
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
      };
    },
    mounted () {
      this.loadLock = true;
      //this.loading();
      this.getData();
      this.interval();
      this.init();

    },
    watch: {},
    destroyed () {
      clearInterval(this.timer);
    },
    beforeDestroy(){
      document.removeEventListener('mousedown', this.getModel, false);
    },
    methods: {
      alertSuccess (type) {
        this.$message({
          message: '操作成功',
          type: 'success'
        });
      },
      clickControlBtn(type){

        if(type === 'show_wall'){
          this.newModel.wall.visible = !this[type]
        }else{
          this.newModel.pipe.visible = !this[type]
        }
        this[type]=!this[type];
      },
      getData () {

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
        this.camera.position.set(0, 3300, 3300);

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
          .setPath('./static/models/coldSource/')
          .load('1.mtl', function (materials) {
            materials.preload();
            new OBJLoader()
              .setMaterials(materials)
              .setPath('./static/models/coldSource/')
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
                _this.addModel('4');

              });
          });
      },
      addModel(modelName){
        let _this = this;
        new MTLLoader()
          .setPath('./static/models/coldSource/')
          .load(modelName+'.mtl', function (materials) {
            materials.preload();
            new OBJLoader()
              .setMaterials(materials)
              .setPath('./static/models/coldSource/')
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
              child.visible = false;
            }
            if (child.name == 'pipe') {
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
          if (name.indexOf('cool1') != -1) {
            this.cool_active = 'cool1';
            this.show_cool = true;
          } else if (name.indexOf('cool2') != -1) {
            this.cool_active = 'cool2';
            this.show_cool = true;
          } else if (name.indexOf('cool3') != -1) {
            this.cool_active = 'cool3';
            this.show_cool = true;
          } else if (name.indexOf('cold1') != -1) {
            this.cold_active = 'cold1';
            this.show_cold = true;
          } else if (name.indexOf('cold2') != -1) {
            this.cold_active = 'cold2';
            this.show_cold = true;
          } else if (name.indexOf('cold3') != -1) {
            this.cold_active = 'cold3';
            this.show_cold = true;
          } else if (name.indexOf('cooler1') != -1) {
            this.cooler_active = 'cooler1';
            this.show_cooler = true;
          } else if (name.indexOf('cooler2') != -1) {
            this.cooler_active = 'cooler2';
            this.show_cooler = true;
          } else if (name.indexOf('separator') != -1) {
            this.separator_active = 'separator1';
            this.show_separator = true;
          } else if (name.indexOf('manifold') != -1) {
            this.manifold_active = 'manifold1';
            this.show_manifold = true;
          } else if (name.indexOf('kongzhigui') != -1) {
            this.show_control_panel = true;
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
    height: 850px;
    overflow: auto;
    #container {
      width: 100%;
      height: 850px;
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
      left: 20px;
      z-index: 100;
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
      ul {
        padding: 0;
        li {
          height: 25px;
          line-height: 30px;
          text-align: center;
          .name_wrap {
            width: 134px;
            text-align: right;

          }
          .val_wrap {
            color: #00D8FF;
          }
        }
      }
      .three_tab {
        position: absolute;
        top: 120px;
        left: 76px;
        z-index: 100;
        .btns {
          text-align: center;
        }

        .note-box{
          height: 50px;
          position: relative;
          .note-content{
            line-height: 16px;
            height: 20px;
            position: absolute;
            bottom: 0;
            box-shadow: 0 0 5px $positive-fa;
            margin-left: 20px;
            padding: 0 3px;
          }
        }

      }
      &.total_data {
        top: 60px;
        right: 0;
      }
      &.cool_pump {
        top: 414px;
        right: 100px;
        .bg_wrap {
          height: 340px;
        }
      }
      &.cold_pump {
        top: 41px;
        right: 102px;
        .bg_wrap {
          height: 331px;
        }
      }
      &.cooler {
        top: 308px;
        left: 30px;
        .bg_wrap {
          height: 405px;
        }
        .three_tab {
          width: 323px;
          height: 350px;
          overflow: auto;

          .name_wrap{
            width: 158px;
          }
        }
      }

      &.control-panel{
        top: 74px;
        left: 285px;
        width: 1200px;
        height: 300px;
        text-align: right;
        img{
          width: 100%;
        }
        .iconfont{
          cursor: pointer;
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

    .desc-box{
      position: absolute;
      width: 300px;
      padding: 10px;
      color: #fff;
      top: 100px;
      left: 20px;
      background-color: rgba(21,30,49,0.5);
    }

  }

</style>
