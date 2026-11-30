'use strict'

let filter_charge_Type = function (val) {
  let map = {
    1: '平价',
    2: '分时',
    3: '阶梯',
    4: '分时+阶梯',
  }
  return map[val];
}

export { filter_charge_Type }
