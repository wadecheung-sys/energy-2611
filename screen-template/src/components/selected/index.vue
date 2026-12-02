<template>
  <div class="selectedInfo">
    <selected v-model:active="active" :list="selectedList"></selected>
  </div>
</template>

<script>
import selected from "./selected.vue";

export default {
  name: "changeSkin",
  components: {
    selected
  },
  data() {
    return {
      active: '1',
      selectedList: [{
        value: '1',
        name: '历城区1'
      }, {
        value: '2',
        name: '历城区2'
      }, {
        value: '3',
        name: '历城区3'
      }, {
        value: '4',
        name: '历城区4'
      }],
    }
  },
  computed: {
    activeLabel: function () {
      const selectedOption = this.list.find(option => option.value === this.active);
      return selectedOption ? selectedOption?.name : '';
    }
  },
}
</script>

<style lang="scss" scoped>
.selectedInfo {
  position: relative;
  right: 25px;
  width: 90px;
  margin-left: 50px;
  margin-top: 50px;
}
</style>
