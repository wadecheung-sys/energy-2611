/**
 * 唐山港港区基础数据
 *
 * 用途：地图组件（components/map.vue）的默认点位；综合能耗驾驶舱接口 synthesize_energy_3d/index 的
 *       fe_factory_list 也取自这里，保证「地图点位」与「用能排名」口径一致。
 *
 * 坐标来源：公开地理资料（腾讯地图 POI、河北省口岸规划公开文件）
 *   - 京唐港区 119.001303, 39.201704
 *   - 曹妃甸港区 118.499232, 39.029431
 *   - 丰南港区 118.083, 39.217（规划建设中，access = '0' 表示未开通）
 *
 * energy：综合能耗（tce，本年累计）；rank：用能排名。
 */

export const PORT_AREAS = [
  { id: 1, name: '京唐港区', point: [119.001303, 39.201704], access: '1', energy: 12897.0, rank: 1 },
  { id: 2, name: '曹妃甸港区', point: [118.499232, 39.029431], access: '1', energy: 9462.6, rank: 2 },
  { id: 3, name: '丰南港区', point: [118.083, 39.217], access: '0', energy: 612.4, rank: 3 }
]

/** 已开通港区的综合能耗合计（tce） */
export const PORT_ENERGY_TOTAL = PORT_AREAS.reduce((s, a) => s + (a.access !== '0' ? a.energy : 0), 0)
