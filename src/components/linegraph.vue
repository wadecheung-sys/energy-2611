<template>
  <div :id="id" :ref="id" :data="data"></div>
</template>
<script>
  export default{
    props:["id","data"],
    data() {
      return {
        chartLineGraph:null,
      }
    },
    watch: {
      data: {
        handler(val, oldVal) {
           this.drawLingGraph(this.id, val);
        },
        deep:true
      }
    },
    mounted() {
      this.drawLingGraph(this.id, this.data);
    },
    methods: {
      drawLingGraph (id,data){
        let $this = this;
        $this.chartLineGraph = $this.$echarts.init(document.getElementById(id));
        $this.chartLineGraph.setOption(data);
        window.addEventListener("resize", function () {
          $this.chartLineGraph.resize();
        })
      }
    },
    beforeDestroy() {
      if(this.chartLineGraph){
        this.chartLineGraph.clear();
      }
    }
  }
</script>

<style>
</style>
