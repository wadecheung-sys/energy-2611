'use strict';
import { get, post } from '@/utils/api';

/**
 * 获取厂区列表
 * @returns {*}
 */
export const getFactoryList = function () {
  return post('java', 'webCommon/getFactory', {});
};

/**
 * 获取建筑列表
 * @param fid 厂区id
 * @returns {*}
 */
export const getBuildingList = function (fid) {
  return post('java', 'webCommon/getBuilding', {factory_id: fid || ''});
};

/**
 * 获取楼宇树
 * @param fid
 * @returns {*}
 */
export const getCategoryTree = function () {
  return post('java', 'webSjfReport/getCategoryTree', {});
};

/**
 * 获取缴费方式列表
 * @returns {*}
 */
export const getPaymentTypeList=function () {
  return post('java', 'webSjfAdmin/getPaymentType', {});
}

/**
 * 获取缴费用户类型列表
 * @returns {*}
 */
export const getHouseTypeList=function () {
  return post('java', 'webSjfAdmin/houseType', {});
}


/**
 * 获取缴费单位信息
 * @returns {*}
 */
export const getChargeCompanyInfo=function () {
  return post('java', 'webSjfAdmin/getChargeUnit', {});
}

/**
 * 电量缴费方式
 * @returns {*}
 */
export const getRatePaymentTypeList=function () {
  return Promise.resolve(
    [
      {
        "id": 1,
        "name": "平价"
      },
      {
        "id": 2,
        "name": "分时"
      },
      {
        "id": 3,
        "name": "阶梯"
      },
      {
        "id": 4,
        "name": "分时+阶梯"
      },
    ]
  );
}

