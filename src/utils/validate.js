// 手机号
export function validatePhone(phone) {
  const reg = /^(13[0-9]|14[579]|15[0-3,5-9]|16[6]|17[0135678]|18[0-9]|19[89])\d{8}$/
  return reg.test(phone)
}

//身份证
export function validateIdCard(idCard) {
  const reg = /^[1-9]\d{5}(18|19|([23]\d))\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/
  return reg.test(idCard)
}


export function time(time) {
  let _time = String(time).split(":");
  return `${_time[0].replace(/-/g, "/")}:${_time[1]}`;
}

import ElementUI from 'element-ui';

export function message(title) {
  //Message是element库的组件，可以去掉
  ElementUI.Message({
      showClose: true,
      message: title,
      type: 'success'
  });
}
export function toast(title) {
  //Message是element库的组件，可以去掉
  ElementUI.Message({
      showClose: true,
      message: title,
      type: 'error'
  });
}
export function interval(time) {
  let timestamp = new Date().getTime();
  time = new Date(time).getTime();
  let jetlag = (timestamp - time)/1000;
  let text = '';
  if(jetlag<60){//秒
    text = '刚刚';
  }else{
    let jetlag2 = parseInt(jetlag/60);//分钟
    if(jetlag2<60){
      text = jetlag2+'分钟前';
    }else{
      let jetlag3 = parseInt(jetlag2/60);//小时
      if(jetlag3<24){
        text = jetlag3+'小时前';
      }else{
        let jetlag4 = parseInt(jetlag3/24);//天
        if(jetlag4<30){
          text = jetlag4+'天前';
        }else{
          let jetlag5 = parseInt(jetlag4/12);//月
          if(jetlag5<12){
            text = jetlag5+'月前';
          }else{
            let jetlag6 = parseInt(jetlag5/12);//年
            text = jetlag6+'年前';
          }
        }
      }
    }
  }
  return text;
}

export function setPhone(phone) {
  let reg = /^(\d{3})\d*(\d{4})$/;
  phone = phone.replace(reg,'$1****$2');
  return phone;
}

// 今天日期
export function curDate() {
  let d = new Date();
  let year = d.getFullYear(); //当前年
  let month = d.getMonth()+1<10?'0'+(d.getMonth()+1):d.getMonth()+1; //当前月
  let day = d.getDate()<10?'0'+d.getDate():d.getDate(); //当前日
  return year+'-'+month+'-'+day;
}
// 昨天日期
export function yesterDate() {
  let d = new Date();
  let year = d.getFullYear(); //当前年
  let month = d.getMonth()+1; //当前月
  let day = d.getDate()-1; //当前日
  return year+'-'+month+'-'+day;
}
// 日期
export function timedate(start, end) {
  let d = new Date(start.replace(/-/g, "/"));
  let d2 = new Date();
  // console.log(d);
  // console.log(d2);
  let month = d.getMonth()+1; //当前月
  // console.log(month);
  let day = d.getDate(); //当前日
  // console.log(month);
  return month+'月'+day+'日';
}
// 周几
export function timeweek(start) {
  let d = new Date(start.replace(/-/g, "/"));
  let week = d.getDay(); //当前周
  let weekName = ['日','一','二','三','四','五','六'];
  return '周'+weekName[week];
}
// 时间段
export function timeperiod(start, end) {
  start = start.split(' ')[1].substr(0,5);
  end = end.split(' ')[1].substr(0,5);
  return start+'-'+end;
}
// 倒计时
export function countdown(time) {
  let d = new Date();
  let d2 = new Date(time.replace(/-/g, "/"));
  let d3 = parseInt((d-d2)/1000);
  let d4 = 15*60 - d3;
  return d4;
}

export function getminute(end){
  let cur = new Date().getTime();
  // end = new Date(end).getTime(); //放开的
  let minute = (end - cur)/1000/60;
  return minute;
}

export function getendtime(){ //删掉的
  let cur = new Date().getTime();
  let end = cur - (-300000);
  return end;
}

export function overtime(end){ //是否超时
  let cur = new Date();
  end = new Date(end.replace(/-/g, "/"));
  // console.log(cur>end);
  return cur>end;
}

export function computtime(start, end){
  let cur = new Date().getTime();
  start = new Date(start.replace(/-/g, "/")).getTime();
  end = new Date(end.replace(/-/g, "/")).getTime();
  let status;
  if(cur<start){
    // 未到预约时间
    status = 0;
  }else if(cur>end){
    // 已过约定时间
    status = 2;
  }else{
    status = 1;
  }
  return status;
}

