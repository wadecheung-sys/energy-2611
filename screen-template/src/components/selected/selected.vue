<template>
  <div class="changeSkins">
    <div class="changeSkin" @click="show = !show">
      <span>{{ activeLabel ? activeLabel : placeholder }}</span>
      <img class="changeSkinIcon" :style="{ transform: show ? 'rotate(180deg)' : 'rotate(0deg)' }"
           src="./assets/icon_down.png"
           alt="">
    </div>
    <div class="dropdown-menu" v-show="show">
      <div class="dropdownMenuItem"
           v-for="(item,index) in list" :key="index"
           :class="{highlight: active === item.value}"
           @click="changeTheme(item.value)">
        <div class="line"></div>
        <span>{{ item.name }}</span></div>
    </div>
  </div>
</template>

<script>
export default {
  name: "changeSkin",
  components: {},
  props: {
    list: {
      type: Array,
      default() {
        return [];
      }
    },
    placeholder: {
      type: String,
      default() {
        return '请选择';
      }
    },
    active: {
      type: [Number, String],
      default() {
        return 0;
      }
    },
  },
  data() {
    return {
      value: 0,
      show: false,
    }
  },
  computed: {
    activeLabel: function () {
      const selectedOption = this.list.find(option => option.value === this.active);
      return selectedOption ? selectedOption?.name : '';
    }
  },
  mounted() {
    document.addEventListener('click', this.handleOutsideClick);
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleOutsideClick);
  },
  beforeDestroy() {
    document.removeEventListener('click', this.handleOutsideClick);
  },
  watch: {
    show(newValue) {
      if (newValue) {
        this.$nextTick(() => {
          this.$el.querySelector('.dropdown-menu').classList.add('show');
        });
      } else {
        this.$el.querySelector('.dropdown-menu').classList.remove('show');
      }
    }
  },
  methods: {
    handleOutsideClick(e) {
      if (!this.$el.contains(e.target)) {
        this.show = false;
      }
    },
    changeTheme(theme) {
      this.$emit('update:active', theme)
      this.show = false;
    }
  },
}
</script>

<style lang="scss" scoped>
.changeSkins {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  flex-wrap: nowrap;
  flex-direction: column;
  align-content: flex-start;
  position: relative;
  height: 28px;
  width: 120px;
  z-index: 100;
  background: url("./assets/selectedbg.png") no-repeat;
  background-size: 100% 100%;

  .changeSkin {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: nowrap;
    flex-direction: row;
    align-content: flex-start;
    cursor: pointer;
    height: 40px;
    width: 100%;

    span {
      font-family: Alibaba PuHuiTi;
      font-weight: 500;
      font-size: 15px;
      color: #FFFFFF;
      margin-left: 20px;
    }
  }

  .dropdown-menu {
    opacity: 0;
    top: 40px;
    width: 100%;
    background: #0a4279;
    //border: 1px solid #02639D;
    position: absolute;
    cursor: pointer;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease-out, opacity 0.3s ease-out;

    &.show {
      max-height: 500px;
      opacity: 1;
    }

    .dropdownMenuItem {
      height: 30px;
      border-bottom: 1px solid rgba(0, 163, 218, 0.1);
      display: flex;
      justify-content: flex-start;
      align-items: center;
      flex-wrap: nowrap;
      flex-direction: row;
      align-content: flex-start;
      font-family: Alibaba PuHuiTi;
      font-weight: 500;
      font-size: 13px;
      color: #fff;

      .line {
        position: absolute;
        left: 5px;
        width: 3px;
        height: 15px;
        background: linear-gradient(to bottom, #6ef3ed, #31b7f1);
        border-radius: 2px;
      }

      span {
        margin-left: 20px;
      }

      &.highlight, &:hover {
        color: rgb(80, 186, 246);
      }
    }
  }
}

.changeSkinIcon {
  width: 32px;
  height: 25px;
  margin-right: 10px;
  transition: transform 0.3s ease-in-out;
}
</style>
