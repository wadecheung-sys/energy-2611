<template>
  <analysis-page :type="electricity"></analysis-page>
</template>
<script>
  import analysisPage from '../../components/analysisPage'
  export default {
    name: 'waterAnalysis',
    components: {
      analysisPage
    },
    data(){
      return {
        electricity:'5'
      }
    }
  }
</script>
<style scoped lang="sass">

</style>
