<template>
    <div class="timeline-wrap">
      <ul>
        <li class="timeline-item" v-for="item,$index in records">
          <div class="tail" v-show="($index+1) !== records.length"></div>

          <div class="icon-node">
            <img :src="timelineIcon" alt="">
          </div>

          <div class="item-content">
            <div class="item-content-head">
              {{item.user_name}}{{item.status ? `（${item.status}）` : '&nbsp;&nbsp;&nbsp;&nbsp;'}}  {{item.record_time}}
            </div>
            <div class="item-content-body">
              {{item.content}}
            </div>
          </div>
        </li>

      </ul>
    </div>
</template>
<script>
  import { getSession } from '@/utils/tools'
  import timelineIcon from '@/assets/images/device/timeline_icon.png'

  export default {
    name: 'timeLine',
    components: {},
    props: ['data'],
    data () {
      return {
        loadLock: false,
        pid: getSession("projectId"),
        timelineIcon:timelineIcon,
        records:[],
      }
    },
    watch: {
      'data': function (newVal, oldVal) {
        this.records = newVal;
      },

    },
    created () {
      this.records = this.data;
    },
    mounted () {
    },
    methods: {
      getInfo(){

      },
    }
  }
</script>
<style scoped lang="scss">
    .timeline-wrap {
        width: 100%;
        padding: 20px;

      ul{
        padding: 0;
      }

      .timeline-item{
        position: relative;
        min-height: 58px;
        color: $textColor;

        .tail{
          position: absolute;
          left: 0;
          border-left: 2px dotted $positive;
          height: 100%;
        }

        .icon-node{
          position: absolute;
          top: -1px;
          left: -20px;
          height: 40px;
          width: 40px;
          background-color: $light;
        }

        .item-content{
          padding-left: 30px;

          .item-content-body{
            margin: 5px 0 7px;
            line-height: 1.5;
          }
        }
      }

    }
</style>
