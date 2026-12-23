// Runs in the head so the saved colors are applied before the first paint.
;(() => {
  const root = document.documentElement
  const key = 'pfwiki.theme'
  const system = matchMedia('(prefers-color-scheme: dark)')
  const names = new Map([['pink','浅粉'],['red','深红'],['white','白色'],['black','黑色'],['auto','跟随系统']])
  function readMode() {
    try {
      const saved = localStorage.getItem(key)
      if (names.has(saved)) return saved
      const legacy = localStorage.getItem('pfwiki.dark') ?? localStorage.getItem('rca.dark')
      return legacy === 'true' ? 'red' : 'pink'
    } catch { return 'pink' }
  }
  let mode = readMode()
  let trigger, menu, choices
  function apply() {
    const color = mode === 'auto' ? (system.matches ? 'red' : 'pink') : mode
    root.classList.add('switching-theme')
    root.dataset.theme = color
    root.classList.toggle('dark',color === 'red' || color === 'black')
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--paper').trim()
    requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('switching-theme')))
    if (!trigger) return
    const description = mode === 'auto' ? '跟随系统 · ' + names.get(color) : names.get(color)
    trigger.title = '切换主题，当前为' + description
    trigger.setAttribute('aria-label',trigger.title)
    for (const button of choices) button.setAttribute('aria-checked',String(button.dataset.mode === mode))
  }
  apply()
  system.addEventListener('change',()=>{if (mode === 'auto') apply()})
  window.addEventListener('storage',event=>{
    if (event.key === key || event.key === null) { mode = readMode(); apply() }
  })
  window.addEventListener('pageshow',event=>{
    if (event.persisted) { mode = readMode(); apply() }
  })
  document.addEventListener('DOMContentLoaded',()=>{
    trigger = document.getElementById('theme')
    menu = document.getElementById('pf-choices')
    const container = trigger.parentElement
    choices = Array.from(menu.querySelectorAll('[data-mode]'))
    apply()
    function close(restore = false) {
      menu.hidden = true
      trigger.setAttribute('aria-expanded','false')
      if (restore) trigger.focus({preventScroll:true})
    }
    function open(target) {
      menu.hidden = false
      trigger.setAttribute('aria-expanded','true')
      const active = target || choices.find(b=>b.dataset.mode === mode)
      active.focus({preventScroll:true})
      active.scrollIntoView({block:'nearest'})
    }
    trigger.addEventListener('click',()=>menu.hidden ? open() : close(true))
    menu.addEventListener('click',event=>{
      const button = event.target.closest('[data-mode]')
      if (!button) return
      mode = button.dataset.mode
      try { localStorage.setItem(key,mode) } catch { /* Use the selection for this page. */ }
      apply()
      close(true)
    })
    container.addEventListener('keydown',event=>{
      const {key} = event
      if (menu.hidden && key !== 'ArrowDown' && key !== 'ArrowUp') return
      if (!['Escape','Home','End','ArrowUp','ArrowDown'].includes(key)) return
      event.preventDefault()
      event.stopPropagation()
      if (key === 'Escape') return close(true)
      if (menu.hidden || key === 'Home' || key === 'End') {
        return open(choices[key === 'ArrowUp' || key === 'End' ? choices.length - 1 : 0])
      }
      const i = choices.indexOf(document.activeElement)
      const offset = key === 'ArrowDown' ? 1 : -1
      open(choices[(i + offset + choices.length) % choices.length])
    })
    const outside = event=>{if (!menu.hidden && !container.contains(event.target)) close()}
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    window.addEventListener('hashchange',()=>close())
  })
})()
