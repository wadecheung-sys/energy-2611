<template>
  <div>
    <i class="iconfont" v-if="item.icon">
      {{icon}}
    </i>
  </div>

</template>
<script>
  import { getSession } from '@/utils/tools'

  export default {
    name: 'iconFont',
    components: {},
    props: ['icon'],
    data () {
      return {
        loadLock: false,

      }
    },

    mounted () {
    },
    methods: {}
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
