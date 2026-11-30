<template>
  <div class="slider_box">
    <swiper ref="hits" :auto-update="true" class="actor-list" :options="swiperOption">
      <swiper-slide v-for="(item, index) in swiperlist" :key="index">
        <div class="nhfxTopItem">
          <div class="whiteFont">{{item.title}}</div>
          <div class="blueFont">{{item.num}}</div>
          <div class="whiteFont">环比: {{item.comparison}}
            <i class="el-icon-top red" v-if="item.status == 1"></i>
            <i class="el-icon-bottom regular" v-else></i>
          </div>
        </div>
      </swiper-slide>
      <!-- <swiper-slide>
        <div class="nhfxTopItem">
            <div class="whiteFont">总耗水</div>
            <div class="blueFont">22554.05L</div>
            <div class="whiteFont">环比: 0.06  <i class="el-icon-bottom regular"></i></div>
        </div>
      </swiper-slide>
      <swiper-slide>
        <div class="nhfxTopItem">
            <div class="whiteFont">总耗油</div>
            <div class="blueFont">3525.05Kwh</div>
            <div class="whiteFont">环比: 1.01 <i class="el-icon-top red"></i></div>
        </div>
      </swiper-slide>
      <swiper-slide>
        <div class="whiteFont">总耗气</div>
            <div class="blueFont">22554.05L</div>
            <div class="whiteFont">环比: 0.06  <i class="el-icon-bottom regular"></i></div>
        </div>
      </swiper-slide> -->
    </swiper>
    <div class="swiper-button-prev" @click="prev"></div>
    <div class="swiper-button-next" @click="next"></div>
  </div>

</template>
<script>
  import 'swiper/css/swiper.css';
  import {
    Swiper,
    SwiperSlide,
    directive
  } from 'vue-awesome-swiper';
  export default {
    name: 'swipers',
    props: ["swiperlists"],
    components: {
      Swiper,
      SwiperSlide,
    },
    data() {
      return {
        swiperOption: {
          slidesPerView: 2,
          spaceBetween: 10,
          navigation: {
            prevEl: '.swiper-button-prev',
            nextEl: '.swiper-button-next'
          }
        },
        swiperlist: [{
            title: '总耗电',
            num: '0Kwh',
            comparison: '0.00',
            status: '1'
          },
          {
            title: '总耗水',
            num: '0L',
            comparison: '0.00',
            status: '2'
          },
          {
            title: '总耗油',
            num: '0Kwh',
            comparison: '0.00',
            status: '1'
          },
          {
            title: '总耗气',
            num: '0L',
            comparison: '0.00',
            status: '2'
          }
        ]
      }
    },
    watch: {
      swiperlists: function(val, oldVal) {
        this.addList = val;
        this.inits();
      }
    },
    mounted() {

    },
    methods: {
      inits() {
        let _this = this
        _this.swiperlist[0].num = _this.addList.ep_month_total_sum + '万Kwh';
        _this.swiperlist[0].comparison = _this.addList.ep_chain_ratio;
        // this.swiperlist = this.swiperlist;
      },
      prev() {
        this.$refs.hits.$swiper.slidePrev()
      },
      next() {}
    }
  }
</script>

<style lang="scss" scoped>
  .slider_box {
    button {
      outline: none
    }

    .regular {
      color: #00FF48;
    }

    .red {
      color: #FF2F00;
    }

    .blueclo {
      color: #52CEFE;
    }

    position: relative;

    .swiper-button-prev {
      position: absolute;
      color: white;
      left: -10px;
      background-image: none;
      font-size: 26px;
      top: 53px;
      transform: scale(0.6);
      height: 20px;
    }

    .swiper-button-next {
      position: absolute;
      color: white;
      right: -10px;
      background-image: none;
      font-size: 26px;
      top: 53px;
      transform: scale(0.6);
      height: 20px;
    }

    .nhfxTopItem {
      width: 100%;
      height: 100%;
      background: $bg;
      margin-left: $box-inner-gap;
      padding: 10px 0;

      div {
        height: 33%;
        // padding-top:8px;
        text-align: center;
      }

      .blueFont {
        font-size: $font-size-base;
        color: #52CEFE;
      }

      .whiteFont {
        font-size: $font-size-small;
        color: $light;
      }
    }
  }
</style>
