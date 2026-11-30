<template>
  <div class="chartNum" ref="chartNum">
    <div class="box-item" v-show="show" :style="{ 'font-size': normalNumSize, top: normalTop, }">
      <li v-for="(item, index) in orderNum" :key="index" :class="{ 'number-item': !isNaN(item), 'mark-item': isNaN(item) }" :style="{ height: '40px', width: '20px', }">
        <span v-if="!isNaN(item)" :style="{ width: normalWidth }">
          <i ref="numberItem">0123456789</i>
        </span>
        <span class="symbol" v-else :style="{ 'font-size': normalNumSize, position: 'absolute', top: item == '-' ? '-15px' : '', }">
          {{ item }}
        </span>
      </li>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      orderNum: [0],
      show: true,
    };
  },
  props: ["num", "normalNumSize", "normalWidth", "normalTop", "fixedLength"],
  mounted() {
    requestAnimationFrame(() => {
      this.show = true;
      this.setNumberTransform();
    }, 100);
  },
  computed: {
    num2: function () {
      return this.num;
    },
  },
  watch: {
    num: {
      immediate: true,
      handler: function (v) {
        if (v !== null && typeof v !== "undefined") {
          if (typeof v === "number") {
            v = v.toString();
          }
          if (v.length > 0) {
            this.orderNum = v.split("");
          } else {
            this.orderNum = [0];
          }
          if (this.fixedLength) {
            this.show = true;
            setTimeout(() => {
              this.setNumberTransform();
            });
          } else {
            setTimeout(() => {
              this.show = true;
              this.setNumberTransform();
            }, 100);
          }
        }
      },
    },
  },
  methods: {
    // 设置文字滚动
    setNumberTransform() {
      const numberItems = this.$refs.numberItem; // 拿到数字的ref，计算元素数量
      const numberArr = this.orderNum.filter((item) => !isNaN(item));
      console.log("0000", numberItems);
      console.log("11111", numberArr);
      // 结合CSS 对数字字符进行滚动,显示订单数量
      for (let index = 0; index < numberItems.length; index++) {
        const elem = numberItems[index];
        setTimeout(() => {
          console.log(elem);
          elem.style.transform = `translate(-50%, -${numberArr[index] * 10}%)`;
        }, 500);
      }
      // this.$refs.chartNum.style.marginRight = "10px";
    },
  },
};
</script>
<style scoped lang="scss">
.chartNum {
  display: flex;
  align-items: center;
  /*justify-content: center;*/
  width: 70%;
}

/*订单总量滚动数字设置*/
.box-item {
  position: relative;
  top: 0;
  left: 0;
  width: 100%;
  font-size: 24px;
  text-align: center;
  list-style: none;
  color: #0eede7;
  writing-mode: vertical-lr;
  text-orientation: upright;
  /*文字禁止编辑*/
  -moz-user-select: none;
  /*火狐*/
  -webkit-user-select: none;
  /*webkit浏览器*/
  -ms-user-select: none;
  /*IE10*/
  -khtml-user-select: none;
  /*早期浏览器*/
  user-select: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}

/* 默认逗号设置 */
.mark-item {
  width: 10px;
  height: 100px;
  line-height: 10px;
  font-size: 48px;
  left: 3px;
  position: relative;

  &>span {
    font-size: 60px;
    width: 100%;
    bottom: 0;
    writing-mode: vertical-rl;
    text-orientation: upright;
  }
}

/*滚动数字设置*/
.number-item {
  height: 80px;
  list-style: none;
  margin-right: 5px;
  border-radius: 4px;

  &>span {
    position: relative;
    display: inline-block;
    width: 100%;
    height: 100%;
    writing-mode: vertical-rl;
    text-orientation: upright;
    overflow: hidden;

    &>i {
      font-style: normal;
      position: absolute;
      top: 0px;
      left: 50%;
      transform: translate(-50%, 0);
      transition: transform 1s ease-in-out;
      letter-spacing: 10px;
      background-image: linear-gradient(to right, rgb(240, 207, 184), rgb(247, 174, 4));
      color: transparent;
      -webkit-background-clip: text;
      font-family: "YouSheBiaoTiHei";
      letter-spacing: 1px;
      font-size: 28px;
      font-weight: bold;
    }
  }
}

.number-item:last-child {
  margin-right: 0;
}

.symbol {
  font-weight: bolder;
}
</style>
