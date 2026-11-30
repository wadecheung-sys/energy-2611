'use strict';
/**
 * 兼容层：原工程使用 libsass(node-sass 4)，其接受 `/deep/` 深度选择器；
 * 当前构建链使用 dart-sass，会以 "Expected selector" 拒绝 `/deep/`。
 * vue-loader 13.7 的 scoped 插件只识别 `>>>` 与 `/deep/`（不识别 `::v-deep`），
 * 且两者在 scoped 处理上的语义完全一致（[data-v-x] 后代选择器）。
 * 因此此处把 `/deep/` 等价转换为 `>>> `，再交给真正的 sass-loader，
 * 使 src 目录下的 .vue / .scss 源文件保持原样、不做改动。
 */
const path = require('path')
const sassLoader = require('sass-loader')

const LEGACY_DEEP = /\/deep\//g

module.exports = function (source) {
  const transformed = typeof source === 'string'
    ? source.replace(LEGACY_DEEP, '>>> ')
    : source
  return sassLoader.call(this, transformed)
}
