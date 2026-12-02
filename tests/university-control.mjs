import {knowledgeCardData,createUniversityControl,slidoJoiningLink,lectureSlidoTargets,LECTURE_SLIDO_POLLS,lecturePollForTitle} from '../university-control.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CONTROL_QUESTIONS as qs,CONTROL_TOPICS,CONTROL_DURATION_SECONDS,remainingSeconds,reviewControl,CONTROL_TWO_QUESTIONS,CONTROL_TWO_TOPICS} from '../university-control-data.js';
test('30 unique questions cover all seven requested topics with valid explanations',()=>{
 assert.equal(qs.length,30);assert.equal(new Set(qs.map(q=>q.id)).size,30);assert.equal(CONTROL_DURATION_SECONDS,1800);
 for(const [id,,count] of CONTROL_TOPICS)assert.equal(qs.filter(q=>q.topic===id).length,count);
 for(const q of qs){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(Number.isInteger(q.correct_index)&&q.correct_index>=0&&q.correct_index<4);assert.ok(q.explanation.length>50);assert.ok(q.reference);}
 assert.deepEqual(JSON.parse(readFileSync(new URL('../university-control-bank.json',import.meta.url),'utf8')),qs);
});
test('deadline is absolute across reloads; blank answers are incorrect',()=>{
 const end='2026-10-20T01:30:00Z';
 assert.equal(remainingSeconds(end,Date.parse('2026-10-20T01:00:00Z')),1800);
 assert.equal(remainingSeconds(end,Date.parse('2026-10-20T01:20:00Z')),600);
 assert.equal(remainingSeconds(end,Date.parse('2026-10-20T01:31:00Z')),0);
 assert.equal(reviewControl(qs,qs.map(q=>q.correct_index)).filter(q=>q.correct).length,30);
 assert.equal(reviewControl(qs,Array(30).fill(-1)).filter(q=>q.correct).length,0);
});
test('calculation keys are independently checked',()=>{
 const answer=n=>qs[n-1].options[qs[n-1].correct_index];
 assert.equal(answer(6),'0,50 моль');assert.equal(answer(9),'49 г/моль-экв');assert.equal(answer(10),'98 г/моль-экв');
 assert.equal(answer(11),'12 г/моль-экв');assert.equal(answer(17),'65 г/моль');assert.equal(answer(20),'2,24 л');assert.equal(answer(22),'80%');
});

test('knowledge card isolates learners, orders labs and history, excludes navigation views',()=>{
 const state={user:{id:'admin',role:'admin'},items:[{id:'root',area:'university',path:'/universitet'},{id:'labs',area:'university',path:'/universitet/ozin-ozi-daiyndau'},{id:'10',parent_id:'labs',area:'university',title:'Зертхана 10',path:'/lab/10'},{id:'4',parent_id:'labs',area:'university',title:'Зертхана 4',path:'/lab/4'},{id:'card',area:'university',path:'/universitet/bilim-kartasy'}],analytics:{details:[{user_id:'a',item_id:'root'},{user_id:'a',item_id:'10'},{user_id:'b',item_id:'4',score:99},{user_id:'a',item_id:'4',updated_at:'2026-10-18'},{user_id:'a',item_id:'4',updated_at:'2026-10-20',progress:50},{user_id:'a',item_id:'card'}]}};
 const history=[{id:'old',user_id:'a',started_at:'2026-10-19',finished_at:'yes',score:12},{id:'other',user_id:'b',started_at:'2026-10-20',finished_at:'yes',score:30},{id:'new',user_id:'a',started_at:'2026-10-20',finished_at:'yes',score:24}];
 const d=knowledgeCardData(state,history,'a');
 assert.deepEqual(d.groups.labs.map(r=>r.item_id),['4','10']);assert.equal(d.groups.labs[0].progress,50);
 assert.equal(d.latest.score,24);assert.equal(d.best,24);assert.deepEqual(d.attempts.map(a=>a.id),['new','old']);assert.equal(d.groups.materials.length,0);
 state.user={id:'a',role:'university_student'};state.progress=state.analytics.details;
 assert.deepEqual(knowledgeCardData(state,history).groups.labs.map(r=>r.item_id),['4','10']);
});

