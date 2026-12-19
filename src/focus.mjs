export function focus(p) {
 const {nav,t,kk,brand,theme,lang,bell,profile,menuBtn,navBtn,timer,tasks,list,i,controls,exams,more,sub,notes,school,calendarBar,fullDate}=p
 const sceneTasks=tasks.map(q=>`<li class="task-row ${q.done?'checked':''}" data-job="${q.id}">
  ${p.check(q)}
  <button type="button" class="job-body" data-pick="${q.id}" aria-pressed="${!q.id}"><span class="job-title">${q.title}</span><small class="job-meta">${sub(q.code).name}</small></button>
  <span class="job-due">${q.mins} мин</span>
  <button type="button" class="icon-btn choose" data-pick="${q.id}" aria-label="${t('На таймер','Таймерге')} • ${q.title}" aria-pressed="${!q.id}">${i('play',16,'play-icon')}${i('audio-lines',20,'audio-lines')}</button>
 </li>`).join('')
 return `<div class="room">
  <header class="room-top">
   <div class="room-tools">${menuBtn}${brand}</div>
   ${calendarBar(true)}
   <div class="tools">${lang}${theme}${bell}${profile(true)}</div>
  </header>
  <main id="main" tabindex="-1">
   <section class="study">
    <h1 class="sr">${t('Время для учёбы','Оқу уақыты')}</h1>
    <div class="scene" aria-hidden="true"></div>
    <div class="time-space">
     ${timer(true)}
    </div>
    <button type="button" class="room-toggle" aria-label="${t('Только таймер','Тек таймер')}" aria-pressed="false" data-room>
      ${i('maximize',16,'bigger')}${i('minimize',16,'smaller')}
      <span>${t('Только таймер','Тек таймер')}</span>
    </button>
   </section>
   <div class="notebook">
    <section class="queue">
     <div class="room-nav" role="group" aria-label="${t('Дела и материалы','Тапсырмалар мен материалдар')}">
      ${['tasks','schedule','notes'].map((id,k)=>`<button type="button" data-queue="${id}" aria-pressed="${k===0}">${kk&&id==='schedule'?'Кесте':nav[id][1]}</button>`).join('')}
      ${more('tasks','room-more')}
     </div>
     <div data-queue-page="tasks">
       <ul class="task-list">${sceneTasks}</ul>
     </div>
     <div data-queue-page="schedule" hidden>
      <p class="quiet-date">${t('Уроки завтра','Ертеңгі сабақтар')}, ${p.date(15)}</p>
      ${p.agenda(3,true)}
     </div>
     <div data-queue-page="notes" hidden>
      ${notes.slice(0,4).map(n=>`<button type="button" class="result-row" data-panel="note-${n.id}">${i('file-text',20)}<span>${n.title}<small>${sub(n.code).name}</small></span>${i('chevron-right',16)}</button>`).join('')}
     </div>
    </section>
    <section class="study-goals">
     <div class="section-title"><h2>${t('Подготовка к СОР и СОЧ','БЖБ мен ТЖБ-ға дайындық')}</h2>${more('exams')}</div>
     ${exams.slice(0,2).map(e=>`<button type="button" class="revision" data-panel="exam-${e.id}">
       <span class="rev-label"><span>${sub(e.code).name} <b>${e.type}</b></span><time>${p.date(e.date)}</time></span>
       <span class="rev-topic"><span>${e.topic}</span><span>${e.level} / ${e.max}</span></span>
       <span class="track"><span style="--progress:${e.level/e.max}"></span></span>
     </button>`).join('')}
     <button type="button" class="room-goal" data-panel="goals">${i('target',20)}<span>${t('Фокус за неделю','Аптадағы зейін уақыты')}</span><b>${t('3 из 5 часов','5 сағаттың 3 сағаты')}</b></button>
    </section>
   </div>
  </main>
 </div>`
}
