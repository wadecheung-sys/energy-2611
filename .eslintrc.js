// https://eslint.org/docs/user-guide/configuring

module.exports = {
  root: true,
  parserOptions: {
    parser: 'babel-eslint'
  },
  env: {
    browser: true,
  },
  extends: [
    // https://github.com/vuejs/eslint-plugin-vue#priority-a-essential-error-prevention
    // consider switching to `plugin:vue/strongly-recommended` or `plugin:vue/recommended` for stricter rules.
    'plugin:vue/essential',
    // https://github.com/standard/standard/blob/master/docs/RULES-en.md
    'standard'
  ],
  // required to lint *.vue files
  plugins: [
    'vue'
  ],
  // add your custom rules here
  // 数字：0表示不不处理，1表示警告，2表示错误并退出
  rules: {
    // 'indent': ['error', 2],
    'indent': ["error", 2,
      { "FunctionDeclaration": {"body": 1, "parameters": 2} }
    ],
    // 'vue/script-indent': ['error', 2,
    //   {'baseIndent': 1}
    // ,
    // {'VariableDeclarator': "first"},
    // {'SwitchCase': 1},
    // { "MemberExpression": 1 }
    // ],
    // 关闭数组，对象最后一个元素后的逗号检查
    'comma-dangle': 0,
    // allow async-await
    'generator-star-spacing': 'off',
    // allow debugger during development
    'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
    'no-console': 2,
    'no-alert': 0,
    'eqeqeq': [2, 'always'], // 要求使用 === 和 !==
    'semi': [0, 'always'], //语句强制分号结尾
    'overrides': [{'files': ['*.vue'], 'rules': {'index': 'off'}}],
    'quotes':0,
    "spaced-comment": 0,//注释风格不要有空格
  }
}
