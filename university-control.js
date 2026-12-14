import {CONTROL_QUESTIONS,CONTROL_TOPICS,remainingSeconds,reviewControl,CONTROL_DURATION_SECONDS,CONTROL_TWO_TOPICS,CONTROL_TWO_QUESTIONS} from './university-control-data.js';
const BASE='/universitet/agymdyk-bakylau';
const CARD='/universitet/bilim-kartasy';
const esc=(v='')=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));



const LECTURES='/universitet/teoriya';
const slidoPath=path=>String(path??'').replace(/^\/himya-platforma(?=\/|$)/,'').replace(/\/$/,'');
const isLecturePath=path=>path===LECTURES||path.startsWith(LECTURES+'/');
const isSlidoKey=key=>/^(?:item|file):[a-z0-9_-]{1,100}$/i.test(key);
const validQr=img=>typeof img==='string'&&img.length<=44000&&/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(img);
export function slidoJoiningLink(value){
 if(typeof value!=='string'||value.length>512||/[\s\\\u0000-\u001f\u007f]/.test(value.trim()))return '';
 try{const u=new URL(value.trim());if(u.protocol!=='https:'||u.username||u.password||u.port)return '';
  if(u.hostname==='app.sli.do'&&/^\/event\/[a-z\d-]+(?:\/|$)/i.test(u.pathname))return u.href;
  if(['slido.com','www.slido.com','sli.do'].includes(u.hostname)&&u.pathname==='/'&&/^#\d[\d-]{2,15}$/.test(u.hash))return u.href;
 }catch{}
 return '';
}
export const LECTURE_SLIDO_POLLS=[
 [
  "Химия және бейорганикалық қосылыстар",
  "Zn(OH)₂ қай класқа жатады?",
  [
   "Амфотерлі гидроксид",
   "Қышқылдық оксид",
   "Орта тұз"
  ],
  0,
  "CaO + H₂O реакциясының өнімі қандай?",
  [
   "CaCO₃",
   "Ca(OH)₂",
   "CaH₂"
  ],
  1,
  "Оксид пен гидроксидті ажыратуда қай мысал түсініксіз болды?"
 ],
 [
  "Атом-молекулалық ілім және химия заңдары",
  "0,50 моль O₂ құрамында неше моль оттек атомы бар?",
  [
   "0,25 моль",
   "0,50 моль",
   "1,00 моль"
  ],
  2,
  "Химиялық реакция кезінде атомдармен не болады?",
  [
   "Қайта топтасады",
   "Бір элементтен екінші элементке айналады",
   "Саны міндетті түрде азаяды"
  ],
  0,
  "Масса сақталу заңын қандай тәжірибемен көрсетер едіңіз?"
 ],
 [
  "Эквивалент және эквивалент заңы",
  "H₂SO₄ толық бейтараптанғанда эквиваленттік молярлық массасы қандай? M = 98 г/моль.",
  [
   "98 г/моль-экв",
   "24,5 г/моль-экв",
   "49 г/моль-экв"
  ],
  2,
  "H₃PO₄ → NaH₂PO₄ түрленуінде бір молекула неше протон береді?",
  [
   "1",
   "2",
   "3"
  ],
  0,
  "Эквивалент санының реакцияға тәуелді болуын қай мысалмен түсіндіресіз?"
 ],
 [
  "Атом құрылысы",
  "²³₁₁Na атомында неше нейтрон бар?",
  [
   "11",
   "12",
   "23"
  ],
  1,
  "Mg²⁺ ионында неше электрон бар? Z(Mg) = 12.",
  [
   "10",
   "12",
   "14"
  ],
  0,
  "Изотоп пен ионның айырмасын бір сөйлеммен қалай түсіндірер едіңіз?"
 ],
 [
  "Атом құрылысының кванттық моделі",
  "Бір p-деңгейшеде қанша орбиталь бар?",
  [
   "1",
   "3",
   "6"
  ],
  1,
  "Бір орбитальдағы екі электронның спиндері қандай болуы тиіс?",
  [
   "Қарама-қарсы",
   "Бірдей",
   "Спиндері болмайды"
  ],
  0,
  "Орбиталь мен электрон траекториясын ажыратуда не қиын болды?"
 ],
 [
  "Периодтық жүйе және периодтық заң",
  "3-периодта Na-дан Cl-ға қарай атом радиусы жалпы қалай өзгереді?",
  [
   "Ұлғаяды",
   "Тұрақты қалады",
   "Кішірейеді"
  ],
  2,
  "[Ne]3s²3p⁵ конфигурациясы қай топқа сәйкес?",
  [
   "15",
   "17",
   "18"
  ],
  1,
  "Периодтық жүйеден элемент қасиетін болжауда қай ереже көмектесті?"
 ],
 [
  "Химиялық байланыс және валенттік байланыс әдісі",
  "CH₄ молекуласында көміртектің гибридтенуі қандай?",
  [
   "sp",
   "sp²",
   "sp³"
  ],
  2,
  "Этендегі C=C қос байланысы неден тұрады?",
  [
   "Екі σ",
   "Бір σ және бір π",
   "Екі π"
  ],
  1,
  "CO₂ мен H₂O молекулаларының пішіндері неге әртүрлі?"
 ],
 [
  "Молекулалық орбитальдар әдісі",
  "Байланыстырушы орбитальдарда 8, босаңдатушыда 4 электрон болса, байланыс реті неге тең?",
  [
   "2",
   "4",
   "6"
  ],
  0,
  "O₂ молекуласы неге парамагнитті?",
  [
   "Барлық электроны жұптасқан",
   "Иондарға ыдырайды",
   "Екі дара электроны бар"
  ],
  2,
  "МО әдісі Льюис сызбасы түсіндіре алмайтын қандай қасиетті көрсетеді?"
 ],
 [
  "Химиялық процестердің энергетикасы мен бағыты",
  "Тұрақты температура мен қысымда процесс өздігінен жүруі үшін реакцияның ΔG мәні қандай болуы керек?",
  [
   "ΔG > 0",
   "ΔG < 0",
   "ΔG = 0"
  ],
  1,
  "Экзотермиялық реакцияның энтальпия өзгерісі қандай?",
  [
   "ΔH < 0",
   "ΔH > 0",
   "ΔH міндетті түрде 0"
  ],
  0,
  "«Өздігінен жүреді» және «тез жүреді» деген тұжырымдардың айырмасы неде?"
 ],
 [
  "Химиялық реакциялар кинетикасы",
  "γ = 2 болса, температура 20 °C-қа артқанда жылдамдық жуықтап неше есе өседі?",
  [
   "2",
   "4",
   "8"
  ],
  1,
  "Тұрақты температурада катализатор тепе-теңдік константасын қалай өзгертеді?",
  [
   "Арттырады",
   "Кемітеді",
   "Өзгертпейді"
  ],
  2,
  "Реакцияны жылдамдату мен тепе-теңдікті ығыстырудың айырмасы неде?"
 ],
 [
  "Ерітінділер және ерігіштік",
  "20 г тұз 180 г суда еріді. Тұздың массалық үлесі қандай?",
  [
   "10%",
   "11,1%",
   "20%"
  ],
  0,
  "Ерігіштік 30 г/100 г су болса, 200 г суда ең көбі қанша тұз ериді?",
  [
   "15 г",
   "30 г",
   "60 г"
  ],
  2,
  "Қаныққан ерітінді мен концентрлі ерітінді неліктен бір ұғым емес?"
 ],
 [
  "Электролиттік диссоциация теориясы",
  "AlCl₃ диссоциацияланғанда бір Al³⁺ ионына неше Cl⁻ ионы сәйкес?",
  [
   "1",
   "2",
   "3"
  ],
  2,
  "AgNO₃ пен NaCl ерітінділерін араластырғанда қай иондар тұнба түзеді?",
  [
   "Ag⁺ және Cl⁻",
   "Na⁺ және NO₃⁻",
   "Ag⁺ және Na⁺"
  ],
  0,
  "Қысқартылған иондық теңдеу жазғанда қай қадам қиын болды?"
 ],
 [
  "Судың электролиттік диссоциациясы",
  "25 °C-та [H₃O⁺] = 10⁻³ моль/л болса, pH қандай?",
  [
   "3",
   "7",
   "11"
  ],
  0,
  "Натрий ацетатының сулы ерітіндісінің ортасы қандай?",
  [
   "Қышқылдық",
   "Бейтарап",
   "Негіздік"
  ],
  2,
  "pH пен тұздар гидролизінің байланысында қай тұс түсініксіз қалды?"
 ],
 [
  "Кешенді қосылыстар",
  "[Cu(NH₃)₄]²⁺ кешенінде координациялық сан қандай?",
  [
   "2",
   "4",
   "6"
  ],
  1,
  "[Fe(CN)₆]⁴⁻ ионында темірдің тотығу дәрежесі қандай?",
  [
   "+2",
   "+3",
   "−4"
  ],
  0,
  "Координациялық санды кешен ионының зарядынан қалай ажыратасыз?"
 ],
 [
  "Тотығу-тотықсыздану реакциялары",
  "Zn + Cu²⁺ → Zn²⁺ + Cu реакциясындағы тотықтырғыш қайсы?",
  [
   "Zn",
   "Cu²⁺",
   "Zn²⁺"
  ],
  1,
  "MnO₄⁻ қышқыл ортада Mn²⁺-ге айналғанда неше электрон қабылдайды?",
  [
   "2",
   "3",
   "5"
  ],
  2,
  "Электрондық баланс құруда қай қадамға тағы бір мысал керек?"
 ]
];
export function lecturePollForTitle(title){
 const match=String(title??'').match(/^\s*(?:дәріс|лекция|lecture)\s*(?:№|#)?\s*(\d+)(?=$|[\s.,:;_-])/iu);
 return match?LECTURE_SLIDO_POLLS[Number(match[1])-1]??null:null;
}
function lecturePollText(p){
 return [[p[1],...p[2], 'Дұрыс жауап: '+p[2][p[3]]],[p[4],...p[5], 'Дұрыс жауап: '+p[5][p[6]]],['Ашық сұрақ: '+p[7]]].map(lines=>lines.join('\n')).join('\n\n');
}

export function lectureSlidoTargets(path,state){
 if(!isLecturePath(path=slidoPath(path)))return [];
 const items=(state.items||[]).filter(i=>i.is_published!==false&&isLecturePath(slidoPath(i.path)));
 const current=items.find(i=>slidoPath(i.path)===path);if(!current)return [];
 const candidates=path===LECTURES?items:[current];
 const targets=new Map();
 const add=(key,label,itemPath)=>{if(isSlidoKey(key)&&label)targets.set(key,{key,label,path:itemPath});};
 for(const i of candidates){
  const itemPath=slidoPath(i.path);
  if(itemPath!==LECTURES)add('item:'+i.id,i.title,itemPath);
  for(const resource of state.resources?.[i.id]||[]){
   const title=resource.title||resource.filename;
   if(!/силлабус|syllabus|оқу бағдарламасы/i.test([title,resource.filename].join(' '))&&(/дәріс|лекци|lecture/i.test([title,resource.filename].join(' '))||/\.pptx?$/i.test(resource.filename||''))){
    add('file:'+resource.id,title,itemPath);
   }
  }
 }
 return [...targets.values()];
}
function bindLectureSlido(root,{store,state},pathname=globalThis.location?.pathname){
 const path=slidoPath(pathname);if(!isLecturePath(path)||!state.user)return;
 if(root.querySelector('[data-lecture-slido]'))return;
 const targets=lectureSlidoTargets(path,state);if(!targets.length)return;
 const sessions=state.settings?.lecture_slido||{};
 const admin=state.user.role==='admin';
 const configs=targets.map(t=>({...t,link:slidoJoiningLink(sessions[t.key]?.link),qr:validQr(sessions[t.key]?.qr)?sessions[t.key].qr:''})).filter(t=>t.link);
 if(!admin&&!configs.length)return;
 const main=root.querySelector('.lesson-main,.lms-curriculum,.course-layout')||root.querySelector('main')||root;
 const content=document.createElement('section');
 content.className='school-panel lecture-slido';
 content.dataset.lectureSlido='';
 content.innerHTML='<h2>Дәріске қатысу · Slido</h2><p>Сауалнамаға жауап беріңіз немесе дәріс бойынша сұрақ қойыңыз.</p><div data-slido-sessions></div>'+
 (admin?'<details><summary>Әкімші: Slido сілтемесін баптау</summary><p>Slido-да сессия ашып, <b>Share → Copy joining link</b> арқылы қатысушы сілтемесін көшіріңіз. Қаласаңыз, сол мәзірден жүктеген QR-кодты да қосыңыз.</p>'+
 '<form data-slido-form><p><label>Дәріс <select name="lecture">'+targets.map(t=>'<option value="'+esc(t.key)+'">'+esc(t.label)+'</option>').join('')+'</select></label></p>'+
 '<p><label>Қатысушы сілтемесі <input name="link" type="url" maxlength="512" placeholder="https://app.sli.do/event/…"></label></p>'+
 '<p><label>QR-код (PNG, міндетті емес) <input type="file" name="qr" accept="image/png,.png"></label></p>'+
 '<button type="submit" class="primary-button">Сақтау</button> <button type="button" data-slido-clear>Сілтемені алып тастау</button><p role="status" data-slido-status></p></form><section data-lecture-poll-bank hidden><h3>Slido-ға арналған дайын сұрақтар</h3><p>Алғашқы екі сұрақты «Multiple choice», соңғысын «Open text» ретінде қосуға болады. Дұрыс жауапты дауыс беру біткен соң талқылаңыз.</p><div data-lecture-poll-questions></div><button type="button" data-copy-lecture-poll>Сұрақтарды көшіру</button><p role="status" data-copy-lecture-status></p></section></details>':'');
 const sessionsBlock=content.querySelector('[data-slido-sessions]');
 let currentSessions=sessions;
 function draw(){
  sessionsBlock.innerHTML=targets.map(t=>{
   const saved=currentSessions[t.key],link=slidoJoiningLink(saved?.link);if(!link)return '';
   return '<article class="school-review"><h3>'+esc(t.label)+'</h3><a class="secondary-button" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Slido-ға қатысу ↗</a>'+
    (validQr(saved.qr)?'<details><summary>QR-кодты көрсету</summary><img alt="Осы дәрістің Slido қатысу QR-коды" width="300" height="300" style="max-width:100%;height:auto;background:#fff;padding:12px" src="'+esc(saved.qr)+'"></details>':'')+'</article>';
  }).join('');
  if(admin&&!sessionsBlock.innerHTML)sessionsBlock.innerHTML='<p>Қатысу сілтемесі әлі қосылмаған.</p>';
 }
 const anchor=main.querySelector('.resource-list,.lms-unit-list,.lesson-body');
 if(anchor)anchor.before(content);else main.append(content);
 draw();
 if(!admin)return;
 const form=content.querySelector('[data-slido-form]'),selector=form.elements.lecture,link=form.elements.link,file=form.elements.qr,msg=content.querySelector('[data-slido-status]');
 const pollBox=content.querySelector('[data-lecture-poll-bank]'),pollQuestions=pollBox.querySelector('[data-lecture-poll-questions]'),pollStatus=pollBox.querySelector('[data-copy-lecture-status]');
 const currentPoll=()=>lecturePollForTitle(targets.find(t=>t.key===selector.value)?.label);
 function fill(){
  link.value=slidoJoiningLink(currentSessions[selector.value]?.link);file.value='';pollStatus.textContent='';
  const p=currentPoll();pollBox.hidden=!p;
  const item=(q,options,correct)=>'<li><b>'+esc(q)+'</b><ul>'+options.map(option=>'<li>'+esc(option)+'</li>').join('')+'</ul><p>Дұрыс жауап: '+esc(options[correct])+'</p></li>';
  if(p)pollQuestions.innerHTML='<ol>'+item(p[1],p[2],p[3])+item(p[4],p[5],p[6])+'<li><b>Ашық сұрақ:</b> '+esc(p[7])+'</li></ol>';
 }
 pollBox.querySelector('[data-copy-lecture-poll]').addEventListener('click',async()=>{
  const p=currentPoll();if(!p)return;
  try{await navigator.clipboard.writeText(lecturePollText(p));pollStatus.textContent='Көшірілді.';}
  catch{pollStatus.textContent='Автоматты көшіру қолжетімсіз. Мәтінді белгілеп көшіріңіз.';}
 });
 selector.addEventListener('change',()=>{fill();msg.textContent='';});fill();
 async function save(clear=false){
  const key=selector.value,newLink=clear?'':slidoJoiningLink(link.value);
  if(!clear&&!newLink){msg.textContent='Slido-ның қатысушыға арналған сілтемесін енгізіңіз.';return;}
  const uid=state.user.id;
  const controls=[...form.elements];controls.forEach(el=>el.disabled=true);msg.textContent='Сақталуда…';
  try{
   const latest=await store.getSettings();if(state.user?.id!==uid||state.user.role!=='admin')return;
   const all={...(latest.lecture_slido||{})};
   if(clear){delete all[key];}
   else{
    const qrFile=file.files?.[0];
    let qr=all[key]?.link===newLink&&validQr(all[key]?.qr)?all[key].qr:'';
    if(qrFile){if(qrFile.size>32000)throw Error('QR-код 32 КБ-тан аспауы керек. Slido-дан жүктелген PNG файлын таңдаңыз.');
     qr=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('QR-код оқылмады.'));reader.readAsDataURL(qrFile);});
     if(!validQr(qr))throw Error('QR-кодты PNG форматында таңдаңыз.');
    }
    all[key]={link:newLink,...(qr?{qr}:{})};
   }
   if(state.user?.id!==uid||state.user.role!=='admin')return;
   const saved=await store.saveSettings({...latest,lecture_slido:all});
   if(state.user?.id!==uid)return;
   if(!saved?.lecture_slido || (clear?Object.hasOwn(saved.lecture_slido,key):saved.lecture_slido[key]?.link!==newLink))throw Error('Баптау серверде сақталмады.');
   state.settings={...state.settings,...saved};currentSessions=saved.lecture_slido;fill();draw();msg.textContent=clear?'Сілтеме алынып тасталды.':'Сақталды. Студенттерге қатысу батырмасы көрінеді.';
  }catch(e){msg.textContent=e.message||'Сақтау орындалмады.';}
  finally{controls.forEach(el=>el.disabled=false);}
 }
 form.addEventListener('submit',e=>{e.preventDefault();save();});
 form.querySelector('[data-slido-clear]').addEventListener('click',()=>save(true));
}

