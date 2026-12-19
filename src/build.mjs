import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {system} from './components.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dist='..'
const views=['day','week','focus','desk']
for(let key of views) {
 if(!fs.existsSync(key+'.mjs')) continue
 const render=(await import('./'+key+'.mjs'))[key]
 const sheets=fs.existsSync('panels.mjs')?(await import('./panels.mjs')).sheets:()=> ''
 for(let kk of [false,true]){
  const p=system(kk,key)
  const {sprite,t,titles}=p
  const content=render(p)
  const panels=sheets(p)
  const code=kk?'kk':'ru'
  const theme=key==='focus'?'dark':'light'
  const page=`<!doctype html>
<html lang="${code}" data-mode="${theme}" data-concept="${key}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${titles[key]} | Student OS</title>
<meta name="description" content="${t('Прототип главной страницы Student OS для Айбара. Расписание и задания вымышлены.','Айбарға арналған Student OS басты бетінің үлгісі. Кесте мен тапсырмалар мысал ретінде берілген.')}">
<link rel="icon" href="media/mark.svg" type="image/svg+xml">
<script>
const doc = document.documentElement
const mode = new URLSearchParams(location.search).get('theme')
if (['dark','light'].includes(mode)) doc.dataset.mode=mode
doc.classList.add('js')
</script>
<link rel="stylesheet" href="styles/font.css">
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="styles/items.css">
<link rel="stylesheet" href="styles/${key}.css">
${panels?'<link rel="stylesheet" href="styles/sheets.css">':''}
${fs.existsSync(dist+'/demo.js')?'<script defer src="demo.js"></script>':''}
</head>
<body>
${sprite()}
<a href="#main" class="skip">${t('К содержанию','Мазмұнға өту')}</a>
${content}
${panels}
</body>
</html>`
  fs.writeFileSync(`${dist}/${key}${kk?'-kk':''}.html`,page)
 }
}
if(fs.existsSync('gallery.mjs')) await import('./gallery.mjs')
