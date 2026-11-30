<!--渐变框[四角有圆点]-->
<template>
  <div class="line_wrap">
    <div class="line_box">
      <div class="dot l_t_dot"></div>
      <div class="dot r_t_dot"></div>
      <div class="dot l_b_dot"></div>
      <div class="dot r_b_dot"></div>
      <slot></slot>
    </div>
  </div>
</template>

<script>
  export default{
    name:'gradualBackgroundBox',
    data(){
      return{

      }
    }
  }
</script>

<style scoped lang="scss">
  .line_wrap{
    border: 1px solid;
    border-image:linear-gradient(0deg, rgba(51,116,246,0.5), rgba(123,248,250,0.5)) 10 10;
    background:linear-gradient(0deg,rgba(51,116,246,0.5) 0%,rgba(123,248,250,0.5) 100%);
    .line_box{
      background:rgba(21,30,49,0.8);
      width: 100%;
      height: 100%;
      position: relative;
      padding-top: 1px;
      /*margin:3px 3px 20px;*/
      .dot{
        width: 6px;
        height: 6px;
        background: linear-gradient(180deg,$positive-fa, $positive);
        position: absolute;
        border-radius: 50%;
      }
      .l_t_dot{
        left: -3px;
        top:-3px;
      }
      .r_t_dot{
        right: -3px;
        top:-3px;
      }
      .l_b_dot{
        left: -3px;
        bottom:-3px;
      }
      .r_b_dot{
        right: -3px;
        bottom:-3px;
      }
      div{
        width: 95%;
        padding: 1px;
      }
    }

  }

</style>
