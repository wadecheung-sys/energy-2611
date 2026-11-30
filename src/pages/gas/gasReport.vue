<template>
  <report-template :type="gas"></report-template>
</template>
<script>
  import reportTemplate from '../../components/reportTemplate'

  export default {
    name: 'gasReport',
    components: {
      reportTemplate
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
