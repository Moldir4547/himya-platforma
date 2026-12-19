import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {UNIVERSITY_LABS,UNIVERSITY_LAB_COVER_ORDER,universityLabCoverCell,labForPath} from '../university-labs.js';
test('all nine registered labs plus safety use unique distinct illustrations keyed by actual file',()=>{
 assert.equal(UNIVERSITY_LABS.length,9);assert.equal(UNIVERSITY_LAB_COVER_ORDER.length,10);
 const coverage=new Set(UNIVERSITY_LABS.map(l=>l.file));coverage.add('safety');
 assert.deepEqual(new Set(UNIVERSITY_LAB_COVER_ORDER),coverage);
 assert.equal(new Set([...coverage].map(file=>JSON.stringify(universityLabCoverCell(file)))).size,10);
 assert.deepEqual(universityLabCoverCell('university-lab-metal.html'),{x:100/3,y:0});
 assert.deepEqual(universityLabCoverCell('university-lab-co2.html'),{x:200/3,y:0});
 assert.equal(universityLabCoverCell('university-lab-unknown.html'),null);
 assert.equal(labForPath('/universitet/ozin-ozi-daiyndau/admin-created','Химиялық реакция жылдамдығы және тепе-теңдік').file,'university-lab-kinetics.html');
});
test('binary cover atlas is published with its stylesheet',()=>{
 const image=readFileSync(new URL('../university-lab-topics.webp',import.meta.url));assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8');
 assert.ok(html.includes('university-lab-covers.css'));assert.ok(build.includes('university-lab-covers.css'));assert.ok(build.includes('university-lab-topics.webp'));
});
