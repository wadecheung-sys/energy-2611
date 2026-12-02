<template>
  <div class="tableBodyMain">
    <vue-seamless-scroll
        class="tableBody"
        :data="list"
        direction="top"
        :step="0.35"
        :distance="20"
        :hover="true"
        :openWatch="true"
    >
      <div
          v-for="(item, index) in list"
          :key="index"
          class="listItem"
      >
        <div class="leftContent">
          <Icon :level-type="item.levelType" />
          <div class="textContent">
            <span class="alert-level">{{ item.level }}</span>
            <span
                class="alert-content"
                :title="item.content"
            >
              {{ item.content }}
            </span>
            <span class="date">{{ item.date }}</span>
          </div>
        </div>

        <div class="rightContent">
          <span
              class="alert-tag"
              :class="getAlertClass(item.levelType)"
          >
            {{ item.levelType }}
          </span>
        </div>
      </div>
    </vue-seamless-scroll>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Icon from "./icon.vue"
import { STATIC } from '@/data/energy.js'

// 数据源：能耗预警事件（超标设备与用能异常）
const list = ref([])
const timer = ref(null)
const generateAlertData = () => { list.value = STATIC.ALERT_EVENTS.slice() }

// 样式匹配
const getAlertClass = (level) => {
  switch (level) {
    case "超标预警": return "urgent-alert"
    case "用能异常": return "warning-alert"
    case "发电异常": return "warning-alert"
    case "设备异常": return "info-alert"
    case "指标提醒": return "success-alert"
    case "能耗波动": return "info-alert"
    default: return ""
  }
}

// 生命周期
onMounted(() => {
  generateAlertData()
  // 30秒刷新一次
  timer.value = setInterval(() => {
    generateAlertData()
  }, 30000)
})

onBeforeUnmount(() => {
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
})
</script>

<style lang="scss" scoped>
.tableBodyMain {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.tableBody {
  width: 100%;
  position: relative;
  height: calc(100% - 10px);
}

.listItem {
  width: calc(100% - 20px);
  margin-left: 10px;
  height: 90px;
  margin-bottom: 10px;
  background: url("./assets/itembg.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 18px;
  box-sizing: border-box;
}

.leftContent {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding-top: 5px;
  flex: 1;
  min-width: 0;
}

.textContent {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  min-width: 0;

  .alert-level {
    font-size: 13px;
    font-weight: 700;
    color: #eaf6ff;
    line-height: 1.4;
    letter-spacing: 0.4px;
  }

  .alert-content {
    font-size: 14px;
    color: #d9ecff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 520px;
    line-height: 1.5;
  }

  .date {
    font-size: 12px;
    color: rgba(137, 183, 230, 0.85);
    margin-top: 2px;
    white-space: nowrap;
  }
}

.rightContent {
  display: flex;
  align-items: center;
  gap: 10px;
}

.alert-tag {
  padding: 5px 14px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  letter-spacing: 0.5px;

  /* 火险预警 - 红色 */
  &.urgent-alert {
    background: rgba(255, 77, 79, 0.12);
    color: #ff4d4f;
    border: 1px solid rgba(255, 77, 79, 0.45);
    box-shadow: 0 0 10px rgba(255, 77, 79, 0.25);
    animation: urgentBlink 2s infinite;
  }

  /* 虫害预警 / 气象波动 - 黄色 */
  &.warning-alert {
    background: rgba(250, 173, 20, 0.12);
    color: #faad14;
    border: 1px solid rgba(250, 173, 20, 0.45);
    box-shadow: 0 0 8px rgba(250, 173, 20, 0.18);
  }

  /* 设备异常 - 蓝色 */
  &.info-alert {
    background: rgba(24, 144, 255, 0.12);
    color: #1890ff;
    border: 1px solid rgba(24, 144, 255, 0.45);
    box-shadow: 0 0 8px rgba(24, 144, 255, 0.18);
  }

  /* 修复完成 - 绿色 */
  &.success-alert {
    background: rgba(82, 196, 26, 0.12);
    color: #52c41a;
    border: 1px solid rgba(82, 196, 26, 0.45);
    box-shadow: 0 0 8px rgba(82, 196, 26, 0.18);
  }
}

@keyframes urgentBlink {
  0%,
  50% {
    opacity: 1;
    box-shadow: 0 0 12px rgba(255, 77, 79, 0.45);
  }
  51%,
  100% {
    opacity: 0.65;
    box-shadow: 0 0 6px rgba(255, 77, 79, 0.18);
  }
}
</style>