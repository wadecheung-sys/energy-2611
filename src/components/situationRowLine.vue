<template>
    <div class="situationRowLine">
        <div class="leftPeak"></div>
        <div class="rightPeak"></div>
    </div>
</template>

<script>
export default {
    name: 'situationRowLine',
}
</script>

<style lang='scss' scoped>
.situationRowLine {
    width: 100%;
    height: 1px;
    background: $light;
    position: relative;
    background: #16D0FF;
    .leftPeak {
        position: absolute;
        left: 0;
        bottom: -350%;
        background: #16D0FF;
        height: 8px;
        width: 20px;
    }
    .rightPeak {
        position: absolute;
        right: 0;
        bottom: -350%;
        background: #16D0FF;
        height: 8px;
        width: 20px;
    }
}
</style>