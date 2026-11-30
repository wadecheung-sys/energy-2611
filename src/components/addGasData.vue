<template>
  <div class="BoxWrap">
     <div class="contentModel">
        <p class="title">新增油数据使用</p>
        <div style="padding-bottom: 15px;">
          <div class="contWarp spanwarp">
            <span class="span1">气表名称</span>
            <span>燃气用量</span>
            <span>时间</span>
          </div>
          <div class="contWarp">
            <span>运营保障部</span>
            <span><input type="text"></span>
            <span><input type="text"></span>
          </div>
          <div class="contWarp">
            <span>运营保障部</span>
            <span><input type="text"></span>
            <span><input type="text"></span>
          </div>
          <div class="contWarp">
            <span>运营保障部</span>
            <span><input type="text"></span>
            <span><input type="text"></span>
          </div>
          <div class="contWarp">
            <span>运营保障部</span>
            <span><input type="text"></span>
            <span><input type="text"></span>
          </div>
          <div class="contWarp">
            <span>运营保障部</span>
            <span><input type="text"></span>
            <span><input type="text"></span>
          </div>
        </div>
        <p class="btnpad">
          <el-button type="text" class="quit" @click="cancel">取消</el-button>
          <el-button type="info" class="quedin" @click="preservation">保存</el-button>
        </p>
     </div>
  </div>
</template>
<script>
  export default{
    name:'addGasData',
    data(){
      return{

      }
    },
    mounted() {

    },
    methods: {
      cancel() {
        this.$parent.cancel();
      },
      preservation() {
        this.$parent.preservation();
      }
    },
  }
</script>
<style lang="scss" scoped>
  .BoxWrap{
    width: 100%;height: 100%;background: rgba(0,0,0,.3);position: fixed;left: 0;top: 0;
    .contentModel{
      width: 456px;
      // height: 402px;
      background: #FFFFFF;
      position: absolute;
      left: 50%;
      top: 50%;
      color: #333333;
      transform: translate(-50%,-50%);
      z-index: 99999;
      .title{font-size: 16px;margin: 0;padding: 13px 0;border-bottom: 1px solid #E5E5E5;text-indent: 20px;}
      .contWarp{
        padding: 0 46px 0 40px;margin-top: 10px;
          span{
            &:nth-child(1){margin-right: 5px;}
          }
       input{width: 136px;height: 33px;line-height: 33px;margin-right: 5px;border:1px solid #E5E5E5;padding: 0 5px;}
      }
      .spanwarp{
        padding: 10px 46px 10px 40px;
        span{width: 126px;display: inline-block;text-align: center;margin-right: 5px;font-size: 16px;font-weight: 600;}
        .span1{width: 65px;}
      }
      .btnpad{
        padding: 10px 64px;
        text-align: right;
        border-top: 1px solid #E5E5E5;
        margin: 0;
        .quit{color: #999999;}
        .quedin{background-color:#555E7F;}
      }
    }
  }
</style>
