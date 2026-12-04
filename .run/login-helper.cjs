// 验收辅助：静态模式下走真实登录页（admin / 123456），等待真正进入系统后再继续断言
module.exports = async function ensureLogin(ev, sleep, label = '') {
  // Pages 慢加载时登录页可能需要较久才渲染，等待时长可通过 LOGIN_WAIT_MS 调整
  const LOGIN_WAIT_MS = Number(process.env.LOGIN_WAIT_MS || 240000)
  let submitted = false

  for (let i = 0; i < Math.ceil(LOGIN_WAIT_MS / 1000); i++) {
    await sleep(1000)
    const state = await ev(
      "(() => ({ hash: location.hash, inputs: document.querySelectorAll('input').length, mounted: !!document.querySelector('#app')?.children.length }))()"
    )
    if (!state || state.__err) continue

    if (/login/i.test(state.hash || '')) {
      if (!submitted && state.inputs > 0) {
        await ev(`(() => {
          const inputs = [...document.querySelectorAll('input')];
          const user = inputs.find(i => i.type !== 'password');
          const pwd = inputs.find(i => i.type === 'password');
          const codeEl = document.querySelector('[data-captcha-code]');
          const code = codeEl ? codeEl.getAttribute('data-captcha-code') : '';
          const cap = inputs.find(i => /验证码/.test(i.placeholder || '')) ||
            inputs.find(i => i !== user && i !== pwd && i.type !== 'password' && i.type !== 'checkbox');
          if (user) { user.value = 'admin'; user.dispatchEvent(new Event('input', { bubbles: true })); }
          if (pwd) { pwd.value = '123456'; pwd.dispatchEvent(new Event('input', { bubbles: true })); }
          if (cap && code) { cap.value = code; cap.dispatchEvent(new Event('input', { bubbles: true })); }
          const btn = document.querySelector('button.n-button--primary-type.n-button--block') ||
            [...document.querySelectorAll('button')].find(b => /确定|确认|Confirm/i.test(b.textContent || ''));
          if (btn) btn.click();
          return true;
        })()`)
        submitted = true
      }
      // 仍在登录页（等待跳转完成），不能误判为已登录
      continue
    }

    // 已提交过登录且应用已挂载：进入系统成功
    if (submitted && state.mounted) return true

    // 兼容旧版本（预置 token 直接进系统）：应用已挂载且有明确路由时放行
    if (i >= 30 && state.mounted && state.hash && state.hash !== '#/' && state.hash !== '') return true
  }
  console.log('  login timeout:', label)
  return false
}
