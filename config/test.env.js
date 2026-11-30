'use strict'
const merge = require('webpack-merge')
const devEnv = require('./dev.env')

module.exports = merge(devEnv, {
  NODE_ENV: '"testing"',
  P_API:'"http://new.ove-idrip.com/s1/"',
  J_API:'"http://new.ove-idrip.com/s2/"'
})