test('second control covers every study topic and independently checks calculation keys',()=>{
 assert.equal(CONTROL_TWO_QUESTIONS.length,30);
 assert.equal(new Set(CONTROL_TWO_QUESTIONS.map(q=>q.id)).size,30);
 assert.deepEqual(new Set(CONTROL_TWO_QUESTIONS.map(q=>q.topic)),new Set(Object.keys(CONTROL_TWO_TOPICS)));
 for(const q of CONTROL_TWO_QUESTIONS){assert.equal(new Set(q.options).size,4);assert.ok(q.options[q.correct_index]);assert.ok(q.explanation.length>50);}
 const answer=n=>CONTROL_TWO_QUESTIONS[n-1].options[CONTROL_TWO_QUESTIONS[n-1].correct_index];
 for(const [n,want] of [[4,'0,0050 моль/(л·с)'],[6,'8'],[15,'0,20 моль/л'],[17,'90 г'],[22,'4s³'],[24,'11'],[30,'5 моль']])assert.equal(answer(n),want);
});

test('second control links each wrong or unanswered question to its own theory and hides keys in progress',()=>{
 const key='chem-university-control-two:v1:learner',original=globalThis.localStorage;
 const data=new Map();
 globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const path='/universitet/agymdyk-bakylau/2';
 const mount=(id='learner')=>createUniversityControl({state:{user:{id,role:'university_student'}},render:()=>{},shell:s=>s,store:{}});
 try{
  assert.match(mount().route(path),/30 сұрақ · 30 минут/);
  const answers=CONTROL_TWO_QUESTIONS.map(q=>q.correct_index);
  answers[0]=1;answers[23]=-1;
  data.set(key,JSON.stringify({deadline:Date.now()+60000,answers,finished:false}));
  const active=mount().route(path);
  assert.equal((active.match(/data-control-two-answer=/g)||[]).length,120);
  assert.doesNotMatch(active,/Дұрыс жауап:|control-two-topic-ph/);
  data.set(key,JSON.stringify({deadline:Date.now()-1000,answers,finished:false}));
  const finished=mount().route(path);
  assert.match(finished,/Нәтиже: 28 \/ 30/);
  assert.match(finished,/Сіздің жауабыңыз: Жауап берілмеген/);
  for(const topic of ['bond','ph']){
   assert.ok(finished.includes('href="#control-two-topic-'+topic+'"'));
   assert.ok(finished.includes('id="control-two-topic-'+topic+'"'));
  }
  assert.doesNotMatch(finished,/id="control-two-topic-redox"/);
  assert.equal(JSON.parse(data.get(key)).finished,true);
  assert.doesNotMatch(mount('other').route(path),/Нәтиже: 28/);
 }finally{if(original===undefined)delete globalThis.localStorage;else globalThis.localStorage=original;}
});

test('lecture Slido accepts participant links and rejects administration or lookalike URLs',()=>{
 for(const href of ['https://app.sli.do/event/abc123','https://app.sli.do/event/abc-123/live/questions','https://www.slido.com/#123456'])assert.equal(slidoJoiningLink(href),href);
 for(const href of ['https://app.sli.do/admin/event/abc','http://app.sli.do/event/abc','https://app.sli.do.evil.test/event/abc','https://other@app.sli.do/event/abc','https://app.sli.do/event/abc\\fake','javascript:alert(1)'])assert.equal(slidoJoiningLink(href),'',href);
});
test('Slido configuration targets only published university lectures and attached lecture slides',()=>{
 const path='/universitet/teoriya';
 const state={items:[{id:'u',path,title:'Дәрістер'},{id:'one',path:path+'/one',title:'Химиялық байланыс'},{id:'private',path:path+'/private',is_published:false},{id:'lab',path:'/universitet/ozin-ozi-daiyndau',title:'Зертхана'}],resources:{u:[{id:'slide',filename:'Дәріс 2.pptx'},{id:'syllabus',filename:'Силлабус.pptx'}]}};
 assert.deepEqual(lectureSlidoTargets('/himya-platforma'+path+'/',state).map(t=>t.key),['file:slide','item:one']);
 assert.deepEqual(lectureSlidoTargets(path+'/one',state).map(t=>t.key),['item:one']);
 assert.deepEqual(lectureSlidoTargets('/universitet/ozin-ozi-daiyndau',state),[]);
});

test('all 15 numbered lectures have two valid poll questions and one open prompt',()=>{
 assert.equal(LECTURE_SLIDO_POLLS.length,15);
 for(const [i,p] of LECTURE_SLIDO_POLLS.entries()){
  assert.equal(lecturePollForTitle('Дәріс №'+(i+1)+(i===8?' ':' . ')+p[0]),p);
  for(const [question,choices,correct] of [[p[1],p[2],p[3]],[p[4],p[5],p[6]]]){
   assert.ok(question.endsWith('?')||question.endsWith('.'));assert.equal(new Set(choices).size,3);assert.ok(choices[correct]);
  }
  assert.ok(p[7].endsWith('?'));
 }
 assert.equal(lecturePollForTitle('Дәріс №16. Жалғасы'),null);
 assert.equal(lecturePollForTitle('Силлабус'),null);
});
