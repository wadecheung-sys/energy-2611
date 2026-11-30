<template>
  <div class="empty-warp">
      <img :src="imgUrl" class="empty-img"></img>
      <span class="empty-text">{{emptyText}}</span>
  </div>
</template>

<script>
  import emptyChartIcon from '@/assets/images/common/chart_empty.png'

  export default {
    name: 'emptyPage',
    props:{
      emptyText:{
        value:String,
        default(){
          return '数据为空哦';
        }
      },
      imgUrl:{
        value:String,
        default(){
          return emptyChartIcon;
        }
      }
    },
    data () {
      return {
        emptyImg:emptyChartIcon,
      }
    },
    methods: {
    }
  }
</script>
<style scoped lang="scss">
.empty-warp{
  line-height: normal;

  .empty-text{
    color: #ddd;
    line-height: 20px;
  }
}

</style>
