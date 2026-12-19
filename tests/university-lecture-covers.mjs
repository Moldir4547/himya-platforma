import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lectureCoverCell,isUniversityLectureRoute,UNIVERSITY_LECTURE_TOPICS} from '../university-lecture-covers.js';
test('all fifteen numbered university presentations resolve to unique atlas positions',()=>{
 assert.equal(UNIVERSITY_LECTURE_TOPICS.length,15);
 assert.match(UNIVERSITY_LECTURE_TOPICS[0],/кластары/);
 assert.match(UNIVERSITY_LECTURE_TOPICS[1],/Атом-молекулалық/);
 assert.match(UNIVERSITY_LECTURE_TOPICS[2],/Эквивалент/);
 const cells=UNIVERSITY_LECTURE_TOPICS.map((t,i)=>lectureCoverCell('Дәріс №'+(i+1)+'. '+t+'.pptx'));
 assert.equal(new Set(cells.map(c=>c.x+' '+c.y)).size,15);
 assert.deepEqual(cells.map(c=>c.number),Array.from({length:15},(_,i)=>i+1));
 assert.equal(lectureCoverCell('Дәріс №9 Химиялық процестердің энергетикасы мен бағыты.pptx').number,9);
 assert.equal(lectureCoverCell('Дәріс №15 Тотығу тотықсыздану реакциялары.pptx').number,15);
 assert.equal(lectureCoverCell('Лекция 03. Эквивалент.pptx').number,3);
 assert.equal(lectureCoverCell('Дәріс №16. Қосымша.pptx'),null);
 assert.equal(lectureCoverCell('Силлабус.pdf'),null);
 assert.equal(lectureCoverCell('Дәріс №1a.pptx'),null);
});
test('route is scoped to lectures and webp is a published binary asset',()=>{
 for(const path of ['/universitet/teoriya','/himya-platforma/universitet/teoriya','/himya-platforma/universitet/teoriya/'])assert.equal(isUniversityLectureRoute(path),true);
 for(const path of ['/mektep/teoriya/7-synyp','/universitet/sillabus','/universitet/ozin-ozi-daiyndau','/universitet/teoriya/other','/admin/materials'])assert.equal(isUniversityLectureRoute(path),false);
 const image=readFileSync(new URL('../university-lecture-topics.webp',import.meta.url));
 assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8');
 for(const name of ['university-lecture-covers.js','university-lecture-covers.css']){assert.ok(html.includes(name));assert.ok(build.includes(name));}
 assert.ok(build.includes('university-lecture-topics.webp'));
});
