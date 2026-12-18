import test from 'node:test';
import assert from 'node:assert/strict';
import {LABS} from '../guided-lab-data.js';
import {gradeSevenScene} from '../guided-lab.js';

test('every Grade 7 journal phase has its own 3D apparatus state',()=>{
 assert.equal(LABS.length,15);
 for(const lab of LABS){
  for(let phase=0;phase<=lab.steps.length;phase++){
   const model=gradeSevenScene(lab.id,phase);assert.ok(model.length,lab.id);
   for(const obj of model){assert.ok(obj.name);assert.ok(Number.isFinite(obj.x)&&Number.isFinite(obj.z));if(obj.type==='cup')assert.ok(obj.level>=0&&obj.level<=1);}
  }
 }
 assert.equal(gradeSevenScene('indicators',5).filter(o=>o.type==='cup').length,9);
 assert.ok(gradeSevenScene('signs',6).some(o=>o.sediment==='#4d9bd1'));
 assert.ok(gradeSevenScene('salt',7).some(o=>o.name==='Тұз кристалдары'));
 assert.ok(gradeSevenScene('hydrogen',7).some(o=>o.type==='spark'));
 assert.ok(gradeSevenScene('breathing',4).some(o=>o.dew));
});
