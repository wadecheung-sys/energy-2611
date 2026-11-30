<template>
  <div>
      <span ref="highlight" :class="{highlight:changeFlag === 1}">
        <countTo :startVal='0' :endVal='Number(val)' :duration='1000'
                 :decimals='2'></countTo>
      </span>
  </div>
</template>
<script>
  import countTo from 'vue-count-to';

  export default {
    name: 'highLight',
    components: {countTo},
    props: {
      'data': Object
    },
    data () {
      return {
        changeFlag:false,
        val:''
      };
    },
    watch: {
      'data': {
        handler (Newdata) {
          this.changeFlag = Newdata.is_change;
          this.val = Number(Newdata.val);
        },
        deep: true
      }
    },
    created(){
      this.changeFlag = this.data.is_change;
      this.val = Number(this.data.val);
    },
    mounted () {
    },
    methods: {}
  };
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
