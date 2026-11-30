<template>
  <div class="elec-report-warp">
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
        curType:'elec'
      }
    }
  }
</script>
<style scoped lang="scss">

  .elec-report-warp {
  }
</style>
