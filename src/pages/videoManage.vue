<template>
  <div class="videoManage-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="top-bar">
      <span>请选择每排展示画面的个数:</span>
      <div class="images-left">
        <div class="button-tile camera-num-two" style="cursor:pointer;" @click="titleFlag = true">
          <img src="../assets/images/videos/tile-twos.png" alt="" v-if="titleFlag">
          <img src="../assets/images/videos/tile-two.png" alt="" v-else>
        </div>
        <div class="button-tile camera-num-three" style="cursor:pointer;" @click="titleFlag = false">
          <img src="../assets/images/videos/tile-three.png" alt="" v-if="titleFlag">
          <img src="../assets/images/videos/tile-threes.png" alt="" v-else>
        </div>
      </div>
      <div class="images-right">
        <div class="button-tile-sz" @click="dialogVisible" style="cursor:pointer;">
          <img src="../assets/images/videos/tile-sz.png" alt="">
        </div>
        <div class="table-dialog">
          <!-- table表格 -->
          <el-dialog class="dialog-box gg-dialog" title="选择要展示的摄像头" :visible.sync="dialogTableVisible" @close="closeDialog">
            <el-table
              ref="multipleTable"
              :data="tableData"
              type="selection"
              @selection-change="handleSelectionChange" row-key="deviceSerial">
              <el-table-column
                type="selection"
                :reserve-selection="true"
                width="55">
              </el-table-column>
              <el-table-column
                align="left"
                prop="deviceName"
                label="摄像头列表"
                :formatter="formatVideo">
              </el-table-column>
            </el-table>
            <div slot="footer" class="dialog-footer">
              <el-button @click="dialogTableVisible = false">取 消</el-button>
              <el-button type="primary" @click="buttonVisible">确 定</el-button>
            </div>
          </el-dialog>
        </div>
      </div>
    </div>
    <!-- 视频窗口 -->
    <div class="main-warp">
      <div class="camera-con">
        <div class="camera-one" v-for="(video, index) in videos" :key="flag + '' +index"
             :style="titleFlag ? { width: '48%', margin: '0 1%' } : { width: '31%', margin: '0 1.13%' }">
          <!-- 本地模式：视频流不在原型范围内，显示离线画面 -->
          <div v-if="localMode" class="camera-offline">
            <img src="../assets/images/videos/init.png" alt="">
            <div class="camera-mask">
              <i class="el-icon-video-camera-solid"></i>
              <span>暂无视频信号</span>
            </div>
            <div class="camera-name">{{ video.deviceName }}</div>
          </div>
          <video v-else class="myPlayer" :id="'myPlayer'+index" controls playsInline webkit-playsinline autoplay>
            <source :src="video.rtmp" type=""/>
          </video>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
  import '../assets/js/ezuikit.js';
  import { LOCAL_API_ON } from '../local';

  export default {
    name:'videoManage',
    data () {
      return {
        localMode: LOCAL_API_ON,
        loadLock: false,
        dialogTableVisible: false,
        appKey: 'e6349f336ef549a3bcc7f8d49ec2fbcf',
        appSecret: '2e87a2c8859e4cb520054205f2168d47',
        videos: [],
        tableData: [],
        showVideoArr: [],//当前选中展示视频列表
        multipleSelection: [],
        flag: 1,
        titleFlag: true,
        checkAll: false,
      };
    },
    mounted () {
      // 画面分栏（两栏 / 三栏）由 titleFlag 驱动模板上的行内样式，不再依赖 jQuery 改写 DOM
      this.loadLock = true;
    },
    created () {
      //获取监控视频
      this.getVideoList();
      this.getTableList();
    },
    watch: {
      videos: function () {
        this.$nextTick(function () {
          // 本地模式不初始化播放器（无视频流）
          if (!this.localMode) {
            for (var i = 0; i < this.videos.length; i++) {
              new EZUIKit.EZUIPlayer('myPlayer' + i);
            }
          }
        });
      }
    },
    methods: {
      //查询监控视频
      getVideoList (serials) {
        this.loadLock = true;
        var params = {};
        params.appKey = this.appKey;
        params.appSecret = this.appSecret;
        if (serials) {
          params.deviceSerial = serials;
        }
        // 原实现把一组已失效的直播地址硬编码在此处替代接口调用，且不返回 Promise（确定按钮处 .then 会报错）；现恢复为接口供给
        return this.$post('php', 'video/getLiveDeviceListv3', params)
          .then(response => {
            this.loadLock = false;
            if (response.status == '200') {
              this.videos = response.data;
              this.flag++;
            }
          }).catch(err => {
            this.loadLock = false;
          });
      },
      //查询列表
      getTableList () {
        this.loadLock = true;
        var params = {};
        params.appKey = this.appKey;
        params.appSecret = this.appSecret;

        let $this = this;
        return this.$post('php', 'video/getDeviceListv3', params)
          .then(response => {
            this.loadLock = false;
            if (response.status == '200') {
              this.tableData = response.data;
              $this.showVideoArr = response.data;
              $this.checkAll = true;
            } else {
              this.$alert('获取列表失败', {
                confirmButtonText: '确定'
              });
            }
          });
      },
      //勾选列表
      dialogVisible () {
        let $this = this;
        this.dialogTableVisible = true;
        if (this.dialogTableVisible) {
          this.$nextTick(function () {
            this.showVideoArr.forEach(row => {
                  this.$refs.multipleTable.toggleRowSelection(row,true);
            });
          });
        }

      },
      closeDialog () {
        //this.$refs.multipleTable.clearSelection();
      },
      buttonVisible () {
        this.dialogTableVisible = false;
        if (this.multipleSelection.length == 0) {
          this.videos = [];
          this.showVideoArr =[];
        } else {
          var serials = '';
          for (var i = 0; i < this.multipleSelection.length; i++) {
            serials = serials + this.multipleSelection[i].deviceSerial + ',';
          }
          serials = serials.substring(0, serials.length - 1);
          this.getVideoList(serials).then(res => {
            this.showVideoArr = this.multipleSelection;
          });
        }
      },
      //列表选中状态值
      handleSelectionChange (val) {
        this.multipleSelection = val;
      },
      //列表显示在线、不在线
      formatVideo: function (row, column) {
        return row.status === 0 ? row.deviceName + '(不在线)' : row.deviceName + '(在线)';
      }
    }
  };
