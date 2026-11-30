<template>
  <analysis-page :type="electricity"></analysis-page>
</template>
<script>
  import analysisPage from '../../components/analysisPage'

  export default {
    name: 'electricityAnalysis',
    components: {
      analysisPage
    },
    data(){
      return {
        electricity:'1'
      }
    }
  }
</script>
<style scoped lang="sass">

</style>
