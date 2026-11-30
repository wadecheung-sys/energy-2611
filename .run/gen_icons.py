# -*- coding: utf-8 -*-
"""生成侧栏模块图标（70×70），风格与既有 newMenu/*.png 一致：圆角方块 + 青色描边发光 + 深蓝渐变底 + 白色线形图元。"""
import math
from PIL import Image, ImageDraw

S = 4  # 超采样
W = 70 * S
WHITE = (235, 248, 255, 255)
CYAN = (120, 225, 255, 255)

def base ():
    im = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # 外发光
    for i, a in ((6, 18), (4, 30), (2, 48)):
        d.rounded_rectangle([i * S, i * S, W - 1 - i * S, W - 1 - i * S], radius=16 * S, outline=(0, 110, 255, a), width=S)
    # 底色渐变
    grad = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for y in range(W):
        t = y / W
        c = (0, int(52 - 22 * t), int(108 - 40 * t), 255)
        gd.line([(0, y), (W, y)], fill=c)
    mask = Image.new('L', (W, W), 0)
    ImageDraw.Draw(mask).rounded_rectangle([3 * S, 3 * S, W - 1 - 3 * S, W - 1 - 3 * S], radius=15 * S, fill=255)
    im.paste(grad, (0, 0), mask)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([3 * S, 3 * S, W - 1 - 3 * S, W - 1 - 3 * S], radius=15 * S, outline=(75, 220, 255, 210), width=int(1.6 * S))
    return im

def lw (): return int(3.2 * S)

def save (im, name):
    im.resize((70, 70), Image.LANCZOS).save('src/assets/images/newMenu/%s.png' % name)

# 双碳：叶子 + 圆点
def shuangtan ():
    im = base(); d = ImageDraw.Draw(im)
    cx, cy = W // 2, W // 2
    pts = []
    for t in [i / 200 * 2 * math.pi for i in range(200)]:
        x = 20 * S * math.sin(t); y = 20 * S * math.sin(t) * math.cos(t)
        pts.append((cx + x * 0.707 - y * 0.707, cy - x * 0.707 - y * 0.707))
    d.polygon(pts, fill=WHITE)
    d.line([(cx - 14 * S, cy + 14 * S), (cx + 14 * S, cy - 14 * S)], fill=(0, 40, 90, 255), width=int(2.2 * S))
    d.ellipse([cx + 10 * S, cy - 22 * S, cx + 18 * S, cy - 14 * S], fill=CYAN)
    save(im, 'shuangtan')

# 计量表计：表盘
def jiliangbiaoji ():
    im = base(); d = ImageDraw.Draw(im)
    cx, cy, r = W // 2, W // 2 + 6 * S, 19 * S
    d.arc([cx - r, cy - r, cx + r, cy + r], 180, 360, fill=WHITE, width=lw())
    for a in (200, 235, 270, 305, 340):
        x1 = cx + (r - 6 * S) * math.cos(math.radians(a)); y1 = cy + (r - 6 * S) * math.sin(math.radians(a))
        x2 = cx + (r - 1 * S) * math.cos(math.radians(a)); y2 = cy + (r - 1 * S) * math.sin(math.radians(a))
        d.line([(x1, y1), (x2, y2)], fill=CYAN, width=int(1.6 * S))
    d.line([(cx, cy), (cx + 11 * S, cy - 13 * S)], fill=CYAN, width=lw())
    d.ellipse([cx - 3 * S, cy - 3 * S, cx + 3 * S, cy + 3 * S], fill=WHITE)
    d.line([(cx - 22 * S, cy + 20 * S), (cx + 22 * S, cy + 20 * S)], fill=WHITE, width=lw())
    save(im, 'jiliangbiaoji')