const SECOND=BASE+'/2';
const secondTopicId=id=>'control-two-topic-'+id;

export function controlTwoResult(answers){
 const entries=reviewControl(CONTROL_TWO_QUESTIONS,answers);
 return {entries,score:entries.filter(q=>q.correct).length};
}

const bankPath=SECOND+'/server-quiz';
const secondItem=state=>state.items?.find(i=>i.path===bankPath)||state.items?.find(i=>i.path===SECOND);
const emptyBank=i=>i?.is_published&&(!i.quiz_data||Object.keys(i.quiz_data).length===0||(Object.keys(i.quiz_data).length===1&&i.quiz_data.questions?.length===0));
const matchesTwo=item=>item?.is_published&&item.quiz_data?.questions?.length===CONTROL_TWO_QUESTIONS.length&&CONTROL_TWO_QUESTIONS.every((q,i)=>{
 const p=item.quiz_data.questions[i];
 return p?.question===q.question&&p.correct_index===q.correct_index&&p.options?.length===q.options.length+1&&q.options.every((x,j)=>x===p.options[j]);
});
function secondRow(state,uid){
 const id=secondItem(state)?.id;
 return id&&(state.user?.role==='admin'?state.analytics?.details:state.progress)?.find(r=>r.user_id===uid&&r.item_id===id&&r.tested_at&&r.max_score===30&&Number.isInteger(r.score));
}
function resultTwo(r){
 return r?'<strong>'+Number(r.score)+' / 30 · '+Math.round(100*r.score/30)+'%</strong><br>Тапсыру саны: '+Number(r.attempt_count||1)+' · '+esc(new Date(r.tested_at).toLocaleString('kk-KZ')):'Серверде нәтиже жоқ';
}
function controlAdmin(root,state,store){
 if(state.user?.role!=='admin'||!location.pathname.endsWith('/admin'))return;
 const anchor=root.querySelector('.dashboard-stats');
 if(!anchor||root.querySelector('[data-uc2-admin]'))return;
 const panel=document.createElement('section');panel.dataset.uc2Admin='';
 panel.className='school-panel';anchor.after(panel);
 function draw(){
 const item=secondItem(state);
 panel.innerHTML='<h2>2-ағымдық бақылау</h2><p role="status"></p><div data-uc2-body></div>';
 const status=panel.querySelector('p'),body=panel.querySelector('[data-uc2-body]');
 if(!item||(!matchesTwo(item)&&item.path===SECOND)){
 const parent=state.items.find(x=>x.path===BASE)||state.items.find(x=>x.path==='/universitet');
 if(!parent){status.textContent='Университет бөлімі табылмады.';return}
 body.innerHTML='<button type="button" class="primary-button">2-бақылауды серверге қосу</button>';
 const btn=body.querySelector('button');
 btn.onclick=async()=>{
 btn.disabled=true;status.textContent='Қосылуда…';
 try{
 const items=await store.listContent(true);
 const existing=items.find(i=>i.path===SECOND);
 const quiz_data={questions:CONTROL_TWO_QUESTIONS.map(q=>({...q,options:[...q.options,'Жауап берілмеді']}))};
 const row=items.find(i=>i.path===bankPath)||(matchesTwo(existing)?existing:emptyBank(existing)?await store.updateContent(existing.id,{quiz_data}):await store.createContent({
 area:'university',parent_id:parent.id,title:'2-ағымдық бақылау',path:existing?bankPath:SECOND,sort_order:2,item_type:'lesson',is_published:true,quiz_data}));
 const local=state.items.find(i=>i.id===row.id);
 if(local)Object.assign(local,row);else state.items.push(row);draw();
 }catch(e){status.textContent='Қосылмады. '+e.message;btn.disabled=false;}
 };return;
 }
 if(!matchesTwo(item)){status.textContent='Тест нұсқасы сәйкес емес. Қолданыстағы деректер өзгертілмеді.';return}
 body.innerHTML='<button type="button" class="secondary-button">Нәтижелерді жаңарту</button> <a href="'+esc(new URL('universitet/bilim-kartasy',document.baseURI).href)+'">Білім картасы →</a><div data-results></div>';
 const refresh=async()=>{
 const btn=body.querySelector('button');btn.disabled=true;status.textContent='Жүктелуде…';
 try{const data=await store.getAnalytics();if(state.user?.role!=='admin'||!panel.isConnected)return;
 state.analytics=data;
 const rows=data.details.filter(r=>r.item_id===item.id&&r.tested_at&&r.max_score===30&&Number.isInteger(r.score)).sort((a,b)=>Date.parse(b.tested_at)-Date.parse(a.tested_at));
 status.textContent='Серверге қосылды · Нәтижесі бар студенттер саны: '+rows.length;
 body.querySelector('[data-results]').innerHTML=rows.map(r=>'<article class="school-review"><b>'+esc(r.display_name||r.email||'Студент')+'</b><p>'+resultTwo(r)+'</p></article>').join('');
 }catch(e){status.textContent='Нәтижелер жүктелмеді. '+e.message}finally{btn.disabled=false}
 };body.querySelector('button').onclick=refresh;refresh();
 }draw();
}

