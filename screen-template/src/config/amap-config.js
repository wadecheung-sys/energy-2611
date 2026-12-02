/**
 * 高德地图配置文件
 * 根据环境自动切换Key和安全密钥
 */

// 开发环境Key和安全密钥
const developmentKey = ''// 本地key 本地开发时使用
const developmentSecurityCode = ''// 本地安全密钥


// 生产环境Key和安全密钥
const productionKey = ''// 生产环境key 建议在申请key时增加域名限制,避免key被盗用
const productionSecurityCode = ''// 生产环境安全密钥

// 根据环境切换
const isProduction = import.meta.env.MODE === 'production'
const amapKey = isProduction ? productionKey : developmentKey
const securityJsCode = isProduction ? productionSecurityCode : developmentSecurityCode

// 导出给其他模块使用
export const key = amapKey
export const security = securityJsCode

// 地图默认配置（可按需使用）
export const mapConfig = {
    key: amapKey,
    securityJsCode: securityJsCode
}

/**
 * 是否有“有效”的 key 配置
 * 规则：key 和 securityJsCode 两个都非空才算有效
 */
export const hasValidKey = () => {
    const hasKey = !!(amapKey && amapKey.trim() !== '')
    const hasSec = !!(securityJsCode && securityJsCode.trim() !== '')
    return hasKey && hasSec
}
