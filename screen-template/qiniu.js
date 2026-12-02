import path from 'path'
import fs from 'fs'
import qiniu from 'qiniu'
import { hostname } from 'os'
import qiniuPrefix from './qiniu-upload-prefiex.js'

// 没有密钥的话就不执行上传
if (qiniuPrefix.accessKey) {
    // 自己七牛云的秘钥
    var accessKey = qiniuPrefix.accessKey
    var secretKey = qiniuPrefix.secretKey
    var mac = new qiniu.auth.digest.Mac(accessKey, secretKey)
    var config = new qiniu.conf.Config()

    // 空间对应的机房，zone_z1代表华北，其他配置参见七牛云文档
    // Zone_z0 华东
    // Zone_z1 华北
    // Zone_z2 华南
    // Zone_na0 北美
    // Zone_as0 东南亚
    // Zone_cn-east-2 华东-浙江2
    config.zone = qiniu.zone.Zone_z0
    // 是否使用https域名
    config.useHttpsDomain = true
    // 上传是否使用cdn加速
    config.useCdnDomain = true

    var formUploader = new qiniu.form_up.FormUploader(config)
    var putExtra = new qiniu.form_up.PutExtra()

    // 文件前缀
    const prefix = qiniuPrefix.prefix || ''

    // 获取当前主机名
    const currentHostname = hostname()
    const isTargetHost = currentHostname === 'zhaowanjundeMac-mini.local'

    // 排除不上传的文件名列表
    const EXCLUDE_FILES = ['index.html']

    // 最大并发上传数
    const MAX_CONCURRENT_UPLOADS = 10

    // 单文件最大重试次数
    const MAX_RETRY = 10

    // 上传队列
    const uploadQueue = []

    // 当前正在上传的数量
    let activeUploads = 0

    // 是否已经终止
    let isAborted = false

    // 总数统计
    let totalFiles = 0
    let finishedFiles = 0

    function sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms))
    }

    function isRetryableError(err) {
        const text = `${err?.code || ''} ${err?.message || ''}`.toUpperCase()
        return (
            text.includes('ETIMEDOUT') ||
            text.includes('ECONNRESET') ||
            text.includes('EAI_AGAIN') ||
            text.includes('TIMEOUT') ||
            text.includes('SOCKET HANG UP')
        )
    }

    function getUploadKey(localFile) {
        let str = null
        if (localFile.indexOf('./dist\\') >= 0) {
            str = localFile.replace('./dist\\', '')
        } else if (localFile.indexOf('./dist/') >= 0) {
            str = localFile.replace('./dist/', '')
        } else {
            str = localFile
        }

        let key = prefix + str
        key = key.replace(/\\/g, '/')
        return key
    }

    function createUploadToken(bucket, key) {
        var options = {
            scope: bucket,
        }
        var putPolicy = new qiniu.rs.PutPolicy(options)
        return putPolicy.uploadToken(mac)
    }

    function uploadOnce(localFile) {
        return new Promise((resolve, reject) => {
            const key = getUploadKey(localFile)
            const uploadToken = createUploadToken(qiniuPrefix.space, key)

            formUploader.putFile(uploadToken, key, localFile, null, function (respErr, respBody, respInfo) {
                if (respErr) {
                    return reject(respErr)
                }

                if (respInfo && respInfo.statusCode == 200) {
                    console.log(`✅ 上传成功: ${key}`)
                    return resolve(respBody)
                } else {
                    const err = new Error(
                        `上传失败: ${localFile}, statusCode=${respInfo?.statusCode}, body=${JSON.stringify(respBody)}`
                    )
                    return reject(err)
                }
            })
        })
    }

    async function uploadWithRetry(localFile) {
        let lastErr = null

        for (let attempt = 1; attempt <= MAX_RETRY; attempt++) {
            if (isAborted) {
                throw new Error('上传任务已终止')
            }

            try {
                const key = getUploadKey(localFile)
                console.log(`📤 开始上传: ${localFile} -> ${key}（${attempt}/${MAX_RETRY}）`)
                await uploadOnce(localFile)
                return
            } catch (err) {
                lastErr = err
                console.log(`❌ ${localFile} 文件上传失败（${attempt}/${MAX_RETRY}）`)
                console.log('错误信息:', err?.message || err)

                if (!isRetryableError(err) && attempt < MAX_RETRY) {
                    console.log('⚠️ 非典型网络错误，仍按重试策略继续...')
                }

                if (attempt >= MAX_RETRY) {
                    throw new Error(`文件上传失败超过 ${MAX_RETRY} 次，终止程序：${localFile}\n${err?.message || err}`)
                }

                await sleep(attempt * 1000)
            }
        }

        throw lastErr
    }

    function processQueue(resolve, reject) {
        if (isAborted) {
            return
        }

        while (activeUploads < MAX_CONCURRENT_UPLOADS && uploadQueue.length > 0 && !isAborted) {
            const localFile = uploadQueue.shift()
            activeUploads++

            uploadWithRetry(localFile)
                .then(() => {
                    activeUploads--
                    finishedFiles++
                    console.log(`📊 进度: ${finishedFiles}/${totalFiles}`)
                    checkDone(resolve)
                    processQueue(resolve, reject)
                })
                .catch((err) => {
                    activeUploads--
                    isAborted = true
                    console.error('❌ 七牛上传任务失败，程序终止')
                    console.error(err?.stack || err)
                    reject(err)
                })
        }
    }

    function checkDone(resolve) {
        if (!isAborted && uploadQueue.length === 0 && activeUploads === 0) {
            console.log('🎉 七牛上传全部完成')
            resolve()
        }
    }

    function runUploadQueue() {
        return new Promise((resolve, reject) => {
            if (uploadQueue.length === 0) {
                console.log('⚠️ 没有需要上传的文件')
                resolve()
                return
            }

            processQueue(resolve, reject)
        })
    }

    function collectFiles(param) {
        return new Promise((resolve, reject) => {
            const files = []

            function walk(currentPath, done) {
                fs.stat(currentPath, function (err, stats) {
                    if (err) {
                        return done(err)
                    }

                    if (stats.isDirectory()) {
                        fs.readdir(currentPath, function (err, list) {
                            if (err) {
                                return done(err)
                            }

                            let pending = list.length
                            if (!pending) return done(null)

                            list.forEach((e) => {
                                var absolutePath = path.join(currentPath, e)
                                walk(absolutePath, function (err) {
                                    if (err) {
                                        return done(err)
                                    }
                                    pending--
                                    if (!pending) done(null)
                                })
                            })
                        })
                    } else {
                        const fileName = path.basename(currentPath)
                        if (EXCLUDE_FILES.includes(fileName)) {
                            console.log(`⏭️ 跳过文件：${currentPath}`)
                            return done(null)
                        }

                        files.push('./' + currentPath.replace(/\\/g, '/'))
                        done(null)
                    }
                })
            }

            walk(param, function (err) {
                if (err) {
                    reject(err)
                } else {
                    resolve(files)
                }
            })
        })
    }

    // 简化后的主函数 - 直接上传不删除
    async function main() {
        console.log('🚀 开始执行上传任务...')
        console.log(`当前主机名: ${currentHostname}`)
        console.log(`目标空间: ${qiniuPrefix.space}`)
        console.log(`目标前缀: ${prefix}`)
        console.log(`最大并发上传数: ${MAX_CONCURRENT_UPLOADS}`)
        console.log(`单文件最大重试次数: ${MAX_RETRY}`)

        console.log('\n📤 开始扫描 dist 文件...')
        const files = await collectFiles('./dist')

        totalFiles = files.length
        files.forEach(file => uploadQueue.push(file))

        console.log(`📄 共发现 ${totalFiles} 个待上传文件`)
        console.log('📤 开始上传文件（不删除旧文件）...')

        await runUploadQueue()
    }

    main().catch((err) => {
        console.error('❌ 程序执行失败')
        console.error(err?.stack || err)
        process.exit(1)
    })
} else {
    console.log('❌ 未配置七牛云密钥，跳过上传任务')
}