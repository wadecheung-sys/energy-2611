'use strict'
module.exports = {
  LOCAL_API: '"on"', // 本地数据层开关：on = 原型离线运行（接口由 src/local 应答）；注释掉则请求真实后端
  NODE_ENV: '"production"',
  // P_API:'"http://ove-idrip.com/"',
  P_API:'"http://172.16.175.101:8061/s1/"',
  J_API:'"http://172.16.175.101:8061/s2/"'

  // P_API:'"https://testtsg.ove-idrip.com/s1/"',
  // J_API:'"https://testtsg.ove-idrip.com/s2/"'
}
