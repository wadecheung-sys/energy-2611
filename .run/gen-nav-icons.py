# -*- coding: utf-8 -*-
"""
生成导航本地 SVG 图标（离线线条科技蓝风格）。
文件放在 src/assets/svg-icon/nav/<name>.svg，
vite-plugin-svg-icons 的 symbolId 为 icon-local-nav-<name>，
与 src/router/nav.config.ts 中 localIcon: 'nav-<name>' 精确对应。
"""
import os

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                    'src', 'assets', 'svg-icon', 'nav')

ICONS = {
    'home': '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    'dashboard': '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/>',
    'collection': '<path d="M3 6c0-1.7 4-3 9-3s9 1.3 9 3-4 3-9 3-9-1.3-9-3z"/><path d="M3 6v6c0 1.7 4 3 9 3s9-1.3 9-3V6"/><path d="M3 12v6c0 1.7 4 3 9 3s9-1.3 9-3v-6"/>',
    'analysis': '<path d="M3 20h18"/><path d="M4 16l4-5 4 3 5-7 3 3"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="14" r="1"/>',
    'carbon': '<path d="M19 5C11 5 5 10 5 17c0 1.2.3 2.2.3 2.2"/><path d="M5.3 19.2C5.3 12 10 7.3 17.5 6.5"/><path d="M9 15c1.5-2.5 3.5-4.3 6-5.5"/>',
    'report': '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 12h7M9 16h7"/>',
    'meter': '<path d="M4 17a9 9 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1"/><path d="M4 17h2M18 17h2"/>',
    'permission': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    'system': '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    'saving': '<path d="M3 6l6 6 4-3 8 8"/><path d="M21 17v4h-4"/><path d="M3 20h18"/>',
    'other': '<circle cx="6" cy="6" r="1.4"/><circle cx="12" cy="6" r="1.4"/><circle cx="18" cy="6" r="1.4"/><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/><circle cx="6" cy="18" r="1.4"/><circle cx="12" cy="18" r="1.4"/><circle cx="18" cy="18" r="1.4"/>',
    'page': '<path d="M4 7h3M10 7h10M4 12h3M10 12h10M4 17h3M10 17h10"/>',
}

TPL = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" '
       'fill="none" stroke="currentColor" stroke-width="1.7" '
       'stroke-linecap="round" stroke-linejoin="round">{}</svg>')

os.makedirs(BASE, exist_ok=True)
for name, body in ICONS.items():
    with open(os.path.join(BASE, name + '.svg'), 'w', encoding='utf-8') as f:
        f.write(TPL.format(body))
print('generated', len(ICONS), 'icons into', BASE)