</script>
<style scoped lang="scss">
  .videoManage-warp {
    padding: 10px 0 50px;
    .top-bar {
      color: $light;
      text-align: left;
      background-color: $stable;
      padding: 10px;
      .images-left {
        display: inline-block;
        padding-left: 12px;
        .button-tile {
          display: inline-block;
          padding: 5px;
        }
      }
      .images-right {
        display: inline-block;
        float: right;
        padding: 5px;
      }
    }
    .main-warp {
      background-color: $stable;
      height: 100%;
      margin-top: $box-outer-gap;
      .camera-con {
        padding: 20px;
        width: 100%;
        .camera-one {
          display: inline-block;
          width: 48%;
          padding-bottom: 20px;
          margin: 0 1%;
          .myPlayer {
            width: 100%;
            height: 450px;
          }
          .camera-offline {
            position: relative;
            height: 450px;
            background: #0b0e20;
            overflow: hidden;
            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              opacity: .9;
            }
            .camera-mask {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              display: flex;
              flex-direction: column;
              align-items: center;
              color: #6fb7ff;
              font-size: 18px;
              letter-spacing: 1px;
              i {
                font-size: 44px;
                margin-bottom: 10px;
              }
            }
            .camera-name {
              position: absolute;
              left: 0;
              right: 0;
              bottom: 0;
              padding: 6px 12px;
              background: rgba(0, 0, 0, .55);
              color: #fff;
              font-size: 14px;
              text-align: left;
            }
          }
          .camera-one img {
            width: 100%;
          }
        }
      }
    }
  }
</style>



