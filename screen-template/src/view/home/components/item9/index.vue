<template>
  <div class="device-scroll-table">
    <!-- 固定表头 -->
    <div class="tableHead">
      <div class="tableHeads">
        <div class="tableHeadItem" :style="{ flex: colFlex.forest }">设备</div>
        <div class="tableHeadItem" :style="{ flex: colFlex.area }">折标能耗</div>
        <div class="tableHeadItem" :style="{ flex: colFlex.rate }">占比</div>
        <div class="tableHeadItem" :style="{ flex: colFlex.fire }">单位能耗</div>
        <div class="tableHeadItem" :style="{ flex: colFlex.pest }">指标值</div>
        <div class="tableHeadItem" :style="{ flex: colFlex.carbon }">超标率</div>
        <div class="tableHeadItem" :style="{ flex: colFlex.status }">状态</div>
      </div>
    </div>

    <!-- 可滚动主体 + 鼠标悬停事件 -->
    <div
        class="tableBody"
        ref="tableWrap"
        @mouseenter="pauseScroll"
        @mouseleave="resumeScroll"
    >
      <div class="tableRow" v-for="(item, index) in deviceList" :key="index">
        <div class="tableRowItem" :style="{ flex: colFlex.forest }">{{ item.forest }}</div>
        <div class="tableRowItem" :style="{ flex: colFlex.area }">{{ item.area }}</div>
        <div class="tableRowItem" :style="{ flex: colFlex.rate }">{{ item.rate }}</div>
        <div class="tableRowItem" :style="{ flex: colFlex.fire }">{{ item.fireLevel }}</div>
        <div class="tableRowItem" :style="{ flex: colFlex.pest }">{{ item.pestRate }}</div>
        <div class="tableRowItem" :style="{ flex: colFlex.carbon }">{{ item.carbon }}</div>
        <div class="tableRowItem" :style="{ flex: colFlex.status }">
          <span class="status-tag" :class="getTagClass(item.status)">
            {{ item.status }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { STATIC } from '@/data/energy.js'

// flex 比例配置
const colFlex = reactive({
  forest: 2.5,
  area: 1.8,
  rate: 1.8,
  fire: 2.0,
  pest: 2.0,
  carbon: 1.8,
  status: 2.0
})

const deviceList = ref([])
const scrollTimer = ref(null)
const scrollDir = ref(1)
const isScrollPaused = ref(false)
const tableWrap = ref(null)

// 状态标签class匹配
const getTagClass = (status) => {
  if (status === '正常') return 'tag-green'
  if (status === '关注') return 'tag-yellow'
  if (status === '预警') return 'tag-red'
  return 'tag-blue'
}

// 数据源：重点设备能耗明细（取自真实超标设备）
const generateForestList = () => {
  deviceList.value = STATIC.DEVICE_TABLE.map(r => ({
    forest: r.device,
    area: r.energy,
    rate: r.ratio,
    fireLevel: r.unit,
    pestRate: r.target,
    carbon: r.exceed,
    status: r.status
  }))
}

// 自动滚动
const startAutoScroll = () => {
  const wrap = tableWrap.value
  if (!wrap) return

  if (scrollTimer.value) clearInterval(scrollTimer.value)

  scrollTimer.value = setInterval(() => {
    if (window.innerWidth <= 1366 || isScrollPaused.value) return

    wrap.scrollTop += scrollDir.value * 1
    if (wrap.scrollTop + wrap.clientHeight >= wrap.scrollHeight - 2) {
      scrollDir.value = -1
    }
    if (wrap.scrollTop <= 0) {
      scrollDir.value = 1
    }
  }, 80)
}

// 暂停滚动
const pauseScroll = () => {
  isScrollPaused.value = true
}

// 恢复滚动
const resumeScroll = () => {
  isScrollPaused.value = false
}

// 生命周期
onMounted(() => {
  generateForestList()
  startAutoScroll()
})

onBeforeUnmount(() => {
  if (scrollTimer.value) {
    clearInterval(scrollTimer.value)
    scrollTimer.value = null
  }
})
</script>

<style lang="scss" scoped>
.device-scroll-table {
  width: calc(100% - 20px);
  position: relative;
  height: calc(100% - 10px);
  font-family: PingFang SC, PingFang SC;
}

/* 固定表头 */
.tableHead {
  width: 100%;
  height: 38px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(0deg, #007a7a 0%, rgba(0, 80, 137, 0.55) 0%, #004c83 100%);
  border-radius: 1px;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(0deg, rgba(0, 178, 255, 1), rgba(0, 133, 255, 0)) 1 1;

  .tableHeads {
    display: flex;
    height: 30px;
    width: 100%;
    align-items: center;
  }

  .tableHeadItem {
    display: flex;
    justify-content: center;
    align-items: center;
    font-weight: bold;
    font-size: 14px;
    color: #fff;
  }
}

/* 滚动区域 */
.tableBody {
  position: relative;
  height: calc(100% - 38px);
  overflow-y: auto;
  overflow-x: hidden;
  margin-top: 6px;
  cursor: default;

  /* 滚动条美化 */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 178, 255, 0.4);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(0, 40, 80, 0.3);
  }
}

/* 表格行 */
.tableRow {
  height: 40px;
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  border-bottom: 1px solid #064795;
  border-top: 1px solid #064795;
  background: rgba(2, 48, 64, 0.1);
  margin-bottom: 6px;
  transition: background 0.2s;

  &:hover {
    background: linear-gradient(0deg, #007a7a 0%, rgba(0, 80, 137, 0.55) 0%, #004c83 100%);
    border-radius: 1px;
    border: 1px solid;
    border-image: linear-gradient(0deg, rgba(0, 178, 255, 1), rgba(0, 133, 255, 0)) 1 1;
  }
}

.tableRowItem {
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 0;
  color: #fff;
  font-weight: 400;
  font-size: 14px;
  text-align: center;
}

/* 半透明状态标签样式 */
.status-tag {
  padding: 3px 10px;
  border-radius: 15px;
  font-size: 13px;
  font-weight: 500;
  border-width: 1px;
  border-style: solid;
}

/* 绿色-正常 */
.tag-green {
  background: rgba(0, 178, 255, 0.15);
  color: #00b2ff;
  border-color: rgba(0, 178, 255, 0.4);
}

/* 黄色-关注 */
.tag-yellow {
  background: rgba(250, 173, 20, 0.15);
  color: #faad14;
  border-color: rgba(250, 173, 20, 0.4);
}

/* 红色-预警 */
.tag-red {
  background: rgba(255, 77, 79, 0.15);
  color: #ff4d4f;
  border-color: rgba(255, 77, 79, 0.4);
}

/* 蓝色-其他 */
.tag-blue {
  background: rgba(24, 144, 255, 0.15);
  color: #1890ff;
  border-color: rgba(24, 144, 255, 0.4);
}
</style>