<template>
    <div class="con_wrap clear" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
      <div class="select_wrap clear">
        <!-- <span class="left select_name">区域：集装箱</span> -->
        <!-- <el-select v-model="factory_name" placeholder="请选择" class="left" @change="changeFactory">
          <el-option v-for="item in factory_list" :key="item.factory_id" :label="item.factory_name"
                    :value="item.factory_id">
          </el-option>
        </el-select> -->
        <span class="left select_name">配电室：</span>
        <el-select v-model="room_id" placeholder="请选择" class="left" @change="changeRoom">
          <el-option v-for="item in room_list" :key="item.room_id" :label="item.room_name" :value="item.room_id">
          </el-option>
        </el-select>
        <span class="left select_name">变压器/线路：</span>
        <el-select v-model="route_id" placeholder="请选择" class="left" @change="changeRoute">
          <el-option v-for="item in route_list" :key="item.category_type_id" :label="item.device_desc" :value="item.category_type_id">
          </el-option>
        </el-select>
        <!-- <el-button type="primary" class="left">查询</el-button> -->
        <!-- <el-button type="primary" class="right">
          {{con_des}}
        </el-button> -->
        <!-- <div class="actionFrom">
          <span>操作模式:</span>
          <el-radio v-model="currentAction" @change='actionFlag = true' label="本地操作">本地操作</el-radio>
          <el-radio v-model="currentAction" @change='actionFlag = true' label="远程操作">远程操作</el-radio>
        </div> -->
        <div class="legend_wrap right clear">
          <span class="legend_box left alerm_bg"></span>
          <span class="legend_name left">合闸</span>
          <span class="legend_box left normal_bg"></span>
          <span class="legend_name left">分闸</span>
          <span class="legend_box left normal_bg round_shape"></span>
          <span class="legend_name left">数值正常</span>
          <span class="legend_box left alerm_bg round_shape"></span>
          <span class="legend_name left">数值报警</span>
        </div>
      </div>
        <el-dialog title="提示" :visible.sync="actionFlag" :show-close="false">
          <span class="fff" v-if="currentAction == '本地操作'">改为本地操作后只允许施工人员在本地设备修改，确认是否修改？</span>
          <span class="fff" v-else>改为远程操作后允许远程进行分合闸操作，请确认无现场施工人员后修改，确认是否修改？</span>
          <div slot="footer" class="dialog-footer">
            <el-button @click="cancelChange">取 消</el-button>
            <el-button type="primary" @click="affirmChange">确 定</el-button>
          </div>
        </el-dialog>
        <el-dialog title="提示" :visible.sync="pwdDialog" :show-close="false">
          <el-input v-model="actionPwd" type="password" placeholder="请输入密码"></el-input>
          <div slot="footer" class="dialog-footer">
            <el-button @click="cancelChange">取 消</el-button>
            <el-button type="primary" @click="affirmPwd">确 定</el-button>
          </div>
        </el-dialog>
      <div class="dlutuWrap">
        <LowPress v-if="renderModule.route_type == 1 && !show_report" :message='renderModule' ref="childrenOne"></LowPress>
        <HeightPress v-else-if="renderModule.route_type == 2  && !show_report" :message='renderModule'></HeightPress>
      </div>
      <div class="report_wrap" v-if="show_report">
        <!--信息表格-->
        <elec-monitor-report :data="showData" ></elec-monitor-report>
      </div>

    </div>
</template>
<script>
import LowPress from "../../components/electricityMonitor/lowPress"; // 低压电路图
import HeightPress from "../../components/electricityMonitor/heightPress"; // 高压电路图
import elecMonitorReport from '@/components/electricityMonitor/electrcityMonitorReport'
import globalfooter from "@/utils/globalfooter";

