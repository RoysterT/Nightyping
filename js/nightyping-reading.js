(() => {
  const prefix = 'nightyping-like:'
  function refresh() {
    document.querySelectorAll('[data-nightyping-like]').forEach(button => {
      try {
        button.setAttribute('aria-pressed', String(localStorage.getItem(prefix + button.dataset.nightypingLike) === '1'))
      } catch {
        button.disabled = true
        const status = button.parentElement.querySelector('.nightyping-like-status')
        if (status) status.textContent = '浏览器无法保存本机设置'
      }
    })
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-nightyping-like]')
    if (!button) return
    const status = button.parentElement.querySelector('.nightyping-like-status')
    try {
      const key = prefix + button.dataset.nightypingLike
      const liked = localStorage.getItem(key) !== '1'
      if (liked) localStorage.setItem(key, '1')
      else localStorage.removeItem(key)
      refresh()
      if (status) status.textContent = liked ? '已保存在本机' : '已取消本机喜欢'
    } catch {
      if (status) status.textContent = '浏览器无法保存本机设置'
    }
  })
  document.addEventListener('DOMContentLoaded', refresh)
  document.addEventListener('pjax:complete', refresh)
  window.addEventListener('storage', refresh)
  if (document.readyState !== 'loading') refresh()
})()
