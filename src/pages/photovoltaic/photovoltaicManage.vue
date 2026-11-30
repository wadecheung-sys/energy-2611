<template>
  <div class="photovoltaic-wrap" v-loading="loadLock"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)">
    <div class="content-wrap">
      <div>
      <!-- left -->
      <div class="image-left">
        <img src="../../assets/images/photovoltaic/photovoltaic.png" alt="">
      </div>
      <!-- right -->
      <div class="amount-right">
        <div class="amount-item-con" v-for="(inv, index) in inverters" :key="inv.code">
          <p class="amount-title">{{ inv.model }}</p>
          <div class="amount-con-box" v-for="item in metrics" :key="item.label">
            <div class="amount-con-name">{{ item.label }}:</div>
            <div class="amount-con-value"><span>{{ inv[item.key] | number2 }}</span>{{ item.unit }}</div>
          </div>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>
<script>
/** 光伏管理：逆变器的日发电量 / 累计发电量与减排指标（减排量按发电量折算：标煤 0.32 kg/kWh、二氧化碳 0.581 kg/kWh） */
const COAL = 0.32
const CO2 = 0.581
const CARBON = 0.0129
const NOX = 0.0068
const DUST = 0.0031
const SOURCES = [
  { code: 'SG60KTL-01', model: 'SG60KTL', daily: 186.42 },
  { code: 'SG60KTL-02', model: 'SG60KTL', daily: 203.75 },
  { code: 'SG60KTL-03', model: 'SG60KTL', daily: 174.08 }
]
function buildInv (s, days) {
  const total = Math.round(s.daily * days * 100) / 100
  return {
    code: s.code,
    model: s.model,
    daily: s.daily,
    total: total,
    coal: Math.round(total * COAL * 100) / 100,
    co2: Math.round(total * CO2 * 100) / 100,
    carbon: Math.round(total * CARBON * 100) / 100,
    nox: Math.round(total * NOX * 100) / 100,
    dust: Math.round(total * DUST * 100) / 100
  }
}
export default {
  name: 'photovoltaicManage',
  filters: {
    number2 (v) { return (Number(v) || 0).toFixed(2) }
  },
  data () {
    return {
      loadLock: false,
      metrics: [
        { key: 'daily', label: '日发电量', unit: 'kWh' },
        { key: 'total', label: '发电总量', unit: 'kWh' },
        { key: 'coal', label: '节约标准煤', unit: 'kg' },
        { key: 'co2', label: '减排二氧化碳', unit: 'kg' },
        { key: 'carbon', label: '减排碳化物', unit: 'kg' },
        { key: 'nox', label: '减排氮氧化合物', unit: 'kg' },
        { key: 'dust', label: '减排粉尘', unit: 'kg' }
      ],
      inverters: SOURCES.map((s) => buildInv(s, 365))
    }
  }
}
</script>
<style scoped lang="scss">
.photovoltaic-wrap {
  background: $stable;
    .content-wrap {
      width: 98%;
      height: 580px;
      margin: 20px auto;
      .image-left {
        display: inline-block;
        padding: 100px 62px;
      }
      .amount-right {
        display: inline-block;
        float: right;
        margin: 163px 0px;
        width: 53%;
        .amount-item-con {
          display: inline-block;
          border: 1px solid #ffffff;
          width: 200px;
          padding: 20px 20px;
          margin: 0 7px;
          margin-right: 20px;
          .amount-title {
            display: inline-block;
            color: #ffffff;
            padding: 0px 48px;
          }
          .amount-con-name {
            display: inline-block;
            color: white;
            width: 63%;
            height: 25px;
            line-height: 25px;
          }
          .amount-con-value {
            display: inline-block;
            color: white;

          }
        }

      }
    }
}
</style>

