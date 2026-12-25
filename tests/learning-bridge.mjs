import test from 'node:test';
import assert from 'node:assert/strict';
import {BRIDGE_LEARNING_PATHS,learningBridgeView,learningBridgePanel,gradeBridgeCheckpoint,gradeUniversityTransfer,bridgeProgress} from '../learning-bridge.js';
import {SCHOOL_UNITS} from '../school-curriculum.js';
import {LESSONS} from '../syllabus-map-data.js';
test('15 school-university continuity pathways are complete and linked',()=>{
 assert.equal(BRIDGE_LEARNING_PATHS.length,15);
 assert.deepEqual(BRIDGE_LEARNING_PATHS.map(x=>x.week),Array.from({length:15},(_,i)=>i+1));
 assert.equal(LESSONS.length,15);
 for(const p of BRIDGE_LEARNING_PATHS){
  assert.ok(p.codes.length>8);
  assert.ok(p.gap.length>30);
  assert.ok(p.model.length>30);
  assert.ok(p.prereq.length>=2);
  for(const [grade,slug] of p.prereq)assert.ok(SCHOOL_UNITS.some(u=>u.grade===grade&&u.slug===slug),p.week+' '+grade+'/'+slug);
  assert.equal(gradeBridgeCheckpoint(p.week,p.correct).correct,true);
  assert.equal(gradeBridgeCheckpoint(p.week,(p.correct+1)%p.options.length).correct,false);
  assert.equal(gradeBridgeCheckpoint(p.week,-1),null);
  assert.ok(learningBridgePanel(p.week).includes('data-lb-form="bridge"'));
  assert.ok(learningBridgePanel(p.week).includes('data-lb-form="transfer"'));
  assert.ok(learningBridgePanel(p.week).includes('data-lb-school'));
  const panel=learningBridgePanel(p.week);assert.match(panel,/cb-lb-visual-school/);assert.match(panel,/cb-lb-visual-bridge/);assert.match(panel,/cb-lb-visual-university/);assert.match(panel,/cb-lb-knowledge-map/);
  assert.equal(gradeUniversityTransfer(p.week,0,0).correct,true);
  assert.equal(gradeUniversityTransfer(p.week,0,1).correct,false);
 }
 assert.match(learningBridgeView(),/data-lb-week="15"/);
 assert.match(learningBridgeView(),/МЕКТЕП/);
 assert.equal(Object.keys(bridgeProgress({version:'2026-12-26.v1',records:{1:{bridgeDone:true,transferDone:false,attempts:2}}})).length,1);
});
