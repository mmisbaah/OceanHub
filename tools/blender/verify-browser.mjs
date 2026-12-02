import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.STUDIO_URL || 'http://127.0.0.1:4321';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
const results=[];
try{
 for(const width of [375,1280]){
  const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  page.on('request',r=>requests.push(r.url()));
  for(const activity of ['solids','fractions','plant','reef','space','habitat','water','robot']){
   requests.length=0;
   await page.goto(`${base}/learning3d/index.html?activity=${activity}`);
   await page.locator('#poster').evaluate(img=>img.decode());
   assert(!requests.some(u=>u.endsWith('.glb')||u.includes('model-viewer.min.js')),'3D loaded before explicit request');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow');
   await page.getByRole('button',{name:'Explore in 3D',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('model-viewer')?.loaded,{},{timeout:45000});
   assert(requests.some(u=>u.endsWith('.glb')),'No model requested');
   await page.getByRole('button',{name:'Rotate right',exact:true}).focus();await page.keyboard.press('Enter');
   await page.getByRole('button',{name:'Zoom in',exact:true}).click();
   assert(await page.locator('#motion').isDisabled(),'Reduced motion animation enabled');
   if(activity==='fractions'){
    await page.getByRole('button',{name:'Add a piece',exact:true}).click();
    assert.match(await page.locator('#fraction-status').textContent(),/1\/2/);
   }
   if(activity==='plant'){await page.locator('#parts button').first().click();assert.match(await page.locator('#description').textContent(),/Roots/);}
   await page.getByRole('button',{name:'Use picture mode',exact:true}).click();
   assert.equal(await page.locator('model-viewer').count(),0);
   results.push({activity,width,passed:true});
  }
  assert.deepEqual(errors,[]);await context.close();
 }
 const fallback=await browser.newPage();
 await fallback.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:get.call(this,type,...args);};});
 await fallback.goto(`${base}/learning3d/index.html?activity=plant`);
 await fallback.locator('#open').click();assert.match(await fallback.locator('#viewer-status').textContent(),/unavailable/);
 await fallback.locator('#parts button').first().click();assert.match(await fallback.locator('#description').textContent(),/Roots/);
 results.push({webglFallback:true});
 await mkdir('outputs',{recursive:true});await writeFile('outputs/studio-browser-results.json',JSON.stringify(results,null,2));
 console.log(`${results.length} browser checks passed`);
}finally{await browser.close();}
