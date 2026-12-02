import data from '../../qiniu-upload-prefiex.js'

var developmentUrl = './' // 开发地址
var productionUrl = data.accessKey ? data.prefixhost + data.prefix : developmentUrl //生产地址
var links = process.env.NODE_ENV === 'production' ? productionUrl : developmentUrl

export const link = links
export const TIMER_INTERVAL = 0; // 当为0的时候不执行定时 否则执行定时 单位毫秒 1000为1秒
