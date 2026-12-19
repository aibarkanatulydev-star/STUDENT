(() => {
  'use strict'
  const $ = (s,root=document) => root.querySelector(s)
  const all = s => Array.from(document.querySelectorAll(s))
  const root=document.documentElement
  const stage=$('.stage'), screen=$('.screen'), info=$('dialog.info')
  const narrow=matchMedia('(max-width:48rem)')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const choices=all('.pick')
  const ids=choices.map(button=>button.dataset.show)
  const frames=new Map()
  const prefs=new Map()
  let active='day', isAll=false, keys=false, activeMotion
  let device=narrow.matches?'phone':'desktop'
  const inferred=()=>narrow.matches?'phone':'desktop'
  const current=()=>frames.get(active)
  const urlFor=id=> {
    const params=prefs.get(id) || {}
    return id+(params.kk?'-kk':'')+'.html'+(params.mode?'?theme='+params.mode:'')
  }
  function paint(node,frames,ms=185){
    if(reduce.matches||keys||!node?.animate) return
    return node.animate(frames,{duration:ms,easing:'cubic-bezier(.22,.85,.22,1)'})
  }
  function dimensions(){
    if(isAll||!current())return
    const [w,h]=[stage.clientWidth,stage.clientHeight]
    if(!w||!h) return
    let logicalW=w,logicalH=h,scale=1
    if(device==='phone' && !narrow.matches) {
      logicalW=390
      logicalH=844
      scale=Math.min(1,Math.max(0.35,(h-40)/logicalH),w*.485/logicalW)
      if(scale<.72 && w>=800) {
        logicalH=Math.max(570,Math.min(844,h-32))
        scale=Math.min(1,Math.max(.35,(h-32)/logicalH))
      }
    } else if(device==='desktop' && w<1080){
      logicalW=narrow.matches?1366:1220
      scale=w/logicalW
      logicalH=narrow.matches?900:Math.round(h/scale)
    }
    screen.style.width=Math.round(logicalW*scale)+'px'
    screen.style.height=Math.round(logicalH*scale)+'px'
    const frame=current()
    frame.style.width=logicalW+'px'
    frame.style.height=logicalH+'px'
    frame.style.transform='scale('+scale+')'
  }
  function show(id,dev,overview){
    const oldId=active,wasAll=isAll,oldDevice=device
    if(info.open) info.close()
    active=ids.includes(id)?id:'day'
    device=dev==='phone'||dev==='desktop'?dev:inferred()
    isAll=!!overview
    root.classList.toggle('show-all',isAll)
    root.dataset.device=device
    $('.all').hidden=!isAll
    const title=choices[ids.indexOf(active)].textContent.trim()
    document.title='Student OS | '+(isAll?'Все варианты':title)
    if(!isAll) {
      window.scrollTo(0,0)
      if(!current()){
        const frame=document.createElement('iframe')
        frame.title='Student OS. '+title
        frame.src=urlFor(active)
        frame.name='prototype-'+active
        frames.set(active,frame)
        screen.append(frame)
      }
      for (const [id,frame] of frames) frame.hidden=id!==active
      screen.dataset.key=active
      for(const button of choices)button.setAttribute('aria-pressed',button.dataset.show===active)
      for(const button of all('[data-device] button[data-device]'))button.setAttribute('aria-pressed',button.dataset.device===device)
      $('[data-active-title]').textContent=title
      $('.popout').href=urlFor(active)
      for(const box of all('.phone-about,.about-dialog')){
        box.replaceChildren($('#about-'+active).content.cloneNode(true))
        box.scrollTop=0
      }
      dimensions()
      if(oldId!==active || oldDevice!==device || wasAll){
        stage.scrollTop=0
        activeMotion?.cancel()
        const dir=Math.sign(ids.indexOf(active)-ids.indexOf(oldId))
        activeMotion=paint(screen,[{opacity:.45,transform:oldDevice!==device?'scale(.98)':'translateX('+(dir*10)+'px)'},{opacity:1,transform:'none'}],220)
      }
    } else {
      window.scrollTo(0,0)
      paint($('.all'),[{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}])
    }
  }
  function loadRoute(){
    const [id,view]=location.hash.slice(1).split('/')
    show(id==='all'?active:id,id==='all'?device:view,id==='all')
  }
  function route(id,view=device){
    const hash=id==='all'?'#all':'#'+id+(view===inferred()?'':'/'+view)
    if(location.hash===hash){loadRoute();return}
    location.hash=hash
  }
  const step=delta=>route(ids[(ids.indexOf(active)+delta+ids.length)%ids.length])
  document.addEventListener('click',event=>{
    const button=event.target.closest('button')
    if(!button){
      if(event.target===info&&event.clientX!==0){
        const r=info.getBoundingClientRect()
        if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) info.close()
      }
      return
    }
    const d=button.dataset
    if(d.show) route(d.show)
    else if(d.device) route(active,d.device)
    else if(d.step) step(+d.step)
    else if('info' in d){
      info.showModal()
      info.scrollTop=0
      paint(info,[{opacity:.4,transform:'translateY(6px) scale(.985)'},{opacity:1,transform:'none'}])
    }
    else if('see' in d||'close' in d) info.close()
    else if('overview' in d) {
      if(isAll)route(active)
      else {if(info.open)info.close();route('all')}
    }
    else if('back' in d)route(active)
  })
  document.addEventListener('keydown',e=>{
    keys=true
    root.setAttribute('data-keys','')
    if(e.altKey||e.ctrlKey||e.metaKey||info.open)return
    if(e.key==='Escape' && isAll)route(active)
    if(!isAll && ['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault()
      const delta=e.key==='ArrowRight'?1:-1
      const k=(ids.indexOf(active)+delta+ids.length)%ids.length
      if(e.target.matches('.pick')) choices[k].focus({preventScroll:true})
      step(delta)
    }else if(/^[1-4]$/.test(e.key))route(ids[+e.key-1])
  })
  document.addEventListener('pointerdown',()=>{keys=false;root.removeAttribute('data-keys')})
  window.addEventListener('message',e=>{
    if(e.data?.type!=='student-preview' || !ids.includes(e.data.id))return
    const frame=frames.get(e.data.id)
    if(!frame || e.source!==frame.contentWindow) return
    if(location.protocol!=='file:' && e.origin!==location.origin)return
    const {id,mode,kk}=e.data
    if(!['light','dark'].includes(mode))return
    frame.toggleAttribute('data-key-focus',e.data.keyFocus===true)
    prefs.set(id,{mode,kk:kk===true})
    if(id===active)$('.popout').href=urlFor(id)
  })
  window.addEventListener('hashchange',loadRoute)
  window.addEventListener('resize',dimensions)
  narrow.addEventListener('change',()=>{if(!location.hash.includes('/'))loadRoute()})
  new ResizeObserver(dimensions).observe(stage)
  loadRoute()
})()
