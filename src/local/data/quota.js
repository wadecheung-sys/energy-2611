/**
 * 定额管理（Quota_manage/index）：合并表头结构
 *   column: [{ label, prop }, { label, children: { '0': { label, prop }, '1': { label, prop } } }]
 *   data:   普通列直接读行字段；合并列读 row[列标题][子列 prop]
 */
const AREAS = ['京唐港区', '曹妃甸港区', '丰南港区']
const PLACES = ['集装箱码头', '矿石码头', '煤炭码头', '通用泊位', '散货堆场', '件杂货仓库', '液体散货区', '滚装码头']

const MERGE_LABEL = '电耗定额'

function quotaData (params) {
  const rows = []
  const n = 8
  for (let i = 0; i < n; i++) {
    const area = AREAS[i % AREAS.length]
    const place = PLACES[i % PLACES.length]
    const quota = 800 + i * 37
    const actual = Math.round(quota * (0.82 + (i % 5) * 0.06))
    rows.push({
      area_name: area + place,
      energy_type: '电',
      quota_value: quota,
      actual_value: actual,
      [MERGE_LABEL]: {
        quota: quota,
        rate: Math.round(actual / quota * 1000) / 10
      }
    })
  }
  return {
    column: [
      { label: '区域名称', prop: 'area_name' },
      { label: '能源类型', prop: 'energy_type' },
      { label: '定额值', prop: 'quota_value' },
      { label: MERGE_LABEL, children: { 0: { label: '实际能耗', prop: 'quota' }, 1: { label: '完成率(%)', prop: 'rate' } } }
    ],
    data: rows
  }
}

export { quotaData }
