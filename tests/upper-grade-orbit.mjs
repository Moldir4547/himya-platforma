import test from 'node:test';
import assert from 'node:assert/strict';
import {upperGradeScene,gradeSevenScene} from '../guided-lab.js';
import {LABS8} from '../guided-lab-8-data.js';
import {LABS9} from '../guided-lab-9-data.js';
import {LABS10} from '../guided-lab-10-data.js';
import {LABS11} from '../guided-lab-11-data.js';
import {fresh,validRecord,completeStep} from '../guided-lab-model.js';

const books=[LABS8,LABS9,LABS10,LABS11],count=books.reduce((n,b)=>n+b.length,0);
test('every existing upper-grade lab has finite geometry at every journal phase',()=>{
 assert.equal(count,41);
 const allowed=new Set(['cup','flask','tray','balance','meter','thermometer','bath','tube','link','spark','dropper','heater','funnel','electrodes','strip','hood','litmus','syringe','burette','chromatogram','probe','complex']);
 let phases=0;
 for(const labs of books)for(const l of labs){
  let r=fresh(l);r.tools=[...l.tools];let first;
  for(let p=0;p<=l.steps.length;p++){
   const m=upperGradeScene(l.id,p);assert.ok(m.length,l.id);
   for(const o of m){assert.ok(allowed.has(o.type),o.type);assert.ok(Number.isFinite(o.x)&&Number.isFinite(o.z));assert.ok(o.name);if(o.level!==undefined)assert.ok(o.level>=0&&o.level<=1);if(o.type==='link')assert.ok([...o.a,...o.b].every(Number.isFinite));if(o.type==='syringe')assert.ok(o.value>=0&&o.value<=50);}
   if(!p)first=JSON.stringify(m);else {r=completeStep(l,r,p-1);r.notes[p-1]='Оқушының өз бақылауы және түсіндірмесі.';}
   if(p===l.steps.length)assert.notEqual(JSON.stringify(m),first,l.id+' must show some change');
   phases++;
  }
  r.conclusion='Журналдағы бақылауларға негізделген қорытынды.';r.finished=true;
  assert.deepEqual(validRecord(l,JSON.parse(JSON.stringify(r))).notes,r.notes);
 }
 assert.equal(phases,267);
});
test('observable chemistry states follow the existing catalog',()=>{
 const m=(id,p,t)=>upperGradeScene(id,p).filter(o=>o.type===t);
 assert.ok(m('g8-mass',0,'cup')[0].inner&&!m('g8-mass',0,'cup')[0].sediment);
 assert.ok(m('g8-mass',3,'cup')[0].sediment);
 assert.equal(m('g8-metals',3,'cup')[1].bubbles,undefined);
 assert.equal(m('g9-cations',5,'cup')[1].sediment,'#a26e56');
 assert.equal(m('g9-aluminium',5,'cup').filter(o=>o.sediment).length,1);
 assert.ok(m('g9-rate',3,'cup')[0].bubbles<m('g9-rate',3,'cup')[1].bubbles);
 assert.equal(m('g10-kinetics',5,'syringe')[0].value,m('g10-kinetics',5,'syringe')[1].value);
 assert.equal(m('g10-titration',6,'meter')[0].value,'10.05 мл');
 assert.ok(m('g10-galvanic',4,'link').some(o=>o.flow));
 assert.ok(!m('g10-galvanic',6,'link').some(o=>o.flow));
 assert.ok(m('g11-complex',4,'complex').length);
 assert.equal(m('g11-ph',5,'meter')[0].value,'3,00');
 assert.equal(m('g11-plating',5,'meter')[1].value,'10,020 г');
 assert.ok(gradeSevenScene('salt',7).length);
});
