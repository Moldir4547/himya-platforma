import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';

const fixture=`<!doctype html><html lang="kk"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/guided-lab.css"><main id="chem-guided-lab"></main><script type="module">
import {mountGuidedLab} from '/guided-lab.js';
import {LABS8} from '/guided-lab-8-data.js';import {scene8} from '/guided-lab-8-scene.js';
import {LABS9} from '/guided-lab-9-data.js';import {scene9} from '/guided-lab-9-scene.js';
import {LABS10} from '/guided-lab-10-data.js';import {scene10} from '/guided-lab-10-scene.js';
import {LABS11} from '/guided-lab-11-data.js';import {scene11} from '/guided-lab-11-scene.js';
const root=document.querySelector('main'),books={8:[LABS8,scene8],9:[LABS9,scene9],10:[LABS10,scene10],11:[LABS11,scene11]};let dispose;
window.books=books;window.mount=grade=>{dispose?.();const [labs,scene]=books[grade];root.dataset.grade=grade;const initial=JSON.parse(localStorage.getItem('fixture-'+grade)||'{}');dispose=mountGuidedLab(root,{grade,labs,scene,initial,selected:labs[0].id,source:'Оқу моделі',save:async(id,record)=>{initial[id]=structuredClone(record);localStorage.setItem('fixture-'+grade,JSON.stringify(initial));}});};
window.mount(Number(new URLSearchParams(location.search).get('grade')||8));window.ready=true;
</script></html>`;
const files=new Set(['guided-lab.js','guided-lab-data.js','guided-lab-model.js','guided-lab.css',...[8,9,10,11].flatMap(g=>['guided-lab-'+g+'-data.js','guided-lab-'+g+'-scene.js'])]);
test('all 267 upper-grade scenes render; camera, notes, modes, mobile, reload',async()=>{
 const s=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname.slice(1);if(!p){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(fixture);}if(!files.has(p)){res.writeHead(404);return res.end();}res.setHeader('Content-Type',p.endsWith('.js')?'text/javascript; charset=utf-8':'text/css; charset=utf-8');res.end(readFileSync(new URL('../'+p,import.meta.url)));});
 await new Promise(r=>s.listen(0,'127.0.0.1',r));let b;
 try{b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 for(const width of [1440,390,320]){
  const c=await b.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const url='http://127.0.0.1:'+s.address().port;
  await page.goto(url);await page.waitForFunction(()=>window.ready);
  if(width===1440)await page.evaluate(()=>{let count=0;for(const [labs] of Object.values(window.books))for(const l of labs)for(let phase=0;phase<=l.steps.length;phase++){const el=document.createElement('cb-grade7-orbit');Object.assign(el.dataset,{kind:l.id,phase:String(phase),stop:'1'});document.body.append(el);const canvas=el.querySelector('canvas'),ctx=canvas?.getContext('2d');if(!ctx||!ctx.getImageData(10,10,1,1).data[3]||!el.camera)throw Error(l.id+' phase '+phase);el.remove();count++;}if(count!==267)throw Error('scene count');});
  for(const [grade,count] of [[8,11],[9,13],[10,11],[11,6]]){
   await page.goto(url+'/?grade='+grade);await page.waitForFunction(()=>window.ready);
   const orbit=page.locator('cb-grade7-orbit'),sel=page.locator('[data-lab]');assert.equal(await sel.locator('option').count(),count);assert.equal(await orbit.count(),1);
   assert.equal(await page.locator('[data-free-practice] summary').count(),1);
   // Switch every guided lab at desktop width. The same account-backed dropdown owns the scene.
   if(width===1440){const ids=await sel.locator('option').evaluateAll(a=>a.map(o=>o.value));for(const id of ids){await sel.selectOption(id);await page.locator('cb-grade7-orbit[data-kind="'+id+'"]').waitFor();}}
   const yaw=await orbit.evaluate(el=>el.camera.yaw);await orbit.locator('[data-camera="right"]').click();assert.notEqual(await orbit.evaluate(el=>el.camera.yaw),yaw);
   await orbit.locator('[data-camera="in"]').click();assert.ok(await orbit.evaluate(el=>el.camera.zoom>1));
   const chosen=await sel.inputValue();await page.locator('[data-perform]').click();await page.locator('.cg-feedback').filter({hasText:'Алдымен барлық'}).waitFor();
   for(const t of await page.locator('[data-tool]').all())await t.click();
   await page.locator('[data-perform]').click();await page.locator('.cg-procedure .complete').waitFor();
   const note='Құралдарды дайындап, алғашқы бақылауды тіркедім.';
   await page.locator('[data-note="0"]').fill(note);
   await page.locator('[data-visual-mode="detail"]').click();assert.equal(await orbit.count(),0);assert.equal(await page.locator('[data-note="0"]').inputValue(),note);
   await page.locator('[data-visual-mode="space"]').click();assert.equal(await orbit.getAttribute('data-phase'),'1');
   assert.ok(await orbit.evaluate(el=>el.camera.zoom>1));
   await page.locator('[data-save-status]').filter({hasText:'Аккаунтыңызға сақталды'}).waitFor({timeout:8000});
   await page.reload();await page.waitForFunction(()=>window.ready);if(await sel.inputValue()!==chosen){await sel.selectOption(chosen);await page.locator('cb-grade7-orbit[data-kind="'+chosen+'"]').waitFor();}
   assert.equal(await page.locator('[data-note="0"]').inputValue(),note);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  }
  assert.deepEqual(errors,[]);await c.close();
 }
 }finally{await b?.close();s.closeAllConnections();await new Promise(r=>s.close(r));}
});
