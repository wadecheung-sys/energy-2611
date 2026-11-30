<template>
  <div class="parking-index-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <ul>
        <li class="page-switch" @click="changeType(item)" :class="{'active':item.checked}" v-for="item in type">{{item.name}}</li>
      </ul>
    </div>
    <div class="box-warp">
      <parking-map v-if="curType === 'map'"></parking-map>
      <parking-List v-if="curType === 'statistics'"></parking-List>
    </div>
  </div>
</template>
<script>
  import {getSession} from '@/utils/tools'
  import parkingMap from '@/pages/parking/parkingMap'
  import parkingList from '@/pages/parking/parkingList'

  export default {
    name: 'parkingIndex',
    components: {
      parkingMap,
      parkingList
    },
    data() {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        curType:'map',
        type:[
          {name:'平面图',checked:true,type:'map'},
          {name:'进出统计',checked:false,type:'statistics'},
        ]
      }
    },


    mounted() {
    },
    methods: {
      changeType:function (e) {
        this.type.forEach(function (item,i) {
          item.checked = false;
        })
        this.curType = e.type;
        e.checked = !e.checked;
      }
    }
  }
</script>
<style scoped lang="scss">
  .parking-index-wrap {
    width: 100%;
    padding-right: $box-inner-gap;
    .condition-warp {
      width: 100%;
      background-color: $stable;
      ul{
        padding: $box-inner-gap;
      }

      .page-switch {
        display: inline-block;
        padding: 10px 20px;
        color: $light;
        border-radius: 4px;
        cursor: pointer;
        background-color: $bg;
        margin: 0 3px;

        &.active{
          background-color: $positive;
        }
      }
    }

    .box-warp{
      margin-top: $box-outer-gap;
    }
  }
</style>
