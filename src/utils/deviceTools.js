'use strict';
import { get, post } from '@/utils/api';

/**
 * 获取所有状态设备
 * @returns {*}
 */
export const getDeviceStatus = function () {
  return post('java', 'elcm/getDeviceStatus', {});
};

/**
 * 获取所有设备类型
 * @returns {*}
 */
export const getDeviceTypes = function () {
  return post('java', 'elcm/getDeviceTypes', {});
};

/**
 * 获取所有设备类型树形列表
 * @returns {*}
 */
export const getDeviceTypesTree = function () {
  return post('java', 'elcm/getDeviceTypeTree', {});
};

/**
 * 获取设备报废类型列表
 * @returns {*}
 */
export const getDeviceScrapList = function () {
  return post('java', 'elcmDeviceScrap/getScrapStatus', {});
};

/**
 * 获取设备列表
 * param.device_type_id : 设备类型id，传0，不传或传null为查询全部
 * param.name : 设备编号或设备名称模糊查询
 * @returns {*}
 */
export const getDeviceList = function (param) {
  return post('java', 'elcm/getDeviceListForSelect', param);
};

/**
 * 获取所有资产类别
 * @returns {*}
 */
export const getDeviceMaterial = function () {
  return post('java', 'elcm/getDeviceMaterial', {});
};

/**
 * 获取所有备件类型
 * @returns {*}
 */
export const getSparePartsTypes = function () {
  return post('java', 'elcmSepareparts/getSeparepartsTypes', {});
};

/**
 * 获取备件列表
 * param.type_id : 备件类型id
 * param.name : 备件名称或备件号
 * @returns {*}
 */
export const getSparePartsList = function (param) {
  return post('java', 'elcmSepareparts/getSeparepartsListForSelect', param);
};

/**
 * 获取所有资产类别
 * @returns {*}
 */
export const getAssets = function () {
  return post('java', 'elcm/getDeviceMaterial', {});
};
/**
 * 获取七牛文件上传token
 * @returns {*}
 */
export const getQiNiuToken = function () {
  return post('java', 'qiniu/getUpToken', {});
};

/**
 * 获取所有的备件来源
 * @returns {*}
 */
export const getSparePartsSources = function () {
  return post('java', 'elcmSepareparts/getSeparepartsSources', {});
};

/**
 * 获取所有的用户
 * @returns {*}
 */
export const getAllUser = function () {
  return post('java', 'webCommon/getUserList', {});
};

/**
 * 获取当前登录用户
 * @returns {*}
 */
export const getUserInfo = function () {
  return post('java', 'webCommon/getUserInfo', {});
};

/**
 * 获取所有的审批类型
 * @returns {*}
 */
export const getApprovalTypes = function () {
  return post('java', 'elcmApproval/getApprovalType', {});
};

/**
 * 获取所有的故障报修任务类型
 * @returns {*}
 */
export const getMalfunctionRepairStatus = function () {
  return post('java', 'elcmMalfunctionRepair/getMalfunctionStatus', {});
};

/**
 * 获取七牛访问域名
 * @returns {*}
 */
export const getQiNiuHost = function () {
  return "http://seal.ovelec.com/";
};

/**
 * 获取七牛访问域名
 * @returns {*}
 */
export const getQiNiuPrefix = function () {
  return "dev_idrip/";
};

