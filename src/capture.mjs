import {chromium} from 'playwright'
import sharp from 'sharp'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
mkdirSync('screens',{recursive:true})
mkdirSync('preview',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
for(const key of ['day','week','focus','desk']){
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:mobile?2:1.5,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
  await page.goto(pathToFileURL(resolve(key+'.html')).href,{waitUntil:'networkidle'})
  await page.evaluate(()=>document.fonts.ready)
  const img=key+(mobile?'-phone':'')
  const output=await page.screenshot({path:resolve('screens',img+'.png'),animations:'disabled'})
  await sharp(output).resize({width:mobile?390:1080}).webp({quality:88}).toFile(resolve('preview',img+'.webp'))
  console.log(img)
  await page.close()
 }
}
await browser.close()
