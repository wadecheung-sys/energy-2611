/**
 * 综合能耗 · 能源信息（energyInfo.vue）
 *   synthesize_energy_3d/get_energy_info   饼图 / 折线 / 表格 / 企业概况 / 项目港区下拉
 * 其余结构仍按页面读取形态生成；此处仅重写 company_profile：
 * 原页面把 image 按 "s1" 截取后拼到后端地址（phpRootUrl + split("s1")[1]），
 * 本地模式下直接给出打包进产物的本地图标，避免出现 "undefined" 图片请求。
 * 数值口径与园区综合能耗页一致：总建筑面积 386520 ㎡、园区人数 2860 人。
 */
import { mockFromShape, shapeOf } from '../mock'

const ICONS = ['building.png', 'water-meter.png', 'elec-meter.png', 'gas-meter.png']
const PROFILE = [
  { string: '总建筑面积', num: 386520, value: '㎡' },
  { string: '用水单位', num: 12, value: '户' },
  { string: '用电单位', num: 26, value: '户' },
  { string: '用气单位', num: 9, value: '户' }
]

function iconUrl (name) {
  try {
    return require('../../assets/images/energyInfo/' + name)
  } catch (e) {
    return ''
  }
}

function energyInfo (key) {
  const base = mockFromShape(key, shapeOf(key))
  base.company_profile = PROFILE.map((p, i) => Object.assign({}, p, { id: i + 1, image: iconUrl(ICONS[i]) }))
  return base
}

export { energyInfo }
