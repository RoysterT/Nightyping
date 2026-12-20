(() => {
  const key = 'nightyping-appearance'
  const root = document.documentElement
  const dialog = document.createElement('dialog')
  dialog.id = key
  dialog.setAttribute('aria-labelledby', 'appearance-title')
  dialog.innerHTML = `
    <form method="dialog">
      <h2 id="appearance-title">美化设置</h2>
      <fieldset><legend>显示偏好</legend>
        <label>卡片不透明度 <output></output><input name="opacity" type="range" value="86"></label>
        <label>模糊半径 <output></output><input name="blur" type="range" value="12"></label>
        <div class="np-switches">
          <label><input type="checkbox" name="glass" checked> 背景模糊</label>
          <label><input type="checkbox" name="aside" checked> 显示侧栏</label>
          <label><input type="checkbox" name="neon"> 夜间霓虹</label>
          <label><input type="checkbox" name="stars"> 夜间星空</label>
          <label><input type="checkbox" name="snow"> 白天雪花</label>
          <label><input type="checkbox" name="fps"> 帧率监测</label>
        </div>
        <label>飘落特效 <select name="fall"><option value="">关闭</option><option>🌸 樱花</option><option>🍁 枫叶</option></select></label>
      </fieldset>
      <fieldset><legend>字体与配色</legend>
        <label>全站字体 <select name="font">
          <option value="">系统默认</option><option>Nightyping Title</option><option>Nightyping Mono</option>
          <option value="KaiTi, STKaiti, cursive">楷体</option><option value="SimSun, serif">宋体</option>
          <option value="LXGW WenKai">霞鹜文楷</option>
          <option>MiSans</option><option>筑紫A丸</option><option>汉仪唐美人</option><option>甜甜圈海报</option><option>优设好身体</option>
        </select></label>
        <label>主题色 <input type="color" name="accent" value="#3279b4"></label>
      </fieldset>
      <fieldset><legend>背景设置</legend>
        <label>背景 <select name="wall">
          <option value="default">自动（日夜与移动端）</option>
          <option value="ocean">海蓝</option><option value="warm">暖杏</option><option value="dusk">暮紫</option>
          <option value="sky">渐变 · 晨空</option><option value="sunset">渐变 · 晚霞</option>
          <option value="solid">自定义纯色</option><option value="url">自定义图片 / 壁纸 API</option>
        </select></label>
        <input type="color" name="solid" aria-label="纯色背景">
        <input type="url" name="image" aria-label="图片地址" placeholder="https://…">
        <div class="np-wallpapers"></div>
      </fieldset>
      <div class="np-actions"><button type="reset">恢复默认</button><button formnovalidate>完成</button></div>
    </form>`
  const form = dialog.querySelector('form')
  const fields = form.elements
  const inputs = [...form.querySelectorAll('input, select')]
  const wallpapers = { sky: 'linear-gradient(#7f7fd5,#86a8e7,#91eae4)', sunset: 'linear-gradient(#355c7d,#6c5b7b,#c06c84)' }
  for (const [i, file] of ['mobile_day','mobile_night', ...Array.from({ length: 8 }, (_, i) => 'cover-00' + (i + 1))].entries()) {
    const name = (i < 2 ? '手机壁纸 ' : '插画 ') + (i < 2 ? i + 1 : i - 1)
    const path = './assets/brand/' + (i < 2 ? 'backgrounds/' : 'covers/') + file + '.webp'
    wallpapers[file] = 'url("' + path + '")'
    fields.wall.add(new Option(name, file))
    const button = document.createElement('button')
    button.type = 'button'
    button.title = name
    button.setAttribute('aria-label', name)
    button.style.backgroundImage = wallpapers[file]
    button.onclick = () => { fields.wall.value = file; apply() }
    form.querySelector('.np-wallpapers').append(button)
  }

  const effects = document.createElement('div')
  effects.id = 'np-effects'
  effects.setAttribute('aria-hidden', 'true')
  const counter = document.createElement('div')
  counter.id = 'np-fps'
  document.body.append(dialog, effects, counter)
  let frame
  function monitor(enabled) {
    counter.hidden = !enabled
    if (!enabled) {
      cancelAnimationFrame(frame)
      frame = null
      return
    }
    if (frame) return
    let start = performance.now(), count = 0
    function tick(now) {
      count++
      if (now - start >= 1000) {
        counter.textContent = Math.round(count * 1000 / (now - start)) + ' FPS'
        count = 0
        start = now
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  let requestedFont
  let activeFont = ''
  async function applyFont(font) {
    if (font === requestedFont) return
    requestedFont = font
    if (font === activeFont) return
    // Keep the previous face in use until the selected web font is ready.
    if (font && !font.includes(',')) {
      try {
        const faces = await document.fonts.load('16px "' + font + '"')
        if (!faces.length) throw new Error('Missing font face')
      } catch {
        if (requestedFont !== font) return
        fields.font.value = activeFont
        apply()
        return
      }
    }
    if (requestedFont !== font) return
    activeFont = font
    root.style.setProperty('--np-font', font)
    root.classList.toggle('np-font', !!font)
  }

  function apply() {
    const prefs = Object.fromEntries(inputs.map(el => [el.name, el.type === 'checkbox' ? el.checked : el.value]))
    fields.opacity.previousElementSibling.value = prefs.opacity + '%'
    fields.blur.previousElementSibling.value = prefs.blur + 'px'
    fields.blur.disabled = !prefs.glass
    fields.solid.hidden = prefs.wall !== 'solid'
    fields.image.hidden = prefs.wall !== 'url'
    const style = root.style
    style.setProperty('--panel-opacity', prefs.opacity + '%')
    style.setProperty('--panel-blur', (prefs.glass ? prefs.blur : 0) + 'px')
    style.setProperty('--theme-color', prefs.accent)
    style.setProperty('--btn-bg', prefs.accent)
    applyFont(prefs.font)
    root.classList.toggle('hide-aside', !prefs.aside)
    root.classList.toggle('np-neon', prefs.neon)
    let wallpaper = wallpapers[prefs.wall]
    if (prefs.wall === 'solid') wallpaper = prefs.solid
    if (prefs.wall === 'url') {
      try {
        const url = new URL(prefs.image)
        if (url.protocol === 'https:' || url.origin === location.origin) wallpaper = 'url("' + url.href + '")'
      } catch {}
    }
    style.setProperty('--nightyping-background', wallpaper || '')
    if (wallpaper || ['warm','ocean','dusk'].includes(prefs.wall)) root.dataset.nightypingBackground = prefs.wall
    else delete root.dataset.nightypingBackground
    for (const button of form.querySelectorAll('.np-wallpapers button')) {
      button.setAttribute('aria-pressed', button.title === fields.wall.selectedOptions[0]?.text)
    }
    const mode = [prefs.fall, prefs.snow, prefs.stars].join('/')
    if (effects.dataset.mode !== mode) {
      effects.dataset.mode = mode
      effects.replaceChildren()
      for (const [type, symbol] of [['snow', prefs.snow && '❄'], ['stars', prefs.stars && '✦'], ['fall', prefs.fall.split(' ')[0]]]) {
        if (!symbol) continue
        for (let i = 0; i < 26; i++) {
          const item = document.createElement('span')
          item.className = type
          item.textContent = symbol
          item.style.cssText = `left:${Math.random()*100}%;top:${type === 'stars' ? Math.random()*100 : -5}%;animation-delay:-${Math.random()*16}s;animation-duration:${6+Math.random()*10}s`
          effects.append(item)
        }
      }
    }
    monitor(prefs.fps)
    try { localStorage.setItem(key, JSON.stringify(prefs)) } catch {}
  }
  fields.aside.checked = !root.classList.contains('hide-aside')
  try {
    const saved = JSON.parse(localStorage.getItem(key)) || { wall: localStorage.getItem('nightyping-background') || 'default' }
    for (const el of inputs) {
      if (Object.hasOwn(saved, el.name)) el[el.type === 'checkbox' ? 'checked' : 'value'] = saved[el.name]
    }
  } catch {}
  apply()
  form.oninput = apply
  form.onreset = () => setTimeout(apply, 0)
  function openAppearance() {
    fields.aside.checked = !root.classList.contains('hide-aside')
    dialog.showModal()
  }
  // Keep Butterfly responsible for theme persistence and plugin updates.
  let switching = false
  function switchTheme(button) {
    const toggle = document.getElementById('darkmode')
    if (!toggle || switching) return
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      toggle.click()
      return
    }
    const { left, top, width, height } = button.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    root.style.setProperty('--np-origin', x + 'px ' + y + 'px')
    root.style.setProperty('--np-radius', Math.ceil(radius) + 'px')
    root.classList.add('np-switching')
    switching = true
    const transition = document.startViewTransition(() => toggle.click())
    transition.ready.catch(() => {}) // A hidden tab may skip the animation.
    transition.finished.finally(() => {
      root.classList.remove('np-switching')
      root.style.removeProperty('--np-origin')
      root.style.removeProperty('--np-radius')
      switching = false
    })
  }

  document.addEventListener('click', e => {
    if (e.target.closest('#hide-aside-btn')) setTimeout(() => {
      fields.aside.checked = !root.classList.contains('hide-aside')
      apply()
    }, 0)
    const action = e.target.closest('[data-nightyping-action]')?.dataset.nightypingAction
    if (action === 'appearance') openAppearance()
    if (action === 'theme') switchTheme(e.target.closest('button'))
  })
  document.addEventListener('keydown', e => {
    const group = e.target.closest('.site-page.group[role="button"]')
    if (group && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      group.click()
    }
  })
})()

document.addEventListener('click', event => {
  const link = event.target.closest('[data-random-posts]')
  if (!link) return
  const paths = JSON.parse(link.dataset.randomPosts)
  if (paths.length) link.href = paths[Math.floor(Math.random() * paths.length)]
})

function updateNightypingRuntime() {
  const board = document.getElementById('workboard')
  if (!board) return
  const minutes = Math.floor((Date.now() - Date.parse('2023-07-12T18:52:27+08:00')) / 60000)
  board.textContent = `本站已运行 ${Math.floor(minutes / 1440)} 天 ${Math.floor(minutes / 60) % 24} 小时 ${minutes % 60} 分钟`
}
updateNightypingRuntime()
setInterval(updateNightypingRuntime, 60000)



// 关于页的彩色文字跟随指针，兼容 PJAX 页面切换。
document.addEventListener('pointermove', event => {
  const banner = event.target.closest('.np-hello')
  if (!banner || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const text = banner.querySelector('strong')
  const rect = text.getBoundingClientRect()
  text.style.setProperty('--x', (event.clientX - rect.left) + 'px')
  text.style.setProperty('--y', (event.clientY - rect.top) + 'px')
})
