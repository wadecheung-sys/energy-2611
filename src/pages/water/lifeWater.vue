<template>
  <div class="lifeWater-warp" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">


    <div class="data-warp">
      <img src="../../assets/images/lifeWater/bg.png" alt="" class="bg_img">
      <ul>
        <li class="device-item" v-for="item in dataList" :id="item.id">{{item.value}}</li>
      </ul>
    </div>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'

  export default {
    name: 'lifeWater',
    components: {},
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        dataList: [
          {
            id: 'a1',
            name: '水表-上',
            value: 1030.3,
          }, {
            id: 'a2',
            name: '温度传感器-下',
            value: 50,
          }, {
            id: 'a3',
            name: '温度传感器',
            value: 50,
          }, {
            id: 'a4',
            name: '压力传感器',
            value: 0.87,
          }, {
            id: 'a5',
            name: '温度传感器-下',
            value: 60,
          },
          {
            id: 'a6',
            name: '压力传感器-下',
            value: 0.93,
          },
          {
            id: 'a7',
            name: '配电箱-上',
            value: 1030,
          },
          {
            id: 'a8',
            name: '温度传感器-下',
            value: 40,
          },
          {
            id: 'a9',
            name: '水表-上',
            value: 1130.5,
          },
          {
            id: 'a10',
            name: '温度传感器',//低热区2#
            value: 50,
          }, {
            id: 'a11',
            name: '压力传感器',//低热区2#
            value: 0.98,
          }, {
            id: 'a12',
            name: '温度传感器-下',
            value: 50,
          }, {
            id: 'a13',
            name: '压力传感器-下',
            value: 0.8,
          }, {
            id: 'a14',
            name: '温度传感器-中',
            value: 50,
          }, {
            id: 'a15',
            name: '水表-上',
            value: 1030.5,
          }, {
            id: 'a16',
            name: '温度传感器-上',
            value: 50,
          }, {
            id: 'a17',
            name: '压力传感器-上',
            value: 0.9,
          }, {
            id: 'a18',
            name: '温度传感器-上',//高热区2#
            value: 50,
          }, {
            id: 'a19',
            name: '压力传感器-上',//高热区2#
            value: 0.9,
          }, {
            id: 'a20',
            name: '配电箱-中',//高热区2#
            value: 1030,
          }, {
            id: 'a21',
            name: '配电箱-中',//高热区2#
            value: 1050,
          }, {
            id: 'a22',
            name: '温度传感器-下',
            value: 60,
          }, {
            id: 'a23',
            name: '压力传感器-下',
            value: 1,
          },
        ],
        timer:null
      }
    },


    mounted() {
      let $this = this;
//      this.timer = setInterval(function () {
//        $this.initPage();
//      },3000)
    },
    methods: {
      initPage: function () {
        this.dataList.forEach(function (item) {
          item.value = item.value + Math.ceil(Math.random() * 10);
        })
      }
    }
  }
</script>
<style scoped lang="scss">
  .lifeWater-warp {
    width: 100%;
    padding: 20px;
    .bg_img {
      width: 100%;
    }

    .data-warp {
      width: 100%;
      position: relative;
      .device-item {
        position: absolute;
        color: $light;
        font-size: 16px;
        width: 73px;
        text-align: center;
        white-space: nowrap; /*一行显示*/
        overflow: hidden; /*超出部分隐藏*/
        text-overflow: ellipsis; /*用...代替超出部分*/
        &#a1 {
          top: 26.2%;
          left: 25%;
        }
        &#a2 {
          top: 39.9%;
          left: 25.6%;
        }
        &#a3 {
          top: 40%;
          left: 40.8%;
        }
        &#a4 {
          top: 40%;
          left: 45%;
        }
        &#a5 {
          top: 40%;
          left: 52.7%;
        }
        &#a6 {
          top: 40%;
          left: 57%;
        }
        &#a7 {
          top: 24.9%;
          left: 57.3%;
        }
        &#a8 {
          top: 40%;
          left: 68.5%;
        }
        &#a9 {
          top: 23.5%;
          left: 68%;
        }
        &#a10 {
          top: 40%;
          left: 78%;
        }
        &#a11 {
          top: 40%;
          left: 85.9%;
        }
        &#a12 {
          top: 89.6%;
          left: 22.3%;
        }
        &#a13 {
          top: 89.6%;
          left: 28.3%;
        }
        &#a14 {
          top: 84.1%;
          left: 26.3%;
        }
        &#a15 {
          top: 70.9%;
          left: 24.8%;
        }
        &#a16 {
          top: 60.7%;
          left: 41.6%;
        }
        &#a17 {
          top: 60.7%;
          left: 46.1%;
        }
        &#a18 {
          top: 60.7%;
          left: 52%;
        }
        &#a19 {
          top: 60.7%;
          left: 56.5%;
        }
        &#a20 {
          top: 74.5%;
          left: 57.3%;
        }
        &#a21 {
          top: 74.5%;
          left: 62.3%;
        }
        &#a22 {
          top: 89.6%;
          left: 76.5%;
        }
        &#a23 {
          top: 89.6%;
          left: 81.5%;
        }

      }
    }
  }
</style>
