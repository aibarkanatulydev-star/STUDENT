export function week(p){
 const {t,kk,nav,brand,lang,search,theme,bell,profile,menuBtn,navBtn,bottomNav,panelTitle,days,sub,i,controls,today,now,slots,tasks,exams,exam,list,agenda,fullDate}=p
 const weekDays=days.slice(0,5)
 const title=t('Октябрь','Қазан')
 const weekNav=['schedule','tasks','grades','notes','more'].map((id,j)=>navBtn(id,!j,{textOnly:true,label:!j?t('Планер','Жоспар'):''})).join('')
 const monthDays=Array.from({length:35},(_,index)=>{
  const raw=index-2,n=raw<1?30+raw:raw>31?raw-31:raw
  const isWeek=raw>=12&&raw<=16
  const attr=isWeek?`data-week-day="${n-12}" aria-pressed="${n===14}"`:`data-panel="date-${n}"`
  const extra=raw===16||raw===20||raw===22?' has-exam':''
  return raw<1||raw>31?`<span class="out">${n}</span>`:`<button type="button" ${attr} aria-label="${p.date(n)}" class="month-n${extra}">${n}</button>`
 }).join('')
 const classes=slots.map(([a,b],j)=>`<div class="period" style="--period:${j}">
  <div class="slot-head"><time>${a}</time><time>${b}</time></div>
  ${weekDays.map((d,k)=>{
    const code=d.codes[j],s=sub(code)
    const short={eng:t('Английский','Ағылшын т.'),kaz:t('Казахский яз.','Қазақ тілі'),his:t('История Каз.','Қаз. тарихы'),rus:t('Русский яз.','Орыс тілі')}[code]||s.name
    let active=k===2&&j===2
    let ex=k===4&&code==='phy'
    return `<button type="button" data-panel="lesson-${k}-${j}" class="block ${s.color} ${active?'ongoing':''}">
     <span><strong><span class="short-name">${short}</span><span class="long-name">${s.name}</span></strong>
     <small>${s.room}</small></span>
     ${active?`<span class="live-tag">${now}</span>`:ex?`<span class="week-exam">${exams[0].type}</span>`:''}
     <span class="sr">${d.day}, ${a}</span>
    </button>`
  }).join('')}
  ${j===2?`<div class="now-line" aria-label="${now} 10:12"><time>10:12</time><span></span></div>`:''}
 </div>`).join('')
 const tabDays=weekDays.map((d,k)=>`<button type="button" class="day-col" data-label="${fullDate(k)}" data-week-day="${k}" aria-pressed="${k===2}"><span class="long-name">${d.day}</span><span class="short-name">${d.short}</span><b>${d.n}</b><span class="sr">${p.october}</span></button>`).join('')
 return `<div class="week">
 <header class="week-top">
  ${brand}<nav class="week-links" aria-label="${t('Разделы','Бөлімдер')}">${weekNav}</nav>
  <div class="tools">${search}${lang}${theme}${bell}${profile(true)}${menuBtn}</div>
 </header>
 <main id="main" tabindex="-1" class="planner">
  <section class="timetable" data-view="week">
   <div class="plan-head">
    <h1>${title} 2026</h1>
    <div class="week-steps">
     ${controls('data-prev="week"',t('Предыдущий день','Алдыңғы күн'),'chevron-left','',16)}
     ${controls('data-next="week"',t('Следующий день','Келесі күн'),'chevron-right','',16)}
     <button type="button" class="week-home" data-today="week">${today}</button>
    </div>
    <div class="views" aria-label="${t('Вид расписания','Кесте түрі')}" role="group">
     <button type="button" data-view-set="day" aria-pressed="false">${t('День','Күн')}</button>
     <button type="button" data-view-set="week" aria-pressed="true">${t('Неделя','Апта')}</button>
    </div>
    ${controls('data-panel="calendar"',nav.calendar[1],'calendar-days','mobile-month')}
   </div>
   <div class="grid-days"><button type="button" class="time-label" data-panel="schedule" aria-label="${nav.schedule[1]}">${i('clock-3',16)}</button>${tabDays}</div>
   <div class="week-grid">
    <div class="col-mark" aria-hidden="true"></div>
    ${classes}
   </div>
   <div class="one-day">
    ${weekDays.map((d,k)=>`<div data-single-day="${k}" ${k===2?'':'hidden'}>${agenda(k)}</div>`).join('')}
   </div>
   <div class="day-footer"><span>${i('clock-3',16)}${t('6 уроков до 13:25','6 сабақ, 13:25-ке дейін')}</span><button type="button" data-panel="exams">${i('clipboard-list',16)}${t('В пятницу СОР по физике','Жұма күні физикадан БЖБ')}</button></div>
  </section>
  <aside class="plan-aside">
   <section class="month-block">
    <div class="section-title"><h2 data-week-label>${fullDate()}</h2>${p.more('calendar')}</div>
    <div class="month" aria-label="${title} 2026">
     ${days.map(d=>`<span>${d.short}</span>`).join('')}${monthDays}
    </div>
   </section>
   <section class="week-tasks">
    <div data-plan="2"><div class="section-title"><h2>${t('После уроков','Сабақтан кейін')}</h2><span class="tally" data-tally>1 / 4</span>${p.more('tasks')}</div>
    ${list(tasks,{noDate:true,mins:true})}</div>
    ${[0,1,3,4].map(k=>`<div data-plan="${k}" hidden>
      ${panelTitle(k<2?'notes':'tasks',k<2?t('Заметки за день','Бүгінгі жазбалар'):t('Сдать в этот день','Осы күнге тапсыру'))}
      ${k<2?p.notes.filter(n=>n.date===12+k).map(n=>`<button type="button" class="result-row ${sub(n.code).color}" data-panel="note-${n.id}">${i('notebook-pen',20)}<span>${n.title}<small>${sub(n.code).name}</small></span></button>`).join(''):list(tasks.filter(q=>q.due===12+k),{noDate:true,mins:true})}
      ${k===4?exam(exams[0]):''}
    </div>`).join('')}
    <button type="button" class="primary ts-button" data-panel="focus">${i('timer',20)}<span data-open-timer>${t('Заниматься 25 минут','25 минут дайындалу')}</span></button>
   </section>
   <div class="week-goal">${p.goal}</div>
  </aside>
 </main>
 ${bottomNav('schedule',['schedule','tasks','grades','focus','more'])}</div>`
}
