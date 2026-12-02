import {createServer} from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const workspace=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const output=resolve(workspace,'OceanHub/reports/studio-apps');await mkdir(output,{recursive:true});
const apps=[['science-lagoon-maldives','dist','science'],['Island-Habitat-Rescue','.','habitat'],['solar-system-scavenger-hunt','.','space'],['raindrop-adventure','dist','water'],['robot-rescue','.','robot'],['math-lagoon-game-zone','.','math'],['math-lagoon-maldives','public','math',true],['math-explorer-maldives','public','math',true],['OceanLearn','public','english',true],['OceanArabic','public','arabic',true]];
const results=[],mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.glb':'model/gltf-binary','.woff2':'font/woff2'};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--enable-unsafe-swiftshader']});
try{for(const [name,root,subject,react]of apps.filter(a=>!process.env.APP_FILTER||process.env.APP_FILTER.split(',').includes(a[0]))){
 const repo=resolve(workspace,'connected-apps',name),port=4880+apps.findIndex(x=>x[0]===name),origin=`http://127.0.0.1:${port}`;let server,child,logs='';
 try{
 if(react&&name.startsWith('math-')){
 // vinext 0.0.50's Windows preview cache uses backslash URL keys. Serve the
 // actual compiled Worker and static files with Cloudflare's asset-first order.
 const worker=(await import(pathToFileURL(resolve(repo,'dist/server/index.js')).href)).default;
 const assetRoot=resolve(repo,'dist/client');
 const asset=async url=>{let file=resolve(assetRoot,'.'+decodeURIComponent(new URL(url).pathname));if(!file.startsWith(assetRoot+'/')&&!file.startsWith(assetRoot+'\\'))return new Response('Not found',{status:404});try{if((await stat(file)).isDirectory())file=resolve(file,'index.html');return new Response(await readFile(file),{headers:{'content-type':mime[extname(file)]||'application/octet-stream'}});}catch{return new Response('Not found',{status:404});}};
 server=createServer(async(req,res)=>{try{const url=new URL(req.url,origin),staticResponse=await asset(url);const response=staticResponse.status!==404?staticResponse:await worker.fetch(new Request(url),{ASSETS:{fetch:r=>asset(r.url)}},{waitUntil(){},passThroughOnException(){}});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch(e){res.statusCode=500;res.end(String(e));}});await new Promise(r=>server.listen(port,'127.0.0.1',r));
 }
 else if(react){child=spawn(process.execPath,[resolve(repo,'node_modules/vinext/dist/cli.js'),'start','--port',String(port)],{cwd:repo,windowsHide:true,stdio:['ignore','pipe','pipe']});child.stdout.on('data',d=>logs+=d);child.stderr.on('data',d=>logs+=d);}
 else{server=createServer(async(req,res)=>{try{let file=resolve(repo,root,'.'+decodeURIComponent(new URL(req.url,origin).pathname));if(!file.startsWith(resolve(repo,root)))throw Error();if((await stat(file)).isDirectory())file=resolve(file,'index.html');res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(await readFile(file));}catch{res.statusCode=404;res.end('Not found');}});await new Promise(r=>server.listen(port,'127.0.0.1',r));}
 let ready=false;for(let i=0;i<50;i++){try{await fetch(origin);ready=true;break;}catch{await new Promise(r=>setTimeout(r,200));}}if(!ready)throw Error('Server unavailable: '+logs.slice(-900));
 for(const width of [1280,375]){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),requests=[],errors=[],missing=[];
 page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()===404&&r.url().startsWith(origin))missing.push(r.url());});
 page.setDefaultTimeout(10000);const item={app:name,width,checks:{},errors,missing};results.push(item);
 try{
 await page.goto(origin,{waitUntil:'domcontentloaded'});await page.locator('atollingo-companion').waitFor();await page.locator('atollingo-companion summary').waitFor();
 item.checks.noEager3D=!requests.some(u=>/\.glb(?:$|\?)|model-viewer/.test(u));
 await page.locator('atollingo-companion summary').click();
 const links=page.locator('atollingo-companion nav a');item.checks.entryCount=await links.count();
 if(await links.count()){
 await page.evaluate(()=>{const profile={studentId:'test-student',displayName:'Test learner',avatarId:'avatar-01'};window.atollingoStudioIdentity={currentLearner:()=>profile,openConnection:()=>true,request:async()=>({profile})};});
 await links.first().click();const frame=page.frameLocator('atollingo-companion iframe');await frame.locator('#title').waitFor();await frame.locator('#identity').filter({hasText:'Learning with Test learner'}).waitFor();item.checks.iframeIdentityRetained=true;
 item.checks.noEagerLesson3D=!requests.some(u=>/\.glb(?:$|\?)|model-viewer/.test(u));
 await page.getByRole('button',{name:'Back to my app',exact:true}).click();await page.locator('atollingo-companion iframe').waitFor({state:'detached'});item.checks.dialogClosed=true;
 }
 if(subject==='robot'){
 item.checks.visibleAboveHome=await page.locator('atollingo-companion summary').evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+10,r.y+10)?.tagName==='ATOLLINGO-COMPANION';});
 await page.getByRole('button',{name:'Open 3D robot helper',exact:true}).click();await page.locator('atollingo-companion model-viewer').waitFor();await page.locator('atollingo-companion model-viewer').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('atollingo-companion').shadowRoot.querySelector('model-viewer')?.loaded,{},{timeout:20000});
 item.checks.robotControls=await page.getByRole('button',{name:'Rotate left',exact:true}).count()===1;
 await page.evaluate(()=>window.dispatchEvent(new CustomEvent('atollingo-robot-state',{detail:{clip:'Move'}})));
 item.checks.commandAnimation=await page.locator('atollingo-companion model-viewer').evaluate(v=>v.animationName==='Move');
 await page.locator('atollingo-companion summary').click();await page.evaluate(()=>window.dispatchEvent(new CustomEvent('atollingo-robot-state',{detail:{clip:'Success'}})));
 item.checks.closedPaused=await page.locator('atollingo-companion model-viewer').evaluate(v=>v.paused);
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('atollingo-companion summary').click();await page.evaluate(()=>window.dispatchEvent(new CustomEvent('atollingo-robot-state',{detail:{clip:'Move'}})));item.checks.reducedPaused=await page.locator('atollingo-companion model-viewer').evaluate(v=>v.paused);
 }
 await page.screenshot({path:resolve(output,`${name}-${width}.png`)});
 }catch(e){item.failure=e.message.slice(0,1600);}
 await context.close();console.log(JSON.stringify(item));
 }
 }catch(e){results.push({app:name,failure:e.message});}finally{child?.kill();if(server)await new Promise(r=>server.close(r));}
 }}finally{await browser.close();await writeFile(resolve(output,'results.json'),JSON.stringify(results,null,2));}
process.exitCode=results.some(r=>r.failure||r.errors?.length||r.missing?.length||Object.values(r.checks||{}).some(value=>value===false))?1:0;



