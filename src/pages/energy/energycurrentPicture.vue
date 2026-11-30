<!-- 1能流图 -->
<template>
  <div class="elec-energycurrentPicture-warp">
    <div class="energycurrentPicture-box">
      <div class="energycurrentPicture-con">
        <div class="box-title">能流图</div>
        <div class="picture-images">
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/energycurrentPicture13.png"
            alt
            v-if="flag==0"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/1shidian-fuzai.gif"
            alt
            v-if="flag==1"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/2dianchi-fuzai.gif"
            alt
            v-if="flag==2"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/3guangfu-fuzai.gif"
            alt
            v-if="flag==3"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/4shidian+guangfu-fuZai.gif"
            alt
            v-if="flag==4"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/5shidian+dianchi-fuzai.gif"
            alt
            v-if="flag==5"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/6dianchi+guangfu-fuzai.gif"
            alt
            v-if="flag==6"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/7shidian+dianchi+guangfu-fuzai.gif"
            alt
            v-if="flag==7"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/8shidian-dianchi.gif"
            alt
            v-if="flag==8"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/9shidian+guangfu-dianchi.gif"
            alt
            v-if="flag==9"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/10shidian-dianchi+fuzai.gif"
            alt
            v-if="flag==10"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/11shidian+guangfu-dianchi+fuzai.gif"
            alt
            v-if="flag==11"
          />
          <img
            class="images-gif"
            id="nlt"
            src="../../assets/images/photovoltaic/energycurrentPicture/12guangfu-fuzai+dianchi.gif"
            alt
            v-if="flag==12"
          />
        </div>
        <div class="title-box">
          <div class="single-box dw">
            <div class="single-title">电网</div>
          </div>
          <div class="single-box psg">
            <div class="single-title">On-grid</div>
          </div>
          <div class="single-box psg1">
            <div class="single-title">PCS柜</div>
          </div>
          <div class="single-box dc">
            <div class="single-title">电池</div>
          </div>
          <div class="single-box gf">
            <div class="single-title">光伏</div>
          </div>
          <div class="single-box fz">
            <div class="single-title">负载</div>
          </div>
        </div>
        <!-- U I P -->
        <div class="real-status-box">
          <!-- 电网 -->
          <div class="single-rel-sd">
            <div class="single-status dw1">
              <div class="single-status-title" style="display: inline-block;">U:</div>
              <div class="single-status-data" style="display: inline-block;" id="dwU"></div>
            </div>
            <div class="single-status dw2">
              <div class="single-status-title">I:</div>
              <div class="single-status-data" id="dwI"></div>
            </div>
            <div class="single-status dw3">
              <div class="single-status-title">P:</div>
              <div class="single-status-data" id="TG233:b5_b1-am_dw-p"></div>
            </div>
          </div>
          <!-- PCS柜 -->
          <div class="single-rel-sd">
            <div class="single-status psg2">
              <div class="single-status-title">U:</div>
              <div class="single-status-data" id="pcsU"></div>
            </div>
            <div class="single-status psg3">
              <div class="single-status-title">I:</div>
              <div class="single-status-data" id="pcsI"></div>
            </div>
            <div class="single-status psg4">
              <div class="single-status-title">P:</div>
              <div class="single-status-data" id="TG233:b5_b1-pcs_p"></div>
            </div>
          </div>
          <!-- 电池 -->
          <div class="single-rel-sd">
            <div class="single-status dc1">
              <div class="single-status-title">U:</div>
              <div class="single-status-data" id="TG233:b5_b1-bms_u"></div>
            </div>
            <div class="single-status dc2">
              <div class="single-status-title">I:</div>
              <div class="single-status-data" id="TG233:b5_b1-bms_i"></div>
            </div>
            <div class="single-status dc3">
              <div class="single-status-title">SOC:</div>
              <div class="single-status-data" id="TG233:b5_b1-bms_soc"></div>
            </div>
          </div>
          <!-- 光伏 -->
          <div class="single-rel-sd">
            <div class="single-status gf1">
              <div class="single-status-title">U:</div>
              <div class="single-status-data" id="TG233:b5_b1-pcs_pv-u"></div>
            </div>
            <div class="single-status gf2">
              <div class="single-status-title">I:</div>
              <div class="single-status-data" id="TG233:b5_b1-pcs_pv-i"></div>
            </div>
            <div class="single-status gf3">
              <div class="single-status-title">P:</div>
              <div class="single-status-data" id="TG233:b5_b1-pcs_pv-s"></div>
            </div>
          </div>
          <!-- 负载 -->
          <div class="single-rel-sd">
            <div class="single-status fz1">
              <div class="single-status-title">U:</div>
              <div class="single-status-data" id="fzU"></div>
            </div>
            <div class="single-status fz2">
              <div class="single-status-title">I:</div>
              <div class="single-status-data" id="fzI"></div>
            </div>
            <div class="single-status fz3">
              <div class="single-status-title">P:</div>
              <div class="single-status-data" id="TG233:b5_b1-am_fz-p"></div>
            </div>
          </div>
        </div>
        <div class="chart-box">
          <gradient-box>
            <div class="box-title" style="margin-top:5px;">负载用电占比</div>
            <div id="myChart" :style="{width: '265px', height: '260px'}"></div>
          </gradient-box>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import gradientBox from "../../components/gradientBox";