# 数据对接：两个节点 + 双向箭头
def shujuduijie ():
    im = base(); d = ImageDraw.Draw(im)
    d.rounded_rectangle([10 * S, 14 * S, 28 * S, 30 * S], radius=4 * S, outline=WHITE, width=lw())
    d.rounded_rectangle([42 * S, 40 * S, 60 * S, 56 * S], radius=4 * S, outline=WHITE, width=lw())
    d.line([(28 * S, 22 * S), (54 * S, 40 * S)], fill=CYAN, width=lw())
    d.polygon([(52 * S, 36 * S), (58 * S, 42 * S), (50 * S, 44 * S)], fill=CYAN)
    d.line([(42 * S, 48 * S), (16 * S, 30 * S)], fill=CYAN, width=lw())
    d.polygon([(18 * S, 34 * S), (12 * S, 28 * S), (20 * S, 26 * S)], fill=CYAN)
    save(im, 'shujuduijie')

# 绿电：太阳 + 闪电
def lvdian ():
    im = base(); d = ImageDraw.Draw(im)
    cx, cy = W // 2, W // 2
    for a in range(0, 360, 45):
        x1 = cx + 22 * S * math.cos(math.radians(a)); y1 = cy + 22 * S * math.sin(math.radians(a))
        x2 = cx + 27 * S * math.cos(math.radians(a)); y2 = cy + 27 * S * math.sin(math.radians(a))
        d.line([(x1, y1), (x2, y2)], fill=CYAN, width=int(2.6 * S))
    d.ellipse([cx - 18 * S, cy - 18 * S, cx + 18 * S, cy + 18 * S], fill=WHITE)
    d.polygon([(cx + 4 * S, cy - 13 * S), (cx - 7 * S, cy + 2 * S), (cx - 1 * S, cy + 2 * S), (cx - 4 * S, cy + 13 * S), (cx + 7 * S, cy - 2 * S), (cx + 1 * S, cy - 2 * S)], fill=(0, 40, 90, 255))
    save(im, 'lvdian')

# 能源采集：闪电 + 圆环
def nengyuancaiji ():
    im = base(); d = ImageDraw.Draw(im)
    cx, cy = W // 2, W // 2
    d.arc([cx - 22 * S, cy - 22 * S, cx + 22 * S, cy + 22 * S], 300, 240, fill=CYAN, width=lw())
    d.polygon([(cx + 5 * S, cy - 20 * S), (cx - 11 * S, cy + 3 * S), (cx - 2 * S, cy + 3 * S), (cx - 5 * S, cy + 20 * S), (cx + 11 * S, cy - 3 * S), (cx + 2 * S, cy - 3 * S)], fill=WHITE)
    save(im, 'nengyuancaiji')

# 节能分析：柱 + 折线
def jienengfenxi ():
    im = base(); d = ImageDraw.Draw(im)
    for x, h, c in ((14, 16, WHITE), (28, 26, WHITE), (42, 36, CYAN)):
        d.rounded_rectangle([x * S, (56 - h) * S, (x + 10) * S, 56 * S], radius=2 * S, fill=c)
    d.line([(14 * S, 40 * S), (33 * S, 28 * S), (46 * S, 32 * S), (58 * S, 14 * S)], fill=CYAN, width=int(2.4 * S))
    for x, y in ((14, 40), (33, 28), (46, 32), (58, 14)):
        d.ellipse([(x - 2.5) * S, (y - 2.5) * S, (x + 2.5) * S, (y + 2.5) * S], fill=WHITE)
    save(im, 'jienengfenxi')

# 能耗报表：文档 + 饼
def nenghaobaobiao ():
    im = base(); d = ImageDraw.Draw(im)
    d.rounded_rectangle([13 * S, 11 * S, 48 * S, 58 * S], radius=4 * S, outline=WHITE, width=lw())
    for y in (22, 30, 38):
        d.line([(20 * S, y * S), (40 * S, y * S)], fill=WHITE, width=int(2.4 * S))
    cx, cy, r = 48 * S, 46 * S, 11 * S
    d.pieslice([cx - r, cy - r, cx + r, cy + r], 0, 270, fill=CYAN)
    d.pieslice([cx - r, cy - r, cx + r, cy + r], 270, 360, fill=WHITE)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(0, 40, 90, 255), width=int(1.2 * S))
    save(im, 'nenghaobaobiao')

for f in (shuangtan, jiliangbiaoji, shujuduijie, lvdian, nengyuancaiji, jienengfenxi, nenghaobaobiao):
    f()
print('icons done')
