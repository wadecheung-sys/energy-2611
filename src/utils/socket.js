var websocket = null;
var global_callback = null;
var serverPort = '9501';

//接受数据
function websocketonmessage(e){
  global_callback(JSON.parse(e.data));
}

//数据发送
function websocketsend(agentData){
  websocket.send(JSON.stringify(agentData));
}

//关闭
function websocketclose(e){
  console.log("connection closed (" + e.code + ")");
  websocket.close();
}

function websocketOpen(e){
  console.log("连接成功");
}

function send(api_type, agentData, call_back){
  global_callback = call_back;
  console.log(websocket.readyState,websocket.OPEN,websocket.CONNECTING)
  if (websocket.readyState === websocket.OPEN) {
    //若是ws开启状态
    websocketsend(agentData)
  } else if (websocket.readyState === websocket.CONNECTING) {
    // 若是 正在开启状态，则等待1s后重新调用
    setTimeout(function () {
      send(api_type,agentData, call_back);
    }, 1000);
  } else {
    // 若未开启 ，则等待1s后重新调用
    setTimeout(function () {
      send(api_type,agentData,call_back);
    }, 1000);
  }
}

export function sendSock(api_type, agentData, call_back) {
  // 本地数据层开启时无实时推送服务：不发起新建连接，避免每秒重连刷屏
  if (process.env.LOCAL_API === 'on') {
    console.log('[本地数据层] 实时推送通道未接入：' + api_type);
    return;
  }
  let pRoot_temp = process.env.P_API;
  let pRoot = pRoot_temp.split('http://')[1].split('/')[0];

  let ove_session = sessionStorage.getItem('ove_session');
  if(ove_session){
    var socketUri = "ws://"+pRoot+":"+serverPort+'?api_type='+api_type+'&ove_session='+ove_session;
    websocket = new WebSocket(socketUri);
    websocket.onmessage = function(e){
      websocketonmessage(e);
    };
    websocket.onclose = function(e){
      websocketclose(e);
    };
    websocket.onopen = function () {
      websocketOpen();
    };

    //连接发生错误的回调方法
    websocket.onerror = function () {
      console.log("WebSocket连接发生错误");
    };

    send(api_type, agentData, call_back);
  }else{
    alert('请重新登录！')
  }

}

export function socketClose(){
  if(!websocket || !websocket.close){//未建立过连接时直接返回（原逻辑为 null 时会抛异常）
    return;
  }
  websocket.close()//关闭websocket
  websocket.onclose = function(e){
    console.log(e)//监听关闭事件
    console.log('关闭')
  }
}
