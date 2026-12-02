<template>
  <div id="app" :style="filterStyle">
    <router-view/>
  </div>
</template>

<script setup>

import {storeToRefs} from 'pinia'
import {useFilterStore} from '@/stores/filterStore'

const filterStore = useFilterStore()
const {filterStyle} = storeToRefs(filterStore)

</script>
<style lang="scss">

#app {
  position: fixed;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
}

@font-face {
  font-family: 'DingTalkJinBuTi';
  src: url('./fonts/DingTalkJinBuTi.ttf');
}


.hideScrollBar::-webkit-scrollbar {
  width: 0
}

.hideScrollBar {
  -ms-overflow-style: none;
  overflow: -moz-scrollbars-none;
}

.ml30 {
  margin-left: 30px;
}

.el-select-dropdown.is-multiple .el-select-dropdown__item.selected {
  background: none !important;
}

//火狐浏览器
.scrollBar {
  scrollbar-width: 'auto'; //只有 auto、thin、none
  scrollbar-color: #16abd5 rgba(#072a5a, 0); /* 第一个颜色为滚动条的颜色， 第二个颜色为滚动条轨道的颜色 */
}

//谷歌浏览器
.scrollBar::-webkit-scrollbar {
  width: 15px;
  height: 6px;
}

/*滚动条滑块*/
.scrollBar::-webkit-scrollbar-thumb { /*滚动条里面小方块*/
  //border-radius: 10px;
  box-shadow: inset 0 0 5px #375d91;
  background: #375d91;
}

/*滚动条轨道*/
.scrollBar::-webkit-scrollbar-track { /*滚动条里面轨道*/
  box-shadow: inset 0 0 5px #072a5a;
  //border-radius: 10px;
  background: #072a5a;
}

.el-scrollbar {
  background-color: #00429d;
  border: 1px solid #4472cb;

  .el-dropdown-menu {
    background: #05162f;
  }

  .el-dropdown-menu__item {
    color: #47c4ff;
    background: #05162f;
  }

  .el-dropdown-menu__item:hover {
    background-color: #4472cb;
  }

  .popper__arrow {
    border: 1px solid #4472cb !important;
  }

  .popper__arrow::after {
    border-top-color: #46bcff !important;
    border-bottom-color: #46bcff !important;
  }
}

/* 整个 tooltip 容器 */
.custom-tooltip {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  /* 浮窗主体框 */
  .tooltip-box {
    backdrop-filter: blur(15px);
    -webkit-backdrop-filter: blur(15px);
    background: linear-gradient(135deg, rgba(#031a37, 0.5) 0%, rgba(#031a37, 0.4) 100%);
    border-radius: 4px;
    padding: 10px;
    border: 1px solid rgba(50, 150, 250, 0.5);
  }

  /* 标题 */
  .tooltip-title {
    font-weight: bold;
    margin-bottom: 5px;
    color: rgba(255, 255, 255, 1);
  }

  /* 每项 */
  .tooltip-item {
    color: rgba(255, 255, 255, 0.9);
    margin: 4px 0;
    display: flex;
    align-items: center;
  }

  /* 小圆点 */
  .tooltip-dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 6px;
  }

  /* 数值高亮 */
  .tooltip-value {
    color: #00E5FF;
    margin-left: 4px;
  }
}

</style>
