/**
 * 生成导航结构确认预览页（单文件 HTML，离线可开）
 * 数据直接来自 src/router/nav.config.ts，保证与工程导航完全一致。
 * 运行：node --experimental-strip-types .run/gen-nav-preview.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { NAV_MODULES, HOME_META } = await import('../src/router/nav.config.ts');

const iconDir = path.join(ROOT, 'src/assets/svg-icon/nav');
const symbols = fs
  .readdirSync(iconDir)
  .filter(f => f.endsWith('.svg'))
  .map(f => {
    const raw = fs.readFileSync(path.join(iconDir, f), 'utf8');
    const inner = raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    const name = f.replace('.svg', '');
    return `<symbol id="ic-nav-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${inner}</symbol>`;
  })
  .join('\n');

const data = { home: HOME_META, modules: NAV_MODULES };
const pageCount = NAV_MODULES.reduce((s, m) => s + m.children.length, 0);

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>智慧能源综合管控平台 · 导航结构确认稿</title>
<style>
  :root {
    --bg: #0a1426; --sider: #101f36; --header: #0e1c32; --card: #16283f;
    --card-2: #1b3049; --line: #243b5c; --primary: #3b9dff; --primary-soft: rgba(59,157,255,.14);
    --text: #dce9fb; --muted: #8ea6c6; --hover: rgba(59,157,255,.08);
  }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body { background: var(--bg); color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif; font-size: 14px; overflow: hidden; }
  .app { height: 100vh; display: flex; flex-direction: column; }
  /* 顶栏 */
  .header { height: 58px; flex: 0 0 58px; display: flex; align-items: center; gap: 18px; padding: 0 18px; background: var(--header); border-bottom: 1px solid var(--line); box-shadow: 0 1px 8px rgba(0,0,0,.25); z-index: 3; }
  .brand { display: flex; align-items: center; gap: 10px; width: 244px; flex: 0 0 244px; }
  .brand-logo { width: 30px; height: 30px; border-radius: 8px; background: linear-gradient(135deg,#3b9dff,#1a5fb4); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 14px rgba(59,157,255,.45); }
  .brand-logo svg { width: 20px; height: 20px; color: #fff; }
  .brand-name { font-size: 16px; font-weight: 700; letter-spacing: .5px; white-space: nowrap; color: #eaf4ff; }
  .collapse-btn { width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border-radius: 6px; cursor: pointer; color: var(--muted); }
  .collapse-btn:hover { background: var(--hover); color: var(--primary); }
  .crumb { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 13px; white-space: nowrap; }
  .crumb b { color: var(--text); font-weight: 500; }
  .header-right { margin-left: auto; display: flex; align-items: center; gap: 16px; color: var(--muted); font-size: 13px; }
  .hd-icon { width: 20px; height: 20px; cursor: pointer; }
  .hd-icon:hover { color: var(--primary); }
  .user { display: flex; align-items: center; gap: 8px; padding-left: 14px; border-left: 1px solid var(--line); }
  .avatar { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg,#3b9dff,#1a5fb4); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 12px; font-weight: 700; }
  /* 主体 */
  .body { flex: 1; display: flex; min-height: 0; }
  .sider { width: 244px; flex: 0 0 244px; background: var(--sider); border-right: 1px solid var(--line); display: flex; flex-direction: column; transition: width .25s, flex-basis .25s; overflow: hidden; }
  .collapsed .sider { width: 64px; flex-basis: 64px; }
  .sider-title { height: 42px; flex: 0 0 42px; display: flex; align-items: center; padding: 0 18px; font-size: 12px; color: var(--muted); letter-spacing: 1px; border-bottom: 1px solid var(--line); white-space: nowrap; }
  .menu-scroll { flex: 1; overflow-y: auto; overflow-x: hidden; padding: 8px 0 20px; }
  .menu-scroll::-webkit-scrollbar { width: 6px; }
  .menu-scroll::-webkit-scrollbar-thumb { background: #2c4669; border-radius: 3px; }
  .menu-item, .menu-group { display: flex; align-items: center; gap: 10px; height: 42px; padding: 0 16px; cursor: pointer; white-space: nowrap; color: var(--text); border-left: 3px solid transparent; transition: background .15s, color .15s; user-select: none; }
  .menu-item:hover, .menu-group:hover { background: var(--hover); }
  .menu-item.active { background: var(--primary-soft); border-left-color: var(--primary); color: #8fcaff; }
  .menu-item .ic, .menu-group .ic { width: 18px; height: 18px; flex: 0 0 18px; color: #7fb4e8; }
  .menu-item.active .ic, .menu-group.open .ic { color: var(--primary); }
  .menu-label { font-size: 14px; overflow: hidden; text-overflow: ellipsis; }
  .menu-count { margin-left: auto; font-size: 11px; color: var(--muted); background: rgba(255,255,255,.05); border-radius: 10px; padding: 1px 7px; }
  .arrow { margin-left: auto; width: 14px; height: 14px; transition: transform .2s; color: var(--muted); }
  .menu-group.open .arrow { transform: rotate(90deg); }
  .submenu { display: none; }
  .submenu.open { display: block; }
  .submenu .menu-item { height: 38px; padding-left: 46px; font-size: 13px; color: var(--muted); }
  .submenu .menu-item .ic { width: 14px; height: 14px; flex-basis: 14px; }
  .submenu .menu-item.active { color: #8fcaff; }
  .collapsed .menu-label, .collapsed .arrow, .collapsed .menu-count, .collapsed .sider-title span { display: none; }
  .collapsed .submenu { display: none !important; }
  .collapsed .menu-item, .collapsed .menu-group { justify-content: center; padding: 0; }
  /* 主区 */
  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .tabs { height: 42px; flex: 0 0 42px; display: flex; align-items: center; gap: 8px; padding: 0 16px; background: var(--header); border-bottom: 1px solid var(--line); }
  .tab { display: flex; align-items: center; gap: 8px; height: 28px; padding: 0 12px; border-radius: 5px; font-size: 12px; color: var(--muted); background: rgba(255,255,255,.04); border: 1px solid transparent; white-space: nowrap; }
  .tab.active { color: #b9dcff; background: var(--primary-soft); border-color: rgba(59,157,255,.35); }
  .tab .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--primary); }
  .content { flex: 1; overflow-y: auto; padding: 18px; }
  .content::-webkit-scrollbar { width: 8px; }
  .content::-webkit-scrollbar-thumb { background: #2c4669; border-radius: 4px; }
  .notice { display: flex; align-items: center; gap: 8px; padding: 9px 14px; margin-bottom: 16px; border: 1px solid rgba(59,157,255,.35); background: rgba(59,157,255,.09); border-radius: 6px; color: #a9d3ff; font-size: 13px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 18px; margin-bottom: 16px; }
  .card-title { font-size: 14px; font-weight: 600; color: #b9dcff; margin: 0 0 14px; display: flex; align-items: center; gap: 8px; }
  .card-title::before { content: ''; width: 3px; height: 14px; border-radius: 2px; background: var(--primary); }
  .page-title { font-size: 24px; font-weight: 600; color: #eaf4ff; margin: 0 0 6px; }
  .page-path { font-size: 13px; color: var(--muted); }
  .desc { margin-top: 14px; padding-top: 14px; border-top: 1px dashed var(--line); line-height: 1.8; color: #c2d6ef; }
  .kpi { display: flex; gap: 16px; flex-wrap: wrap; }
  .kpi-item { flex: 1; min-width: 160px; background: var(--card-2); border: 1px solid var(--line); border-radius: 8px; padding: 16px; }
  .kpi-num { font-size: 30px; font-weight: 700; color: var(--primary); line-height: 1.2; }
  .kpi-label { font-size: 12px; color: var(--muted); margin-top: 6px; }
  .tags { display: flex; flex-wrap: wrap; gap: 8px; }
  .tag { font-size: 12px; padding: 4px 10px; border-radius: 4px; background: rgba(59,157,255,.12); border: 1px solid rgba(59,157,255,.28); color: #a9d3ff; }
  .note { color: var(--muted); font-size: 13px; line-height: 1.8; }
  .footer { height: 34px; flex: 0 0 34px; display: flex; align-items: center; justify-content: center; color: #64809f; font-size: 12px; border-top: 1px solid var(--line); background: var(--header); }
  .banner-list { display: flex; flex-wrap: wrap; gap: 8px; }
  .expand-btn { margin-left: auto; font-size: 11px; color: #a9d3ff; background: rgba(59,157,255,.12); border: 1px solid rgba(59,157,255,.3); border-radius: 4px; padding: 2px 8px; cursor: pointer; white-space: nowrap; }
  .expand-btn:hover { background: rgba(59,157,255,.22); }
  .nav-row { padding: 12px 0; border-bottom: 1px dashed var(--line); }
  .nav-row:last-child { border-bottom: 0; padding-bottom: 0; }
  .nav-row-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; color: #b9dcff; font-size: 13px; }
  .nav-row-head .ic { width: 16px; height: 16px; color: var(--primary); }
  .nav-row-head .menu-count { margin-left: 0; }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
${symbols}
</svg>
<div class="app" id="app">
  <header class="header">
    <div class="brand">
      <div class="brand-logo"><svg><use href="#ic-nav-dashboard"/></svg></div>
      <div class="brand-name">智慧能源综合管控平台</div>
    </div>
    <div class="collapse-btn" id="collapse" title="收起/展开侧栏">
      <svg class="hd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </div>
    <div class="crumb"><span>首页</span><span>/</span><b id="crumb-current">首页</b></div>
    <div class="header-right">
      <span id="clock"></span>
      <svg class="hd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" title="全屏"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>
      <svg class="hd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" title="通知"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 21h4"/></svg>
      <div class="user"><span class="avatar">管</span><span>系统管理员</span></div>
    </div>
  </header>
  <div class="body">
    <aside class="sider">
      <div class="sider-title"><span>导航菜单</span><button class="expand-btn" id="expand-all">展开全部</button></div>
      <div class="menu-scroll" id="menu"></div>
    </aside>
    <main class="main">
      <div class="tabs" id="tabs"></div>
      <div class="content" id="content"></div>
      <div class="footer">智慧能源综合管控平台 © 2026 · 导航结构确认稿</div>
    </main>
  </div>
</div>
<script>
const DATA = ${JSON.stringify(data)};
const HOME = DATA.home;
const MODULES = DATA.modules;
const PAGE_COUNT = ${pageCount};
const state = { active: 'home', open: new Set([MODULES[0].key]) };
const allPages = {};
MODULES.forEach(m => m.children.forEach(p => { allPages[m.key + '_' + p.key] = { ...p, moduleTitle: m.title, moduleKey: m.key }; }));
allPages.home = { title: HOME.title, desc: HOME.desc, moduleTitle: '首页', moduleKey: 'home', index: [] };

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icon = (name, cls) => '<svg class="' + (cls || 'ic') + '"><use href="#ic-nav-' + name + '"/></svg>';

function renderMenu() {
  let h = '<div class="menu-item' + (state.active === 'home' ? ' active' : '') + '" data-page="home">' + icon('home') + '<span class="menu-label">首页</span></div>';
  MODULES.forEach(m => {
    const open = state.open.has(m.key) ? ' open' : '';
    h += '<div class="menu-group' + open + '" data-group="' + m.key + '">' + icon(m.localIcon.replace('nav-', '')) +
         '<span class="menu-label" title="' + esc(m.title) + '">' + esc(m.title) + '</span><span class="menu-count">' + m.children.length + '</span>' +
         '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg></div>';
    h += '<div class="submenu' + (state.open.has(m.key) ? ' open' : '') + '" data-sub="' + m.key + '">';
    m.children.forEach(p => {
      const key = m.key + '_' + p.key;
      h += '<div class="menu-item' + (state.active === key ? ' active' : '') + '" data-page="' + key + '">' + icon('page') + '<span class="menu-label" title="' + esc(p.title) + '">' + esc(p.title) + '</span></div>';
    });
    h += '</div>';
  });
  document.getElementById('menu').innerHTML = h;
  document.querySelectorAll('[data-group]').forEach(el => el.onclick = () => {
    const k = el.dataset.group;
    if (state.open.has(k)) state.open.delete(k); else state.open.add(k);
    renderMenu();
  });
  document.querySelectorAll('[data-page]').forEach(el => el.onclick = () => select(el.dataset.page));
}

function select(key) {
  state.active = key;
  const p = allPages[key];
  if (p && p.moduleKey !== 'home' && !state.open.has(p.moduleKey)) state.open.add(p.moduleKey);
  renderMenu(); renderContent(); renderTabs();
}

function renderTabs() {
  const p = allPages[state.active];
  let h = '<div class="tab' + (state.active === 'home' ? ' active' : '') + '"><span class="dot"></span>首页</div>';
  if (state.active !== 'home') h += '<div class="tab active"><span class="dot"></span>' + esc(p.title) + '</div>';
  document.getElementById('tabs').innerHTML = h;
  document.getElementById('crumb-current').textContent = state.active === 'home' ? '首页' : p.moduleTitle + ' / ' + p.title;
}

function renderContent() {
  const p = allPages[state.active];
  let h = '<div class="notice">' + icon('dashboard', 'hd-icon') + '<span>当前阶段仅还原导航栏；文档模块为必要内容，文档外内容统一挂在「其他」一级导航作为后续还原索引。</span></div>';
  if (state.active === 'home') {
    h += '<div class="card"><h2 class="page-title">智慧能源综合管控平台</h2><div class="page-path">唐山港能耗系统 · 导航结构确认版</div>' +
         '<div class="desc">本页为系统落地页占位。左侧导航按需求文档「模块 / 功能列表」还原，v4 中文档未列出的页面统一挂在「其他」模块下，作为后续决定是否还原时的索引。</div></div>';
    h += '<div class="card"><div class="card-title">导航规模</div><div class="kpi">' +
         '<div class="kpi-item"><div class="kpi-num">' + MODULES.length + '</div><div class="kpi-label">一级导航模块（含「其他」）</div></div>' +
         '<div class="kpi-item"><div class="kpi-num">' + PAGE_COUNT + '</div><div class="kpi-label">二级页面入口</div></div>' +
         '<div class="kpi-item"><div class="kpi-num">1</div><div class="kpi-label">首页落地页</div></div></div></div>';
    h += '<div class="card"><div class="card-title">一级模块清单</div><div class="banner-list">' +
         MODULES.map(m => '<span class="tag">' + esc(m.title) + '（' + m.children.length + '）</span>').join('') + '</div></div>';
    h += '<div class="card"><div class="card-title">完整导航结构（逐项核对）</div>' +
         MODULES.map(m => '<div class="nav-row"><div class="nav-row-head">' + icon(m.localIcon.replace('nav-', '')) +
           '<b>' + esc(m.title) + '</b><span class="menu-count">' + m.children.length + ' 页</span></div><div class="tags">' +
           m.children.map(p => '<span class="tag">' + esc(p.title) + '</span>').join('') + '</div></div>').join('') + '</div>';
  } else {
    h += '<div class="card"><div class="page-path">' + esc(p.moduleTitle) + ' / ' + esc(p.title) + '</div>' +
         '<h2 class="page-title" style="margin-top:8px">' + esc(p.title) + '</h2>' +
         '<div class="desc">' + esc(p.desc || '') + '</div></div>';
    if (p.index && p.index.length) {
      h += '<div class="card"><div class="card-title">后续还原索引（' + p.index.length + ' 项）</div><div class="tags">' +
           p.index.map(x => '<span class="tag">' + esc(x) + '</span>').join('') + '</div>' +
           '<div class="note" style="margin-top:14px">以上条目来自 v4 已实现页面清单，文档未单列，暂挂「其他」导航作为索引；决定还原时据此推进。</div></div>';
    }
    h += '<div class="card"><div class="card-title">状态</div><div class="note">当前阶段仅还原导航结构，页面内容后续构建。</div></div>';
  }
  document.getElementById('content').innerHTML = h;
}

function tick() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  document.getElementById('clock').textContent = d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}
document.getElementById('collapse').onclick = () => document.getElementById('app').classList.toggle('collapsed');
document.getElementById('expand-all').onclick = e => {
  const allOpen = MODULES.every(m => state.open.has(m.key));
  state.open = allOpen ? new Set() : new Set(MODULES.map(m => m.key));
  e.target.textContent = allOpen ? '展开全部' : '收起全部';
  renderMenu();
};
renderMenu(); renderTabs(); renderContent(); tick(); setInterval(tick, 1000);
</script>
</body>
</html>`;

const out = path.join(ROOT, '.run/nav-preview.html');
fs.writeFileSync(out, html, 'utf8');
console.log('generated', out, '| modules', NAV_MODULES.length, '| pages', pageCount);
