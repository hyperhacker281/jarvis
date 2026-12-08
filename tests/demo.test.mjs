import assert from 'node:assert/strict';
import fs from 'node:fs';import http from 'node:http';import path from 'node:path';
import { test,before,after } from 'node:test';import { chromium } from 'playwright';
const root=path.resolve('demo-web'),art=path.resolve('docs');fs.mkdirSync(art,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.wav':'audio/wav','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let file;
 if(pathname.startsWith('/api/stream/')) file=path.join(root,'static/audio/synthetic-signal.wav');
 else if(pathname.startsWith('/api/cover/')) file=path.join(root,'static/example-cover.svg');
 else file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(error,data)=>{if(error){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(data)});
});
let page,browser,origin;const errors=[];
before(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));origin=`http://127.0.0.1:${server.address().port}`;browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{});page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith('data:')||url.startsWith('blob:')||url.startsWith(origin))return route.continue();
  throw new Error('Unexpected external resource attempted by demo: '+url);
 });
 await page.addInitScript(()=>{if(navigator.mediaDevices){navigator.mediaDevices.getUserMedia=async()=>{throw new Error('Microphone access must not be used in this demo')};}});
 await page.goto(origin,{waitUntil:'networkidle'});await page.waitForFunction(()=>!document.querySelector('#app').classList.contains('hide'));
});
after(async()=>{if(browser)await browser.close();server.close();assert.deepEqual(errors,[]);});
const ask=async(text)=>{await page.locator('#q').fill(text);await page.locator('#q').press('Enter');};

test('shows the reactor and a clear isolated demo notice',async()=>{
 assert.equal(await page.title(),'Jarvis');
 const text=await page.locator('body').innerText();assert.match(text,/Interactive demo/i);assert.match(text,/Synthetic data only/i);assert.match(text,/No microphone, account, model or private service/i);assert.match(text,/Tap the reactor to talk/i);
 assert.equal(await page.locator('#cards > *').count(),0,'The response panel starts empty');
 await page.screenshot({path:path.join(art,'demo-preview.png'),fullPage:true});
});

test('repeated commands replace the previous response instead of stacking',async()=>{
 await page.getByRole('button',{name:'Server health'}).click();
 await page.waitForFunction(()=>document.querySelector('#cards').innerText.toLowerCase().includes('illustrative self-hosted system'));
 await page.getByRole('button',{name:'Server health'}).click();
 await page.waitForFunction(()=>document.querySelector('#cards').innerText.toLowerCase().includes('illustrative self-hosted system'));
 assert.equal(await page.locator('#cards .card').count(),1,'Only the current response should be visible');
 assert.equal(await page.locator('#cards').innerText().then(t=>t.toLowerCase().split('illustrative self-hosted system').length-1),1,'The status card must not be duplicated');
 assert.equal(await page.locator('.cmd').count(),7);
});

test('renders synthetic service-health cards from a typed question',async()=>{
 await ask('server status');
 try { await page.waitForFunction(()=>document.querySelector('#cards').innerText.toLowerCase().includes('illustrative self-hosted system'),null,{timeout:4000}); }
 catch(error) { console.log('COMMAND DEBUG',JSON.stringify({errors,body:await page.locator('body').innerText(),adapter:await page.evaluate(async()=>await(await fetch('/api/ask',{method:'POST',body:JSON.stringify({text:'server status'})})).json())})); throw error; }
 const text=await page.locator('#cards').innerText();assert.match(text,/Example web application/);assert.match(text,/Synthetic records only/);
});

test('renders local briefing and timer cards',async()=>{
 await ask('set a timer for 5 seconds');await page.waitForFunction(()=>document.querySelector('#cards').innerText.toLowerCase().includes('example timer'));
 const timers=await page.evaluate(()=>JSON.parse(localStorage.getItem('jarvis.timers')||'[]'));assert.ok(timers.length>0,'Demo timer should exist only in local browser storage');
 await ask('good morning');await page.waitForFunction(()=>document.querySelector('#cards').innerText.toLowerCase().includes('good morning · demo briefing'));
 assert.match(await page.locator('#cards').innerText(),/Architecture review/);
});

