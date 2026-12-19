import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';

const fixture=String.raw`<!doctype html><html lang="kk" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/components.css"><link rel="stylesheet" href="/platform.css"><link rel="stylesheet" href="/experience.css"><link rel="stylesheet" href="/school.css"><link rel="stylesheet" href="/appearance.css"></head><body><div id="app"><main id="main"></main></div><script type="module">
import {createSchool,SCHOOL_UNITS} from '/school.js';import {DEFAULT_CONTENT} from '/data.js';
const root=document.querySelector('main'),state={user:{id:'learner',role:'student'},items:DEFAULT_CONTENT,progress:[]};
const school=createSchool({state,store:{},shell:x=>x,render:()=>window.showGrade(7),materials:()=>'<p>Материал</p>'});
window.units=SCHOOL_UNITS;
window.showGrade=g=>{history.replaceState({},'','/#understand');root.innerHTML=school.route('/mektep/teoriya/'+g+'-synyp');school.bind(root);};
window.showGrade(7);window.ready=true;
</script></body></html>`;
test('all 71 topic covers load and preserve card navigation, progress and search at desktop and phone widths',async()=>{
 const s=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname.slice(1);if(!p){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(fixture);}if(!/^[a-zA-Z0-9_.-]+\.(?:js|css|webp)$/.test(p)){res.writeHead(404);return res.end();}try{const body=readFileSync(new URL('../'+p,import.meta.url));res.setHeader('Content-Type',p.endsWith('.js')?'text/javascript; charset=utf-8':p.endsWith('.css')?'text/css':'image/webp');res.end(body);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>s.listen(0,'127.0.0.1',r));let b;
 try{b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 for(const width of [1440,390,320]){
 const p=await b.newPage({viewport:{width,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+s.address().port);await p.waitForFunction(()=>window.ready);
 const audit=await p.evaluate(async()=>{const seen=new Set();for(const g of [7,8,9,10,11]){window.showGrade(g);const cards=[...document.querySelectorAll('[data-school-card]')],units=window.units.filter(u=>u.grade===g);if(cards.length!==units.length)throw Error('card count '+g);const urls=new Set();for(const [i,card] of cards.entries()){const u=units[i],cover=card.querySelector('[data-topic-cover]'),b=cover.getBoundingClientRect(),css=getComputedStyle(cover);const url=css.backgroundImage.match(/^url\("(.*)"\)$/)?.[1],key=url+' '+css.backgroundPosition;if(cover.dataset.topicCover!==u.slug||!url||seen.has(key)||!card.href.endsWith(u.path)||!card.querySelector('progress')||card.querySelector('h2').textContent!==u.title)throw Error('incorrect mapping '+u.slug);if(b.width<100||b.height<60||b.right>innerWidth+1||document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+u.slug);seen.add(key);urls.add(url);}for(const url of urls){const image=new Image();image.src=url;await image.decode();if(image.naturalWidth!==1536||image.naturalHeight!==1024)throw Error('invalid atlas '+url);}}window.showGrade(7);return seen.size;});assert.equal(audit,71);
 await p.locator('[data-school-search]').fill('қоспалар');assert.equal(await p.locator('[data-school-card]:visible').count(),1);assert.ok(await p.locator('[data-school-card]:visible [data-topic-cover]').isVisible());assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await b?.close();s.closeAllConnections();await new Promise(r=>s.close(r));}
});