function createSecondControl({state,render,store}){
 const questions=CONTROL_TWO_QUESTIONS, total=questions.length;
 let owner, attempt, timer, storageFailed=false;
 const preview=()=>state.user?.role==='admin';
 const key=()=> 'chem-university-control-two:v1:'+owner;
 function load(){
  const id=state.user?.id;
  if(id===owner)return;
  owner=id;attempt=null;storageFailed=false;sending=false;problem="";
  if(!id||preview())return;
  try{
   const saved=JSON.parse(localStorage.getItem(key()));
   if(saved&&Number.isFinite(saved.deadline)&&Array.isArray(saved.answers)&&saved.answers.length===total&&saved.answers.every(x=>Number.isInteger(x)&&x>=-1&&x<4))attempt=saved;
  }catch{storageFailed=true;}
 }
 function persist(){
  if(preview())return;
  try{localStorage.setItem(key(),JSON.stringify(attempt));storageFailed=false;}catch{storageFailed=true;}
 }
 let sending=false,problem='';
 function update(row){
   const idx=state.progress.findIndex(r=>r.item_id===row.item_id);
   if(idx<0)state.progress.push(row);else state.progress[idx]=row;
 }
 async function send(){
  if(sending||preview()||!attempt?.pending||owner!==state.user?.id)return;
  const current=attempt,uid=owner,item=secondItem(state);
  sending=true;problem='';
  try{
   if(!matchesTwo(item))throw Error('Бақылау серверге қосылмаған. Бетті жаңартып көріңіз.');
   const payload=current.answers.map((v,i)=>v<0?questions[i].options.length:v);
   const valid=r=>r?.user_id===uid&&r.item_id===item.id&&r.max_score===total&&r.score===current.lastScore&&r.tested_at&&JSON.stringify(r.quiz_answers)===JSON.stringify(payload);
   const before=(await store.getProgress()).find(r=>r.item_id===item.id);
   if(state.user?.id!==uid||current!==attempt)return;
   let row;
   if(before?.tested_at&&before.tested_at!==current.previous){
    if(!valid(before))throw Error('Басқа құрылғыда жаңа нәтиже бар. Білім картасын тексеріңіз.');
    row=before;
   }else{
    row=await store.submitQuiz(item.id,payload);
   }
   if(state.user?.id!==uid||current!==attempt)return;
   if(!valid(row))throw Error('Сервер нәтижені растамады.');
   update(row);current.pending=false;current.confirmed=row.tested_at;persist();
  }catch(e){if(current===attempt)problem='Сақтау расталмады. '+e.message}
  finally{if(current===attempt&&state.user?.id===uid){sending=false;render()}}
 }
 function finish(){
  if(!attempt||attempt.finished)return;
  attempt.finished=true;attempt.lastScore=controlTwoResult(attempt.answers).score;
  attempt.pending=!preview();persist();if(attempt.pending)send();
 }
 function remaining(){return remainingSeconds(attempt.deadline);}
 function start(){if(attempt&&(!attempt.finished||attempt.pending))return;attempt={previous:secondRow(state,owner)?.tested_at||null,deadline:Date.now()+CONTROL_DURATION_SECONDS*1000,answers:Array(total).fill(-1),finished:false,lastScore:attempt?.lastScore??null};persist();render();}
 function score(){load();if(preview())return null;return attempt?.finished?controlTwoResult(attempt.answers).score:attempt?.lastScore??null;}
 function formatTime(left){return Math.floor(left/60)+':'+String(left%60).padStart(2,'0');}
 function view(){
  load();
  if(attempt&&!attempt.finished&&remaining()===0)finish();
  const intro='<h1>2-ағымдық бақылау</h1><p>30 сұрақ · 30 минут · әр дұрыс жауапқа 1 балл.</p>';
  const ready=matchesTwo(secondItem(state));
  const saved=secondRow(state,owner);
  const notice=preview()?'<p>Әкімші режимі: нәтиже сақталмайды.</p>':
   (storageFailed?'<p role="alert">Браузер көшірмені сақтамады. Бетті жаппаңыз.</p>':'')+
   (attempt?.pending?'<p role="status">'+(sending?'Серверге жіберілуде…':esc(problem||'Нәтиже жіберілмеді.'))+'</p>'+(!sending?'<button type="button" data-uc2-retry>Қайта жіберу</button>':''):
    '<p>Сервердегі соңғы нәтиже · '+resultTwo(saved)+'</p>'+(!ready?'<p>Бақылау уақытша қолжетімсіз. Әкімшіге хабарласыңыз.</p>':attempt?.finished&&!attempt.confirmed?'<p>Бұл бұрынғы нәтиже тек осы браузерде сақталған.</p>':'<p>Жауаптар аяқтаған соң серверге жіберіледі.</p>'));
  if(!preview()&&!ready&&!attempt)return intro+notice;
  if(!attempt)return intro+'<section class="school-panel"><h2>Бақылау тақырыптары</h2><ul>'+Object.entries(CONTROL_TWO_TOPICS).map(([id,[title]])=>'<li>'+esc(title)+' · '+questions.filter(q=>q.topic===id).length+' сұрақ</li>').join('')+'</ul><p>Уақыт батырманы басқанда басталады. Аяқтаған соң қате және бос жауаптарға түсіндірме беріледі.</p>'+notice+'<button type="button" class="primary-button" data-control-two-start>Бақылауды бастау</button></section>';
  if(!attempt.finished)return intro+'<section class="school-panel"><div class="control-clock"><strong>Қалған уақыт: <span role="timer" data-control-two-clock>'+formatTime(remaining())+'</span></strong><span data-control-two-count>'+attempt.answers.filter(a=>a>=0).length+' / '+total+' жауап</span></div>'+notice+'<form data-control-two-form>'+questions.map((q,i)=>'<fieldset class="school-question"><legend>'+(i+1)+'. '+esc(q.question)+'</legend>'+q.options.map((o,j)=>'<label class="school-option"><input type="radio" name="'+q.id+'" data-control-two-answer="'+i+'" value="'+j+'" '+(attempt.answers[i]===j?'checked':'')+'>'+esc(o)+'</label>').join('')+'</fieldset>').join('')+'<p>Аяқтаған соң жауаптар өзгертілмейді.</p><button type="submit" class="primary-button">Бақылауды аяқтау</button></form></section>';
  const result=controlTwoResult(attempt.answers),missed=result.entries.map((q,i)=>({...q,number:i+1})).filter(q=>!q.correct);
  const topics=[...new Set(missed.map(q=>q.topic))];
  return intro+'<section class="school-panel"><h2>Нәтиже: '+result.score+' / '+total+'</h2><p>'+Math.round(result.score/total*100)+'%</p>'+notice+'<h3>Қатемен жұмыс</h3>'+
   (missed.length?'<p>'+missed.length+' қате немесе бос жауап. Қайталау үшін тиісті тақырыпқа өтіңіз.</p>':'<p>Жарайсыз, барлық жауап дұрыс!</p>')+
   missed.map(q=>'<details class="school-review" open><summary>'+q.number+'. '+esc(q.question)+'</summary><p>Сіздің жауабыңыз: '+esc(q.options[q.answer]??'Жауап берілмеген')+'</p><p><strong>Дұрыс жауап: '+esc(q.options[q.correct_index])+'</strong></p><p>'+esc(q.explanation)+'</p><a data-control-two-topic href="#'+secondTopicId(q.topic)+'">Қайталау: '+esc(CONTROL_TWO_TOPICS[q.topic][0])+' →</a></details>').join('')+
   (topics.length?'<h3>Қайталауға арналған теория</h3>'+topics.map(id=>{const [title,body]=CONTROL_TWO_TOPICS[id];return '<section class="school-review" tabindex="-1" id="'+secondTopicId(id)+'"><h4>'+esc(title)+'</h4><p>'+esc(body)+'</p></section>';}).join(''):'')+
   (attempt.pending?'':'<p><button type="button" class="primary-button" data-control-two-start>Қайта орындау · жаңа 30 минут</button></p>')+'</section>';
 }
 function bind(root){
  clearInterval(timer);timer=null;
  if(!state.user){load();return;}
  root.querySelector('[data-uc2-retry]')?.addEventListener('click',()=>{send();render()});
  const form=root.querySelector('[data-control-two-form]'),clock=root.querySelector('[data-control-two-clock]');
  root.querySelector('[data-control-two-start]')?.addEventListener('click',start);
  root.querySelectorAll('[data-control-two-topic]').forEach(link=>link.addEventListener('click',event=>{
   const target=root.querySelector(link.getAttribute('href'));if(!target)return;
   event.preventDefault();event.stopPropagation();target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
  }));
  form?.addEventListener('change',event=>{
   if(!attempt||attempt.finished||!event.target.matches('[data-control-two-answer]'))return;
   if(remaining()===0){finish();render();return;}
   attempt.answers[Number(event.target.dataset.controlTwoAnswer)]=Number(event.target.value);persist();
   root.querySelector('[data-control-two-count]').textContent=attempt.answers.filter(a=>a>=0).length+' / '+total+' жауап';
  });
  form?.addEventListener('submit',event=>{event.preventDefault();finish();render();});
  if(clock){const tick=()=>{if(!attempt||attempt.finished)return;const left=remaining();clock.textContent=formatTime(left);if(left===0){finish();render();}};timer=setInterval(tick,1000);tick();}
 }
 return {view,bind,score};
}

