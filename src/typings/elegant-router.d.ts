/* eslint-disable */
/* prettier-ignore */
/**
 * 路由类型声明（宽松版）
 * ----------------------------------------------------------------
 * 停用自动生成插件后，路由表由 src/router/nav.config.ts 驱动，
 * 这里保留 soybean-admin 所需的类型名，但放开为 string / 通用结构，
 * 便于后续增减导航项而无需重新生成类型。
 */

declare module '@elegant-router/types' {
  export type RouteLayout = 'base' | 'blank';

  export type RouteMap = Record<string, string>;

  export type RouteKey = string;

  export type RoutePath = string;

  export type CustomRouteKey = string;
  export type GeneratedRouteKey = string;
  export type FirstLevelRouteKey = string;
  export type CustomFirstLevelRouteKey = string;
  export type LastLevelRouteKey = string;
  export type CustomLastLevelRouteKey = string;
  export type SingleLevelRouteKey = string;
  export type CustomSingleLevelRouteKey = string;
  export type FirstLevelRouteNotSingleKey = string;
  export type CustomFirstLevelRouteNotSingleKey = string;
  export type CenterLevelRouteKey = string;
  export type CustomCenterLevelRouteKey = string;

  export interface ElegantConstRoute {
    name?: string;
    path: string;
    component?: string;
    redirect?: unknown;
    props?: boolean;
    meta?: Record<string, any>;
    children?: ElegantConstRoute[];
    [key: string]: any;
  }

  export type CustomRoute = ElegantConstRoute;
  export type GeneratedRoute = ElegantConstRoute;
  export type ElegantRoute = ElegantConstRoute;
}
