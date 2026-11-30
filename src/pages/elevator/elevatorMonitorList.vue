<template>
    <div class="con_wrap clear" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
      <el-row>
        <el-col :span="8">
          <ul class="left list_wrap clear">
            <li class="list_box left" v-for="item in elevator_list">
              <angle-box>
                <div class="monitor_icon" @click="getDeviceNum(item.device_name)">
                  <i class="iconfont">&#xe6ae;</i>
                </div>
                <p class="item_title clear">{{item.title}}</p>
                <div class="clear floor_box">
                  <div class="left now_floor clear">
                    <i class="iconfont normal_color" v-if="item.status == '1'">&#xe65c;</i>
                    <i class="iconfont warn_color" v-else-if="item.status == '2'">&#xe630;</i>
                    <i v-else></i>
                    <span class="floor_num left">{{item.floor_num}}</span>
                  </div>
                  <div :class="['left','body_situation','clear','standby',item.icon_color]">
                    <i class="iconfont left">&#xe60b;</i>
                    <span class="people_des left">{{item.people_des}}</span>
                  </div>
                </div>
                <div class="clear status_wrap">
                  状态：<span class="work_status">{{item.working_status}}</span>
                  <span :class="['right','status_span',item.alarm_status == '运行报警' ? 'alerm_bg' : '']">{{item.alarm_status}}</span>
                </div>
                <p class="info_p">最近检修时间：<span :class="item.examine_date ? '' : 'alerm_color'">{{item.examine_date_des}}</span></p>
                <p class="info_p">下次检修时间：<span :class="item.next_examine_date ? '' : 'alerm_color'">{{item.next_examine_des}}</span></p>
                <p class="info_p">累计运行时间：{{item.running_time}}h</p>
              </angle-box>

            </li>
          </ul>
        </el-col>
        <el-col :span="16">
          <div class="monitor_wrap left">     <!--目前只展示之前的，不展示没有数据的，因为没有定位-->
            <ul class="monitor_box">
              <!-- <li v-for="item in monitor_list" :class="['monitor_box','elevator_'+item.name]" @mouseover="showInfo('elevator_'+item.name)" @mouseout="hideInfo('elevator_'+item.name)" @click="show3D(item.id)">

                  <div class="tip_wrap">
                    <div class="tip_box">
                      <p class="floor_num">{{item.floor_num}}</p>
                      <div class="icon_wrap">
                        <i :class="['iconfont','lift_icon','standby',item.icon_color]">&#xe60b;</i>
                        <i class="iconfont top_icon" v-if="item.status == '1'">&#xe65c;</i>
                        <i class="iconfont down_icon" v-else-if="item.status == '2'">&#xe630;</i>
                        <i class="iconfont" v-else></i>
                      </div>
                      <p class="monitor_name">{{item.title}}</p>
                    </div>
                  </div>

                <gradient-box>
                  <ul class="info_wrap">
                    <li class="item_title clear"><span class="left"></span>{{item.title}}</li>
                    <li class="info_p">当前楼层：<span class="now_floor">{{item.floor_num}}</span>层</li>
                    <li class="info_p">载重：{{item.capacity}}kg</li>
                    <li class="info_p">运行速度：{{item.rated}}m/s</li>
                    <li class="info_p">运行方向：{{item.direction_des}}</li>
                    <li class="info_p">累计运行时间：{{item.running_time}}h</li>
                  </ul>
                </gradient-box>

              </li> -->
            </ul>
            <!-- <ul class="legend_wrap clear">
                <li class="left">
                  <div class="icon_wrap">
                    <i class="iconfont have_people">&#xe60b;</i>
                  </div>
                  <p>有人</p>
                </li>
              <li class="left">
                <div class="icon_wrap">
                  <i class="iconfont trapped">&#xe60b;</i>
                </div>
                <p>困人</p>
              </li>
              <li class="left">
                <div class="icon_wrap">
                  <i class="iconfont none_people">&#xe60b;</i>
                </div>
                <p>无人</p>
              </li>
              <li class="left">
                <div class="icon_wrap">
                  <i class="iconfont standby">&#xe60b;</i>
                </div>
                <p>待机</p>
              </li>
            </ul>
            <div class="tip_wrap building_wrap building_wrap1">
              <div class="tip_box">
                1号消防通道
              </div>
            </div>
            <div class="tip_wrap building_wrap building_wrap2">
              <div class="tip_box">
                2号消防通道
              </div>
            </div>
            <div class="tip_wrap building_wrap building_wrap3">
              <div class="tip_box">
                3号消防通道
              </div>
            </div>
            <div class="tip_wrap building_wrap building_wrap4">
              <div class="tip_box">
                4号消防通道
              </div>
            </div> -->
          </div>
        </el-col>
      </el-row>
      <div class="camera_wrap">
        <div class="videoDetails_warp" @mousedown="move($event,positionX,positionY)" v-if='vedio_status'>
          <!-- 视频窗口 -->
          <video class="myPlayer" id="myPlayer" controls playsInline webkit-playsinline autoplay>
            <source :src="videoPath" type=""/>
          </video>
          <span class="iconfont" @click="closeVideo">&#xe608;</span>
        </div>
      </div>
    </div>