export function knowledgeCardData(state, history=[], userId=state.user?.id){
 const items=new Map((state.items||[]).filter(i=>i.area==='university').map(i=>[i.id,i]));
 const stamp=r=>Date.parse(r.tested_at||r.updated_at||r.last_opened||r.started_at||'')||0;
 const group=item=>{let node=item,seen=new Set();while(node&&!seen.has(node.id)){seen.add(node.id);if(node.path==='/universitet/teoriya')return 'lectures';if(node.path==='/universitet/ozin-ozi-daiyndau')return 'labs';if(node.path?.startsWith(BASE))return 'controls';node=items.get(node.parent_id);}return 'materials';};
 const rows=(state.user?.role==='admin'?state.analytics?.details:state.progress)||[];
 const unique=new Map();
 for(const r of rows){const item=items.get(r.item_id);if(!item||item.path==='/universitet'||item.item_type==='report'||item.path===CARD)continue;
  if(r.user_id ? r.user_id!==userId : state.user?.role==='admin')continue;
  const previous=unique.get(r.item_id);if(!previous||stamp(r)>stamp(previous))unique.set(r.item_id,r);
 }
 const groups={lectures:[],labs:[],controls:[],materials:[]};
 for(const r of unique.values()){const item=items.get(r.item_id);groups[group(item)].push({...r,item});}
 const order=(a,b)=>(a.item.sort_order??0)-(b.item.sort_order??0)||String(a.item.title).localeCompare(String(b.item.title),'kk',{numeric:true});
 for(const rows of Object.values(groups))rows.sort(order);
 const attempts=history.filter(a=>a.user_id===userId).slice().sort((a,b)=>stamp(b)-stamp(a)||String(a.id).localeCompare(String(b.id)));
 const finished=attempts.filter(a=>a.finished_at);
 return {groups,attempts,finished,latest:finished[0]||null,best:finished.length?Math.max(...finished.map(a=>a.score)):null};
}

