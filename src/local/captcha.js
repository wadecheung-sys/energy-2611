/**
 * 本地验证码图片（对应后端接口 login/yzm）
 * --------------------------------------------------------------
 * 原工程验证码图片由后端生成；本地数据层用 canvas 生成 4 位数字图片，
 * 与 sidentify.vue 原组件的尺寸（112×31）和数字库（1234567890）保持一致。
 * 校验在 login/login 中进行：一次校验无论成功与否都作废当前验证码。
 */
import md5 from 'js-md5'

const WIDTH = 112
const HEIGHT = 31
const DIGITS = '1234567890'

let currentCode = ''

function random (min, max) {
  return Math.floor(Math.random() * (max - min) + min)
}

function randomColor (min, max) {
  return `rgb(${random(min, max)},${random(min, max)},${random(min, max)})`
}

function generateCode () {
  let code = ''
  for (let i = 0; i < 4; i++) code += DIGITS.charAt(random(0, DIGITS.length))
  return code
}

function draw (code) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = randomColor(230, 255)
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  for (let i = 0; i < 4; i++) {
    ctx.textBaseline = 'middle'
    ctx.font = `${random(22, 28)}px Arial`
    ctx.fillStyle = randomColor(20, 120)
    const x = 12 + i * 24
    const y = HEIGHT / 2 + random(-4, 4)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((random(-22, 22) * Math.PI) / 180)
    ctx.fillText(code.charAt(i), 0, 0)
    ctx.restore()
  }
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = randomColor(120, 220)
    ctx.beginPath()
    ctx.moveTo(random(0, WIDTH), random(0, HEIGHT))
    ctx.lineTo(random(0, WIDTH), random(0, HEIGHT))
    ctx.stroke()
  }
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = randomColor(80, 220)
    ctx.fillRect(random(0, WIDTH), random(0, HEIGHT), 1.5, 1.5)
  }
  return canvas.toDataURL('image/png')
}

function dataUrlToBytes (dataUrl) {
  const b64 = dataUrl.split(',')[1]
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

/** 生成新验证码；返回 { dataUrl, bytes }，供 adapter 按 responseType 选择返回形式 */
export function create () {
  currentCode = generateCode()
  const dataUrl = draw(currentCode)
  return { dataUrl, bytes: dataUrlToBytes(dataUrl) }
}

/** 校验当前验证码（不作废） */
export function check (input) {
  return currentCode !== '' && String(input || '').trim() === currentCode
}

/** 作废当前验证码 */
export function clear () {
  currentCode = ''
}

export function current () {
  return currentCode
}

export const md5hex = (s) => md5(String(s))
