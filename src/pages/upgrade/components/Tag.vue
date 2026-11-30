<template>
  <span class="up-tag" :class="cls">{{ text }}</span>
</template>
<script>
const MAP = {
  '在线': 'ok', '成功': 'ok', '正常': 'ok', '已完成': 'ok', '启用': 'ok', '已投运': 'ok', '达标': 'ok', 'A': 'a',
  '离线': 'off', '失败': 'bad', '故障': 'bad', '超限': 'bad', '停用': 'off', 'D': 'd', '高': 'bad',
  '待推送': 'warn', '待处理': 'warn', '处理中': 'warn', '调试中': 'warn', '施工中': 'warn', '接近预警': 'warn', '中': 'warn', 'B': 'b', '未投运': 'off',
  'C': 'c', '低': 'c', '部分失败': 'warn', '超标': 'bad', '优于国标': 'ok', '运行中': 'ok'
}
export default {
  name: 'UpTag',
  props: { text: String },
  computed: { cls () { return MAP[this.text] || '' } }
}
</script>
