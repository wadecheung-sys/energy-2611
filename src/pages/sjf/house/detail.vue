<template>
    <div class="PUE-wrap" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
        <div class="condition-warp">
            
        </div>
    </div>
</template>
<script>
import { getSession } from '@/utils/tools'

export default {
  name: '',
  components: {},
  data () {
    return {
      loadLock: false,
      pid: getSession("projectId"),
      formInline: {},
      houseId: '',

    }
  },
  mounted () {
    let _this = this;
    _this.houseId = _this.$route.query.id;
    // _this.getDetail();
  },
  methods: {
    async getDetail () {
      let res = await this.$post('java', 'webSjfAdmin/getHouseDetail', {
        house_id: this.houseId
      })
      this.formInline = res.data;
    }
  }
}
</script>
<style scoped lang="scss">
    .PUE-wrap {
        width: 100%;
        padding: 20px;
        .condition-warp {
            width: 100%;
        }
    }
</style>
