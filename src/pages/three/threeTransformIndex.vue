<template>
    <div class="PUE-wrap" v-loading="loadLock"
         element-loading-text="拼命加载中"
         element-loading-spinner="el-icon-loading"
         element-loading-background="rgba(0, 0, 0, 0.8)">
        <div class="condition-warp">
            <el-form :inline="true" :model="formInline">
                <el-form-item label="区域">
                    <el-select v-model="formInline.area" placeholder="请选择">
                        <el-option value="" label="全部"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="楼栋">
                    <el-select v-model="formInline.station" placeholder="请选择" clearable>
                        <el-option value="" label="全部"></el-option>
                    </el-select>
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" @click="onSubmit">查询</el-button>
                </el-form-item>
            </el-form>
        </div>
        <empty-data v-if="!hasModel" emptyText="暂无三维模型数据"></empty-data>
    </div>
</template>
<script>
  import { getSession } from '@/utils/tools'
  import emptyData from '@/pages/common/empty'

  export default {
    name: 'threeTransform',
    components: { emptyData },
    data () {
      return {
        loadLock: false,
        hasModel: false,
        pid: getSession("projectId"),
        formInline: {
          area: [],
          station: []
        },
      }
    },

    mounted () {
    },
    methods: {
      onSubmit () {
        this.$message.info('请选择区域与楼栋');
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
