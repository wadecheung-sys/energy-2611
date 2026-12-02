# -*- coding: utf-8 -*-
"""唐山市 GeoJSON -> GIS 风格离线 SVG 底图（供 screen-template item8 使用）
输出: screen-template/src/view/home/components/item8/assets/gisBaseMap.svg
并打印投影常量（供 gisProj.js 手写同步）。
"""
import json, math, io

SRC = r"E:/otherProject/energy_2612_v4/.run/tangshan_130200.json"
OUT = r"E:/otherProject/energy_2612_v4/screen-template/src/view/home/components/item8/assets/gisBaseMap.svg"

W, H = 1000, 620  # viewBox，item8 容器以 preserveAspectRatio="none" 拉伸

data = json.load(open(SRC, encoding="utf-8"))
feats = data["features"]

# ---------- 收集坐标范围 ----------
def iter_points(geom):
    t = geom["type"]
    polys = geom["coordinates"] if t == "MultiPolygon" else [geom["coordinates"]]
    for poly in polys:
        for ring in poly:
            for lon, lat in ring:
                yield lon, lat

minlon = minlat = 1e9; maxlon = maxlat = -1e9
for f in feats:
    for lon, lat in iter_points(f["geometry"]):
        minlon = min(minlon, lon); maxlon = max(maxlon, lon)
        minlat = min(minlat, lat); maxlat = max(maxlat, lat)

midlat = (minlat + maxlat) / 2
K = math.cos(math.radians(midlat))          # 经度修正
xrange = (maxlon - minlon) * K
yrange = maxlat - minlat
scale = min((W - 130) / xrange, (H - 110) / yrange)
xoff = (W - xrange * scale) / 2
yoff = (H - yrange * scale) / 2

def px(lon, lat):
    x = xoff + (lon - minlon) * K * scale
    y = yoff + (maxlat - lat) * scale
    return round(x, 1), round(y, 1)

# ---------- 行政区多边形 ----------
def poly_path(geom):
    t = geom["type"]
    polys = geom["coordinates"] if t == "MultiPolygon" else [geom["coordinates"]]
    parts = []
    for poly in polys:
        for ring in poly:
            pts = [px(lon, lat) for lon, lat in ring]
            parts.append("M" + " L".join(f"{x},{y}" for x, y in pts) + " Z")
    return " ".join(parts)

svg = io.StringIO()
svg.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="none">\n')
svg.write('<defs>\n')
svg.write('  <radialGradient id="sea" cx="50%" cy="42%" r="75%">\n')
svg.write('    <stop offset="0%" stop-color="#07233f"/><stop offset="100%" stop-color="#03101f"/>\n')
svg.write('  </radialGradient>\n')
svg.write('  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">\n')
svg.write('    <feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>\n')
svg.write('  </filter>\n')
svg.write('</defs>\n')
# 海（背景）
svg.write(f'<rect width="{W}" height="{H}" fill="url(#sea)"/>\n')

# ---------- 经纬网 ----------
grid = []
lon = math.ceil(minlon * 2) / 2
while lon <= maxlon:
    x, _ = px(lon, midlat); grid.append(f'<line x1="{x}" y1="0" x2="{x}" y2="{H}"/>'); lon += 0.5
lat = math.ceil(minlat * 2) / 2
while lat <= maxlat:
    _, y = px(midlon_placeholder, lat) if False else (0, px(minlon, lat)[1]); grid.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}"/>'); lat += 0.5
svg.write(f'<g stroke="#7fb6e6" stroke-width="0.6" opacity="0.14">{"".join(grid)}</g>\n')

# ---------- 陆地（行政区） ----------
land = []
for i, f in enumerate(feats):
    d = poly_path(f["geometry"])
    tint = 8 + (i % 4) * 3                      # 轻微明暗变化
    fill = f"rgb({6+tint},{26+tint*2},{52+tint*3})"
    land.append(f'<path d="{d}" fill="{fill}" fill-opacity="0.92" stroke="#2a7fb8" stroke-width="1" stroke-opacity="0.85"/>')
svg.write('<g filter="url(#glow)">' + "".join(land) + '</g>\n')

