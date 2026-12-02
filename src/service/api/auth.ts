import { request } from '../request';

/**
 * 本地预览登录态
 * ----------------------------------------------------------------
 * 静态路由模式下不连接后端，登录与用户信息在本地闭环，
 * 便于直接进入系统确认导航结构；后续联调真实权限时替换此处即可。
 */
const LOCAL_MODE = import.meta.env.VITE_AUTH_ROUTE_MODE === 'static';

const LOCAL_USER = {
  userId: 'admin',
  userName: '系统管理员',
  roles: ['R_SUPER'],
  buttons: []
} as unknown as Api.Auth.UserInfo;

function localOk<T>(data: T): any {
  return Promise.resolve({ data, error: null, response: null });
}

/**
 * Login
 *
 * @param userName User name
 * @param password Password
 */
export function fetchLogin(userName: string, password: string) {
  if (LOCAL_MODE) {
    const pass = Boolean(userName && password);
    return localOk(pass ? { token: 'local-preview-token', refreshToken: 'local-preview-refresh' } : null);
  }

  return request<Api.Auth.LoginToken>({
    url: '/auth/login',
    method: 'post',
    data: {
      userName,
      password
    }
  });
}

/** Get user info */
export function fetchGetUserInfo() {
  if (LOCAL_MODE) {
    return localOk(LOCAL_USER);
  }

  return request<Api.Auth.UserInfo>({ url: '/auth/getUserInfo' });
}

/**
 * Refresh token
 *
 * @param refreshToken Refresh token
 */
export function fetchRefreshToken(refreshToken: string) {
  if (LOCAL_MODE) {
    return localOk({ token: 'local-preview-token', refreshToken: 'local-preview-refresh' });
  }

  return request<Api.Auth.LoginToken>({
    url: '/auth/refreshToken',
    method: 'post',
    data: {
      refreshToken
    }
  });
}

/**
 * return custom backend error
 *
 * @param code error code
 * @param msg error message
 */
export function fetchCustomBackendError(code: string, msg: string) {
  return request({ url: '/auth/error', params: { code, msg } });
}
