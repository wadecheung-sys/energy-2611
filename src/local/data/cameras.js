/**
 * 视频监控点位数据
 * --------------------------------------------------------------
 * 原页面把 2020 年前后的萤石云直播地址硬编码在前端（长期失效、密钥明文），接口调用被注释。
 * 现恢复为接口供给：摄像头台账与直播地址均由本地数据层给出；本地模式下页面显示离线画面（视频流不在原型范围内）。
 */
const CAMERAS = [
  { deviceSerial: 'CQ01KT001', deviceName: '京唐港区 1#闸口', position: '京唐港区', status: 1 },
  { deviceSerial: 'CQ01DC002', deviceName: '京唐港区 集装箱堆场', position: '京唐港区', status: 1 },
  { deviceSerial: 'CQ02BW003', deviceName: '曹妃甸港区 矿石泊位', position: '曹妃甸港区', status: 1 },
  { deviceSerial: 'CQ02BY004', deviceName: '曹妃甸港区 变电所', position: '曹妃甸港区', status: 0 },
  { deviceSerial: 'CQ03MT005', deviceName: '丰南港区 煤炭堆场', position: '丰南港区', status: 1 },
  { deviceSerial: 'CQ03JT006', deviceName: '丰南港区 加油点', position: '丰南港区', status: 0 }
]

function withStream (cam) {
  const token = cam.deviceSerial.toLowerCase().slice(0, 6) + 'a1b2c3d4e5f6'
  return Object.assign({}, cam, {
    channelNo: 1,
    exception: 0,
    liveAddress: 'http://hls01open.ys7.com/openlive/' + token + '.m3u8',
    hdAddress: 'http://hls01open.ys7.com/openlive/' + token + '.hd.m3u8',
    flvAddress: 'https://flvopen.ys7.com:9188/openlive/' + token + '.flv',
    hdFlvAddress: 'https://flvopen.ys7.com:9188/openlive/' + token + '.hd.flv',
    rtmp: 'rtmp://rtmp01open.ys7.com/openlive/' + token,
    rtmpHd: 'rtmp://rtmp01open.ys7.com/openlive/' + token + '.hd',
    beginTime: Date.now(),
    endTime: Date.now() + 30 * 60 * 1000
  })
}

/** 摄像头台账：video/getDeviceListv3 */
export function deviceList () {
  return CAMERAS.slice()
}

/** 直播地址：video/getLiveDeviceListv3（按 deviceSerial 逗号列表过滤，缺省返回全部在线点位） */
export function liveList (params) {
  const ids = String((params && params.deviceSerial) || '').split(',').map((s) => s.trim()).filter(Boolean)
  const list = ids.length ? CAMERAS.filter((c) => ids.indexOf(c.deviceSerial) > -1) : CAMERAS.filter((c) => c.status === 1)
  return list.map(withStream)
}
