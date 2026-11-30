<!--四角边框-->
<template>
  <div class="BoxWrap">
    <div class="horn">
      <div class="horn-div lt"></div>
      <div class="horn-div rt"></div>
      <div class="horn-div rb"></div>
      <div class="horn-div lb"></div>
      <slot></slot>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'angleBox',
    data () {
      return {};
    }
  };
</script>

<style scoped lang="scss">
  .BoxWrap{
    width: 100%;
    height: 100%;
    margin-top: 3px;
    margin-left: 3px;
    position: relative;
    .horn{
      position: absolute;
      width: 100%;
      height: 100%;
      border:1px solid #00d3e7;

      &>.horn-div{
        width: 10px;
        height: 10px;
        position:absolute;
      }
       .lt{
        border-top: 3px solid #00d3e7;
        border-left: 3px solid #00d3e7;
        left: -3px;
        top: -3px;
      }
      .rt{
        border-top: 3px solid #00d3e7;
        border-right: 3px solid #00d3e7;
        right: -3px;
        top: -3px;
      }
      .rb{
        border-bottom:3px solid #00d3e7;
        border-right: 3px solid #00d3e7;
        right: -3px;
        bottom: -3px;
      }
      .lb{
        border-bottom:3px solid #00d3e7;
        border-left: 3px solid #00d3e7;
        left: -3px;
        bottom: -3px;
      }

    }
  }

</style>
