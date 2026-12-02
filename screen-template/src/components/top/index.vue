<template>
  <div class="pageTop wow fadeInDown">
    <!--    流光-->
    <liuguang></liuguang>
    <!--    飘带-->
    <piaodai></piaodai>
    <!--    装饰-->
    <zhuangshi></zhuangshi>
    <div class="left">
      <div class="period-switch">
        <span class="period-cap">统计周期</span>
        <button v-for="p in periodLabels" :key="p.value" type="button"
                class="period-btn" :class="{ active: period === p.value }"
                @click="pick(p.value)">{{ p.label }}</button>
        <span class="period-name">{{ periodMeta }}</span>
      </div>
    </div>
    <div class="title">
      <span :data-text="name">{{ name }}</span>
    </div>
    <div class="right">
      <div class="rightDate">
        <span class="time-text">{{ dateTime }}</span>
        <button type="button" class="backend-btn" @click="goBackend">
          <span class="backend-icon">▣</span><span>进入后台</span>
        </button>
        <fullscreen></fullscreen>
      </div>
      <div v-if="hint" class="backend-hint">{{ hint }}</div>
    </div>
  </div>
</template>

<script>
import liuguang from "./liuguang/index.vue";
import piaodai from "./piaodai/index.vue";
import zhuangshi from "./zhuangshi/index.vue";
import fullscreen from "./fullscreen/index.vue";
import { screenState, setPeriod, PERIOD_LABELS } from "@/data/energy.js";

export default {
  name: "PageTop",

  components: {
    liuguang,
    piaodai,
    zhuangshi,
    fullscreen,
  },

  props: {
    name: {
      type: String,
      default: "",
    },
  },

  data() {
    return {
      dateTime: "",
      timer: null,
      hint: "",
      hintTimer: null,
      periodLabels: PERIOD_LABELS,
    };
  },

  computed: {
    period() {
      return screenState.period;
    },
    periodMeta() {
      const hit = PERIOD_LABELS.find(p => p.value === screenState.period);
      return hit ? hit.name : "";
    },
  },

  methods: {
    pick(p) {
      setPeriod(p);
    },
    // 大屏嵌入后台系统时，通知父页面跳到业务首页；独立打开时给出降级提示
    goBackend() {
      const admin = new URLSearchParams(window.location.search).get("admin");
      if (window.parent !== window) {
        window.parent.postMessage({ type: "energy:enter-backend" }, "*");
        return;
      }
      if (admin) {
        window.location.href = admin;
        return;
      }
      this.hint = "请在系统内打开大屏后使用「进入后台」";
      clearTimeout(this.hintTimer);
      this.hintTimer = setTimeout(() => { this.hint = ""; }, 2800);
    },
    updateTime() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, "0");
      const d = String(now.getDate()).padStart(2, "0");
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const ss = String(now.getSeconds()).padStart(2, "0");
      this.dateTime = `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
    },
  },

  mounted() {
    this.updateTime();
    this.timer = setInterval(this.updateTime, 1000);
  },

  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    clearTimeout(this.hintTimer);
  },
};
</script>

<style lang="scss" scoped>
.pageTop {
  width: 100%;
  background: url("./assets/topbg.png") center top no-repeat;
  background-size: 100% 100%;
  height: 300px;
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-wrap: nowrap;
  flex-direction: row;
  align-content: flex-start;
  position: fixed;
  top: 0px;
  z-index: 12;
  pointer-events: none;

  .left {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    flex-wrap: nowrap;
    flex-direction: row;
    align-content: flex-start;
    width: 300px;
    height: 24px;
    position: absolute;
    left: 0;
    top: 20px;
    pointer-events: initial;
  }

  .period-switch {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: 26px;
    padding: 5px 10px;
    background: linear-gradient(90deg, rgba(8, 42, 82, .88), rgba(8, 42, 82, .35));
    border: 1px solid rgba(72, 165, 235, .55);
    border-left: 3px solid #3fb9f5;
    box-shadow: inset 0 0 12px rgba(24, 110, 190, .35);
  }
  .period-cap {
    font-size: 12px;
    color: #8fc8ec;
    letter-spacing: 1px;
    white-space: nowrap;
  }
  .period-name {
    font-size: 11px;
    color: #6fb4dd;
    letter-spacing: 1px;
    white-space: nowrap;
    padding-left: 4px;
    border-left: 1px solid rgba(72, 165, 235, .4);
  }
  .period-btn {
    min-width: 34px;
    padding: 3px 9px;
    font-family: DingTalkJinBuTi, sans-serif;
    font-size: 14px;
    color: #a8d8f5;
    background: rgba(11, 48, 92, .75);
    border: 1px solid rgba(72, 165, 235, .45);
    cursor: pointer;
    transition: all .18s ease;
    &:hover { color: #fff; border-color: #5fd0ff; }
    &.active {
      color: #fff;
      background: linear-gradient(180deg, #1a86d8, #0d5aa8);
      border-color: #67d6ff;
      box-shadow: 0 0 12px rgba(64, 190, 255, .65), inset 0 0 8px rgba(255, 255, 255, .18);
      text-shadow: 0 0 8px rgba(255, 255, 255, .6);
    }
  }

  .right {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    flex-wrap: nowrap;
    flex-direction: row;
    align-content: flex-start;
    width: 300px;
    height: 24px;
    position: absolute;
    right: 0;
  }

  .backend-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-left: 10px;
    padding: 4px 12px;
    font-family: DingTalkJinBuTi, sans-serif;
    font-size: 14px;
    letter-spacing: 1px;
    color: #e6f8ff;
    white-space: nowrap;
    background: linear-gradient(90deg, rgba(12, 62, 118, .9), rgba(10, 45, 88, .75));
    border: 1px solid rgba(90, 190, 245, .65);
    border-radius: 3px;
    cursor: pointer;
    transition: all .18s ease;
    &:hover {
      color: #fff;
      border-color: #67d6ff;
      box-shadow: 0 0 12px rgba(64, 190, 255, .55);
    }
    .backend-icon { font-size: 13px; color: #5fd0ff; }
  }

  .backend-hint {
    position: absolute;
    top: 34px;
    right: 0;
    padding: 6px 12px;
    font-size: 12px;
    color: #cdeeff;
    white-space: nowrap;
    background: rgba(6, 30, 58, .92);
    border: 1px solid rgba(90, 190, 245, .55);
    box-shadow: 0 4px 16px rgba(0, 0, 0, .45);
    pointer-events: none;
  }

  .title {
    position: relative;
    width: 60%;
    height: 100%;
    display: flex;
    flex-shrink: 0;
    z-index: 111;
    justify-content: center;
    align-items: flex-start;
    flex-wrap: nowrap;
    flex-direction: row;
    align-content: flex-start;

    span {
      font-size: 40px;
      font-family: DingTalkJinBuTi;
      font-weight: 400;
      color: #ffffff;
      text-shadow: 0 0 18px #0297fa;
      margin-top: 15px;
      pointer-events: initial;
    }
  }
}

.topBg {
  width: 100%;
  height: 80px;
  position: absolute;
  top: 0;
  z-index: -10;
}

.time-text {
  font-size: 14px;
  color: #fff;
  font-family: DingTalkJinBuTi;
}

.rightDate {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: nowrap;
  flex-direction: row;
  align-content: flex-start;
  pointer-events: initial;
  margin-top: 90px;
}
</style>