export function createUniversityControl({store,state,render,shell}){
 const second=createSecondControl({state,render,store});
 let owner=null,attempt=null,draft=[],historyRows=[],loaded=false,loading=false,error='',status='',busy=false,offset=0,queue=Promise.resolve(),timer=null,finishing=false,expiredSent=false,cardUser='';
 function reset(){owner=state.user?.id;attempt=null;draft=[];historyRows=[];loaded=false;loading=false;error='';status='';busy=false;finishing=false;expiredSent=false;offset=0;cardUser='';}
 function syncOwner(){if(owner!==state.user?.id)reset();}
 const now=()=>Date.now()+offset;
 const key=id=>'chem-university-control:'+owner+':'+id;
 function remember(){
  if(!attempt||attempt.finished_at||state.user?.role==='admin'||owner!==state.user?.id)return false;
  try{localStorage.setItem(key(attempt.id),JSON.stringify({revision:attempt.revision,answers:draft}));return true;}catch{return false;}
 }
 function adopt(a){attempt=a;if(a?.server_now)offset=Date.parse(a.server_now)-Date.now();draft=[...(a?.answers||Array(30).fill(-1))];
  if(a&&!a.finished_at&&remainingSeconds(a.deadline,now())>0){try{const cached=JSON.parse(localStorage.getItem(key(a.id)));const answers=Array.isArray(cached)?cached:cached?.revision===a.revision?cached?.answers:null;
   if(Array.isArray(answers)&&answers.length===30&&answers.every(v=>Number.isInteger(v)&&v>=-1&&v<4))draft=answers;}catch{}}
 }
 function load(){if(loaded||loading||error||!state.user)return;loading=true;const uid=owner;
  store.listCurrentControlAttempts().then(async rows=>{if(state.user?.role==='admin'){const analytics=await store.getAnalytics();if(owner===uid)state.analytics=analytics;}else if(rows?.[0]&&!rows[0].finished_at){rows=[await store.startCurrentControl(false),...rows.slice(1)];}return rows;}).then(rows=>{if(owner!==uid||state.user?.id!==uid)return;historyRows=rows||[];if(state.user.role!=='admin')adopt(historyRows[0]||null);loaded=true;error='';}).catch(e=>{if(owner===uid)error='Нәтижелер жүктелмеді: '+e.message;}).finally(()=>{if(owner===uid){loading=false;render();}});
 }
 function updateProgress(row){if(!row)return;const i=state.progress.findIndex(r=>r.item_id===row.item_id);if(i<0)state.progress.push(row);else state.progress[i]=row;}
 function save(finish=false){const uid=owner,id=attempt?.id;if(!id)return Promise.resolve();remember();busy=true;status='Жауаптар сақталуда…';
  const task=queue.catch(()=>{}).then(async()=>{
   if(owner!==uid||state.user?.id!==uid||attempt?.id!==id)return;
   if(attempt.finished_at)return;
   if(state.user.role==='admin'){if(finish){attempt={...attempt,answers:[...draft],finished_at:new Date().toISOString(),score:reviewControl(CONTROL_QUESTIONS,draft).filter(q=>q.correct).length};status='Әкімшінің алдын ала көруі: нәтиже сақталмайды.';}return;}
   const sent=[...draft];
   const result=await store.saveCurrentControl(id,sent,attempt.revision,finish);
   if(owner!==uid||state.user?.id!==uid||attempt?.id!==id)return;
   if(result?.attempt?.id!==id || (finish&&!result.attempt.finished_at))throw Error('Сервер нәтижені растаған жоқ.');
   error='';attempt=result.attempt;if(attempt.server_now)offset=Date.parse(attempt.server_now)-Date.now();updateProgress(result.progress);
   if(!attempt.finished_at){
    if(sent.some((v,i)=>draft[i]!==v))remember();
    else try{const local=JSON.parse(localStorage.getItem(key(id)));if(JSON.stringify(local?.answers??local)===JSON.stringify(sent))localStorage.removeItem(key(id));}catch{}
   }
   if(attempt.finished_at){draft=[...attempt.answers];try{localStorage.removeItem(key(id));}catch{}historyRows=[attempt,...historyRows.filter(r=>r.id!==id)];}
   status=attempt.finished_at?'Нәтиже мен жауаптар студенттің білім картасында сақталды.':'Жауаптар серверде сақталды.';
  });
  queue=task;return task.catch(e=>{if(owner!==uid||state.user?.id!==uid||attempt?.id!==id)return;error=String(e.message).includes('stale_attempt')?'Бұл талпыныс басқа терезеде өзгерді. Бетті жаңартыңыз.':'Сақталмады: '+e.message+(remember()?' Жауаптар осы браузерде сақталды. Қайта жіберіңіз.':' Жауаптар браузерге де жазылмады. Бетті жаппай қайта жіберіңіз.');}).finally(()=>{if(owner===uid){busy=false;if(finish)finishing=false;render();}});
 }
 function finish(){if(finishing||attempt?.finished_at)return;finishing=true;return save(true);}
 async function start(restart=false){if(busy)return;busy=true;expiredSent=false;error='';const uid=owner;render();try{
  if(state.user.role==='admin')adopt({id:'preview',started_at:new Date().toISOString(),deadline:new Date(Date.now()+1800000).toISOString(),answers:Array(30).fill(-1),questions:CONTROL_QUESTIONS,revision:0});
  else {const a=await store.startCurrentControl(restart);if(owner!==uid||state.user?.id!==uid)return;adopt(a);}
  status='';if(!attempt.finished_at&&remainingSeconds(attempt.deadline,now())===0)await finish();
 }catch(e){if(owner===uid)error='Бақылау басталмады: '+e.message;}finally{if(owner===uid){busy=false;render();}}}
 const exercisesHref=new URL('./university-exercises.html',import.meta.url).href;
 const missionsHref=new URL('./chem-missions.html?mission=uni-orbitals',import.meta.url).href;
 function navigation(){return '<nav class="school-grades" aria-label="Бақылау бөлімдері"><a href="'+BASE+'">Ағымдық бақылау</a><a href="'+BASE+'/1">1-ағымдық бақылау</a><a href="'+BASE+'/2">2-ағымдық бақылау</a><a href="'+CARD+'">Студенттің білім картасы</a><a href="'+missionsHref+'">Жалпы химия миссиялары</a><a href="'+exercisesHref+'">Есептер мен жаттығулар</a></nav>';}
 function review(a,collapsed=false){const questions=a.questions||CONTROL_QUESTIONS;return '<section class="school-panel"><h2>Нәтиже: '+a.score+' / 30</h2><p>'+Math.round(a.score/30*100)+'% · әр дұрыс жауапқа 1 балл.</p><h3>Қатемен жұмыс</h3>'+reviewControl(questions,a.answers).map((q,i)=>'<details class="school-review" '+(!collapsed&&!q.correct?'open':'')+'><summary>'+(i+1)+'. '+esc(q.question)+' · '+(q.correct?'Дұрыс':'Қате / жауап жоқ')+'</summary><p>Сіздің жауабыңыз: '+esc(q.options[q.answer]||'Жауап берілмеген')+'</p><p><strong>Дұрыс жауап: '+esc(q.options[q.correct_index])+'</strong></p><p>'+esc(q.explanation)+'</p><p>'+esc(q.reference)+'</p><a href="/universitet/teoriya">Дәрістерді қайталау →</a> · <a href="/universitet/ozin-ozi-daiyndau">Зертхананы қайталау →</a></details>').join('')+'</section>';}
 function intro(){return '<section class="school-panel"><h2>1-ағымдық бақылау</h2><p>30 сұрақ · 30 минут · ең жоғары нәтиже — 30 балл. Әр сұрақта бір дұрыс жауап бар.</p><p>Уақыт «Бақылауды бастау» батырмасын басқанда басталады. Бетті жапсаңыз да уақыт жүреді. Уақыт біткенде серверге уақытында жеткен жауаптар бағаланады, бос жауапқа 0 балл беріледі. Дұрыс жауаптар мен түсіндірмелер аяқтағаннан кейін ашылады.</p><ul>'+CONTROL_TOPICS.map(([,title,n])=>'<li>'+esc(title)+' — '+n+' сұрақ</li>').join('')+'</ul><p>Есептерде Aᵣ(H)=1, C=12, N=14, O=16, Mg=24, Ca=40, Fe=56 деп алыңыз; өзгеше мән сұрақта көрсетіледі.</p><button class="primary-button" data-control-start '+(busy?'disabled':'')+'>'+ (busy?'Жүктелуде…':'Бақылауды бастау')+'</button></section>';}
 function active(){const left=remainingSeconds(attempt.deadline,now()),locked=finishing||left===0;return '<section class="school-panel"><div class="control-clock"><strong>Қалған уақыт: <span data-control-clock role="timer" aria-label="Қалған уақыт">'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+'</span></strong><span>'+draft.filter(v=>v>=0).length+' / 30 жауап</span></div><p>Бір дұрыс жауапты таңдаңыз. Жауаптар автоматты сақталады.</p><form data-control-form>'+attempt.questions.map((q,i)=>'<fieldset class="school-question" '+(locked?'disabled':'')+'><legend>'+(i+1)+'. '+esc(q.question)+'</legend>'+q.options.map((o,j)=>'<label class="school-option"><input type="radio" name="control-'+i+'" data-control-answer="'+i+'" value="'+j+'" '+(draft[i]===j?'checked':'')+'>'+esc(o)+'</label>').join('')+'</fieldset>').join('')+'<p>Жауап берілмеген: '+draft.filter(v=>v<0).length+'. Аяқтаған соң жауап өзгертілмейді.</p><button type="submit" class="primary-button" '+(finishing?'disabled':'')+'>'+(finishing?'Аяқталуда…':'Бақылауды аяқтау және нәтижені сақтау')+'</button> <button type="button" data-control-save>Сақтауды қайталау</button></form></section>';}

 function readingGroup(title,rows){
  if(!rows.length)return '<section class="knowledge-section"><h2>'+title+'</h2><p class="knowledge-empty">Әзірге оқу әрекеті тіркелмеген.</p></section>';
  return '<section class="knowledge-section"><h2>'+title+'</h2><ol class="knowledge-list">'+rows.map(r=>{
   const assessed=Number(r.max_score)>0;
   const label=assessed?r.score+' / '+r.max_score+' балл':r.completed?'Орындалды':Number(r.progress)>0?'Оқу прогресі: '+r.progress+'%':'Материал ашылған';
   const date=r.tested_at||r.last_opened||r.updated_at;
   return '<li><div><a href="'+esc(r.item.path)+'">'+esc(r.item.title)+'</a><p>'+esc(label)+(assessed?' · Талпыныс: '+esc(r.attempt_count||1):'')+'</p>'+(date?'<small>'+esc(new Date(date).toLocaleString('kk-KZ'))+'</small>':'')+'</div><a class="secondary-button" href="'+esc(r.item.path)+'">Ашу →</a></li>';
  }).join('')+'</ol></section>';
 }
 function card(){load();const admin=state.user?.role==='admin';
  const names=new Map((state.analytics?.users||[]).map(u=>[u.id,u.display_name||u.email||'Білім алушы']));
  if(admin){for(const r of state.analytics?.details||[])if(r.user_id&&!names.has(r.user_id))names.set(r.user_id,r.display_name||'Білім алушы');for(const a of historyRows)if(!names.has(a.user_id))names.set(a.user_id,'Білім алушы');}
  const students=[...names].sort((a,b)=>String(a[1]).localeCompare(String(b[1]),'kk'));
  const filter=admin?'<label class="knowledge-filter">Білім алушы<select data-card-user><option value="">Барлық білім алушы · қысқаша шолу</option>'+students.map(([id,name])=>'<option value="'+esc(id)+'" '+(cardUser===id?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>':'';
  let html='<header class="knowledge-header"><h1>Студенттің білім картасы</h1><p>Оқу әрекеттері, бақылау нәтижелері және қателермен жұмыс.</p></header>'+filter;
  if(!loaded)return html+'<p>Нәтижелер жүктелуде…</p>';
  if(admin&&!cardUser)return html+'<h2>Білім алушылар</h2><p>Нақты нәтижелерді көру үшін студентті таңдаңыз.</p><div class="knowledge-students">'+students.map(([id,name])=>{
   const d=knowledgeCardData(state,historyRows,id);
   return '<article><h3>'+esc(name)+'</h3><p>1-бақылау · Талпыныс: '+d.finished.length+'</p><p>Соңғы нәтиже: '+(d.latest?d.latest.score+' / 30':'Әлі тапсырмаған')+'</p><p>2-бақылау · '+resultTwo(secondRow(state,id))+'</p><button data-card-open="'+esc(id)+'">Картаны ашу →</button></article>';
  }).join('')+'</div>';
  const userId=admin?cardUser:state.user.id,d=knowledgeCardData(state,historyRows,userId);
  if(admin)html+='<h2 class="knowledge-student-name">'+esc(names.get(userId)||'Білім алушы')+'</h2>';
  html+='<div class="knowledge-summary"><article><span>1-бақылау · Талпыныс</span><strong>'+d.finished.length+'</strong></article><article><span>Соңғы нәтиже</span><strong>'+(d.latest?d.latest.score+' / 30':'—')+'</strong></article><article><span>Ең жақсы нәтиже</span><strong>'+(d.best!==null?d.best+' / 30':'—')+'</strong></article></div>';
  html+='<nav class="school-grades" aria-label="Білім картасының бөлімдері"><a href="#card-controls">Бақылаулар</a><a href="#card-lectures">Дәрістер</a><a href="#card-labs">Зертханалар</a><a href="#card-history">Талпыныстар тарихы</a></nav>';
  html+='<section class="knowledge-section" id="card-controls"><h2>1. Ағымдық бақылаулар</h2><div class="knowledge-controls"><article><h3>1-ағымдық бақылау</h3><p>'+(d.latest?'Соңғы нәтиже: <strong>'+d.latest.score+' / 30</strong>':d.attempts.some(a=>!a.finished_at)?'Басталған · аяқталмаған':'Әлі тапсырылмаған')+'</p><p>30 сұрақ · 30 минут</p><a href="'+BASE+'/1">'+(admin?'Бақылауды қарау':d.attempts.some(a=>!a.finished_at)?'Жалғастыру →':'Бақылауды ашу →')+'</a></article><article><h3>2-ағымдық бақылау</h3><p>'+(resultTwo(secondRow(state,userId)))+'</p><a href="'+SECOND+'">Бақылауды ашу →</a></article></div></section>';
  html+='<div id="card-lectures">'+readingGroup('2. Дәрістер',d.groups.lectures)+'</div><div id="card-labs">'+readingGroup('3. Зертханалық сабақтар',d.groups.labs)+'</div>';
  if(d.groups.materials.length)html+='<details class="knowledge-section"><summary>Қосымша материалдар және силлабус</summary>'+readingGroup('Қосымша материалдар',d.groups.materials)+'</details>';
  html+='<section class="knowledge-section" id="card-history"><h2>4. Бірінші бақылаудың талпыныстары</h2><p>Жаңадан ескіге қарай. Жауаптар мен түсіндірмелерді ашып қараңыз.</p>'+(d.attempts.length?d.attempts.map((a,i)=>'<details class="school-review knowledge-attempt"><summary>Талпыныс '+(d.attempts.length-i)+' · '+(a.finished_at?a.score+' / 30':'Аяқталмаған')+' · '+esc(new Date(a.started_at).toLocaleString('kk-KZ'))+'</summary>'+(a.finished_at?review(a,true):'<p>Бұл талпыныс әлі аяқталмаған.</p>'+(admin?'':'<a href="'+BASE+'/1">Бақылауды жалғастыру →</a>'))+'</details>').join(''):'<p class="knowledge-empty">Әлі талпыныс жоқ.</p>')+'</section>';
  return html;
 }
 function route(path){syncOwner();if(path===bankPath)path=SECOND;if(![BASE,BASE+'/1',BASE+'/2',CARD].includes(path))return null;
 if(!state.user)return shell('<section class="school-path"><h1>Ағымдық бақылау</h1><p>Бақылауды орындап, нәтижені сақтау үшін кіріңіз.</p><a href="/login">Жүйеге кіру →</a></section>');
 let content='';if(path===CARD)content=card();else if(path===BASE)content='<h1>Ағымдық бақылау</h1><div class="school-cards"><a class="school-card" href="'+BASE+'/1"><h2>1-ағымдық бақылау</h2><p>Дәрістер мен зертханалар · 30 сұрақ · 30 минут</p><b>Бақылауды ашу →</b></a><a class="school-card" href="'+BASE+'/2"><h2>2-ағымдық бақылау</h2><p>30 сұрақ · 30 минут · Қатемен жұмыс және қысқа теория</p><b>Бақылауды ашу →</b></a><a class="school-card" href="'+missionsHref+'"><h2>Жалпы химия миссиялары</h2><p>Университет деңгейі · 4 бағыт, 20 тапсырма · оқулықтағы беттер мен түсіндірмелер</p><b>Миссияларды ашу →</b></a><a class="school-card" href="'+exercisesHref+'"><h2>Есептер мен жаттығулар</h2><p>БӨЖ және БӨОЖ · талданған үлгілер, жұмыс тақтасы және кітап тапсырмалары</p><b>Есептерді ашу →</b></a></div>';
 else if(path===SECOND)content=second.view();
 else {if(state.user.role!=='admin')load();content='<h1>1-ағымдық бақылау</h1>'+(state.user.role==='admin'?'<p>Әкімші режимі: алдын ала көру, жеке нәтиже сақталмайды.</p>':'')+(!loaded&&state.user.role!=='admin'?'<p>Талпыныс жүктелуде…</p>':!attempt?intro():attempt.finished_at?review(attempt)+'<p><button data-control-restart>Қайта орындау · жаңа 30 минут</button></p>':active());}
 return shell('<div class="school-path" data-university-control><a href="/universitet">← Университет модулі</a>'+navigation()+content+'<p role="status" data-control-status>'+esc(path===CARD||path===SECOND?'':status)+'</p><p role="alert">'+esc(path===SECOND?'':error)+'</p>'+(path!==SECOND&&error&&!loaded?'<button data-control-load>Қайта жүктеу</button>':'')+(path!==BASE+'/1'?'':'<p class="school-source">Дерек: университеттің №1–6 дәрістері; эквивалент пен газдың молярлық массасын анықтау зертханалары; Ж.Ә. Шоқыбаев, Д.Ә. Қаражанова, М.А. Оразбаева, «Бейорганикалық химияның теориялық негіздері және элементтер химиясы практикумы», 2013. Сұрақтар платформа үшін қайта құрастырылды.</p>')+'</div>');}
 function addExerciseLink(root){
  if(!/\/universitet\/?$/.test(location.pathname))return;
  const list=root.querySelector('.lms-curriculum .lms-unit-list');
  if(!list)return;
  const links=[
   ['universityExerciseLink',exercisesHref,'Есептер мен жаттығулар','БӨЖ және БӨОЖ · 12 тақырып'],
   ['universityElectronLink',new URL('./electron-shells.html',import.meta.url).href,'Электрондық конфигурация','Менделеев кестесі · 118 тапсырма']
  ];
  for(const [key,href,name,desc] of links){
  if([...list.querySelectorAll('.lms-unit-card')].some(a=>key in a.dataset))continue;
  const link=document.createElement('a');
  link.href=href;
  link.className='lms-unit-card';
  link.dataset[key]='';
  const index=document.createElement('span');
  index.className='lms-unit-index';
  index.textContent=String(list.querySelectorAll('.lms-unit-card').length+1).padStart(2,'0');
  const body=document.createElement('div');
  const label=document.createElement('small'),title=document.createElement('strong'),description=document.createElement('p');
  label.textContent='Курс';title.textContent=name;description.textContent=desc;
  body.append(label,title,description);
  const arrow=document.createElement('em');
  arrow.setAttribute('aria-hidden','true');arrow.textContent='→';
  link.append(index,body,arrow);
  list.querySelector('.resource-empty')?.remove();
  list.append(link);
  }
 }
 function bind(root){controlAdmin(root,state,store);clearInterval(timer);timer=null;second.bind(root);addExerciseLink(root);bindLectureSlido(root,{store,state});const host=root.querySelector('[data-university-control]');if(!host)return;syncOwner();
 host.querySelector('[data-card-user]')?.addEventListener('change',e=>{cardUser=e.target.value;render();});
 host.querySelectorAll('[data-card-open]').forEach(b=>b.addEventListener('click',()=>{cardUser=b.dataset.cardOpen;render();}));
 host.querySelector('[data-control-start]')?.addEventListener('click',()=>start(false));host.querySelector('[data-control-restart]')?.addEventListener('click',()=>start(true));
 host.querySelector('[data-control-load]')?.addEventListener('click',()=>{error='';load();render();});
 host.querySelector('[data-control-form]')?.addEventListener('submit',e=>{e.preventDefault();finish();});
 host.querySelector('[data-control-save]')?.addEventListener('click',()=>remainingSeconds(attempt.deadline,now())===0?finish():save(false));
 host.querySelectorAll('[data-control-answer]').forEach(input=>input.addEventListener('change',()=>{
  if(finishing||attempt.finished_at||remainingSeconds(attempt.deadline,now())===0){finish();return;}
  draft[Number(input.dataset.controlAnswer)]=Number(input.value);error='';remember();save(false);
 }));
 if(attempt&&!attempt.finished_at&&host.querySelector('[data-control-clock]')){const tick=()=>{const left=remainingSeconds(attempt.deadline,now()),clock=host.querySelector('[data-control-clock]');if(clock)clock.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(left===0&&!finishing&&!expiredSent){expiredSent=true;finish();}};timer=setInterval(tick,1000);tick();}
 }
 return {route,bind};
}
