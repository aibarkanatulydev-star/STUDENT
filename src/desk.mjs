export function desk(p) {
 const {nav,t,brand,lang,theme,profile,menuBtn,bottomNav,tasks,exams,notes,results,i,more,controls,sub,days,slots,exam,list,now,october,fullDate,panelTitle}=p
 const files=['alg','phy','geo','eng']
 const folders=files.map((code,k)=>{
   const s=sub(code)
   return `<button type="button" class="folder f-${code}" data-folder="${code}" aria-pressed="false" aria-controls="inside">
    <span class="flap"></span><span class="paper"></span>
    <span class="cover"><span class="object art-${code}"></span><strong>${s.name}</strong>${i('check',16,'folder-selected')}</span>
   </button>`
 }).join('')
 const journal=days[2].codes.map((code,k)=>{
   const s=sub(code)
   return `<li class="period-item ${k===2?'active':k<2?'end':''}"><button type="button" data-panel="lesson-2-${k}">
    <time>${slots[k][0]}</time><span class="knot">${k<2?i('check',16):''}</span>
    <span class="day-lesson">${s.name}${k===2?`<small>${now} ${t('до','')} 10:40${t('','-қа дейін')}</small>`:''}</span>
    <small>${s.room}</small>
   </button></li>`
 }).join('')
 const bookTabs=['tasks','notes','grades'].map((id,k)=>`<button type="button" data-book="${id}" aria-pressed="${!k}">${nav[id][1]}${k?'':' <span data-left>3</span>'}</button>`).join('')
 const contents=files.map((code,k)=>{
   const s=sub(code)
   const n=notes.find(n=>n.code===code)
   const task=tasks.find(task=>task.code===code)
   const grade=results.find(g=>g.code===code)
   const ex=exams.find(e=>e.code===code)
   return `<div class="subject-page f-${code}" data-book-page="${code}" hidden>
    <div class="section-title"><h2>${s.name}</h2>${controls('data-clear-folder',t('Закрыть папку','Буманы жабу'),'x','clear-folder')}</div>
    <div class="open-paper">
      <button type="button" data-panel="note-${n.id}" class="note-read"><span>${i('notebook-pen',20)}${n.title}</span><p>${n.text}</p>
       ${n.example?`<strong>${n.example}</strong>`:''}</button>
      <button type="button" class="grade-note" data-panel="grades"><b>${grade.score}<small> / 10</small></b>${t('Оценка','Баға')}<small>${p.date(grade.date)}</small></button>
    </div>
    ${task?list([task]):`<p class="no-job">${t('По географии пока нет домашних заданий.','Географиядан үй тапсырмасы жоқ.')}</p>`}
    ${ex?exam(ex):''}
   </div>`
 }).join('')
 const recent=notes.slice(0,4).map(n=>`<button type="button" class="result-row ${sub(n.code).color}" data-panel="note-${n.id}">${i('notebook-pen',20)}<span>${n.title}<small>${sub(n.code).name}</small></span><small>${p.date(n.date)}</small></button>`).join('')
 const scores=results.slice(0,5).map(g=>`<button type="button" class="result-row ${sub(g.code).color}" data-panel="grades">${i(sub(g.code).icon,20)}<span>${sub(g.code).name}<small>${p.date(g.date)}</small></span><strong>${g.score}<small>/10</small></strong></button>`).join('')
 return `<div class="desk">
  <header class="desk-top">
    ${menuBtn}${brand}
    <button type="button" data-panel="search" class="finder" aria-keyshortcuts="/" aria-label="${t('Найти предмет или заметку','Пәнді немесе жазбаны табу')} /">${i('search',20)}<span>${t('Найти предмет или заметку','Пәнді немесе жазбаны табу')}</span><kbd>/</kbd></button>
    <div class="tools">
     <button type="button" data-panel="focus" class="time-key"><span class="sr">Pomodoro </span>${i('timer',20)}<span data-clock>25:00</span></button>
     ${lang}${theme}${profile(true)}
    </div>
  </header>
  <main id="main" tabindex="-1" class="workbench">
   <div class="library">
    <div class="desk-title">
     <h1>${t('Мои предметы','Менің пәндерім')}</h1>
     <button type="button" class="library-btn" aria-label="${t('Все предметы','Барлық пән')}" data-panel="subjects">${i('layout-grid',16)}<span>${t('Все предметы','Барлық пән')}</span></button>
    </div>
    <div class="folders">${folders}</div>
    <section id="inside" class="inside" aria-label="${t('Учебные материалы','Оқу материалдары')}">
     <div class="desk-overview">
      <nav class="desk-tabs" aria-label="${t('Содержимое','Мазмұн')}">${bookTabs}${more('tasks','book-more')}</nav>
      <div data-desk-tab="tasks">${list(tasks,{icon:true})}</div>
      <div data-desk-tab="notes" hidden>${recent}</div>
      <div data-desk-tab="grades" hidden>${scores}</div>
     </div>
     ${contents}
    </section>
   </div>
   <aside class="journal">
    <button type="button" data-panel="calendar" class="journal-date">
     <b>14</b><span>${days[2].day}<small>${t('Октябрь','Қазан')} 2026</small></span>${i('calendar-days',24)}
    </button>
    <section>
     ${panelTitle('schedule',t('Уроки сегодня','Бүгінгі сабақтар'))}
     <ol class="thread">${journal}</ol>
    </section>
    <section class="desk-exams">
     ${panelTitle('exams')}
     ${exams.slice(0,2).map(e=>exam(e)).join('')}
    </section>
   </aside>
  </main>
  ${bottomNav('subjects',['subjects','tasks','schedule','notes','more'])}
 </div>`
}
