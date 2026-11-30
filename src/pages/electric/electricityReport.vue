<template>
  <report-template :type="electricity"></report-template>
</template>
<script>
  import reportTemplate from '../../components/reportTemplate'

  export default {
    name: 'electricityReport',
    components: {
      reportTemplate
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
