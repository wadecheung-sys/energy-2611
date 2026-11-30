'use strict';
import { get, post } from '@/utils/api';
import md5 from 'js-md5';

export const setSession = (key, value) => {
  sessionStorage.setItem(key, value);
};

export const getSession = (key) => {
  return sessionStorage.getItem(key);
};

export const removeSession = (key) => {
  return sessionStorage.removeItem(key);
};

export const clearSession = () => {
  return sessionStorage.clear();
};
/**
 * 获取距离当前时间前12个月时间
 *
 */
export const getLastYearDate = function (pattern) {
  var date = new Date();
  var lastYear = new Date(date - 1000 * 60 * 60 * 24 * 30 * 11);
  return formatDate(lastYear, pattern);
};

/**
 * 获取当前系统时间
 * @param pattern year：获取当前年(2019)/ month：获取当前月日期（2019-03）/ hms：获取当前月日期（2019-03-28 12:20:08）/默认获取当天（2019-03-28）
 *
 */
export const getNowFormatDate = function (pattern) {
  var date = new Date();
  return formatDate(date, pattern);
};

/**
 * 获取上年/上个月/昨天的时间
 * @param pattern pyear:获取年格式(YYYY) ;pmonth:获取年月格式(YYYY-MM) ;pday:获取年月日格式(YYYYY-MM-DD)
 * @param type year：获取去年(2018-03-28)/ month：获取上个月（2019-02-28）/默认获取上一天（2019-03-27）
 */
export const getLastDay = function (type, pattern) {
  var date = new Date();
  var yester;
  switch (type) {
    case 'year':
      // yester = new Date(date - 1000 * 60 * 60 * 24*30*365);
      date.setFullYear(date.getFullYear() - 1);
      yester = date;
      break;
    case 'month':
      yester = new Date(date - 1000 * 60 * 60 * 24 * 30);
      break;
    default:
      yester = new Date(date - 1000 * 60 * 60 * 24);
      break;
  }
  return formatDate(yester, pattern);
};

export const formatDate = function (date,pattern) {
  var seperator1 = '-';
  //年月日
  var year = formatDoubleDigit(date.getFullYear());
  var month = formatDoubleDigit(date.getMonth() + 1);
  var strDate = formatDoubleDigit(date.getDate());

  //时分秒
  let hour = formatDoubleDigit(date.getHours());
  let minutes = formatDoubleDigit(date.getMinutes());
  let seconds = formatDoubleDigit(date.getSeconds());
  var currentdate = '';
  switch (pattern) {
    case 'year':
      currentdate = year;
      break;
    case 'month':
      currentdate = year + seperator1 + month;
      break;
    case 'hms':
      currentdate = year + seperator1 + month + seperator1 + strDate + ' ' + hour + ':' + minutes + ':' + seconds;
      break;
    case 'hm':
      currentdate = year + seperator1 + month + seperator1 + strDate + ' ' + hour + ':' + minutes;
      break;
    default:
      currentdate = year + seperator1 + month + seperator1 + strDate;
      break;
  }
  return currentdate;
};

function formatDoubleDigit (number) {
  if (number >= 1 && number <= 9) {
    number = '0' + number;
  }
  return number;
}

export const deepClone = function (item) {
  if (!item) {
    return item;
  } // null, undefined values check

  var types = [Number, String, Boolean],
    result;

  // normalizing primitives if someone did new String('aaa'), or new Number('444');
  types.forEach(function (type) {
    if (item instanceof type) {
      result = type(item);
    }
  });

  if (typeof result == 'undefined') {
    if (Object.prototype.toString.call(item) === '[object Array]') {
      result = [];
      item.forEach(function (child, index, array) {
        result[index] = clone(child);
      });
    } else if (typeof item == 'object') {
      // testing that this is DOM
      if (item.nodeType && typeof item.cloneNode == 'function') {
        result = item.cloneNode(true);
      } else if (!item.prototype) { // check that this is a literal
        if (item instanceof Date) {
          result = new Date(item);
        } else {
          // it is an object literal
          result = {};
          for (var i in item) {
            result[i] = deepClone(item[i]);
          }
        }
      } else {
        // depending what you would like here,
        // just keep the reference, or create new object
        if (false && item.constructor) {
          // would not advice to do that, reason? Read below
          result = new item.constructor();
        } else {
          result = item;
        }
      }
    } else {
      result = item;
    }
  }

  return result;
};

export const moveCamera = function (e, positionX, positionY) {
  let odiv = e.target;// 获取目标元素
  //计算出鼠标相对点击元素的位置,e.clientX获取的是鼠标的位置，OffsetLeft是元素相对于外层元素的位置
  let x = e.clientX - odiv.offsetLeft;
  let y = e.clientY - odiv.offsetTop;
  document.onmousemove = (e) => {
    // 获取拖拽元素的位置
    let left = e.clientX - x;
    let top = e.clientY - y;
    positionX = left;
    positionY = top;
    // 把拖拽元素 放到 当前的位置
    if (left <= 0) {
      left = 250;
    } else if (left >= document.documentElement.clientWidth - odiv.offsetWidth) {
      left = document.documentElement.clientWidth - odiv.offsetWidth - 350;
    }

    if (top <= 0) {
      top = 0;
    } else if (top >= document.documentElement.clientHeight - odiv.offsetHeight) {
      top = document.documentElement.clientHeight - odiv.offsetHeight;

    }
    odiv.style.left = left + 'px';
    odiv.style.top = top + 'px';
    let close_btn = document.querySelector('.videoDetails_warp .iconfont');
    close_btn.style.left = left + 577 + 'px';
    close_btn.style.top = top + 3 + 'px';
  };
  // 为了防止 火狐浏览器 拖拽阴影问题
  document.onmouseup = (e) => {
    document.onmousemove = null;
    document.onmouseup = null;
  };
};

