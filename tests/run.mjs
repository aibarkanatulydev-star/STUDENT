import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import { chromium, webkit, firefox } from 'playwright'
const engine=process.argv[2]||'chrome'
const type={chrome:chromium,msedge:chromium,webkit,firefox}[engine]
const browser=await type.launch(type===chromium?{channel:engine}:{})
const address=pathToFileURL(resolve('.')).href+'/'
fs.mkdirSync('test-results',{recursive:true})
const errors=[]
const output=[]
let number=0
async function run(name,viewport,fn,touch=false){
 const page=await browser.newPage({viewport,hasTouch:touch,...(type!==firefox?{isMobile:touch}:{}),reducedMotion:name.includes('reduced')?'reduce':'no-preference'})
 page.setDefaultTimeout(7500)
 page.on('pageerror',e=>errors.push(name+' JS '+e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(name+' Console '+m.text().slice(0,180))})
 page.on('response',r=>{if(r.status()>=400)errors.push(name+' '+r.status()+' '+r.url())})
 let target=page
 const frame=key=>{target=page.frameLocator('#screen iframe[name=prototype-'+key+']')}
 const $=s=>target.locator(s).first()
 const click=async s=>{number++;if(touch)await $(s).tap();else await $(s).click()}
 const check=async s=>{number++;await $(s).waitFor({state:'visible'})}
 const gone=async s=>{number++;await $(s).waitFor({state:'hidden'})}
 const text=async(s,v)=>{number++;assert.equal((await $(s).innerText()).trim(),v)}
 const press=async key=>{number++;await page.keyboard.press(key)}
 const shot=async id=>{if(engine==='chrome'&&process.argv.includes('--shots')){await page.waitForTimeout(255);await page.screenshot({path:resolve('test-results',id+'.png')})}}
 const go=async view=>{await page.goto(address+view,{waitUntil:'load'});target=page}
 try{
   await fn({page,frame,$,click,check,gone,text,press,shot,go,top:()=>{target=page}})
   output.push('ok '+name)
 }catch(e){
   console.error('FAIL',name,e.message.slice(0,400))
   errors.push(name+' '+e.message.slice(0,800))
   await page.screenshot({path:resolve('test-results',engine+'-'+name+'-error.png')}).catch(()=>{})
 }
 await page.close()
}
const desktop={width:1440,height:900},mobile={width:390,height:844}
const names=['day','week','focus','desk']
await run('gallery',desktop,async({page,go,click,check,gone,press,shot,text,frame,top})=>{
 await go('index.html')
 await check('#screen iframe[name=prototype-day]')
 frame('day');await check('.daily-head');await click('.daily-jobs [data-toggle="0"]');await text('.tally','2 / 4');top()
 await click('button[data-device="phone"]');await check('.phone-about [data-overview]')
 frame('day');await check('.bottom-nav');await text('.tally','2 / 4');top()
 await click('.pick[data-show="desk"]')
 frame('desk');await click('[data-folder="phy"]');await check('[data-book-page="phy"]');top()
 await click('button[data-device="desktop"]');await gone('.phone-about');await shot('gallery-folder')
 await click('[data-info]');await check('dialog[open]');await shot('gallery-info')
 await press('Escape');await gone('dialog[open]')
 await click('.overview-link');await check('.all');await click('.shot[data-show="focus"]')
 frame('focus');await check('.room');top()
 await click('.pick[data-show="week"]');await check('#screen iframe[name=prototype-week]');await press('ArrowRight')
 await check('#screen iframe[name=prototype-focus]')
 await click('.pick[data-show="day"]');frame('day');await text('.tally','2 / 4')
})
await run('day',desktop,async({page,go,click,check,gone,press,shot,text,$})=>{
 await go('day.html')
 await click('.daily-agenda [data-next]');await check('[data-agenda="3"]');await click('[data-today]');await check('[data-agenda="2"]')
 await click('.daily-agenda .current button');await check('dialog[open][data-key=lesson-2-2]');await shot('lesson-sheet')
 await click('dialog [data-panel="exam-0"]');await check('dialog[data-key=exam-0]');await click('[data-sheet-back]')
 await check('dialog[open][data-key=lesson-2-2]');await press('Escape');await gone('dialog[open]')
 assert.ok(await page.evaluate(()=>document.activeElement.matches('.current button')))
 await click('.daily-jobs [data-toggle="1"]');await text('.tally','2 / 4')
 await click('.sidebar [data-panel="tasks"]');await text('dialog [data-tally]','2 / 4')
 await click('dialog [data-toggle="1"]');await text('dialog [data-tally]','1 / 4')
 await click('dialog [data-panel="task-1"]');await click('dialog [data-pick="1"]')
 await check('dialog [data-clock]');await click('dialog [data-play]');await page.waitForTimeout(1150)
 await text('dialog [data-clock]','24:59');await click('[data-sheet-close]');await gone('dialog[open]')
 await click('.sky .primary');await click('dialog [data-play]');await click('dialog [data-reset]');await text('dialog [data-clock]','25:00')
 await click('[data-sheet-close]');await gone('dialog[open]')
 await click('.daily-head [data-mode-toggle]');await check('html[data-mode=dark]')
 await click('.daily-head [data-lang]');await check('html[lang=kk][data-mode=dark]')
 await click('.daily-head .profile');await check('dialog[open]');await shot('profile-kk')
 await click('dialog [data-set-theme="light"]');await check('html[data-mode=light]')
 await click('dialog [data-lang="ru"]');await check('html[lang=ru] dialog[open]');await press('Escape')
 await gone('dialog[open]');await click('.daily-head [data-panel="calendar"]');await click('dialog [data-panel="date-16"]')
 await check('dialog[data-key=date-16]');await click('dialog [data-panel="exam-0"]');await check('.topics')
})
await run('week',desktop,async({go,click,check,gone,press,shot,text})=>{
 await go('week.html')
 await click('.day-col[data-week-day="4"]');await check('[data-plan="4"]');await text('[data-week-label]','Пятница, 16 октября')
 await click('[data-view-set=day]');await check('[data-single-day="4"]');await shot('week-day-view')
 await click('.one-day [data-panel="lesson-4-3"]');await check('dialog [data-panel="exam-0"]')
 await press('Escape');await gone('dialog[open]');await click('[data-view-set=week]')
 await click('.month [data-week-day="0"]');await check('[data-plan="0"]');await check('[data-prev]:disabled')
 await click('.week-home');await check('[data-plan="2"]')
 await click('.month [data-panel="date-20"]');await check('dialog[data-key=date-20]');await press('Escape')
 await gone('dialog[open]');await click('.week-links .nav-more');await check('dialog[data-key=menu]')
})
await run('focus',desktop,async({page,go,click,check,gone,press,shot,text})=>{
 await go('focus.html')
 await click('[data-queue=notes]');await check('[data-queue-page=notes]');await click('[data-panel=note-0]');await check('dialog .example')
 await press('Escape');await gone('dialog[open]');await click('[data-queue=schedule]');await check('.quiet-date')
 await click('[data-queue=tasks]');await click('.job-body[data-pick="2"]');await text('.timer-task span','Повторить законы Ньютона')
 await click('[data-min="5"]');await text('.clock-value','05:00')
 await click('[data-min="25"]');await click('[data-play]');await page.waitForTimeout(1110);await text('.clock-value','24:59')
 await click('[data-play]');await check('[data-play][aria-pressed=false]');await shot('timer-paused');await click('[data-reset]');await text('.clock-value','25:00')
 await click('[data-room]');await check('.room.quiet');await shot('quiet');await press('Escape');await gone('.room.quiet')
})
await run('desk',desktop,async({page,go,click,check,gone,press,shot,text,$})=>{
 await go('desk.html')
 await click('[data-folder=phy]');await check('[data-book-page=phy]');await click('[data-book-page=phy] [data-toggle="2"]')
 await click('[data-book-page=phy] .clear-folder');await text('.desk-tabs [data-left]','2')
 await click('[data-book=notes]');await check('[data-desk-tab=notes]');await click('[data-book=grades]');await check('[data-desk-tab=grades]')
 await click('.finder');await check('dialog [type=search]');await $('dialog input').fill('___xyz');await check('.no-results')
 await $('dialog input').fill('физ');await gone('.no-results');await click('dialog [data-panel=subject-phy]');await check('dialog[data-key=subject-phy]')
 await press('Escape');await gone('dialog[open]');await press('/');await check('dialog[open][data-key=search]')
})
for (const key of names)await run('touch-'+key,mobile,async({page,go,click,check,gone,press,shot,text,$,top,frame})=>{
 await go('index.html#'+key)
 frame(key)
 await check('.profile')
 if(key==='day'){
   await click('[data-expand-day]');await check('[data-panel=lesson-2-5]');await click('[data-expand-day]');await gone('[data-panel=lesson-2-5]')
   await click('.bottom-nav .nav-tasks');await check('dialog[open]');await shot('day-phone-jobs')
   await click('[data-sheet-close]');await gone('dialog[open]');await click('.daily-jobs [data-toggle="0"]')
 }
 if(key==='week'){
   await click('.day-col[data-week-day="4"]');await check('[data-single-day="4"]');await click('[data-single-day="4"] [data-panel=lesson-4-3]');await check('dialog[open]');await shot('week-phone-lesson')
   await click('[data-sheet-close]');await gone('dialog[open]')
 }
 if(key==='focus'){
   await click('.timer-task');await click('dialog [data-pick="2"]');await gone('dialog[open]');await text('.timer-task span','Повторить законы Ньютона')
   await click('[data-room]');await check('.room.quiet');await shot('quiet-phone');await click('[data-room]');await gone('.room.quiet')
 }
 if(key==='desk'){
   await click('[data-folder=phy]');await check('[data-book-page=phy]');await shot('desk-mobile-open')
   await click('[data-book-page=phy] .note-read');await check('dialog[open]');await press('Escape');await gone('dialog[open]')
 }
 await click('.profile');await check('dialog[open][data-key=profile]');await click('dialog [data-lang=kk]')
 await check('html[lang=kk] dialog[open]');await click('[data-sheet-close]');await gone('dialog[open]')
 top()
 await click('[data-step="1"]');await check('iframe[name=prototype-'+names[(names.indexOf(key)+1)%4]+']')
 await click('[data-info]');await check('dialog[open]');await click('[data-close]');await gone('dialog[open]')
},true)
await run('reduced-motion',mobile,async({page,go,click,check,gone,press,shot,text,$})=>{
 await go('desk-kk.html?theme=dark')
 await click('[data-folder=eng]');await check('[data-book-page=eng]')
 assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.effect.getTiming().duration>5).length),0)
 await click('[data-folder=eng]');await check('.desk-tabs')
 await click('.profile');await check('dialog[open]');await press('Escape');await gone('dialog[open]')
})
const summary={engine,address,number,output,errors}
console.log(JSON.stringify(summary,null,2).slice(0,1200))
fs.writeFileSync('test-results/flows-'+engine+'.json',JSON.stringify(summary,null,2))
await browser.close()
if (errors.length>0)process.exitCode=1
