<template>
  <div class="model-wrap" v-loading="loadLock"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="condition-warp">
      <el-form :inline="true" :model="formInline">
        <el-form-item label="配电室：">
          <el-select v-model="formInline.roomId" placeholder="请选择">
            <el-option v-for="item in formInline.area" :key="item.id" :value="item.id"
                       :label="item.name"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    {{formInline.roomId}}
    <small-room v-if="formInline.roomId === '9'"></small-room>
    <big-room v-if="formInline.roomId === '8'"></big-room>
  </div>
</template>
<script>
  import { getSession, getRoomListByFid } from '@/utils/tools';
  import smallRoom from '@/pages/models/smallRoom';
  import bigRoom from '@/pages/models/bigRoom';

  export default {

    name: '',
    components: {smallRoom,bigRoom},
    data () {
      return {
        loadLock: false,
        pid: getSession('projectId'),
        formInline: {
          area: [],
          roomId:'',
          station: []
        },
      };
    },
    created () {
      getRoomListByFid('',0,1).then((res) => {
        if(res.status === 200){
          this.formInline.area = res.data.data_list;
          this.formInline.roomId = this.formInline.area[0].id;
        }
      });
    },
    mounted () {
    },
    methods: {}
  };
</script>
<style scoped lang="scss">
  .model-wrap {
    width: 100%;
    position: relative;
    .condition-warp {
      position: absolute;
      top: 37px;
      left: 50px;
      z-index: 5;
    }
  }
</style>
