# -*- coding: utf-8 -*-
"""把独立 Vue3 大屏产物同步进 Vue2 工程的 static/dashboard/。
用法：先 `cd screen-template && npm run build`，再 `python .run/embed-screen.py`。
产物随后由 webpack CopyWebpackPlugin 复制到 dist/static/dashboard/，
Vue2 的 /dashboard 路由用 iframe 加载 ./static/dashboard/index.html。
"""
import os, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "screen-template", "dist")
DST = os.path.join(ROOT, "static", "dashboard")

if not os.path.isfile(os.path.join(SRC, "index.html")):
    raise SystemExit("缺少 screen-template/dist/index.html，请先构建独立大屏")

if os.path.isdir(DST):
    shutil.rmtree(DST)
shutil.copytree(SRC, DST)
print("embedded ->", DST)
print("files:", sum(len(f) for _, _, f in os.walk(DST)))
