import fs from 'node:fs'
import {content} from './content.mjs'
export function system(kk=false, kind='day'){
  const data=content(kk)
  const {t,nav,sub,tasks,days,slots,exams,oct,fullDate,date,today,tomorrow,due,now,school}=data
  const icons=new Set()
  const i=(name,size=20,cls='')=>{
    icons.add(name)
    return `<svg class="ic ${cls}" width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24"><use href="#ico-${name}"></use></svg>`
  }
  const sprite=()=>`<svg xmlns="http://www.w3.org/2000/svg" class="symbols" aria-hidden="true" width="0" height="0"><defs>${Array.from(icons).map(name=>{
    const code=fs.readFileSync(new URL(`../node_modules/lucide-static/icons/${name}.svg`,import.meta.url),'utf8')
    return `<symbol id="ico-${name}" viewBox="0 0 24 24">${code.slice(code.indexOf('>',code.indexOf('<svg'))+1,code.indexOf('</svg>')).trim()}</symbol>`
  }).join('')}</defs></svg>`
  const brand=`<button type="button" data-home class="brand" aria-label="Student OS, ${nav.home[1]}">
  <svg class="logo" viewBox="0 0 36 36" width="34" height="34" fill="currentColor" aria-hidden="true">
  <path d="M2 6.3C2 5 3.18 4.13 4.4 4.59L14.9 8.6a3 3 0 0 1 1.9 2.8v20.25L4.7 27.07A4.13 4.13 0 0 1 2 23.2z"/>
  <path d="M19.2 11.4a3 3 0 0 1 1.9-2.8l10.5-4c1.22-.47 2.4.4 2.4 1.7v5.18c0 1.56-.95 2.9-2.4 3.48l-12.4 4.7z"/>
  <path d="M19.2 22.45 34 16.82v6.38a4.13 4.13 0 0 1-2.7 3.87l-12.1 4.58z"/>
  </svg>Student OS</button>`
  const controls=(attr,label,icon,cls='',size=20)=>`<button type="button" ${attr} aria-label="${label}" title="${label}" class="icon-btn ${cls}">${i(icon,size)}</button>`
  const more=(id,cls='',label=nav[id]?.[1]||'')=>controls(`data-panel="${id}"`,label,'chevron-right',cls+' more')
  const photo=(alt="")=>`<img class="avatar" width="40" height="40" src="media/avatar.webp" alt="${alt}">`
  const avatar=photo()
  const profile=(compact=false)=>`<button type="button" data-panel="profile" class="profile${compact?' tiny':''}">${photo(nav.profile[1])}${compact?'':`<span>Айбар<small>${school}</small></span>${i('chevron-down',16)}`}</button>`
  const theme=`<button type="button" data-mode-toggle class="icon-btn theme-switch" title="${t('Сменить тему','Тақырыпты өзгерту')}" aria-label="${t('Сменить тему','Тақырыпты өзгерту')}">${i('moon',20,'night')}${i('sun',20,'sun')}</button>`
  const lang=`<button type="button" class="language" data-lang="${kk?'ru':'kk'}" lang="${kk?'ru':'kk'}" title="${kk?'Перейти на русский':'Қазақшаға ауысу'}">${kk?'Рус':'Қаз'}</button>`
  const bell=controls('data-panel="inbox"',nav.inbox[1],'bell','bell')
  const search=controls('data-panel="search"',nav.search[1],'search','search-btn')
  const menuBtn=controls('data-panel="menu"',nav.menu[1],'menu','menu-btn',24)
  const navBtn=(id,cur=false,opts={})=>`<button type="button" class="nav-btn nav-${id}" ${cur?'data-home aria-current="page"':`data-panel="${id==='more'?'menu':id}"`}>${opts.textOnly?'':i(nav[id][0],20)}<span>${opts.label||nav[id][1]}</span>${id==='tasks'&&opts.badge?`<b data-left>3</b>`:''}</button>`
  const bottomNav=(current='home',ids=['home','schedule','tasks','focus','more'])=>`<nav class="bottom-nav" aria-label="${t('Быстрый доступ','Жылдам өту')}">${ids.map(id=>navBtn(id,id===current,{label:id==='schedule'?t('Уроки','Кесте'):id==='home'?t('Главная','Басты'):id==='tasks'&&kk?'Үй жұмысы':null})).join('')}</nav>`
  const panelTitle=(id,heading=nav[id]?.[1],extra='')=>`<div class="section-title"><h2>${heading}</h2>${extra||more(id)}</div>`
  const check=task=>`<label class="check"><input type="checkbox" data-toggle="${task.id}" aria-label="${task.title}" ${task.done?'checked':''}><span>${i('check',16)}</span></label>`
  const row=(task,opts={})=>{
    const {code,id,title,done,mins}=task, s=sub(code)
    return `<li data-job="${id}" class="task-row ${s.color}${done?' checked':''}">
      ${check(task)}
      <button type="button" class="job-body" data-panel="task-${id}"><span class="job-title">${title}</span><small class="job-meta">${opts.icon?i(s.icon,16):''}${s.name}${opts.mins?`<span>${mins} ${t('мин','мин')}</span>`:''}</small></button>
      ${opts.play?controls(`data-pick="${id}"`,t('Выбрать задание','Тапсырманы таңдау')+' '+title,'play','task-play',16):opts.noDate?'':`<span class="job-due">${opts.date?date(task.due):due(task)}</span>`}
    </li>`
  }
  const list=(ts=tasks,opts={})=>`<ul class="task-list">${ts.map(task=>row(task,opts)).join('')}</ul>`
  const badge=(s)=>`<span class="subject-symbol ${s.color}">${i(s.icon,20)}</span>`
  const exam=(ex,details=false)=>{
    const s=sub(ex.code)
    return `<button type="button" class="exam-row ${s.color}" data-panel="exam-${ex.id}">
      <time datetime="2026-10-${ex.date}"><b>${ex.date}</b><span>${oct}</span></time>
      <span class="exam-info"><strong>${s.name}</strong><small>${ex.topic}</small></span>
      <span class="exam-type">${ex.type}</span>${details?i('chevron-right',16):''}</button>`
  }
  const classRow=(code,j,k=2,mini=false)=>{
    const s=sub(code), current=k===2&&j===2, past=k<2||k===2&&j<2
    const test=exams.find(e=>e.date===days[k].n&&e.code===code)
    return `<li class="lesson ${s.color}${current?' current':''}${past?' past':''}">
      <button type="button" data-panel="lesson-${k}-${j}">
        <span class="slot"><time>${slots[j][0]}</time><time>${slots[j][1]}</time></span>
        ${mini?'':badge(s)}
        <span class="lesson-info"><strong>${s.name}</strong><small>${s.room}</small></span>
        ${current?`<span class="on-air">${now}</span>`:test?`<span class="exam-type">${test.type}</span>`:past?i('check',16,'finished'):''}
      </button>
    </li>`
  }
  const agenda=(j,mini=false)=>`<ol class="agenda">${days[j].codes.map((c,k)=>classRow(c,k,j,mini)).join('')}</ol>`
  const shift=(type='schedule')=>`<div class="shift">${controls(`data-prev="${type}"`,t('Предыдущий день','Алдыңғы күн'),'chevron-left','',16)}<button type="button" class="jump" data-today="${type}">${today}</button>${controls(`data-next="${type}"`,t('Следующий день','Келесі күн'),'chevron-right','',16)}</div>`
  const goal=`<button type="button" data-panel="goals" class="goal">
    <span class="goal-label">${i('target',20)}${t('Цель недели','Апта мақсаты')}</span>
    <span class="goal-info"><span>${t('Часы фокуса','Зейін уақыты')}</span><b>3 / 5 ${t('ч','сағ')}</b></span>
    <span class="track"><span style="--done:60%"></span></span>
  </button>`
  const timerControls=()=>`<div class="start-controls">
    <button type="button" class="primary start-btn ts-button" data-play>${i('play',20,'play-icon')}${i('pause',20,'pause-icon')}<span>${t('Начать','Бастау')}</span></button>
    ${controls('data-reset',t('Сбросить таймер','Таймерді қалпына келтіру'),'rotate-ccw','reset')}
  </div>`
  const timer=(full=false)=>`<div class="clock-face">
    <div class="modes" role="group" aria-label="${t('Режим таймера','Таймер режимі')}">
      ${[[25,t('Фокус','Зейін')],[5,t('Перерыв','Үзіліс')],[15,t('Долгий отдых','Ұзақ үзіліс')]].map(([n,s],j)=>`<button type="button" data-min="${n}" aria-pressed="${!j}">${s}</button>`).join('')}
    </div>
    <div class="clock-value" role="timer" aria-label="Pomodoro" data-clock>25:00</div>
    <button type="button" class="timer-task" data-panel="pick">${i('circle-dashed',16)}<span data-current-task>${tasks[0].title}</span>${i('chevron-down',16)}</button>
    ${timerControls()}
  </div>`
  const calendarBar=(inHome=false)=>`<button class="date-btn" type="button" data-panel="calendar">${i('calendar-days')}<time datetime="2026-10-14">${fullDate()}${inHome?'':' 2026'}</time>${i('chevron-down',16)}</button>`
  const titles={day:t('Панорама','Панорама'),week:t('Неделя','Апта'),focus:t('Фокус','Зейін'),desk:t('Папки','Бумалар')}
  return {...data,kind,icons,i,sprite,brand,controls,more,avatar,profile,theme,lang,bell,search,menuBtn,navBtn,bottomNav,panelTitle,check,row,list,badge,exam,classRow,agenda,shift,goal,timerControls,timer,calendarBar,titles}
}
