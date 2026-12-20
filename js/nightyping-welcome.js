(() => {
  const greetings = [
    [0, '夜深了，早点休息，少熬夜。'],
    [5, '上午好，一日之计在于晨！'],
    [11, '中午好，该吃午饭了。'],
    [13, '下午好，休息一下吧！'],
    [15, '三点几啦，一起饮茶呀！'],
    [16, '夕阳无限好！'],
    [19, '晚上好，夜生活嗨起来！']
  ]

  function updateWelcome() {
    const message = document.querySelector('#welcome-info .welcome-message')
    if (!message) return
    const hour = new Date().getHours()
    const index = greetings.findIndex(([start], i) => hour >= start && (i === greetings.length - 1 || hour < greetings[i + 1][0]))
    message.textContent = greetings[index][1]
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateWelcome, { once: true })
  else updateWelcome()
  document.addEventListener('pjax:complete', updateWelcome)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateWelcome() })
})()
