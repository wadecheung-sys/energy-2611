/**
 * 离线瓦片金字塔（Web Mercator / XYZ 切片）
 *
 * 背景：原工程通过百度地图展示港区分布，但所用密钥对应的应用已被停用（任何来源都会弹窗）。
 *       改为把唐山港海岸带的卫星影像预先下载进工程（static/geo/tiles/{z}/{x}/{y}.jpg），
 *       随发布包离线可用；影像来源：Esri World Imagery。
 *
 * 本文件只做与界面无关的坐标计算，地图组件（components/map.vue）用它渲染瓦片并定位散点。
 */

/** 瓦片目录：相对站点根目录（static/ 原样拷贝到发布目录） */
export const TILE_URL_BASE = 'static/geo/tiles/'

/** 已打包的缩放级别 */
export const LEVELS = { min: 10, max: 12 }

/** 影像覆盖范围 [西经, 南纬, 东经, 北纬]：唐山港海岸带（丰南 / 曹妃甸 / 京唐港区） */
export const BOUNDS = [117.94, 38.82, 119.16, 39.40]

/** ECharts geo 的布局基准缩放级：layoutSize = 256 × 2^BASE_ZOOM，实际缩放 = 2^(zoom − BASE_ZOOM) */
export const BASE_ZOOM = 11

/** 默认视野：三个港区都落在页面中间无面板遮挡的区域内（两侧面板各约占 1/3 宽） */
export const DEFAULT_VIEW = { center: [118.66, 39.14], zoom: 9.65 }

/** 可缩放范围 */
export const ZOOM_RANGE = [9.5, 12.6]

/** 经度大于此值的点位，标签朝左显示（避免被右侧面板遮挡） */
export const LABEL_FLIP_LNG = 118.78

const RAD = Math.PI / 180

/** 经度方向单位：与经度相同（每度 1 单位） */
export function projectX (lng) {
  return lng
}

/**
 * 纬度方向：按 Web Mercator 投影后换算成与经度同比例的“纬度状”坐标，
 * 保证在 aspectScale = 1 的 ECharts geo 中 x / y 像素比例与瓦片完全一致（1:1）。
 */
export function projectY (lat) {
  const s = Math.sin(lat * RAD)
  const my = 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI) // 0(北) … 1(南)
  return 180 - 360 * my
}

export function unprojectY (y) {
  const my = (180 - y) / 360
  return (2 * Math.atan(Math.exp(Math.PI * (1 - 2 * my))) - Math.PI / 2) / RAD
}

/** 经纬度 → 该缩放级下的全局像素坐标 */
export function toGlobalPixel (lng, lat, zoom) {
  const n = 256 * Math.pow(2, zoom)
  const r = lat * RAD
  return [
    (lng + 180) / 360 * n,
    (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n
  ]
}

/** 全局像素坐标 → 经纬度 */
export function fromGlobalPixel (gx, gy, zoom) {
  const n = 256 * Math.pow(2, zoom)
  return [gx / n * 360 - 180, unprojectY(180 - gy / n * 360)]
}

/** 判断某瓦片是否在已打包的范围内（与下载时的切片规则一致） */
export function tileExists (z, x, y) {
  const n = Math.pow(2, z)
  const tx = (lng) => Math.floor((lng + 180) / 360 * n)
  const ty = (lat) => {
    const r = lat * RAD
    return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n)
  }
  return x >= tx(BOUNDS[0]) && x <= tx(BOUNDS[2]) && y >= ty(BOUNDS[3]) && y <= ty(BOUNDS[1])
}

/** 视野裁剪：中心点保持在影像范围内，缩放保持在可缩放范围内 */
export function clampView (view) {
  const z = Math.min(ZOOM_RANGE[1], Math.max(ZOOM_RANGE[0], view.zoom))
  return {
    zoom: z,
    center: [
      Math.min(BOUNDS[2] - 0.02, Math.max(BOUNDS[0] + 0.02, view.center[0])),
      Math.min(BOUNDS[3] - 0.02, Math.max(BOUNDS[1] + 0.02, view.center[1]))
    ]
  }
}

/**
 * 计算当前视野需要显示的瓦片
 * @param {{center:[number,number], zoom:number}} view 中心经纬度 + 缩放（可为小数）
 * @param {number} W 视口宽（px） @param {number} H 视口高（px）
 * @returns {Array<{key:string, src:string, left:number, top:number, size:number}>}
 */
export function listTiles (view, W, H) {
  const z = Math.round(view.zoom)
  const scale = Math.pow(2, view.zoom - z) // 小数缩放时每块瓦片的显示倍数
  const size = 256 * scale
  const c = toGlobalPixel(view.center[0], view.center[1], view.zoom)
  const ox = c[0] - W / 2
  const oy = c[1] - H / 2
  const x0 = Math.floor(ox / size)
  const x1 = Math.floor((ox + W) / size)
  const y0 = Math.floor(oy / size)
  const y1 = Math.floor((oy + H) / size)
  const out = []
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      if (!tileExists(z, x, y)) continue
      out.push({
        key: z + '-' + x + '-' + y,
        src: TILE_URL_BASE + z + '/' + x + '/' + y + '.jpg',
        left: x * size - ox,
        top: y * size - oy,
        size: size
      })
    }
  }
  return out
}

/**
 * 以视口内某点为锚点缩放：保持锚点下方的地理位置不动
 * @param view 旧视野 @param newZoom 新缩放 @param anchor 锚点在视口内的像素坐标 @param W,H 视口尺寸
 */
export function zoomAround (view, newZoom, anchor, W, H) {
  const old = toGlobalPixel(view.center[0], view.center[1], view.zoom)
  const ratio = Math.pow(2, newZoom - view.zoom)
  // 锚点处地理位置的全局像素（按新缩放换算）
  const ax = (anchor[0] - W / 2 + old[0]) * ratio
  const ay = (anchor[1] - H / 2 + old[1]) * ratio
  const center = fromGlobalPixel(ax - (anchor[0] - W / 2), ay - (anchor[1] - H / 2), newZoom)
  return clampView({ center: center, zoom: newZoom })
}

/** 平移：按像素位移换算新的中心点 */
export function panBy (view, dx, dy) {
  const c = toGlobalPixel(view.center[0], view.center[1], view.zoom)
  return clampView({ center: fromGlobalPixel(c[0] - dx, c[1] - dy, view.zoom), zoom: view.zoom })
}