test('plays generated audio and renders its example cover only',async()=>{
 await ask('play a sample song');await page.waitForFunction(()=>document.querySelector('#cards').innerText.toLowerCase().includes('sample listening history'));
 await page.waitForFunction(()=>!document.querySelector('#mini').classList.contains('hide'));
 assert.equal(await page.locator('#mini img').getAttribute('src'),'/api/cover/example-cover');
 await page.screenshot({path:path.join(art,'demo-player.png'),fullPage:true});
});

test('creates a synthetic resume once and downloads editable HTML',async()=>{
 await page.getByRole('button',{name:'Create a sample résumé'}).click();
 await page.locator('#cards .resume-card').waitFor();
 assert.equal(await page.locator('#cards .card').count(),2,'The workflow and resume should each render once');
 assert.match(await page.locator('#cards .resume-card').innerText(),/Alex Morgan/);
 assert.match(await page.locator('#cards .resume-card').innerText(),/TypeScript/);
 await page.getByRole('button',{name:'Create a sample résumé'}).click();
 await page.locator('#cards .resume-card').waitFor();
 assert.equal(await page.locator('#cards .resume-card').count(),1,'Replay must not stack resumes');
 const pending=page.waitForEvent('download');
 await page.locator('#cards .resume-download').click();
 const download=await pending;
 assert.equal(download.suggestedFilename(),'alex-morgan-synthetic-resume.html');
 const saved=await download.path();
 const html=fs.readFileSync(saved,'utf8');
 assert.match(html,/Alex Morgan/);assert.match(html,/Synthetic Jarvis demo document/);
});

test('plays the resume hand-off on both laptop and phone screens',async()=>{
 await page.locator('[data-screen="phone"]').click();
 assert.equal(await page.locator('[data-screen="phone"]').getAttribute('aria-pressed'),'true');
 await page.locator('#device-run').click();
 await page.locator('#device-resume').waitFor({state:'visible',timeout:9000});
 assert.equal(await page.locator('#device-resume').count(),1);
 await page.screenshot({path:path.join(art,'demo-phone-resume.png'),fullPage:true});
 await page.locator('[data-screen="laptop"]').click();
 assert.equal(await page.locator('#device-resume').isVisible(),false,'Changing screens resets the illustration');
 await page.locator('#device-run').click();
 await page.locator('#device-resume').waitFor({state:'visible',timeout:9000});
 await page.screenshot({path:path.join(art,'demo-laptop-resume.png'),fullPage:true});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 assert.ok(overflow<=1,`Layout overflows by ${overflow}px`);
});

