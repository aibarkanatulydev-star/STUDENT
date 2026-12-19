export function sheets(p){
 const {kind,kk,t,nav,i,controls,profile,avatar,theme,lang,school,navBtn,badge,sub,days,fullDate,date,oct,october,slots,subjects,agenda,exams,exam,tasks,list,notes,results,goal,more,timer}=p
 const html=[]
 function add(id,title,body){
   html.push(`<template id="s-${id}" data-name="${title}">${body}</template>`)
 }
 const line=(id,icon,name,detail='',last='')=>`<button class="sheet-line" type="button" data-panel="${id}">${i(icon,20)}<span class="line-main">${name}${detail?`<small>${detail}</small>`:''}</span>${last||i('chevron-right',16)}</button>`
 const section=(title,body)=>`<section class="sheet-section"><h3>${title}</h3>${body}</section>`
 const demo=`<p class="demo-explain">${t('Демонстрационный профиль. Уроки, задания и оценки вымышлены. Отметки сбрасываются после перезагрузки.','Бұл үлгілік профиль. Сабақтар, тапсырмалар мен бағалар мысал ретінде берілген. Бетті жаңартқанда белгілер жойылады.')}</p>`
 const langChoice=`<div class="sheet-option">${i('languages')}<span>${t('Язык','Тіл')}</span><div class="option-set"><button type="button" lang="ru" data-lang="ru" aria-pressed="${!kk}">Рус</button><button type="button" lang="kk" data-lang="kk" aria-pressed="${kk}">Қаз</button></div></div>`
 const user=`<div class="person">${avatar}<div>Айбар<small>${school}</small></div></div>`
 const settings=`${user}${langChoice}<div class="sheet-option">${i('sun-moon')}<span>${t('Тема','Тақырып')}</span><div class="option-set">
  <button type="button" data-set-theme="light">${t('Светлая','Ашық')}</button><button type="button" data-set-theme="dark">${t('Тёмная','Қараңғы')}</button></div></div>
  ${line('goals',...nav.goals)}${line('grades',...nav.grades)}${demo}`
 for(const k of ['settings','profile'])add(k,nav[k][1],settings)
 add('menu',nav.menu[1],`<div class="line-list">${['profile','schedule','tasks','calendar','exams','grades','subjects','notes','goals','focus','search','settings'].map(id=>line(id,...nav[id])).join('')}</div>`)
 add('inbox',nav.inbox[1],`${line('exam-0','clipboard-list',t('До СОР по физике два дня','Физикадан БЖБ-ға екі күн қалды'),t('Повтори законы Ньютона','Ньютон заңдарын қайтала'))}
  ${line('grades','book-open-check',t('Новая оценка по алгебре','Алгебрадан жаңа баға'),t('9 из 10 за классную работу','Сынып жұмысына 10 балдан 9 балл'))}`)
 const navDays=days.slice(0,5).map((d,j)=>`<button type="button" class="sheet-day" data-sheet-day="${j}" aria-pressed="${j===2}">${d.short}<b>${d.n}</b></button>`).join('')
 add('schedule',nav.schedule[1],`<div class="sheet-days" role="group" aria-label="${t('Октябрь','Қазан')}">${navDays}</div>
  ${days.slice(0,5).map((d,k)=>`<section data-sheet-date="${k}" ${k===2?'':'hidden'}><h3>${fullDate(k)}</h3>${agenda(k)}</section>`).join('')}
  ${line('calendar',...nav.calendar)}`)
 const dates=Array.from({length:31},(_,j)=>j+1)
 const calendar=`<div class="calendar-page">
   <h3>${t('Октябрь','Қазан')} 2026</h3>
   <div class="cal">${days.map(d=>`<span>${d.short}</span>`).join('')}<span></span><span></span><span></span>${dates.map(n=>`<button type="button" data-panel="date-${n}" class="cal-n ${n===14?'selected':''} ${exams.some(e=>e.date===n)?'with-exam':''}" aria-label="${date(n)}">${n}</button>`).join('')}</div>
  </div>`
 add('calendar',nav.calendar[1],calendar+section(nav.exams[1],exams.map(e=>exam(e)).join('')))
 for(const n of dates){
   const d=days[(n+3-1)%7]
   let rows=''
   if(n>=12&&n<=16)rows+=section(nav.schedule[1],agenda(n-12))
   const work=exams.filter(e=>e.date===n),due=tasks.filter(task=>task.due===n)
   if(work.length) rows+=section(nav.exams[1],work.map(e=>exam(e)).join(''))
   if(due.length) rows+=section(t('Сдать к этому дню','Осы күнге дейін тапсыру'),list(due,{date:true}))
   if(!rows) rows=`<p class="readable">${d.codes.length===0?t('Выходной. В расписании нет уроков.','Демалыс күні. Кестеде сабақ жоқ.'):t('В демоверсии на эту дату нет записей.','Үлгіде бұл күнге жазба жоқ.')}</p>${line('schedule','calendar-days',t('Учебная неделя','Оқу аптасы'),t('С 12 по 16 октября','12 қазаннан 16 қазанға дейін'))}`
   add('date-'+n,t(d.day+', '+date(n),date(n)+', '+d.day.toLowerCase()),rows)
 }
 function noteLine(n){return line('note-'+n.id,'notebook-pen',n.title,sub(n.code).name)}
 const subjectDetails=code=>{
   const s=sub(code),nt=notes.find(n=>n.code===code),job=tasks.find(q=>q.code===code),ex=exams.find(q=>q.code===code),mark=results.find(q=>q.code===code)
   return `<div class="subject-detail">${badge(s)}<span>${s.topic}<small>${s.room}</small></span></div>
    ${ex?exam(ex):''}
    ${job?section(t('Домашнее задание','Үй тапсырмасы'),list([job],{date:true})):''}
    ${nt?noteLine(nt):''}${mark?line('grades','book-open-check',nav.grades[1],date(mark.date),`<b>${mark.score} / 10</b>`):''}`
 }
 for(const code in subjects){
   add('subject-'+code,sub(code).name,subjectDetails(code)+line('schedule',...nav.schedule))
 }
 for(const [k,d] of days.slice(0,5).entries()){
   for(const [j,code] of d.codes.entries()){
    const ex=exams.find(e=>e.code===code&&e.date===d.n)
    add(`lesson-${k}-${j}`,sub(code).name,`<div class="time-row">${i('calendar-days',20)}${fullDate(k)}<b>${kk?slots[j].join('-'):'с '+slots[j].join(' до ')}</b></div>
     ${ex?`<h3>${ex.type}. ${ex.topic}</h3>`:''}
     ${subjectDetails(code)}${line('schedule','calendar-days',t('Расписание на неделю','Апталық сабақ кестесі'))}`)
   }
 }
 add('subjects',nav.subjects[1],Object.keys(subjects).map(c=>line('subject-'+c,sub(c).icon,sub(c).name,sub(c).room)).join(''))
 add('tasks',t('Домашние задания','Үй тапсырмалары'),`<div class="task-stat"><span>${p.stat}</span><b data-tally>1 / 4</b></div>
   <div class="track"><span data-completion style="--progress:.25"></span></div>
   ${list(tasks,{date:true,icon:true})}
   ${line('focus','timer',t('Таймер Pomodoro','Pomodoro таймері'))}`)
 tasks.forEach(task=>{
   const s=sub(task.code)
   add('task-'+task.id,s.name,`<div class="task-details"><h3>${task.title}</h3><p>${task.detail}</p>
    <div class="time-row">${i('calendar-days',20)}${t('Срок сдачи','Тапсыру күні')}<b>${date(task.due)}</b></div>
    <div class="task-done" data-job="${task.id}">${p.check(task)}<span>${p.stat}</span></div>
    <button type="button" class="primary" data-pick="${task.id}">${i('timer',20)}${t('К таймеру','Таймерге өту')}</button>
    </div>`)
 })
 add('focus',t('Таймер Pomodoro','Pomodoro таймері'),timer())
 add('pick',t('Выбери задание','Тапсырманы таңда'),tasks.map(task=>`<button type="button" class="sheet-line" data-pick="${task.id}">${i(sub(task.code).icon)}<span class="line-main">${task.title}<small>${sub(task.code).name}</small></span>${i('check',16,'picked')}</button>`).join(''))
 add('notes',nav.notes[1],notes.map(noteLine).join(''))
 notes.forEach(n=>add('note-'+n.id,sub(n.code).name,`<article class="note-view"><h3>${n.title}</h3><p>${n.text}</p>${n.example?`<div class="example">${n.example}</div>`:''}<small>${date(n.date)}</small></article>${line('subject-'+n.code,sub(n.code).icon,sub(n.code).name)}`))
 add('grades',nav.grades[1],`<div class="mean"><strong>9,0 <small>/ 10</small></strong><span>${t('Средний балл за октябрь','Қазан айындағы орташа балл')}</span></div>
    ${results.map(g=>`<button class="result-row ${sub(g.code).color}" type="button" data-panel="subject-${g.code}">${i(sub(g.code).icon,20)}<span>${sub(g.code).name}<small>${date(g.date)}</small></span><strong>${g.score}<small>/10</small></strong></button>`).join('')}`)
 add('goals',nav.goals[1],`${[[t('Заниматься 5 часов за неделю','Аптасына 5 сағат оқу'),3,5,t('ч','сағ')],[t('Подготовиться к СОР по физике','Физикадан БЖБ-ға дайындалу'),2,3,t('темы','тақырып')],[t('Прочитать 80 страниц','80 бет оқу'),52,80,t('стр.','бет')]].map(([label,x,y,unit])=>`<div class="goal-line"><span>${label}</span><small>${x} / ${y} ${unit}</small><div class="track"><span style="--progress:${x/y}"></span></div></div>`).join('')}
    ${line('focus','timer',t('К таймеру','Таймерге өту'))}`)
 add('exams',nav.exams[1],exams.map(e=>exam(e,true)).join(''))
 const topics=[[t('Инерция','Инерция'),t('Сила и ускорение','Күш пен үдеу'),t('Взаимодействие тел','Денелердің өзара әрекеттесуі')],[t('Область определения','Анықталу облысы'),t('Графики','Графиктер'),t('Обратные функции','Кері функциялар'),t('Преобразования','Түрлендірулер')],['Тыңдалым','Оқылым','Жазылым']]
 exams.forEach(e=>{
   const nt=notes.find(n=>n.code===e.code)
   add('exam-'+e.id,e.type+' / '+sub(e.code).name,`<div class="time-row">${i('calendar-days')}<span>${date(e.date)}</span><b>${sub(e.code).room}</b></div><h3>${e.topic}</h3>
   <div class="topics">${topics[e.id].map((title,j)=>`<div>${i(j<e.level?'circle-check':'circle',20)}${title}</div>`).join('')}</div>
   ${nt?noteLine(nt):''}${line('focus','timer',t('К таймеру','Таймерге өту'))}`)
 })
 const find=[...Object.keys(subjects).map(c=>['subject-'+c,sub(c).icon,sub(c).name,nav.subjects[1]]),...notes.map(n=>['note-'+n.id,'notebook-text',n.title,sub(n.code).name]),...tasks.map(q=>['task-'+q.id,'square-check-big',q.title,sub(q.code).name])]
 const searchLabel=t('Предмет, задание или заметка','Пән, тапсырма немесе жазба')
 add('search',nav.search[1],`<label class="lookup">${i('search')}<input type="search" name="query" autocomplete="off" placeholder="${searchLabel}" aria-label="${searchLabel}" maxlength="80"></label>
   <div class="matches">${find.map(r=>line(...r)).join('')}</div>
   <p class="no-results" hidden>${t('Ничего не найдено. Попробуй название предмета.','Ештеңе табылмады. Пәннің атауын жазып көр.')}</p>`)
 return `<dialog class="sheet" aria-labelledby="sheet-title">
  <header class="sheet-head">
   ${controls('data-sheet-back',t('Назад','Артқа'),'chevron-left','back-btn')}
   <h2 id="sheet-title" tabindex="-1"></h2>
   ${controls('data-sheet-close',t('Закрыть','Жабу'),'x','close-btn')}
  </header>
  <div class="sheet-body"></div>
 </dialog>
 <div class="sr" role="status" id="status"></div>
 ${html.join('\n')}`
}