/**
 * 获取厂区列表[公共]
 * @returns {*}
 */
export const getFactoryList = function () {
  return post('php', 'common/get_factory_by_project', {});
};

/**
 * 获取总能耗厂区列表[公共]
 * @returns {*}
 */
export const getEnergyFactoryList = function () {
  return post('php', 'Common/get_factory_category_list', {});
};

/**
 * 获取配电室、水泵房、调压站列表[公共]
 * @param fid 厂区id
 * @param allFlag  返回结果是否包含全部选项(1是 0否)[默认0]
 * @param type 请求类型(1配电室，2水泵房，3调压站).
 * @returns {*}
 */
export const getRoomListByFid = (fid, allFlag, type) => {
  return post('php', 'common/get_room_by_factory', {
    factory_id: fid,
    is_all: allFlag,
    room_type: type
  });
};

/**
 * 获取配电室列表[公共]
 * @param fid 厂区id
 * @returns {*}
 */
export const formatUnitByType = function (type) {
  let obj = {
    '1': 'kWh',
    '2': 't',
    '3': 'm³',
  };
  return obj[type];
};

/**
 * 获取配电室/水泵房/调压站区域树[公共]
 * @returns {*}
 */
export const getTreeListByParams = function (obj) {
  return post('php', 'Common/get_category_tree', {
    factory_id: obj.factory_id,
    room_id: obj.room_id,
    category_type: obj.category_type,
    room_type: obj.room_type
  });
};

/**
 * 获取变压器列表[公共]
 * @returns {*}
 */
export const getTransformerListByRoomId = function (obj) {
  return post('php', 'common/get_transformer_list', {room_type: obj.room_type, room_id: obj.room_id});
};

/**
 * 校验下置密码并返回校验密码
 * @param pwd 铭文密码
 * @returns {*}
 */
export const checkPwd=function (pwd) {
  let pwdMd5 = md5(pwd);
  return post("php", "common/verify_pwd", {oper_pwd: pwdMd5});
}

/**
 * 下置操作并记录操作日志（需先调用验证操作密码接口）
 * @param param
 * verifyStr 验证操作密码接口的返回值
 * factoryId 厂区id
 * tg_name 通讯机名
 * tag 标签名
 * val 下置至表状态
 * behavior_type 行为类型(反映到操作日志-缺失的找后台add): air_conditioning_control/light_control/elec_control/water_control/door_control/cooling_system_control
 * detailed_type 具体行为(反映到操作日志-缺失的找后台add)：开/关/温度控制/灯光控制
 * @returns {*}
 */
export const setXuansi = function (param) {
  let obj = param || {};
  obj.verify_str = param.verifyStr;
  obj.factory_id = param.factoryId;
  obj.tg_name = param.tg_name;
  obj.tag = param.tag;
  obj.val = param.val;
  obj.bahavior_type = param.bahavior_type;
  obj.detailed_type = param.detailed_type;
  return post("php", "common/set_xuansi_val", obj);
};

/**
 * 下置操作并记录操作日志（不需操作密码-不推荐）
 * @param param
 * factoryId 厂区id
 * tg_name 通讯机名
 * tag 标签名
 * val 下置至表状态
 * behavior_type 行为类型(反映到操作日志-缺失的找后台add): air_conditioning_control/light_control/elec_control/water_control/door_control/cooling_system_control
 * detailed_type 具体行为(反映到操作日志-缺失的找后台add)：开/关/温度控制/灯光控制
 * @returns {*}
 */
export const noPwdForSetXuansi = function (param) {
  let obj = param || {};
  obj.factory_id = param.factoryId;
  obj.tg_name = param.tg_name;
  obj.tag = param.tag;
  obj.val = param.val;
  obj.bahavior_type = param.bahavior_type;
  obj.detailed_type = param.detailed_type;
  return post("php", "common/set_xuansi_val2", obj);
};

/**------------------------------------------以下函数做向下兼容，新功能不再使用，且不在维护---------------------------------
 *
 * 获取区域树[弃用，做向下兼容]
 * @returns {*}
 */
export const getAreaTreeListByCategoryId = function (cid) {
  return post('php', 'efficiency_data/get_area_tree', {factory_category_id: cid});
};

/**
 * 获取配电室列表[弃用，做向下兼容]
 * @param fid 厂区id
 * @returns {*}
 */
export const getTransformmerroomListByFid = function (rmType, isAll) {
  return post('php', 'common/get_room_by_factory', {
    room_type: rmType,
    is_all: isAll,
  });
};
