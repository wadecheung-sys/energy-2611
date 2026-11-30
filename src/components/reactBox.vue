<template>
  <div class="main">
    <span></span>
    <span></span>
    <span></span>
    <span></span>
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: "reactBox",
  data() {
    return {

    };
  }
};
</script>
<style scoped lang="scss">
.main {
  position: relative;
  // width: 200px;
  height: 100px; // 宽高可以随意调整
  border: 1px solid rgba(6, 214, 204, 0.5);
  border-radius: 3px;
background-color: rgba(28, 39, 59, 0.4);
  span {
    position: absolute;
    padding: 8px;
    border-style: solid;
    border-color: rgba(123, 248, 250, 1);
    &:nth-child(1) {
      left: -8px;
      top: -8px;
      border-width: 2px 0 0 2px;
      border-top-left-radius: 4px;
    }
    &:nth-child(2) {
      right: -8px;
      top: -8px;
      border-width: 2px 2px 0 0;
      border-top-right-radius: 4px;
    }
    &:nth-child(3) {
      right: -8px;
      bottom: -8px;
      border-width: 0 2px 2px 0;
      border-bottom-right-radius: 4px;
    }
    &:nth-child(4) {
      left: -8px;
      bottom: -8px;
      border-width: 0 0 2px 2px;
      border-bottom-left-radius: 4px;
    }
  }
}
</style>
