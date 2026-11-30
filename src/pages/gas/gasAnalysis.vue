<template>
  <analysis-page :type="gas"></analysis-page>
</template>
<script>
  import analysisPage from '../../components/analysisPage'

  export default {
    name: 'gasAnalysis',
    components: {
      analysisPage
    },
    data(){
      return {
        gas:'3'
      }
    }
  }
</script>
<style scoped lang="sass">

</style>
