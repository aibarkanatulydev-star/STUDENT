// Визуальный прототип. Всё состояние демонстрации остаётся внутри этой страницы.
(() => {
  'use strict'
  const root=document.documentElement
  const kind=root.dataset.concept
  const kk=root.lang==='kk'
  const t=(ru,kz)=>kk?kz:ru
  const $=(q,scope=document)=>scope.querySelector(q)
  const all=(q,scope=document)=>Array.from(scope.querySelectorAll(q))
  const sheet=$('.sheet'), body=$('.sheet-body'), title=$('#sheet-title')
  const mobile=matchMedia('(max-width:40rem)')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const query=new URLSearchParams(location.search)
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
  const bool=(el,v)=>el.setAttribute('aria-pressed',v?'true':'false')
  const say=s=>{$('#status').textContent=s}
  const canMove=()=>!reduced.matches&&!root.hasAttribute('data-keys')
  const motions=new WeakMap()
  function move(node,frames,duration=210,extra={}){
    if(!node||!canMove()||!node.animate)return
    motions.get(node)?.cancel()
    const animation=node.animate(frames,{duration,easing:'cubic-bezier(.2,.85,.25,1)',...extra})
    motions.set(node,animation)
    return animation
  }
  const reveal=(el,sign=0)=>move(el,[
    {opacity:.32,transform:'translate('+sign*10+'px,'+(sign?0:5)+'px)'},
    {opacity:1,transform:'none'}],220)
  function reposition(elements,change){
    const was=elements.map(el=>el.getBoundingClientRect())
    change()
    if(!canMove())return
    for(const [index,el] of elements.entries()){
      const after=el.getBoundingClientRect(),before=was[index]
      if(!after.height)continue
      if(!before.height){reveal(el);continue}
      const y=before.top-after.top
      if(Math.abs(y)>1)move(el,[{transform:'translateY('+y+'px)'},{transform:'none'}],240)
    }
  }
  function toggleSelection(items,button){
    const last=items.find(b=>b.getAttribute('aria-pressed')==='true')
    items.forEach(b=>bool(b,b===button))
    if(last&&last!==button&&button.closest('.desk-tabs,.room-nav')){
      const a=last.getBoundingClientRect(), b=button.getBoundingClientRect()
      const dx=a.left+a.width/2-b.left-b.width/2
      if(canMove()&&b.width&&button.animate){
        try{button.animate([{transform:'translateX('+dx+'px) scaleX('+a.width/b.width+')'},{transform:'none'}],
          {duration:220,easing:'cubic-bezier(.23,1,.32,1)',pseudoElement:'::before'})}catch{}
      }
    }
  }
  let swap
  function crossfade(action){
    swap?.skipTransition?.()
    if(canMove() && document.startViewTransition && !sheet.open){
      swap=document.startViewTransition(action)
    }else action()
  }

  const taskNames=Array.from({length:4},(_,j)=>$('#s-task-'+j).content.querySelector('h3').textContent)
  const done=new Set([3])
  if(query.has('done')){
    done.clear()
    for(const c of query.get('done'))if(/[0-3]/.test(c))done.add(+c)
  }
  const firstRemaining=()=>taskNames.findIndex((_,j)=>!done.has(j))
  let pick=clamp(Number(query.get('job'))||0,0,3)
  let readingDay=clamp(Number(query.get('day')??2)||0,0,4)
  let activeFolder='', bookTab='tasks', queue='tasks'
  const minOptions=[25,5,15]
  let mins=minOptions.find(x=>x===Number(query.get('minutes')))||25
  let seconds=clamp(Number(query.get('remain'))||mins*60,0,mins*60)
  let end=Number(query.get('end'))||0, interval
  let clockDone=false
  const normalText=$('[data-open-timer]')?.textContent
  const timerText=()=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
  function updateClock(){
    const clock=timerText()
    all('[data-clock]').forEach(el=>{if(el.textContent!==clock)el.textContent=clock})
    all('[data-open-timer]').forEach(el=>{el.textContent=end||seconds!==mins*60?t('Таймер ','Таймер ')+clock:normalText})
    all('[data-play]').forEach(el=>{
      bool(el,!!end)
      const txt=end?t('Пауза','Кідірту'):seconds!==mins*60&&!clockDone?t('Продолжить','Жалғастыру'):t('Начать','Бастау')
      if($('span',el).textContent!==txt)$('span',el).textContent=txt
    })
    all('[data-min]').forEach(el=>bool(el,+el.dataset.min===mins))
    all('[data-current-task]').forEach(el=>el.textContent=mins===25?(taskNames[pick]||t('Выбрать задание','Тапсырманы таңдау')):mins===5?t('Короткий перерыв','Қысқа үзіліс'):t('Долгий отдых','Ұзақ үзіліс'))
    all('.timer-task').forEach(el=>{el.disabled=mins!==25})
    all('[data-pick]').forEach(el=>bool(el,+el.dataset.pick===pick))
  }
  function stop(){
    clearInterval(interval)
    end=0
  }
  function tick(){
    if(!end)return
    const value=clamp(Math.ceil((end-Date.now())/1000),0,mins*60)
    if(value<=0){
      stop()
      clockDone=true
      say(t('Время вышло','Уақыт аяқталды'))
    }
    if(value!==seconds||clockDone){seconds=value;updateClock()}
  }
  function resume(){
    clearInterval(interval)
    tick()
    if(end) interval=setInterval(tick,250)
    updateClock()
  }
  function play(button){
    if(end){tick();stop()}
    else{
      if(clockDone||seconds===0){clockDone=false;seconds=mins*60}
      end=Date.now()+seconds*1000
      resume()
    }
    updateClock()
    move($(end?'.pause-icon':'.play-icon',button),[{opacity:.1,transform:'scale(.8) rotate(-8deg)'},{opacity:1,transform:'none'}],170)
  }
  function resetTime(value=mins){
    stop()
    mins=value;clockDone=false;seconds=mins*60
    updateClock()
    all('[data-clock]').forEach(el=>reveal(el))
  }
  function syncTasks(id){
    const count=done.size
    for(const el of all('[data-toggle]'))el.checked=done.has(Number(el.dataset.toggle))
    for(const el of all('[data-job]'))el.classList.toggle('checked',done.has(+el.dataset.job))
    for(const el of all('[data-left]'))el.textContent=4-count
    for(const el of all('[data-tally]'))el.textContent=count+' / 4'
    for(const el of all('[data-completion]'))el.style.setProperty('--progress',count/4)
    if(id!=null){
      for(const el of all('[data-left],[data-tally]'))move(el,[{transform:'translateY(3px)',opacity:.55},{transform:'none',opacity:1}],180)
      say(t('Выполнено ','Орындалды ')+count+t(' из 4',' / 4'))
      if(pick===id&&done.has(id)&&!end)pick=firstRemaining()
      if(pick<0)pick=firstRemaining()
      updateClock()
    }
  }
  function sendPrefs(){
    if(window===window.parent)return
    window.parent.postMessage({type:'student-preview',id:kind,mode:root.dataset.mode,kk,keyFocus:document.hasFocus()&&document.activeElement?.matches(':focus-visible')},location.protocol==='file:'?'*':location.origin)
  }
  document.addEventListener('focusin',sendPrefs)
  window.addEventListener('blur',sendPrefs)
  function reflectTheme(){
    all('[data-set-theme]').forEach(el=>bool(el,el.dataset.setTheme===root.dataset.mode))
    all('[data-mode-toggle]').forEach(el=>bool(el,root.dataset.mode==='dark'))
    sendPrefs()
  }
  function changeTheme(mode){
    if(mode===root.dataset.mode)return
    crossfade(()=>{root.dataset.mode=mode;reflectTheme()})
  }
  function changeLang(lang){
    if(lang===root.lang)return
    const params=new URLSearchParams({theme:root.dataset.mode,done:[...done].join(''),day:readingDay,job:pick,minutes:mins,remain:seconds})
    if(end)params.set('end',end)
    if(activeFolder) params.set('folder',activeFolder)
    if(bookTab!=='tasks')params.set('book',bookTab)
    if(queue!=='tasks')params.set('queue',queue)
    if($('.room.quiet'))params.set('quiet','1')
    if($('.timetable[data-view="day"]'))params.set('view','day')
    if($('.daily-agenda.expanded'))params.set('expanded','1')
    if(sheet.open && ['settings','profile'].includes(panelKey))params.set('panel',panelKey)
    params.set('scroll',Math.round(scrollY))
    location.replace(kind+(lang==='kk'?'-kk':'')+'.html?'+params)
  }
  let panelKey='', history=[], invoker,closing=false
  function header(){
    const back=!!history.length
    $('[data-sheet-back]').hidden=!back
    title.textContent=$('#s-'+panelKey).dataset.name
    sheet.dataset.key=panelKey
    reflectTheme()
    syncTasks()
    updateClock()
  }
  function changeSheetDate(k,initial=false){
    const sections=all('[data-sheet-date]',body)
    for(const box of sections){
      const selected=+box.dataset.sheetDate===k
      box.hidden=!selected
      if(selected&&!initial)reveal(box)
    }
    all('[data-sheet-day]',body).forEach(el=>bool(el,+el.dataset.sheetDay===k))
  }
  function openPanel(key,origin){
    const template=document.getElementById('s-'+key)
    if(!template||closing)return
    const secondary=sheet.open
    if(secondary&&panelKey===key)return
    if(secondary){
      history.push({key:panelKey,nodes:Array.from(body.childNodes),scroll:body.scrollTop,origin})
      if(history.length>10)history.shift()
    }else{
      invoker=origin||document.activeElement
      history=[]
    }
    panelKey=key
    body.replaceChildren(template.content.cloneNode(true))
    header()
    if(key==='schedule')changeSheetDate(kind==='focus'?3:readingDay,true)
    if(key==='inbox')all('.bell').forEach(el=>el.classList.add('read'))
    if(!secondary){
      sheet.showModal()
      move(sheet,[{transform:mobile.matches?'translateY(10%)':'translateX(9%)',opacity:0},{transform:'none',opacity:1}],235)
    }else reveal(body,1)
    body.scrollTop=0
    if(key==='search')$('input',body).focus({preventScroll:true})
    else title.focus({preventScroll:true})
  }
  function back(){
    const state=history.pop()
    if(!state){close();return}
    panelKey=state.key
    body.replaceChildren(...state.nodes)
    header()
    body.scrollTop=state.scroll
    reveal(body,-1)
    if(state.origin?.isConnected)state.origin.focus({preventScroll:true})
    else title.focus({preventScroll:true})
  }
  function close(then){
    if(closing)return
    if(!sheet.open){then?.();return}
    closing=true
    sheet.classList.add('leaving')
    const finish=()=>{
      sheet.close()
      sheet.classList.remove('leaving')
      closing=false
      body.replaceChildren()
      history=[]
      panelKey=''
      if(invoker?.isConnected)invoker.focus({preventScroll:true})
      then?.()
    }
    const anim=move(sheet,[{transform:'none',opacity:1},{transform:mobile.matches?'translateY(8%)':'translateX(6%)',opacity:0}],145,{easing:'cubic-bezier(.4,0,.8,.35)'})
    if(anim)anim.finished.then(finish,finish);else finish()
  }
  sheet.addEventListener('cancel',e=>{e.preventDefault();close()})
  sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return
    const r=sheet.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  })
  body.addEventListener('input',e=>{
    if(!e.target.matches('[type="search"]'))return
    const text=e.target.value.toLocaleLowerCase(root.lang).trim()
    let total=0
    for(const row of all('.matches .sheet-line',body)){
      row.hidden=!row.textContent.toLocaleLowerCase(root.lang).includes(text)
      if(!row.hidden)total++
    }
    $('.no-results',body).hidden=!!total
  })
  function setDate(k,initial=false){
    const dir=Math.sign(k-readingDay)
    readingDay=clamp(k,0,4)
    for(const el of all('[data-agenda],[data-single-day],[data-plan]')){
      const idx=Number(el.dataset.agenda??el.dataset.singleDay??el.dataset.plan)
      el.hidden=readingDay!==idx
      if(!el.hidden&&!initial&&dir)reveal(el,dir)
    }
    for(const button of all('[data-week-day]'))bool(button,+button.dataset.weekDay===readingDay)
    for(const button of all('[data-prev]'))button.disabled=readingDay===0
    for(const button of all('[data-next]'))button.disabled=readingDay===4
    const day=$('[data-agenda="'+readingDay+'"]')
    if(day)$('[data-today="schedule"]').textContent=day.dataset.label
    const col=$('.day-col[aria-pressed="true"]')
    if(col){
      $('.col-mark').style.setProperty('--selected',readingDay)
      $('[data-week-label]').textContent=col.dataset.label
      if(dir&&!initial)move($('b',col),[{transform:'scale(.85)'},{transform:'scale(1)'}],180)
    }
    if(!initial)say(day?.dataset.label||col?.dataset.label||'')
  }
  function setCompact(expand){
    const region=$('.daily-agenda')
    if(!region)return
    const btn=$('[data-expand-day]')
    const action=()=>{
      region.classList.toggle('expanded',expand)
      btn.setAttribute('aria-expanded',String(expand))
      $('span',btn).textContent=expand?t('Свернуть','Жинау'):t('Все 6 уроков','6 сабақты көрсету')
    }
    reposition(all('[data-agenda="2"] .lesson,.daily-right,.summary-grades,[data-expand-day]'),action)
  }
  function weekView(btn){
    const view=btn.dataset.viewSet
    if($('.timetable').dataset.view===view)return
    $('.timetable').dataset.view=view
    toggleSelection(all('[data-view-set]'),btn)
    reveal($(view==='day'?'.one-day':'.week-grid'))
  }
  function switchSection(btn,section){
    const isBook=section==='book'
    const key=btn.dataset[section]
    const index=isBook?'desk-tab':'queue-page'
    const target=$('[data-'+index+'="'+key+'"]')
    const more=$(isBook?'.book-more':'.room-more')
    if(!target)return
    const group=all('[data-'+section+']')
    toggleSelection(group,btn)
    for(const el of all('[data-'+index+']')) el.hidden=el!==target
    more.dataset.panel=key
    more.title=more.ariaLabel=btn.childNodes[0].textContent.trim()
    if(isBook)bookTab=key;else queue=key
    reveal(target)
  }
  function folder(key,scroll=false){
    const buttons=all('[data-folder]')
    const next=buttons.find(b=>b.dataset.folder===key)
    const old=activeFolder
    activeFolder=next&&activeFolder!==key?key:''
    buttons.forEach(button=>bool(button,button.dataset.folder===activeFolder))
    $('.desk-overview').hidden=!!activeFolder
    for(const page of all('[data-book-page]'))page.hidden=page.dataset.bookPage!==activeFolder
    reveal($('#inside'),Math.sign(buttons.indexOf(next)-buttons.findIndex(b=>b.dataset.folder===old)))
    if(scroll&&activeFolder&&innerWidth<720&&$('#inside').getBoundingClientRect().top>innerHeight*.55){
      $('#inside').scrollIntoView({block:'center',behavior:canMove()?'smooth':'instant'})
    }
    if(!activeFolder&&old)$('[data-folder="'+old+'"]').focus({preventScroll:true})
  }
  function quiet(enabled,initial=false){
    const perform=()=>{
      $('.room').classList.toggle('quiet',enabled)
      bool($('[data-room]'),enabled)
      $('[data-room] span').textContent=enabled?t('Показать всё','Барлығын көрсету'):t('Только таймер','Тек таймер')
      $('[data-room]').setAttribute('aria-label',$('[data-room] span').textContent)
      if(!initial)window.scrollTo(0,0)
    }
    if(initial){perform();return}
    if(mobile.matches || matchMedia('(pointer:coarse)').matches){
      perform()
      move($('.scene'),[{opacity:.65},{opacity:1}],230)
      move($('.time-space'),[{opacity:.5,transform:'translateY('+(enabled?-10:10)+'px)'},{opacity:1,transform:'none'}],245)
      if(!enabled)reveal($('.notebook'))
    }else crossfade(perform)
  }
  function selectTask(id,button){
    pick=id
    if(mins!==25)resetTime(25)
    updateClock()
    const focus=()=>{
      const text=$('[data-current-task]')
      reveal(text)
      if(kind==='focus'){
        if($('.start-btn').getBoundingClientRect().bottom<0)window.scrollTo({top:0,behavior:canMove()?'smooth':'instant'})
        if(root.hasAttribute('data-keys'))$('.start-btn').focus({preventScroll:true})
      }
    }
    if(kind==='focus'&&sheet.open)close(focus)
    else if(panelKey==='pick'&&history.at(-1)?.key==='focus'){back();focus()}
    else if(kind!=='focus'){openPanel('focus',button);focus()}
    else focus()
  }
  document.addEventListener('change',e=>{
    if(!e.target.matches('[data-toggle]'))return
    const id=Number(e.target.dataset.toggle)
    if(e.target.checked)done.add(id)
    else done.delete(id)
    syncTasks(id)
  })
  document.addEventListener('pointerdown',()=>root.removeAttribute('data-keys'))
  document.addEventListener('keydown',e=>{
    root.setAttribute('data-keys','')
    if(sheet.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
    if(e.key==='/'||e.code==='Slash'){
      e.preventDefault()
      openPanel('search',document.activeElement)
    }
    if(e.key==='Escape'&&$('.room.quiet'))quiet(false)
  })
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn||closing)return
    const d=btn.dataset
    if('sheetClose' in d)close()
    else if('sheetBack' in d)back()
    else if('home' in d){
      if(kind==='desk'&&activeFolder)folder('')
      if(kind==='week'){setDate(2);weekView($('[data-view-set="week"]'))}
      if(kind==='day')setDate(2)
      window.scrollTo({top:0,behavior:canMove()?'smooth':'instant'})
    }
    else if(d.panel)openPanel(d.panel,btn)
    else if('modeToggle' in d)changeTheme(root.dataset.mode==='dark'?'light':'dark')
    else if(d.setTheme)changeTheme(d.setTheme)
    else if(d.lang)changeLang(d.lang)
    else if('play' in d)play(btn)
    else if('reset' in d){resetTime();move($('.ic',btn),[{transform:'rotate(0)'},{transform:'rotate(-360deg)'}],300)}
    else if(d.min) {if(+d.min!==mins)resetTime(+d.min)}
    else if('pick' in d)selectTask(+d.pick,btn)
    else if(d.prev)setDate(readingDay-1)
    else if(d.next)setDate(readingDay+1)
    else if(d.today)setDate(2)
    else if(d.weekDay)setDate(+d.weekDay)
    else if(d.sheetDay)changeSheetDate(+d.sheetDay)
    else if('expandDay' in d)setCompact(btn.getAttribute('aria-expanded')!=='true')
    else if(d.viewSet)weekView(btn)
    else if(d.book)switchSection(btn,'book')
    else if(d.queue)switchSection(btn,'queue')
    else if(d.folder)folder(d.folder,true)
    else if('clearFolder' in d)folder('')
    else if('room' in d)quiet(!$('.room.quiet'))
  })

  function init(){
    setDate(readingDay,true)
    syncTasks()
    if(done.size===4)pick=-1
    resume()
    reflectTheme()
    if(kind==='desk'){
      const tab=all('[data-book]').find(el=>el.dataset.book===query.get('book'))
      if(tab)switchSection(tab,'book')
      if(query.has('folder'))folder(query.get('folder'))
    }
    if(kind==='focus'){
      const tab=all('[data-queue]').find(el=>el.dataset.queue===query.get('queue'))
      if(tab)switchSection(tab,'queue')
      if(query.has('quiet'))quiet(true,true)
    }
    if(kind==='week'&&query.get('view')==='day')weekView($('[data-view-set="day"]'))
    if(kind==='day'&&query.has('expanded'))setCompact(true)
    if(['profile','settings'].includes(query.get('panel')))openPanel(query.get('panel'),$('.profile'))
    if(query.has('scroll'))window.scrollTo(0,+query.get('scroll')||0)
    if(query.has('done')){
      try{window.history.replaceState(null,'',location.pathname+'?theme='+root.dataset.mode)}catch{}
    }
    if(kind==='day'||kind==='focus'){
      const loadPair=()=>{
        const image=new Image()
        image.src='media/'+(kind==='day'?'mountains':'study')+(root.dataset.mode==='light'?'-dark':'')+'.webp'
      }
      if('requestIdleCallback' in window)requestIdleCallback(loadPair)
      else setTimeout(loadPair,800)
    }
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
  init()
})()
