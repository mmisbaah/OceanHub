import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
try{
 await mkdir('outputs',{recursive:true});
 for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:850}}),requests=[],errors=[];
  page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await page.goto('http://localhost:4310/',{waitUntil:'networkidle'});
  const filters=page.locator('.adventure-filters button');assert.match(await filters.first().textContent(),/Learning apps/);
  assert.equal(await filters.first().getAttribute('aria-pressed'),'true');
  assert(!requests.some(u=>/\.glb|model-viewer|three\.module/.test(u)),'Hub loaded a 3D engine');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Hub overflow');
  await page.locator('.island-app-picture img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  await page.screenshot({path:`outputs/studio-hub-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Web games',exact:false}).click();
  await page.locator('.island-app-picture img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  assert.deepEqual(errors,[]);console.log(`Hub ${width}px: passed`);await page.close();
 }
}finally{await browser.close();}