export default {
    name:"electricityMonitor",
    components:{
      LowPress,
      HeightPress,
      elecMonitorReport

    },
    data(){
      return {
        loadLock:false, //遮罩层
        factory_name:'',
        factory_id: '',
        factory_list:[], //区域数组
        room_id:'',
        room_data:[],
        room_list:[], //配电室数组
        route_id:'',
        route_name:'',
        route_data:[],
        route_list:[], //线路数组
        route_box_name:'', // 渲染的电路图名称
        con_des: "实时报表", // 头左按钮
        currentAction: '本地操作',
        elseCurrentAction:'',
        actionFlag: false,
        actionPwd: '',
        pwdDialog: false,
        renderModule:{
        },// 渲染模块用到的对象
        show_report:false,
        showData:{},
        hideFooter: 0
      }
    },
    created:function () {
      globalfooter.set_status(this.hideFooter)
        },
    mounted() {
      this.initSelect(); //三表联动
      this.timer = setInterval( ()=> {
       // this.getMonitorData()
      }, 5000);


    },
    destroyed() {
      clearInterval(this.timer);
    },

    methods:{
      initSelect() {
        this.$post('php', 'power/getSelectsData', {
          factory_id: this.factory_id,
          transformerroom_id: this.room_id,
          room_type:1
        })
        .then((res) => {
          this.factory_id = res.data.factorys[0].factory_id; //设置默认区域条件
          this.factory_name = res.data.factorys[0].factory_name;
          this.factory_list = res.data.factorys;
          this.room_data = res.data.transformerrooms;
          this.route_data = res.data.devices;
          this.changeFactory(this.factory_id);
        })
        .catch((res) => {
          console.log(res);
        })
      },
      // 根据区域获取配电室
      changeFactory(factory_id) {
        this.room_list = [];
        this.room_data.forEach((item) => { // 得到配电室列表
          if(item.factory_id === factory_id) {
            this.room_list.push(item);
          }
        })
        if(this.room_list.length != 0) { //得到配电室id
          this.room_id = this.room_list[0].room_id;
        } else {
          this.room_id = ''
        }
        this.changeRoom(this.room_id)
      },
      //根据配电室获取线路
      changeRoom(room_id) {
        this.route_list = [];
        this.route_data.forEach((item) => {
          if(item.room_id === room_id) {
            this.route_list.push(item);
          }
        })
        if (this.route_list.length != 0) {
          this.route_name = this.route_list[0].device_desc;
          this.route_id = this.route_list[0].category_type_id;
        } else {
          this.route_name = '';
          this.route_id = ''
        };

        this.changeRoute(this.route_id);// 传值为了初始化
      },
      // 修改线路
      changeRoute(val) {
        if(val=="131"){
          //val = "129"  热力楼当前没数据用的是D座的高压数据进行测试
          this.renderModule = {};
          return
        }
        let current = this.route_data.filter(item => item.category_type_id === val);
        this.renderModule = current[0];
       // this.getMonitorData();

      },


      cancelChange() { // 取消改变操作
        if (this.currentAction === '本地操作') {
            this.currentAction = '远程操作'
        } else {
            this.currentAction = '本地操作'
        }
        this.actionFlag = false;
        this.pwdDialog = false;
      },
      affirmChange() { // 确定改变操作
        this.actionFlag = false;
        this.pwdDialog = true;
      },
      affirmPwd() {
        if(this.actionPwd === '') {
          this.$message({
            type: 'error',
            message: "密码不能为空"
          });
        } else {
          // 输入了密码之后向后台发起请求 返回当前是否正确 正确关闭弹窗 错误
        }
      },
      changeCon() {
        this.show_report = !this.show_report;
        if (this.show_report) {
          this.con_des = '电力图';
          this.$refs.childrenOne.query();

        } else {
          this.con_des = '实时报表';
        }
      }

      },



}
</script>

<style scoped lang="scss">
.areaClass {
    background: none;
    border: 1px solid;
    border-color: #3374F6;
    border-radius: 0;
    color: #fff;
    -webkit-box-shadow: inset 0 0 5px #3374F6;
    box-shadow: inset 0 0 5px #3374F6;
    display: inline-block;
    width: 55px;
    height: 32px;
    text-align: center;
}
  .con_wrap {
    width: 99%;
    margin: 0 auto;
    position: relative;
    .select_wrap { // 头部左样式
      width: 100%;
      margin: 0 auto;
      padding: $box-inner-gap;
      background: $stable;
      .actionFrom {
        margin-left: 15px;
        display: inline-block;
        width: 400px;
        color: #fff;
        line-height: 32px;
      }
      .select_name {
        color: $light;
        font-size: 14px;
        width: 100px;
        text-align: right;
        margin-left: 5px;
        height: 32px;
        line-height: 32px;
      }
      .el-button {
        margin-left: 10px;
      }
      .legend_wrap { //头部右边
        margin-top: 10px;
        .legend_box {
          width: 10px;
          height: 13px;
          margin: 2px 5px;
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
    }
    .dlutuWrap {
      background: $stable;
      margin-top: $box-outer-gap;
    }
  }
  .fff {
    color: #fff;
  }
</style>