test('translates a scripted meeting and suggests replies on both screens',async()=>{
 await page.locator('[data-tr-screen="phone"]').click();
 await page.locator('#tr-call-accept').waitFor({state:'visible'});
 assert.match(await page.locator('#tr-call-state').innerText(),/Incoming call/i);
 await page.screenshot({path:path.join(art,'demo-translate-incoming.png'),fullPage:true});
 await page.locator('[data-tr-screen="laptop"]').click();
 await page.locator('#tr-run').click();
 await page.locator('#tr-ask-lap').waitFor({state:'visible'});
 assert.match(await page.locator('#tr-ask-lap').innerText(),/Translate this meeting\?/);
 assert.match(await page.locator('#tr-ask-sub-lap').innerText(),/Captions are hidden from screen sharing/);
 await page.locator('#tr-ask-lap [data-tr-yes]').click();
 await page.waitForFunction(()=>document.querySelector('#tr-cap-lines-lap').innerText.includes('Good afternoon'));
 const firstLine=await page.locator('#tr-cap-lines-lap .tr-line').first().innerText();
 assert.match(firstLine,/Guten Tag zusammen/,'The original line stays visible above the translation');
 assert.match(firstLine,/Good afternoon/);
 await page.waitForFunction(()=>document.querySelector('#tr-assist-body').innerText.includes('Ja, Freitag passt mir gut'),null,{timeout:20000});
 assert.match(await page.locator('#tr-assist-body').innerText(),/You could say · German/i);
 assert.match(await page.locator('#tr-assist-body').innerText(),/Friday works well for me/,'Each suggestion carries its meaning');
 assert.match(await page.locator('#tr-cap-status-lap').innerText(),/Listening to Microsoft Teams · German → English/i);
 await page.screenshot({path:path.join(art,'demo-translate-laptop.png'),fullPage:true});

 const before=await page.locator('#tr-cap-lines-lap').innerText();
 await page.locator('#tr-cap-lap [data-tr-pause]').click();
 await page.waitForTimeout(1500);
 assert.equal(await page.locator('#tr-cap-lines-lap').innerText(),before,'Pause freezes the translation');
 await page.locator('#tr-cap-lap [data-tr-pause]').click();

 await page.locator('[data-tr-screen="phone"]').click();
 assert.equal(await page.locator('#tr-phone').isVisible(),true);
 assert.match(await page.locator('#tr-call-state').innerText(),/Connected/i);
 await page.locator('#tr-cap-phone').waitFor({state:'visible'});
 await page.locator('#tr-sug-phone').waitFor({state:'visible'});
 assert.match(await page.locator('#tr-cap-lines-phone').innerText(),/Guten Tag zusammen|Charge|Freitag/);
 await page.screenshot({path:path.join(art,'demo-translate-phone.png'),fullPage:true});
 await page.locator('#tr-phone').screenshot({path:path.join(art,'demo-translate-phone-closeup.png')});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 assert.ok(overflow<=1,`Layout overflows by ${overflow}px`);
});

test('translation can be declined, stopped and replayed',async()=>{
 await page.locator('[data-tr-screen="laptop"]').click();
 await page.locator('#tr-run').click();
 await page.locator('#tr-ask-lap').waitFor({state:'visible'});
 await page.locator('#tr-ask-lap [data-tr-no]').click();
 assert.match(await page.locator('#tr-note-lap').innerText(),/Translation is off · the call continues/);
 assert.equal(await page.locator('#tr-cap-lap').isVisible(),false);

 await page.locator('#tr-run').click();
 await page.locator('#tr-ask-lap [data-tr-yes]').click();
 await page.waitForFunction(()=>document.querySelector('#tr-cap-lines-lap').innerText.includes('Good afternoon'));
 await page.locator('#tr-cap-lap [data-tr-stop]').click();
 assert.match(await page.locator('#tr-note-lap').innerText(),/Translation stopped · the call is still running/);
 assert.equal(await page.locator('#tr-cap-lap').isVisible(),false);

 await page.selectOption('#tr-pair','hi-en');
 assert.match(await page.locator('#tr-run').innerText(),/Start translating/);
 await page.locator('#tr-run').click();
 await page.locator('#tr-ask-lap').waitFor({state:'visible'});
 assert.match(await page.locator('#tr-ask-sub-lap').innerText(),/Hindi → English/);
 await page.locator('#tr-ask-lap [data-tr-yes]').click();
 await page.waitForFunction(()=>document.querySelector('#tr-cap-lines-lap').innerText.includes('नमस्ते'));
 await page.locator('#tr-cap-lap [data-tr-stop]').click();
 await page.selectOption('#tr-pair','de-en');
});

test('sensitive integrations remain disabled',async()=>{
 await ask('read my email');await page.waitForFunction(()=>document.querySelector('#say').textContent.includes('Real accounts, devices, messages, locations and credentials are intentionally excluded'));
 assert.deepEqual(errors,[]);
});
