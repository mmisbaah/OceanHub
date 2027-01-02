import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {pathToFileURL} from 'node:url';
const workerUrl=new URL('../dist/server/index.js',import.meta.url);
const {default:worker}=await import(workerUrl.href);
for(const path of ['/','/account','/worksheets','/worksheets/my','/worksheets?sheet=online-g5-science','/worksheets?sheet=online-g5-reading-voyage-hard','/learn','/library','/parent','/teacher','/diagnostic','/join','/about-our-content','/bridge'])test(`renders ${path} from the production Worker`,async()=>{
 const response=await worker.fetch(new Request(`http://localhost${path}`,{headers:{accept:'text/html'}}),{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});
 assert.equal(response.status,200);assert.match(response.headers.get('content-type')||'',/text\/html/);const html=await response.text();assert.doesNotMatch(html,/Internal Server Error|ReferenceError|is not defined/);if(path==='/'){assert.match(html,/My learning/);assert.match(html,/Science Lagoon/);assert.ok(html.includes('https://science.atollingo.com/'));}if(path==='/teacher')assert.match(html,/Teacher|teacher|TEACHER/);if(path==='/about-our-content')assert.match(html,/educator review pending/);
});

test('Microsoft popup callback ships the official redirect bridge without application routing',async()=>{
 const html=await readFile(new URL('../dist/client/storage-callback.html',import.meta.url),'utf8');
 assert.match(html,/storage-msal-bridge\.js/);assert.doesNotMatch(html,/_next|hub-header/);
 const bridge=await readFile(new URL('../dist/client/storage-msal-bridge.js',import.meta.url),'utf8');
 assert.match(bridge,/@azure\/msal-browser/);assert.match(bridge,/window\.msalRedirectBridge\.broadcastResponseToMainFrame\(\)/);
});
test('catalog indexes existing resources with unique IDs and valid links',async()=>{const rows=JSON.parse(await readFile(new URL('../src/data/worksheetCatalog.json',import.meta.url),'utf8'));assert.equal(rows.length,4200);assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);for(const row of rows){const url=new URL(row.href);assert.equal(url.hostname,'worksheets.atollingo.com');assert.ok(url.searchParams.has('item'));assert.ok(row.frameworkLevel>=1&&row.frameworkLevel<=7)}});

test('home page links to the deployed maths game zone',async()=>{
 const response=await worker.fetch(new Request('http://localhost/',{headers:{accept:'text/html'}}),{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});
 const html=await response.text();assert.match(html,/Math Lagoon Game Zone/);assert.ok(html.includes('https://math-game-zone.atollingo.com/'));
 const game=await readFile(new URL('../dist/client/math-game-zone/index.html',import.meta.url),'utf8');assert.match(game,/atoll\/main.js/);
 await readFile(new URL('../dist/client/math-game-zone/atoll/main.js',import.meta.url));
 await readFile(new URL('../dist/client/math-game-zone/atoll/fonts/fredoka-600.ttf',import.meta.url));
});

test('game zone keeps its slash URL and forwards static assets',async()=>{
 const env={ASSETS:{fetch:async request=>new Response(new URL(request.url).pathname)}};
 const ctx={waitUntil(){},passThroughOnException(){}};
 const redirect=await worker.fetch(new Request('https://atollingo.com/math-game-zone'),env,ctx);assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),'https://atollingo.com/math-game-zone/');
 for(const path of ['/math-game-zone/','/math-game-zone/atoll/main.js']){const response=await worker.fetch(new Request('https://atollingo.com'+path),env,ctx);assert.equal(await response.text(),path);}
});

test('game subdomain serves the game at its root with working relative assets',async()=>{
 const env={ASSETS:{fetch:async request=>new Response(new URL(request.url).pathname)}};const ctx={waitUntil(){},passThroughOnException(){}};
 for(const path of ['/','/atoll/main.js','/atoll/css/fonts.css']){const response=await worker.fetch(new Request('https://math-game-zone.atollingo.com'+path),env,ctx);assert.equal(await response.text(),'/math-game-zone'+path);}
});
