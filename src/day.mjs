export function day(p) {
 const {nav,t,kk,brand,lang,search,theme,bell,profile,calendarBar,navBtn,goal,bottomNav,panelTitle,agenda,shift,tasks,list,exam,exams,more,i,controls}=p
 return `<div class="panorama">
 <aside class="sidebar">
   ${brand}
   <nav aria-label="${t('Разделы','Бөлімдер')}">
    ${['home','schedule','tasks','calendar','grades'].map(id=>navBtn(id,id==='home',{badge:true})).join('')}
    <hr>
    ${['exams','notes','focus','goals'].map(id=>navBtn(id)).join('')}
   </nav>
   <div class="sidebar-tail">${goal}${navBtn('settings')}</div>
 </aside>
 <div class="day-body">
   <header class="daily-head">
    ${brand}${calendarBar(true)}
    <div class="tools">${lang}${theme}${bell}${profile()}</div>
   </header>
   <main id="main" tabindex="-1">
    <section class="sky">
      <div class="sky-copy">
       <h1>Сәлем, Айбар!</h1>
       <p class="day-summary">${t('Сегодня 6 уроков до 13:25','Бүгін 6 сабақ, 13:25-ке дейін')}</p>
       <time datetime="2026-10-14">${p.fullDate()}</time>
       <button type="button" class="primary ts-button" data-panel="focus">${i('timer',20)}<span data-open-timer>${t('Таймер Pomodoro','Pomodoro таймері')}</span></button>
      </div>
    </section>
    <div class="daily-layout">
     <section class="panel daily-agenda" id="classes">
      <div class="section-title">
       <h2>${nav.schedule[1]}</h2>${shift()}
      </div>
      <div class="date-pages" data-schedule>
        ${p.days.slice(0,5).map((d,k)=>`<div class="date-page" data-agenda="${k}" data-label="${k===2?p.today:k===3?p.tomorrow:d.short+', '+d.n}" ${k!==2?'hidden':''}>${agenda(k)}</div>`).join('')}
      </div>
      <button type="button" class="all-link expand-day" data-expand-day aria-expanded="false">${i('chevrons-up-down',16)}<span>${t('Все 6 уроков','6 сабақты көрсету')}</span></button>
      <button type="button" class="all-link all-week" data-panel="schedule">${i('calendar-range',16)}${t('Вся неделя','Толық апта')}</button>
     </section>
     <div class="daily-right">
       <section class="panel daily-jobs">
        <div class="section-title"><h2>${t('Домашние задания','Үй тапсырмалары')}</h2><span class="tally" data-tally>1 / 4</span>${more('tasks')}</div>
        ${list(tasks,{icon:true})}
       </section>
       <section class="panel daily-exams">
        ${panelTitle('exams',t('Ближайшие СОР и СОЧ','Алдағы БЖБ және ТЖБ'))}
        ${exams.slice(0,2).map(e=>exam(e)).join('')}
       </section>
     </div>
    </div>
    <section class="panel summary-grades">
     ${panelTitle('grades',t('Последние оценки','Соңғы бағалар'))}
     <div class="recent">${p.results.slice(0,4).map(e=>{const s=p.sub(e.code);return `<button type="button" class="result-row ${s.color}" data-panel="grades">${i(s.icon,20)}<span>${s.name}<small>${p.date(e.date)}</small></span><strong>${e.score}<small>/10</small></strong></button>`}).join('')}</div>
    </section>
   </main>
 </div>${bottomNav()}
 </div>`
}
