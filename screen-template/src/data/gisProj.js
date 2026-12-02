// GIS 底图投影：与 .run/gen-gis-map.py 生成 gisBaseMap.svg 时使用的参数一致。
// SVG 以 preserveAspectRatio="none" 拉伸铺满容器，因此 viewBox 坐标百分比即容器百分比。
const P = {
  minLon: 117.5035,
  maxLat: 40.4647,
  K: 0.769572,      // cos(中纬度)，经度修正
  scale: 326.8795,  // 像素/度（纬向）
  xoff: 271.58,
  yoff: 55.0,
  W: 1000,
  H: 620
}

// lon/lat -> 容器百分比 { left, top }
export function geoPct(lon, lat) {
  const x = P.xoff + (lon - P.minLon) * P.K * P.scale
  const y = P.yoff + (P.maxLat - lat) * P.scale
  return { left: +(x / P.W * 100).toFixed(1), top: +(y / P.H * 100).toFixed(1) }
}
