// Shared by the Wiki and RC Archive. Resolve the palette before the first paint.
;(() => {
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: dark)')
  const pairs = [
    [['pink','浅粉'], ['red','深红']],
    [['blue','浅蓝'], ['navy','深蓝']],
    [['green','浅绿'], ['forest','深绿']],
    [['yellow','浅黄'], ['amber','深黄']],
    [['white','白色'], ['black','黑色']]
  ]
  const labels = new Map(pairs.flat())
  const finishes = new Map([['solid','纯色'],['gradient','同色渐变'],['spectrum','四色渐变']])
  const keys = ['pfwiki.theme','pfwiki.pair','pfwiki.finish']
  function read() {
    try {
      const [mode,pair,finish] = keys.map(k=>localStorage.getItem(k))
      const legacy = localStorage.getItem('pfwiki.dark') ?? localStorage.getItem('rca.dark')
      const fixed = labels.has(mode) ? mode : (legacy === 'true' ? 'red' : 'pink')
      return {
        color:mode === 'auto' ? (labels.has(pair) ? pair : 'pink') : fixed,
        auto:mode === 'auto',
        finish:finishes.has(finish) ? finish : null
      }
    } catch { return {color:'pink',auto:false,finish:null} }
  }
  let state = read()
  let trigger, menu, auto, choices, surfaces
  function pair() { return pairs.find(row=>row.some(([id])=>id === state.color)) }
  function apply() {
    const row = pair()
    const color = state.auto ? row[Number(system.matches)][0] : state.color
    const finish = state.finish ?? (row[0][0] === 'white' ? 'solid' : 'gradient')
    root.classList.add('switching-theme')
    root.dataset.theme = color
    root.dataset.finish = finish
    root.classList.toggle('dark',color === row[1][0])
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--paper').trim()
    requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('switching-theme')))
    if (!trigger) return
    const description = [state.auto ? '跟随系统' : '',labels.get(color),finishes.get(finish)].filter(Boolean).join(' · ')
    trigger.title = '切换主题，当前为' + description
    trigger.setAttribute('aria-label',trigger.title)
    auto.setAttribute('aria-checked',String(state.auto))
    auto.querySelector('small').textContent = row.map(([,name])=>name).join(' / ')
    for (const button of [...choices,...surfaces]) {
      const checked = button.dataset.mode === color || button.dataset.finish === finish
      button.setAttribute('aria-checked',String(checked))
      button.tabIndex = checked ? 0 : -1
    }
  }
  function save() {
    try {
      const values = [state.auto ? 'auto' : state.color,pair()[0][0],state.finish]
      keys.forEach((key,i)=>values[i] == null ? localStorage.removeItem(key) : localStorage.setItem(key,values[i]))
    } catch { /* Private browsing may limit storage. Keep current page usable. */ }
    apply()
  }
  apply()
  system.addEventListener('change',()=>{if (state.auto) apply()})
  window.addEventListener('storage',event=>{
    if (event.key === null || keys.includes(event.key)) { state = read(); apply() }
  })
  window.addEventListener('pageshow',event=>{
    if (event.persisted) { state = read(); apply() }
  })
  document.addEventListener('DOMContentLoaded',()=>{
    trigger = document.getElementById('theme')
    menu = document.getElementById('pf-choices')
    auto = menu.querySelector('[data-mode=auto]')
    const container = trigger.parentElement
    function makeButtons(items,attr,selector) {
      const group = menu.querySelector(selector)
      return Array.from(items,([value,name])=>{
        const button = document.createElement('button')
        button.type = 'button'
        button.setAttribute('role','radio')
        button.dataset[attr] = value
        const sample = document.createElement('span')
        sample.className = attr === 'mode' ? 'pf-swatch' : 'pf-strip'
        sample.setAttribute('aria-hidden','true')
        button.append(sample,name)
        group.append(button)
        return button
      })
    }
    choices = makeButtons(labels,'mode','.pf-colors')
    surfaces = makeButtons(finishes,'finish','.pf-surfaces')
    apply()
    function close(restore = false) {
      menu.hidden = true
      trigger.setAttribute('aria-expanded','false')
      if (restore) trigger.focus({preventScroll:true})
    }
    function open() {
      menu.hidden = false
      menu.scrollTop = 0
      trigger.setAttribute('aria-expanded','true')
      choices.find(b=>b.tabIndex === 0).focus({preventScroll:true})
    }
    function select(button) {
      if (button === auto) {
        state.color = root.dataset.theme
        state.auto = !state.auto
      } else if (button.dataset.mode) {
        state.color = button.dataset.mode
        state.auto = false
      } else if (button.dataset.finish) {
        state.finish = button.dataset.finish
      } else return
      save()
    }
    trigger.addEventListener('click',()=>menu.hidden ? open() : close(true))
    menu.addEventListener('click',event=>{
      const button = event.target.closest('button')
      if (!button) return
      select(button)
      if (choices.includes(button)) close(true)
    })
    container.addEventListener('keydown',event=>{
      const {key,target} = event
      if (!menu.hidden && key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        return close(true)
      }
      if (target === trigger && (key === 'ArrowDown' || key === 'ArrowUp')) {
        event.preventDefault()
        return open()
      }
      if (menu.hidden || target.getAttribute('role') !== 'radio') return
      const colors = choices.includes(target)
      const group = colors ? choices : surfaces
      const i = group.indexOf(target)
      const step = colors ? 2 : 1
      const next = {Home:0,End:group.length-1,ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-step,ArrowDown:i+step}[key]
      if (!Number.isInteger(next)) return
      event.preventDefault()
      event.stopPropagation()
      const button = group[(next + group.length) % group.length]
      select(button)
      button.focus()
    })
    const outside = event=>{if (!menu.hidden && !container.contains(event.target)) close()}
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    window.addEventListener('hashchange',()=>close())
  })
})()