export default {
  name: "energycurrentPicture",
  components: {
    gradientBox
  },
  data() {
    return {
      timer: "",
      flag: 13,
      device_str:
        "TG233:b5_b1-pcs:uab,TG233:b5_b1-pcs:ubc,TG233:b5_b1-pcs:uca,TG233:b5_b1-pcs:ia,TG233:b5_b1-pcs:ib,TG233:b5_b1-pcs:ic,TG233:b5_b1-pcs:p,TG233:b5_b1-bms:u,TG233:b5_b1-bms:i,TG233:b5_b1-bms:soc,TG233:b5_b1-pcs:pv-u,TG233:b5_b1-pcs:pv-i,TG233:b5_b1-pcs:pv-s,TG233:b5_b1-am:dw-uab,TG233:b5_b1-am:dw-ubc,TG233:b5_b1-am:dw-uca,TG233:b5_b1-am:dw-ia,TG233:b5_b1-am:dw-ib,TG233:b5_b1-am:dw-ic,TG233:b5_b1-am:dw-p,TG233:b5_b1-am:fz-uab,TG233:b5_b1-am:fz-ubc,TG233:b5_b1-am:fz-uca,TG233:b5_b1-am:fz-ia,TG233:b5_b1-am:fz-ib,TG233:b5_b1-am:fz-ic,TG233:b5_b1-am:fz-p,TG233:b5_b1-pcs:cdzt,TG233:b5_b1-pcs:fdzt,TG233:b5_b1-pcs:gffddl,TG233:b3_b4:ep,TG233:b5_b1-bms:dcdfdljl"
    };
  },
  mounted() {
    this.getTableList();
    this.timer = setInterval(this.getTableList, 3000);
    this.drawLine();
  },
  beforeDestroy() {
    clearInterval(this.timer);
    this.timer = null;
  },
  methods: {
    //查询列表
    getTableList() {
      var params = {};
      params.device_str = this.device_str;
      this.$post("php", "photovoltaic_manage/energyFlowDiagram", params).then(
        response => {
          if (response.status == "200") {
            var data = response.data["realtime_data"];
            var obj = JSON.parse(JSON.stringify(data));
            if (JSON.stringify(obj) !== "[]") {
              document.getElementById("dwU").innerText =
                obj["TG233:b5_b1-am_dw-uab"] +
                "/" +
                obj["TG233:b5_b1-am_dw-ubc"] +
                "/" +
                obj["TG233:b5_b1-am_dw-uca"];
              document.getElementById("dwI").innerText =
                obj["TG233:b5_b1-am_dw-ia"] +
                "/" +
                obj["TG233:b5_b1-am_dw-ib"] +
                "/" +
                obj["TG233:b5_b1-am_dw-ic"];
              document.getElementById("pcsU").innerText =
                obj["TG233:b5_b1-pcs_uab"] +
                "/" +
                obj["TG233:b5_b1-pcs_ubc"] +
                "/" +
                obj["TG233:b5_b1-pcs_uca"];
              document.getElementById("pcsI").innerText =
                obj["TG233:b5_b1-pcs_ia"] +
                "/" +
                obj["TG233:b5_b1-pcs_ib"] +
                "/" +
                obj["TG233:b5_b1-pcs_ic"];
              document.getElementById("fzU").innerText =
                obj["TG233:b5_b1-am_fz-uab"] +
                "/" +
                obj["TG233:b5_b1-am_fz-ubc"] +
                "/" +
                obj["TG233:b5_b1-am_fz-uca"];
              document.getElementById("fzI").innerText =
                obj["TG233:b5_b1-am_fz-ia"] +
                "/" +
                obj["TG233:b5_b1-am_fz-ib"] +
                "/" +
                obj["TG233:b5_b1-am_fz-ic"];
            }

            for (var key in obj) {
              if (document.getElementById(key)) {
                document.getElementById(key).innerText = obj[key];
              }
            }
            var value = response.data["energy_flow_diagram"];
            this.flag = value;
            var charData = [
              { value: response.data["photovoltaic_rate"], name: "光伏" },
              { value: response.data["bms_rate"], name: "bms" },
              { value: response.data["electricity_rate"], name: "市电" }
            ];
            this.drawLine(charData);
          } else {
          }
        }
      );
    },
    drawLine(data) {
      let myChart = this.$echarts.init(document.getElementById("myChart"));
      myChart.setOption({
        legend: {
          orient: "vertical",
          bottom: "bottom",
          icon: "circle",
          data: ["光伏", "bms", "市电"],
          selectedMode: false,
          itemHeight: 10,
          itemGap: 40,
          textStyle: {
            color: "#79A0FD"
          }
        },
        color: ["#79A0FD", "#0E72E3", "#EF7184"],
        series: [
          {
            name: "访问来源",
            type: "pie",
            radius: ["35%", "45%"],
            center: ["50%", "45%"],
            hoverAnimation: false,
            data: data,
            itemStyle: {
              normal: {
                label: {
                  textStyle: {
                    fontSize: "12",
                    fontWeight: "bolder"
                  },
                  show: true,
                  formatter: "{c}%"
                },
                labelLine: { show: true }
              }
            }
          }
        ]
      });
    }
  }
};
</script>
<style scoped lang="scss">
.elec-energycurrentPicture-warp {
  padding: 0px 0 0px;
  .energycurrentPicture-box {
    background-color: $stable;
    height: 100%;
    margin-top: 20px;
    .energycurrentPicture-con {
      padding: 20px;
      width: 100%;
      .picture-images {
        height: 730px;
        .images-gif {
          width: 70%;
          height: 720px;
          margin-left: 225px;
        }
      }
      .chart-box {
        float: right;
        width: 280px;
        height: 265px;
        margin-top: -305px;
      }
      .single-box {
        display: inline-block;
        position: absolute;
        .single-title {
          color: #7bf8fa;
          font-size: 16px;
        }
      }
      .dw {
        top: 483px;
        left: 542px;
      }
      .psg {
        top: 561px;
        left: 626px;
      }
      .psg1 {
        top: 337px;
        left: 1048px;
      }
      .dc {
        top: 332px;
        left: 1372px;
      }
      .gf {
        top: 571px;
        left: 1371px;
      }
      .fz {
        top: 759px;
        left: 1197px;
      }
      .real-status-box {
        .single-rel-sd {
          width: 200px;
          .single-status {
            position: absolute;
            width: 200px;
            height: 80px;
            display: inline-block;
            color: #7bf8fa;
          }
          .dw1 {
            top: 327px;
            left: 544px;
          }
          .dw2 {
            top: 342px;
            left: 544px;
          }
          .dw3 {
            top: 357px;
            left: 544px;
          }
          .psg2 {
            top: 332px;
            left: 803px;
          }
          .psg3 {
            top: 347px;
            left: 803px;
          }
          .psg4 {
            top: 361px;
            left: 803px;
          }
          .dc1 {
            top: 284px;
            left: 1183px;
          }
          .dc2 {
            top: 298px;
            left: 1183px;
          }
          .dc3 {
            top: 312px;
            left: 1183px;
          }
          .gf1 {
            top: 522px;
            left: 1199px;
          }
          .gf2 {
            top: 536px;
            left: 1199px;
          }
          .gf3 {
            top: 550px;
            left: 1199px;
          }
          .fz1 {
            top: 709px;
            left: 950px;
          }
          .fz2 {
            top: 723px;
            left: 950px;
          }
          .fz3 {
            top: 737px;
            left: 950px;
          }
        }
      }
    }
  }
}
</style>