</template>

<script>
    import gradientBox from '../../components/gradualBackgroundBox'
    import angleBox from '../../components/angleBox'
    import "../../assets/js/jquery.min.js"
    import "../../assets/js/ezuikit.js"
    import {moveCamera} from '../../utils/tools'
    export default {
        name: 'elevatorMonitorList',
        data() {
            return {
              loadLock: false,
              elevator_list: [],
              vedio_status: true,
              videoPath: '',
              positionX: 0,
              positionY: 0,
              monitor_list: [],
              device_list: []
            }
        },
        components: {
          gradientBox,
          angleBox
        },
        watch: {
          videoPath(val){
            this.$nextTick(function(){
              new EZUIKit.EZUIPlayer('myPlayer');
            })
          },
        },
        mounted() {
          this.loadLock = true;
          this.initList();
          this.interval();
          this.getCamera()
        },
      destroyed() {
        clearInterval(this.timer);
      },
        methods: {
          initList(){
            this.$post('php', 'Elevator/get_current_data', {})
            .then((response) => {
              this.elevator_list =[];
              this.monitor_list = [];
              let data = response.data;
              for(let i in data){
                if(data.hasOwnProperty(i)){
                  let temp;
                  if(data[i].DS_DX != 'undefined'){
                    let  now_floor;
                    if(data[i].DS_DX == 0 && data[i].Lou_Ceng != 0){
                      now_floor = '-'+data[i].Lou_Ceng;
                    }else{
                      now_floor = data[i].Lou_Ceng;
                    }
                    let people_des = data[i].People == 0 ? '无人' : '有人';
                    let alarm_status = data[i].Y_N == 1 ? '运行报警' : '运行正常';
                    let working_status = data[i].Door == 0 ? '关' : '开';
                    let examine_date = data[i].last_time ? data[i].last_time : '！电梯应该检修了';
                    let next_examine_des = data[i].next_time ? data[i].next_time : '！电梯应该检修了';
                    let direction_des = data[i].status == 1 ? '上行' : data[i].status == 2 ? '下行' : '停止';
                    let icon_color;
                    if(data[i].People == 1){
                      icon_color = 'have_people'
                    }else{
                      icon_color = 'none_people'
                    }
                    if(data[i].Y_N == 1){
                      if(data[i].kunren == 1){
                        icon_color = 'trapped'
                      }
                    }
                    let now_name;
                    let device_name;
                    if(data[i].number == 6001){
                      device_name = 'E梯';
                    }else if(data[i].number == 6002){
                      device_name = 'F梯';
                    }else if(data[i].number == 6003){
                      device_name = '六层货梯';
                    }else if(data[i].number == 6004){
                      device_name = 'A梯';
                    }else if(data[i].number == 6005){
                      device_name = 'B梯';
                    }else if(data[i].number == 6006){
                      device_name = 'C梯';
                    }else if(data[i].number == 6007){
                      device_name = 'D梯';
                    }
                    temp = {
                      title: data[i].location,
                      name: data[i].number,
                      status: data[i].status,
                      floor_num :now_floor,
                      people: data[i].People,
                      people_des: people_des,
                      working_status: working_status,
                      alarm_status: alarm_status,
                      examine_date: data[i].last_time,
                      examine_date_des: examine_date,
                      next_examine_date: data[i].next_time,
                      next_examine_des: next_examine_des,
                      running_time: data[i].vtss,
                      capacity: data[i].capacity,
                      rated: data[i].rated,
                      direction_des: direction_des,
                      id: data[i].id,
                      icon_color: icon_color,
                      device_name: device_name
                    };
                    this.monitor_list.push(temp);
                  }else{
                    temp = {
                      title: now_name,
                      name: data[i].number,
                      status: '',
                      floor_num :'',
                      people: '',
                      people_des: '',
                      working_status: '',
                      alarm_status: '',
                      examine_date: '',
                      examine_date_des: '',
                      next_examine_date: '',
                      next_examine_des: '',
                      running_time: data[i].vtss,
                      capacity: data[i].capacity,
                      rated: data[i].rated,
                      direction_des: '',
                      id: data[i].id
                    };
                  }
                  this.elevator_list.push(temp);
                  this.loadLock = false;
                }
              }
            })
            .catch((response) => {})
          },
          compare(property) {
            return function (a, b) {
              var value1 = a[property];
              var value2 = b[property];
              return value1 - value2;
            }
          },
          showInfo(elevator_name){
            document.querySelector('.'+elevator_name+' .line_wrap').style.cssText = 'display:block';

          },
          hideInfo(elevator_name){
            document.querySelector('.'+elevator_name+' .line_wrap').style.cssText = 'display:none';
          },
          interval() {
            let _this = this;
            this.timer = setInterval(function () {
              _this.initList();
            }, 3000);
          },
          move(e,positionX,positionY){
            moveCamera(e,positionX,positionY);
          },
          closeVideo(){
            this.vedio_status = false;
            document.querySelector('.camera_wrap').style.cssText = 'display:none';
          },
          getCamera(){
            this.$post('php', 'video/getDeviceListv3', {
              appKey: 'cdf5c95bce4a4ac3a166994cfae7f673',
              appSecret: '34a98c89f6cff40b9e4b9c57d4e74971',
              pageStart: 0,
              pageSize: 10
            })
            .then((response) => {
              let data = response.data;
              this.device_list=[];
              for(let i in data){
                if(data.hasOwnProperty(i)){
                  let temp = {
                      device_name: data[i].deviceName,
                      dev_tag: data[i].deviceSerial
                  };
                  this.device_list.push(temp)
                }
              }
            })
            .catch((response) => {
              console.log(response)
            })
          },
          showCamera(dev_tag){
            this.$post('php', 'video/getLiveDeviceListv3', {
              appKey: 'cdf5c95bce4a4ac3a166994cfae7f673',
              appSecret: '34a98c89f6cff40b9e4b9c57d4e74971',
              deviceSerial: dev_tag
            })
              .then((response) => {
                if(response.data.list.length != 0){
                  this.videoPath =response.data.list[0].hdFlvAddress;
                }else{
                  this.$message({
                    type: 'error',
                    message: '暂时无法连接'
                  });
                }
                document.querySelector('.camera_wrap').style.cssText = 'display:block';
                this.vedio_status = true;
              })
              .catch((response) => {
                console.log(response)
              })
          },
          getDeviceNum(name){
            for(let i in this.device_list){
              if(this.device_list.hasOwnProperty(i)){
                let device_name = this.device_list[i].device_name
                if(device_name == name){
                  this.showCamera(this.device_list[i].dev_tag)
                }
              }
            }
          },
          show3D(now_id){
            document.querySelector('.tags-warp .active span i').click();
            this.$router.push({
              path: '/elevatorMonitor',
              query: {
                id: now_id
              }
            });

          }
        }
    }
