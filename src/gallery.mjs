import fs from 'node:fs'
import {system} from './components.mjs'
const {i,sprite,controls}=system()
const options=[
 {id:'day',title:'Панорама',icon:'mountain-snow',focus:'Что сейчас и что сдавать завтра',intro:'Расписание и задания рядом. Текущий урок выделен голубым, рядом с каждым заданием указан срок сдачи.',phone:'На телефоне сначала видны текущий и следующий урок. Весь день раскрывается одной кнопкой.',pro:'На перемене можно сразу найти следующий кабинет и проверить домашнее задание.',con:'Чтобы сравнить два дня, придётся переключать даты.',try:'Открой физику в расписании и отметь задание по алгебре.'},
 {id:'week',title:'Неделя',icon:'calendar-range',focus:'Как распределить нагрузку',intro:'У каждого дня своя колонка, у каждого предмета свой цвет. Уроки в одно и то же время стоят в одной строке.',phone:'На телефоне выбираешь один из пяти дней. Время и кабинет остаются рядом с названием урока.',pro:'Сразу видно, когда ещё будет физика и сколько времени осталось до СОР.',con:'На компьютере сетка занимает большую часть экрана. На телефоне дни приходится сравнивать по очереди.',try:'Выбери пятницу, затем открой физику с пометкой «СОР».'},
 {id:'focus',title:'Фокус',icon:'timer',focus:'С чего начать вечером',intro:'На первом плане одна задача и таймер. Ниже можно сменить задание, посмотреть уроки на завтра или открыть конспект.',phone:'На телефоне таймер расположен под иллюстрацией. Списки можно скрыть на время занятия.',pro:'Задание и время всегда перед глазами. Можно убрать всё остальное, пока занимаешься.',con:'Расписание спрятано за вкладкой, а сроки видно только при открытии задания.',try:'Выбери задание по физике, запусти таймер и включи «Только таймер».'},
 {id:'desk',title:'Папки',icon:'folders',focus:'Где конспект к следующему уроку',intro:'На столе закреплены четыре предмета. В папке собраны конспект, задание, оценка и ближайшая проверочная работа.',phone:'На телефоне папки стоят в два ряда. Содержимое выбранной папки открывается под ними.',pro:'При подготовке по одному предмету все материалы под рукой. Можно быстро свериться с оценкой.',con:'При большом числе предметов понадобится поиск. На телефоне расписание находится ниже папок.',try:'Открой папку «Физика», прочитай конспект и отметь задание.'}
]
const picker=options.map((o,j)=>`<button type="button" data-show="${o.id}" class="pick" aria-pressed="${j===0}">${i(o.icon,16)}${o.title}</button>`).join('')
const fullLink=(id,cls='popout')=>`<a class="${cls}" href="${id}.html" target="_blank" rel="noopener" aria-label="Открыть в новой вкладке" title="Открыть в новой вкладке">${i('square-arrow-out-up-right',16)}</a>`
const pros=o=>`<div class="pros"><p>${i('plus',16)}<span class="sr">Плюс. </span>${o.pro}</p><p>${i('minus',16)}<span class="sr">Минус. </span>${o.con}</p></div>`
const figures=options.map(o=>`<article class="sample">
 <button type="button" class="shot" data-show="${o.id}" aria-label="Посмотреть макет «${o.title}»">
  <img class="pc-view" src="preview/${o.id}.webp" width="1440" height="900" loading="lazy" alt="${o.title} на компьютере">
  <img class="mobile-view" src="preview/${o.id}-phone.webp" width="390" height="844" loading="lazy" alt="${o.title} на телефоне">
 </button>
 <div class="sample-title"><h2><button type="button" data-show="${o.id}">${o.title}</button></h2>
 <button type="button" class="see-live" data-show="${o.id}">Смотреть</button></div>
 <p class="sample-explain">${o.intro}</p>
 ${pros(o)}
</article>`).join('')
const templates=options.map(o=>`<template id="about-${o.id}"><div class="about-body">
 <h2>${o.title}</h2>
 <h3>${o.focus}</h3>
 <p>${o.intro}</p>
 <p>${o.phone}</p>
 ${pros(o)}
 <div class="tryit"><span>Что попробовать</span><p>${o.try}</p></div>
 <div class="about-links"><button type="button" class="see-live" data-see>Смотреть макет</button><button type="button" data-overview>Сравнить все</button></div>
 <small>Это прототип. Уроки и оценки вымышлены. Изменения заданий действуют до перезагрузки.</small>
</div></template>`).join('')
const actions=`<div class="viewer-buttons">
 <div class="switch-devices" role="group" aria-label="Размер макета">
  <button type="button" data-device="desktop" aria-label="Компьютер" aria-pressed="true" title="Компьютер">${i('monitor',18)}</button>
  <button type="button" data-device="phone" aria-label="Телефон" aria-pressed="false" title="Телефон">${i('smartphone',18)}</button>
 </div>
 <button type="button" data-info class="explanation" aria-label="О макете" title="О макете">${i('info',18)}<span>О макете</span></button>
 ${fullLink('day')}
</div>`
const bar=`<header class="bar">
 <div class="viewer-start">
  <button type="button" data-overview class="overview-link" title="Все варианты" aria-label="Все варианты">${i('layout-grid',18)}<span>Все варианты</span></button>
  <button type="button" data-overview class="mini-title"><span data-active-title>Панорама</span>${i('chevron-down',16)}</button>
 </div>
 <nav class="switch-layout" aria-label="Концепции Student OS">${picker}</nav>
 <div class="steppers">${controls('data-step="-1"','Предыдущий макет','chevron-left')}${controls('data-step="1"','Следующий макет','chevron-right')}</div>
 ${actions}
 <button type="button" data-back class="return">${i('x',18)}К макету</button>
</header>`
const html=`<!doctype html>
<html lang="ru" data-mode="light" data-device="desktop">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Student OS | Выбор дизайна</title>
<meta name="description" content="Четыре интерактивных прототипа главной страницы Student OS для компьютера и телефона.">
<link rel="icon" href="media/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="styles/font.css">
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="styles/viewer.css">
<script>document.documentElement.classList.add('js')</script>
<script defer src="viewer.js"></script>
</head>
<body>
${sprite()}
${bar}
<main>
 <h1 class="sr">Student OS. Выбор дизайна</h1>
 <div class="stage">
  <div class="screen" id="screen"></div>
  <aside class="phone-about" aria-label="Особенности макета"></aside>
 </div>
 <section class="all" aria-label="Сравнить четыре концепции" hidden>
  <div class="all-heading"><h2>Четыре версии Student OS</h2>
   <p>Один учебный день Айбара в 10-м классе. Выбери макет, чтобы проверить его на компьютере и телефоне. Все учебные данные вымышлены.</p>
  </div>
  <div class="all-shots">${figures}</div>
 </section>
 <noscript><div class="static-list"><h2>Student OS</h2>${options.map(o=>`<section><a href="${o.id}.html">${o.title}</a><p>${o.intro}</p>${pros(o)}</section>`).join('')}</div></noscript>
</main>
<dialog class="info" aria-label="О макете">
 <button type="button" data-close aria-label="Закрыть" class="close-info">${i('x',20)}</button>
 <div class="about-dialog"></div>
</dialog>
${templates}
</body>
</html>`
fs.writeFileSync('../index.html',html)
