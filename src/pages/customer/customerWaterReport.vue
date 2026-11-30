<template>
  <div class="water-report-warp">
    <customer-report :type="curType"></customer-report>
  </div>
</template>
<script>
  import customerReport from '../../components/customerReportTemplate'

  export default {
    name: 'customerElectricityReport',
    components: {
      customerReport
    },
    data() {
      return{
        curType:'water'
      }
    }
  }
</script>
<style scoped lang="scss">
  .water-report-warp {
  }
</style>
