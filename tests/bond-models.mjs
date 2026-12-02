import test from 'node:test';import assert from 'node:assert/strict';import {HYBRID_MODELS,hybridDiagram,bondModelsView,MOLECULE_GEOMETRIES,geometryDiagram} from '../bond-models.js';import {CONTEXTS,gradeContext,bridgeResults} from '../bridge-path.js';import {BOND_QUESTIONS,BOND_VERSION} from '../bond-practice.js';
test('university tasks assess VB orbital overlap and MO unpaired electrons',()=>{assert.equal(BOND_VERSION,2);assert.deepEqual(CONTEXTS[2].answer,[3,2]);assert.equal(gradeContext([1,1,3,2]).score,4);assert.equal(gradeContext([1,1,2,6]).score,2);assert.equal(CONTEXTS[2].section,'bm-vb');assert.equal(BOND_QUESTIONS[7].section,'bm-mo');assert.match(BOND_QUESTIONS[7].explanation,/екі π\*/i);assert.ok(!JSON.stringify(CONTEXTS).includes('Fe(CN)'));});
test('hybrid models retain correct p orbital counts and reject unknown models',()=>{assert.deepEqual(Object.values(HYBRID_MODELS).map(m=>m.remaining),[2,1,0]);for(const kind of Object.keys(HYBRID_MODELS))assert.match(hybridDiagram(kind),/role="img"/);assert.throws(()=>hybridDiagram('sp4'));});
test('old assessment results are labelled as previous versions',()=>{const html=bridgeResults({bond_practice:{version:1,score:7,max_score:8},bridge_learning:{context:{version:1,score:4,max_score:4}}});assert.equal((html.match(/Алдыңғы нұсқа/g)||[]).length,2);assert.ok(html.includes('7 / 8'));const view=bondModelsView();assert.ok(view.includes('id="bm-mo"'));assert.ok(view.includes('id="bm-vb"'));assert.ok(view.includes('/universitet/teoriya'));});

test('molecule models project correct bond angles and toggle lone pairs',()=>{
 const expected={co2:180,bf3:120,ch4:109.47,nh3:107,h2o:104.5};
 for(const [id,m] of Object.entries(MOLECULE_GEOMETRIES)){
  const [u,v]=m.bonds;
  const cosine=u.reduce((sum,x,i)=>sum+x*v[i],0);
  assert.ok(Math.abs(Math.acos(Math.max(-1,Math.min(1,cosine)))*180/Math.PI-expected[id])<0.05,id);
  assert.equal((geometryDiagram(id,25,22,true).match(/<ellipse/g)||[]).length,m.pairs.length);
  assert.doesNotMatch(geometryDiagram(id,25,22,false),/<ellipse/);
  assert.notEqual(geometryDiagram(id,0,0),geometryDiagram(id,25,22));
 }
 assert.match(bondModelsView(),/href="#bm-geometry"/);
 assert.match(bondModelsView(),/id="bm-geometry"/);
});
