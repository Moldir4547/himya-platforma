import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {UNIVERSITY_LECTURE_TOPICS} from '../university-lecture-covers.js';

const names=UNIVERSITY_LECTURE_TOPICS.map((name,i)=>'Дәріс №'+(i+1)+'. '+name+'.pptx');
const fixture=`<!doctype html><html lang="kk" data-theme="light"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/components.css"><link rel="stylesheet" href="/platform.css"><link rel="stylesheet" href="/experience.css"><link rel="stylesheet" href="/appearance.css"><link rel="stylesheet" href="/university-lecture-covers.css"><div id="app"></div><script>
const names=${JSON.stringify(names)},app=document.querySelector('#app');
window.calls=[];window.showPage=(path='/universitet/teoriya',reverse=false)=>{
history.pushState({},'',path);const files=reverse?[...names].reverse():names;
app.innerHTML='<main id="main"><section class="document-hub"><h2>15 файл</h2><article class="slido-preview"><h3>Дәріс №1. Slido</h3><a href="#slido">Slido-ға қатысу</a></article><div class="resource-list">'+[...files,'Силлабус.pdf'].map((v,i)=>'<article class="resource-card"><span class="file-type">PPT</span><strong>'+v+'</strong><small>4 MB</small><div class="material-actions"><button data-open-resource="'+i+'">Ашу</button><button data-download-resource="'+i+'">Жүктеп алу</button></div></article>').join('')+'</div></section></main>';
for(const btn of app.querySelectorAll('button'))btn.onclick=()=>calls.push(btn.dataset.openResource!==undefined?'open:'+btn.dataset.openResource:'download:'+btn.dataset.downloadResource);
};window.showPage(location.pathname);
</script><script type="module" src="/university-lecture-covers.js"></script></html>`;
test('lecture covers decode and follow files, preserve controls, route scope and mobile geometry',async()=>{
 const server=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname.slice(1);if(/^(?:himya-platforma\/)?universitet\/(?:teoriya|sillabus)\/?$/.test(name)||!name){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(fixture);}if(!/^[a-zA-Z0-9_.-]+\.(?:js|css|webp)$/.test(name)){res.writeHead(404);return res.end();}try{const body=readFileSync(new URL('../'+name,import.meta.url));res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript; charset=utf-8':name.endsWith('.css')?'text/css':'image/webp');res.end(body);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
 try{b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 for(const width of [1440,768,390,320]){
  const p=await b.newPage({viewport:{width,height:950}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/universitet/teoriya');await p.waitForFunction(()=>document.querySelectorAll('[data-university-lecture-cover]').length===15);
  const audit=await p.evaluate(async()=>{const list=document.querySelector('[data-university-lecture-grid]'),covers=[...list.querySelectorAll('[data-university-lecture-cover]')],positions=new Set();for(const cover of covers){const card=cover.parentElement,r=cover.getBoundingClientRect(),css=getComputedStyle(cover);
   if(!card.querySelector('strong').textContent.includes('№'+cover.dataset.universityLectureCover+'.')||card.querySelectorAll('button').length!==2||cover.getAttribute('aria-hidden')!=='true'||r.width<100||r.height<60||r.right>innerWidth+1)throw Error('wrong card/layout');
   positions.add(css.backgroundPosition);
  }const img=new Image();img.src=getComputedStyle(covers[0]).backgroundImage.match(/^url\("(.*)"\)$/)[1];await img.decode();
  return{unique:positions.size,width:img.naturalWidth,height:img.naturalHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,columns:getComputedStyle(list).gridTemplateColumns.split(' ').length,slido:document.querySelector('.slido-preview').querySelectorAll('[data-university-lecture-cover]').length}}
  );assert.deepEqual(audit,{unique:15,width:1536,height:1024,overflow:false,columns:width>980?3:width>640?2:1,slido:0});
  await p.locator('[data-open-resource="0"]').click();await p.locator('[data-download-resource="0"]').click();assert.deepEqual(await p.evaluate(()=>calls),['open:0','download:0']);
  await p.evaluate(()=>window.showPage('/universitet/teoriya',true));await p.waitForFunction(()=>document.querySelector('[data-university-lecture-cover]')?.dataset.universityLectureCover==='15');assert.equal(await p.locator('[data-university-lecture-cover]').count(),15);
  await p.evaluate(()=>{document.documentElement.dataset.theme='dark';});assert.equal(await p.locator('[data-university-lecture-cover]').count(),15);
  await p.evaluate(()=>window.showPage('/universitet/sillabus'));await p.waitForFunction(()=>!document.querySelector('[data-university-lecture-cover]'));assert.equal(await p.locator('[data-university-lecture-grid]').count(),0);
  await p.evaluate(()=>window.showPage('/himya-platforma/universitet/teoriya'));await p.waitForFunction(()=>document.querySelectorAll('[data-university-lecture-cover]').length===15);assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await b?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
});
