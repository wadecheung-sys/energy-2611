// 验收辅助：静态模式下走真实登录页（admin / 123456），等待进入系统后再继续断言
module.exports = async function ensureLogin(ev, sleep, label = '') {
  for (let i = 0; i < 60; i++) {
    await sleep(1000)
    const state = await ev(
      "(() => ({ hash: location.hash, inputs: document.querySelectorAll('input').length, buttons: document.querySelectorAll('button').length }))()"
    )
    if (!state || state.__err) continue

    if (/login/i.test(state.hash || '')) {
      if (state.inputs > 0) {
        await ev(`(() => {
          const inputs = [...document.querySelectorAll('input')];
          const user = inputs.find(i => i.type !== 'password');
          const pwd = inputs.find(i => i.type === 'password');
          if (user) { user.value = 'admin'; user.dispatchEvent(new Event('input', { bubbles: true })); }
          if (pwd) { pwd.value = '123456'; pwd.dispatchEvent(new Event('input', { bubbles: true })); }
          const btn = document.querySelector('button.n-button--primary-type.n-button--block') ||
            [...document.querySelectorAll('button')].find(b => /确定|确认|Confirm/i.test(b.textContent || ''));
          if (btn) btn.click();
          return true;
        })()`)
      }
      continue
    }

    // 已离开登录页（应用已挂载）
    return true
  }
  console.log('  login timeout:', label)
  return false
}