</script>

<style scoped lang="scss">
    .con_wrap {
      display: block;
      background: $stable;
      width: 100%;
      position: relative;
      .list_wrap{
        padding: 0;
        width: 100%;
        height: 795px;
        overflow-y: auto;
        display: block;
        .list_box{
          width:276px;
          height:312px;
          border-radius: 5px;
          position: relative;
          margin-right: 11px;
          margin-bottom: 10px;
          &:nth-child(2n){
            margin-right: 0;
          }
          .monitor_icon{
            position: absolute;
            right: 0;
            top: 0px;
            width: 102px;
            height: 75px;
            cursor: pointer;
            .iconfont{
              color: $light;
              font-size: 30px;
              position: absolute;
              right: $box-outer-gap;

            }
          }
          .floor_box{
            background: #151E31;
            width: 246px;
            margin:0 auto;
            .now_floor{
              color: #7BF8FA;
              min-width: 120px;
              /*width: 136px;
              height: 70px;
              padding: 10px;*/
              text-align: center;
              i{
                font-size: 50px;
                width: 30px;
                min-height: 44px;
                font-weight: bold;
                float: left;
                margin-top: 5px;
              }
              span{
                margin: 13px 18px auto;
                font-size: 48px;
              }
            }
            .body_situation{

              i{
                font-size: 50px;
                margin: 5px 10px auto 0;
              }
              .people_des{
                font-size: 22px;
                height: 86px;
                line-height: 86px;
              }
            }
          }

          .status_wrap{
            padding: 10px 16px;
            color: $light;
            font-size: 18px;
            height: 36px;
            line-height: 36px;
            width: 100%;
            .work_status{
              color: #7BF8FA;
            }
            .status_span{
              width: 95px;
              height: 35px;
              border:1px solid $positive-fa;
              border-radius: 3px;
              color: $positive-fa;
              text-align: center;
              &.alerm_bg{
                border:1px solid #BD0404;
                color: #BD0404;
              }
            }
          }
          .info_p{
            font-size: 14px;
            height: 30px;
            line-height: 30px;
            color: $light;
            margin: 0;
            padding: 0 16px;
          }
        }
      }
      .monitor_wrap{
        width: 100%;
        height: 800px;
        background: url("../../assets/images/elevator/list_bg.png") no-repeat center;
        background-size: 98% 98%;
        padding: 10px;
        padding-bottom: 0;
        position: relative;
        margin-left: 15px;
        .legend_wrap{
          position: absolute;
          right: 0;
          top: 10px;
          background: none;
          text-align: center;
          li{
            color: $light;
            margin-right: 10px;
            .icon_wrap{
              background: #151E31;
              width: 50px;
              height: 50px;

              .iconfont{
                font-size: 30px;
              }
            }
            p{
              margin: 0;
            }
          }
        }
        /*.monitor_box{
          width: 100%;
          height: 100%;
          position: relative;*/
          .monitor_box{
            position: absolute;
            &.elevator_6001{
              top: 364px;
              left: 489px;
              .line_wrap{
                top: 87px;
                right: -30px;
              }
            }
            &.elevator_6002{
              top: 347px;
              left: 539px;
              .line_wrap{
                top: 87px;
                left: -80px;
              }
            }
            &.elevator_6003{
              top: 27px;
              left: 326px;
              .line_wrap{
                top: 87px;
                left: -160px;
              }
            }
            &.elevator_6004{
              top: 234px;
              left: 395px;
              .line_wrap{
                top: -130px;
                left: -220px;
              }
            }
            &.elevator_6005{
              top: 220px;
              left: 450px;
              .line_wrap{
                top: 87px;
                left: -150px;
              }
            }
            &.elevator_6006{
              top: 204px;
              left: 505px;
              .line_wrap{
                top: 87px;
                left: -80px;
              }
            }
            &.elevator_6007{
              top: 329px;
              left: 589px;
              .line_wrap{
                top: 87px;
                left: -80px;
              }
            }

            .direction_des{
              text-align: center;
              height: 20px;
              .iconfont{
                color: $light;
                font-size: 14px;
              }
            }
            .line_wrap{
              display: none;
              position: absolute;
              z-index: 100000;
              width:218px;
              height:268px;
            }
            .info_wrap{
              width:218px;
              height:268px;
              padding: 5px 0;
              .info_p{
                color: $light;
                height: 30px;
                line-height: 30px;
                padding-left: 20px;
                margin-bottom: 10px;
                .now_floor{
                  font-size: 24px;
                  color: #FF9000;
                  margin-right:2px;
                }
              }
            }
          /*}*/
        }
        .tip_wrap{
          width: 46px;
          /*height: 86px;*/
          border: 1px solid;
          border-image:linear-gradient(0deg, rgba(51,116,246,0.5), rgba(123,248,250,0.5)) 10 10;
          background:linear-gradient(0deg,rgba(51,116,246,0.5) 0%,rgba(123,248,250,0.5) 100%);
          &.building_wrap{
            width: 105px;
            height: 35px;
            line-height: 35px;
            font-size: 16px;
            position: absolute;
            &.tip_box{
              color: $light;
            }
            &.building_wrap1{
              top: 378px;
              left: 662px;
            }
            &.building_wrap2{
              top: 245px;
              left: 86px;
            }
            &.building_wrap3{
              bottom: 95px;
              left: 876px;
            }
            &.building_wrap4{
              top: 26px;
              left: 197px;
            }
          }
          .tip_box{
            background:rgba(21,30,49,0.8);
            width: 100%;
            height: 100%;
            position: relative;
            padding-top: 1px;
            color: $light;
            text-align: center;
            font-size: 16px;
            .floor_num{
              margin:0;
              border-bottom:1px solid #4290F7;
            }
            .icon_wrap{
              position: relative;
              width: 100%;
              height: 44px;
              border-bottom:1px solid #4290F7;
              .lift_icon{
                font-size: 30px;
                margin-top: -2px;
              }
              .top_icon{
                position: absolute;
                top: -3px;
                left: 40%;
                font-size: 12px;
                font-weight: bold;
                color: #2AA200;
              }
              .down_icon{
                position: absolute;
                bottom: -4px;
                left: 40%;
                color: #FF9C00;
                font-size: 12px;
                font-weight: bold;
              }
            }
            .monitor_name{
              margin: 0;
              font-size: 12px;
            }
          }
        }
      }
      .item_title{
        color: $light;
        padding: 9px;
        height: 30px;
        line-height: 30px;
        font-size: 20px;
        margin: 0;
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
      .camera_wrap{
        position: absolute;
        top: 10%;
        z-index: 85000;
        display: none;
        .videoDetails_warp{
          width: 600px;
          height: 450px;
          padding: 20px;
          background: #12162b;
          .myPlayer {
            position: relative;
            width: 100%;
            height: 100%;
          }
          span{
            color: #8a8080;
            position: absolute;
            top: 3px;
            right: 0;
            z-index: 850000;
            cursor: pointer;
          }
        }
      }
      .standby{
        color: #999999;
      }
      .have_people{
        color: #38D800;
      }
      .none_people{
        color: $light;
      }
      .trapped{
        color: #D30202;
      }

    }
</style>
