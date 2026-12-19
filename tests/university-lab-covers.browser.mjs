import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {UNIVERSITY_LABS} from '../university-labs.js';

const fixture=String.raw`<!doctype html><html lang="kk" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><base href="/himya-platforma/"><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="components.css"><link rel="stylesheet" href="learning.css"><link rel="stylesheet" href="platform.css"><link rel="stylesheet" href="experience.css"><link rel="stylesheet" href="school.css"><link rel="stylesheet" href="appearance.css"><link rel="stylesheet" href="university-lab-covers.css"></head><body><div id="app"></div><script type="module">
import {UNIVERSITY_LABS,bindUniversityLabs} from './university-labs.js';
const root=document.querySelector('#app'),course='/universitet/ozin-ozi-daiyndau';
const layout=labs=>'<main id="main" class="site-shell"><section class="lms-curriculum"><div class="lms-unit-list">'+labs.map((l,i)=>'<a class="lms-unit-card" href="/himya-platforma'+course+'/'+(l.matchTopic&&!l.companion?'teacher-'+l.slug:l.slug)+'"><span class="lms-unit-index">'+(i+1)+'</span><div><small>Модуль</small><strong>Зертханалық сабақ '+l.title+'</strong><p>0 сабақ</p></div><div class="lms-unit-progress"><i style="--value:25"></i><b>25%</b></div><em>→</em></a>').join('')+'</div></section><section class="legacy-materials lms-course-materials"><h2>Курс материалдары</h2><div class="rich-content"><p>Зертханалық сабақ 1</p><p>Химия зертханасындағы сақтық шаралары және жұмыс істеу техникасы.</p></div><a href="#video">YouTube-та ашу</a><div class="resource-list"><p>Файлдар жоқ</p></div></section></main>';
window.mount=(reverse=false)=>{const labs=reverse?[...UNIVERSITY_LABS].reverse():UNIVERSITY_LABS;root.innerHTML=layout(labs);bindUniversityLabs(root,course);bindUniversityLabs(root,course);};
window.detail=()=>{const l=UNIVERSITY_LABS[0];root.innerHTML='<main id="main"><h1>'+l.title+'</h1><section class="lesson-main"><div class="lesson-body">Теория</div><div class="resource-list">Құжат</div></section></main>';bindUniversityLabs(root,course+'/'+l.slug);};
window.other=()=>{root.innerHTML=layout(UNIVERSITY_LABS);bindUniversityLabs(root,'/universitet/teoriya');};
window.mount();window.ready=true;
</script></body></html>`;
test('all nine lab cards and safety illustration load, remain paired with simulations and fit desktop/mobile',async()=>{
 const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(p==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(fixture);}const name=p.replace(/^\/himya-platforma\//,'');if(!/^[a-zA-Z0-9_.-]+\.(?:js|css|webp|html)$/.test(name)){res.writeHead(404);return res.end();}try{const body=readFileSync(new URL('../'+name,import.meta.url));res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript; charset=utf-8':name.endsWith('.css')?'text/css':name.endsWith('.webp')?'image/webp':'text/html; charset=utf-8');res.end(body);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 for(const width of [1440,768,390,320]){
 const p=await browser.newPage({viewport:{width,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/');await p.waitForFunction(()=>window.ready);
 const audit=await p.evaluate(async()=>{const covers=[...document.querySelectorAll('[data-university-lab-cover]')],cards=[...document.querySelectorAll('a[data-university-lab-card]')],cells=new Set();for(const card of cards){const cover=card.querySelector('[data-university-lab-cover]'),r=cover.getBoundingClientRect(),rect=card.getBoundingClientRect();if(cover.dataset.universityLabCover!==card.dataset.universityLabCard||!card.nextElementSibling.matches('[data-university-lab]')||!card.querySelector('.lms-unit-progress')||r.width<100||r.height<60||r.left<rect.left-1||r.right>rect.right+1||r.right>innerWidth+1)throw Error('incorrect card '+card.dataset.universityLabCard);}
 for(const cover of covers){const css=getComputedStyle(cover);cells.add(css.backgroundPosition);if(cover.getAttribute('aria-hidden')!=='true')throw Error('accessible title duplicated');}
 const pic=new Image();pic.src=getComputedStyle(covers[0]).backgroundImage.match(/^url\("(.*)"\)$/)[1];await pic.decode();
 return {count:cards.length,unique:cells.size,sections:document.querySelectorAll('[data-university-lab]').length,iframes:document.querySelectorAll('.university-html-lab iframe').length,loaded:document.querySelectorAll('.university-html-lab iframe[src]').length,safety:document.querySelectorAll('.lms-course-materials [data-university-lab-cover="safety"]').length,overflow:document.documentElement.scrollWidth>innerWidth+1,dimensions:[pic.naturalWidth,pic.naturalHeight]};});
 assert.deepEqual(audit,{count:9,unique:10,sections:9,iframes:10,loaded:0,safety:1,overflow:false,dimensions:[1536,1024]});
 assert.equal(await p.locator('a[href$="university-lab-solutions-full.html"]').count(),1);
 assert.equal(await p.locator('a[href$="university-lab-ion-exchange.html"]').count(),1);
 await p.evaluate(()=>window.mount(true));assert.equal(await p.locator('[data-university-lab-cover]').count(),10);assert.equal(await p.locator('a[data-university-lab-card]').first().getAttribute('data-university-lab-card'),'university-lab-electrolytes.html');
 await p.locator('.university-html-lab summary').first().click();await p.locator('.university-html-lab iframe[src]').first().waitFor();assert.match(await p.locator('.university-html-lab iframe[src]').first().getAttribute('src'),/university-lab-electrolytes\.html$/);
 await p.evaluate(()=>window.detail());assert.equal(await p.locator('[data-university-lab-cover]').count(),0);assert.equal(await p.locator('[data-university-lab]').count(),1);
 await p.evaluate(()=>window.other());assert.equal(await p.locator('[data-university-lab-cover]').count(),0);assert.equal(await p.locator('[data-university-lab]').count(),0);assert.deepEqual(errors,[]);
 await p.close();
 }
 }finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
});