export function getBase64Image(img) {
  var canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  var ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, img.width, img.height);
  var ext = img.src.substring(img.src.lastIndexOf(".")+1).toLowerCase();
  var dataURL = canvas.toDataURL("image/"+ext);
  return dataURL;
}

export function isNumber (value) {
  return typeof(value)=='String';
};

export function compare(objA, objB) {
  if (!isObj(objA) || !isObj(objB)) return false; //判断类型是否正确
  if (getLength(objA) != getLength(objB)) return false; //判断长度是否一致
  return CompareObj(objA, objB, true); //默认为true
  function isObj(object) {
    return object && typeof(object) == 'object' && Object.prototype.toString.call(object).toLowerCase() ==
      "[object object]";
  }
  function isArray(object) {
    return object && typeof(object) == 'object' && object.constructor == Array;
  }
  function getLength(object) {
    var count = 0;
    for (var i in object) count++;
    return count;
  }
  function CompareObj(objA, objB, flag) {
    for (var key in objA) {
      if (!flag) //跳出整个循环
        break;
      if (!objB.hasOwnProperty(key)) {
        flag = false;
        break;
      }
      if (!isArray(objA[key])) { //子级不是数组时,比较属性值
        if (objB[key] != objA[key]) {
          flag = false;
          break;
        }
      } else {
        if (!isArray(objB[key])) {
          flag = false;
          break;
        }
        var oA = objA[key],
          oB = objB[key];
        if (oA.length != oB.length) {
          flag = false;
          break;
        }
        for (var k in oA) {
          if (!flag) //这里跳出循环是为了不让递归继续
            break;
          flag = CompareObj(oA[k], oB[k], flag);
        }
      }
    }
    return flag;
  }
}

export function basedecode(str){
  var base64EncodeChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var base64DecodeChars = new Array(-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 62, -1, -1, -1, 63, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, -1, -1, -1, -1, -1, -1, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, -1, -1, -1, -1, -1, -1, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, -1, -1, -1, -1, -1);
  var c1, c2, c3, c4;
      var i, len, out;
      len = str.length;
      i = 0;
      out = "";
      while (i < len) {
          /* c1 */
          do {
              c1 = base64DecodeChars[str.charCodeAt(i++) & 0xff];
          }
          while (i < len && c1 == -1);
          if (c1 == -1)
              break;
          /* c2 */
          do {
              c2 = base64DecodeChars[str.charCodeAt(i++) & 0xff];
          }
          while (i < len && c2 == -1);
          if (c2 == -1)
              break;
          out += String.fromCharCode((c1 << 2) | ((c2 & 0x30) >> 4));
          /* c3 */
          do {
              c3 = str.charCodeAt(i++) & 0xff;
              if (c3 == 61)
                  return out;
              c3 = base64DecodeChars[c3];
          }
          while (i < len && c3 == -1);
          if (c3 == -1)
              break;
          out += String.fromCharCode(((c2 & 0XF) << 4) | ((c3 & 0x3C) >> 2));
          /* c4 */
          do {
              c4 = str.charCodeAt(i++) & 0xff;
              if (c4 == 61)
                  return out;
              c4 = base64DecodeChars[c4];
          }
          while (i < len && c4 == -1);
          if (c4 == -1)
              break;
          out += String.fromCharCode(((c3 & 0x03) << 6) | c4);
      }
      return out;
}

//把utf16的emoji表情字符进行转码成八进制的字符
export function utf16toEntities(str) {
    var patt = /[\ud800-\udbff][\udc00-\udfff]/g; // 检测utf16字符正则
    return str.replace(patt, function (char) {
        var H, L, code;
        if (char.length === 2) {
            H = char.charCodeAt(0); // 取出高位
            L = char.charCodeAt(1); // 取出低位
            code = (H - 0xD800) * 0x400 + 0x10000 + L - 0xDC00; // 转换算法
            return "&#" + code + ";";
        } else {
            return char;
        }
    });
}

//将编码后的八进制的emoji表情重新解码成十六进制的表情字符
export function entitiesToUtf16(str) {
    return str.replace(/&#(\d+);/g, function (match, dec) {
        let H = Math.floor((dec - 0x10000) / 0x400) + 0xD800;
        let L = Math.floor(dec - 0x10000) % 0x400 + 0xDC00;
        return String.fromCharCode(H, L);
    });
}
