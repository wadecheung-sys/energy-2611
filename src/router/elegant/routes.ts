/* eslint-disable */
/* prettier-ignore */
/**
 * 静态路由表
 * ----------------------------------------------------------------
 * 由 src/router/nav.config.ts 的导航数据源生成，保留 soybean-admin 的
 * layout.base / view.xxx 组件约定与 elegant 路由结构，仅替换菜单内容。
 * 自动生成插件已在 build/plugins/index.ts 中停用，本文件不会再被覆盖。
 */

import type { GeneratedRoute } from '@elegant-router/types';
import { HOME_META, NAV_MODULES } from '../nav.config';

const builtinRoutes: GeneratedRoute[] = [
  {
    name: '403',
    path: '/403',
    component: 'layout.blank$view.403',
    meta: {
      title: '403',
      i18nKey: 'route.403',
      constant: true,
      hideInMenu: true
    }
  },
  {
    name: '404',
    path: '/404',
    component: 'layout.blank$view.404',
    meta: {
      title: '404',
      i18nKey: 'route.404',
      constant: true,
      hideInMenu: true
    }
  },
  {
    name: '500',
    path: '/500',
    component: 'layout.blank$view.500',
    meta: {
      title: '500',
      i18nKey: 'route.500',
      constant: true,
      hideInMenu: true
    }
  },
  {
    name: HOME_META.key,
    path: '/home',
    component: 'layout.blank$view.home',
    meta: {
      title: HOME_META.title,
      localIcon: HOME_META.localIcon,
      order: 0,
      hideInMenu: true
    }
  },
  {
    name: 'iframe-page',
    path: '/iframe-page/:url',
    component: 'layout.base$view.iframe-page',
    props: true,
    meta: {
      title: 'iframe-page',
      i18nKey: 'route.iframe-page',
      constant: true,
      hideInMenu: true,
      keepAlive: true
    }
  },
  {
    name: 'login',
    path: '/login/:module(pwd-login|code-login|register|reset-pwd|bind-wechat)?',
    component: 'layout.blank$view.login',
    props: true,
    meta: {
      title: 'login',
      i18nKey: 'route.login',
      constant: true,
      hideInMenu: true
    }
  }
];

/** 按导航数据源生成业务路由（一级模块 + 二级页面） */
const businessRoutes: GeneratedRoute[] = NAV_MODULES.map((mod, i) => {
  const meta = {
    title: mod.title,
    localIcon: mod.localIcon,
    order: i + 1
  };

  // 单一级导航（「首页驾驶舱」）：无二级菜单，点击直接进入全屏数据大屏
  if (!mod.children.length) {
    return {
      name: mod.key,
      path: `/${mod.key}`,
      component: 'layout.blank$view.home',
      meta
    } as GeneratedRoute;
  }

  return {
    name: mod.key,
    path: `/${mod.key}`,
    component: 'layout.base',
    meta,
    children: mod.children.map((page, j) => {
      // 归属未定但需保留原页面资产的路由：用 routeKey 还原原 name/path/pageKey
      const rk = page.routeKey || `${mod.key}_${page.key}`;
      const rp = page.routeKey ? `/${page.routeKey.replace(/_/g, '/')}` : `/${mod.key}/${page.key}`;
      return {
        name: rk,
        path: rp,
        component: `view.${rk}`,
        meta: {
          title: page.title,
          localIcon: 'nav-page',
          order: j + 1,
          moduleTitle: mod.title,
          desc: page.desc,
          index: page.index,
          pageKey: rk
        }
      };
    })
  } as GeneratedRoute;
});

export const generatedRoutes: GeneratedRoute[] = [...builtinRoutes, ...businessRoutes];