# ---------- 外轮廓高亮 ----------
outer = []
for f in feats:
    outer.append(f'<path d="{poly_path(f["geometry"])}" fill="none"/>')
svg.write(f'<g stroke="#4fc3f7" stroke-width="1.6" stroke-opacity="0.5" filter="url(#glow)">{"".join(outer)}</g>\n')

# ---------- 区县标注 ----------
# 个别区县中心与标记点气泡冲突，手动微调（像素偏移）
LABEL_OFFSET = { "曹妃甸区": (0, 30), "乐亭县": (-38, 8), "遵化市": (-115, -12) }
labels = []
for f in feats:
    c = f["properties"].get("center") or f["properties"].get("centroid")
    if not c: continue
    x, y = px(c[0], c[1])
    dx, dy = LABEL_OFFSET.get(f["properties"]["name"], (0, 0))
    labels.append(f'<text x="{round(x+dx,1)}" y="{round(y+dy,1)}" text-anchor="middle">{f["properties"]["name"]}</text>')
svg.write('<g font-size="11" fill="#9fc8e8" fill-opacity="0.55" letter-spacing="1" style="font-family:Microsoft YaHei,sans-serif">'
          + "".join(labels) + '</g>\n')

# ---------- 海域标注（西南侧开阔海域，避开底部港口标记群） ----------
bx, by = px(117.78, 38.96)
svg.write(f'<text x="{bx}" y="{by}" text-anchor="middle" font-size="15" fill="#3f9fd4" fill-opacity="0.5" '
          f'letter-spacing="6" style="font-family:Microsoft YaHei,sans-serif">渤 海 湾</text>\n')

# ---------- 指北针 ----------
cx, cy = W - 52, 58
svg.write(f'''<g transform="translate({cx},{cy})" opacity="0.85">
  <circle r="17" fill="none" stroke="#3f9fd4" stroke-width="1" stroke-opacity="0.6"/>
  <path d="M0,-13 L4.5,5 L0,1.5 L-4.5,5 Z" fill="#4fc3f7"/>
  <text y="-22" text-anchor="middle" font-size="11" fill="#7fd3f7" style="font-family:Microsoft YaHei,sans-serif">N</text>
</g>\n''')

# ---------- 比例尺（约 20km，装饰性） ----------
km_per_px = 111.0 / scale   # 纬度方向每像素公里数
bar_px = 20 / km_per_px
sx, sy = 30, H - 26
svg.write(f'''<g opacity="0.75">
  <rect x="{sx}" y="{sy}" width="{round(bar_px,1)}" height="3.5" fill="#4fc3f7" fill-opacity="0.85"/>
  <rect x="{sx + round(bar_px,1)}" y="{sy}" width="{round(bar_px,1)}" height="3.5" fill="#0e2a4a" stroke="#4fc3f7" stroke-width="0.6"/>
  <text x="{sx}" y="{sy - 6}" font-size="10" fill="#7fd3f7" style="font-family:Microsoft YaHei,sans-serif">0        20        40 km</text>
</g>\n''')

svg.write('</svg>\n')
open(OUT, "w", encoding="utf-8").write(svg.getvalue())
print("OK ->", OUT)

# ---------- 投影常量（供前端 gisProj.js） ----------
proj = dict(minLon=round(minlon, 4), maxLon=round(maxlon, 4),
            minLat=round(minlat, 4), maxLat=round(maxlat, 4),
            K=round(K, 6), scale=round(scale, 4), xoff=round(xoff, 2), yoff=round(yoff, 2), W=W, H=H)
print(json.dumps(proj, ensure_ascii=False))
# 给关键点位打印 % 坐标，便于核对
for name, lon, lat in [("京唐港能源站",118.985,39.235),("曹妃甸光伏",118.505,39.245),
                       ("丰南风电",118.110,39.575),("门机MQ037",118.470,39.050),
                       ("岸电覆盖区",119.010,39.195),("储能集群",118.185,39.625)]:
    x, y = px(lon, lat)
    print(name, round(x / W * 100, 1), round(y / H * 100, 1))
