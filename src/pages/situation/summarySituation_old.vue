<template>
  <div class="summary-situation-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">

    <total-situation v-if="curSituVal === 'total'"></total-situation>
    <!-- <operation-situation v-if="curSituVal === 'operation'"></operation-situation> -->
    <manage-situation v-if="curSituVal === 'manage'"></manage-situation>

    <div class="situation-bar">
      <div class="test" v-if="disabled">
        <span class="bot"></span>
        <ul class="bar-items">
          <li v-for="item in items"  :class="{'active':curSituVal==item.val}" @click="changeItem(item)">{{item.name}}
            <div class="dot">●</div>
          </li>
        </ul>
      </div>
      <span class="situation-bar-content" @click="disabled = !disabled">
          <i class="iconfont">&#xeb83;</i>
        <div class="dot">●</div>
        </span>

    </div>
  </div>
</template>
<script>
  import { getSession } from '@/utils/tools';
  import totalSituation from '@/pages/situation/totalSituation';
  import operationSituation from '@/pages/situation/operationSituation';
  import manageSituation from '@/pages/situation/manageSituation';
  import operation from '@/assets/images/newMenu/zu306.png';
  import total from '@/assets/images/newMenu/zu306.png';
  import manage from '@/assets/images/newMenu/zu306.png';
  export default {
    name: 'summarySituation',
    components: {totalSituation,operationSituation,manageSituation},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        disabled: true,
        curSituVal:'total',
        items: [
          // {name: '能耗趋势', path: '/operationSituation', val: 'operation'},
          {name: '总体趋势', path: '/totalSituation', val: 'total'},
          {name: '单位趋势', path: '/manageSituation', val: 'manage'},
//          {name: '服务态势', path: '', val: 'service'},
//          {name: '办公态势', path: '', val: 'office'}
        ],
        operation: operation,
        totals: total,
        manage: manage,
      }
    },

    mounted () {
      // if(this.$route.query.type){
      //   this.curSituVal = this.$route.query.type;
      // }
    },
    methods: {
      changeItem(cur){
        // this.$root.URL
        // if(!this.$route.query.type){
          this.curSituVal = cur.val;
        // }
        this.$addStorageEvent(2,"bgType", cur.val);
          // localStorage.setItem("bgType", cur.val);
        // if(cur.val == 'operation'){
        //    this.$root.URL = this.operation;
        // }else if(cur.val == 'total'){
        //   this.$root.URL = this.totals;
        // }else if(cur.val == 'manage'){
        //   this.$root.URL = this.manage;
        // }
        // let _path = this.$route.path;
        // this.$router.push({
        //   path: _path,
        //   query: {
        //     type: cur.val,
        //   }
        // });

      },
    }
  };
</script>
<style scoped lang="scss">
  ul {
    padding: 0;
    margin: 0;
  }

  .summary-situation-wrap {
    width: 100%;
    height: 100%;

    .condition-warp {
      width: 100%;
    }
    .situation-bar {
      position: fixed;
      bottom: -50px;
      left: 0;
      right: 0;
      margin: 0 auto;
      text-align: center;
      z-index: 9;
      color: $light;
      width: 500px;

      .test {
        //width: 430px;
        width: 260px;
        padding: 15px 0 6px;
        position: relative;
        left: 0;
        right: 0;
        top: -20px;
        margin: 0 auto;
        background-color: $stable;
        box-shadow: 0 0 5px $menu-active;
        border-radius: 4px;
        cursor: pointer;

        span {
          width: 0;
          height: 0;
          font-size: 0;
          overflow: hidden;
          position: absolute;
          &.bot {
            border-width: 10px;
            border-style: solid dashed dashed;
            border-color: $stable transparent transparent;
            left: 0;
            right: 0;
            margin: 0 auto;
            bottom: -20px;
          }
        }

        .bar-items {
          li {
            display: inline-block;
            margin: 0 12.5px;
            font-size: $font-size-small;
            cursor: pointer;
            &:hover {
              color: $positive-fa;
            }

            .dot {
              width: 8px;
              height: 8px;
              color: rgba(0, 0, 0, 0);
              margin: 0 auto;
            }
            &.active{
              color: $positive-fa;
              .dot {
                color: $positive-fa;
              }
            }
          }

        }
      }

      .situation-bar-content {
        display: inline-block;
        width: 100px;
        height: 100px;
        border-radius: 50%;
        border: 2px solid $positive-fa;
        cursor: pointer;

        .iconfont {
          font-size: $font-size-larger;
          position: relative;
          top: 7px;
        }
        .dot {
          width: 8px;
          height: 8px;
          color: $positive-fa;
          margin: 0 auto;
        }
      }
    }
  }
</style>
