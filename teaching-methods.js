import {SCHOOL_UNITS} from './school-curriculum.js';
import {UNIVERSITY_LECTURE_TOPICS} from './university-lecture-covers.js';

// A school concept, a practical decision, and a controllable university model.
// Each array ends with a transfer question and a calculation for feedback.
const cases=[
['oxides','Зертханалық қалдықтағы CuO толық жұмсалуы үшін қышқылдың ең аз мөлшерін қалай есептейміз?','CuO, ммоль','HCl, ммоль',1,10,x=>2*x,'CuO + 2HCl → CuCl₂ + H₂O','12 ммоль HCl ең көбі қанша ммоль CuO-мен әрекеттеседі?',6,'Стехиометриялық қатынас 2-ге 1. 12 ÷ 2 = 6 ммоль.'],
['equations-conservation','Өндірісте кальций карбонаты толық ыдырайды. Ашық пештен шығатын CO₂ массасын қалай болжаймыз?','CaCO₃, г','CO₂, г',10,100,x=>.44*x,'CaCO₃ → CaO + CO₂. Молярлық массалар 100, 56 және 44 г/моль.','150 г таза CaCO₃ толық ыдыраса қанша грамм CaO қалады?',84,'150 × 56 / 100 = 84 г. Қалған масса газбен шығады.'],
['mole-avogadro','Қышқыл қалдығын толық бейтараптандыру кезінде бір моль NaOH бір моль H₂SO₄-ке жете ме? Артық қышқыл қалмауы үшін қатынасты таңда.','H₂SO₄, ммоль','NaOH, ммоль',1,10,x=>2*x,'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O. Толық бейтараптануда z = 2.','0,30 моль NaOH-қа қанша моль H₂SO₄ сәйкес келеді?',.15,'0,30 / 2 = 0,15 моль.'],
['structure-isotopes','Археолог көміртек изотоптарын салыстырады. Қай бөлшектер саны өзгергенде элемент сол күйінде қалады?','Массалық сан A','Нейтрон саны',12,14,x=>x-6,'Көміртекте Z = 6. N = A − Z.','¹⁵N ядросында Z = 7. Нейтрон саны қанша?',8,'15 − 7 = 8.'],
['atomic-orbitals','Электрондық конфигурацияны тексеретін бағдарламаға қабаттың ең үлкен сыйымдылығын енгізу керек. Ол n-ге қалай тәуелді?','Бас квант саны n','Ең көп электрон',1,5,x=>2*x*x,'Бір қабатта n² орбиталь бар. Бір орбитальда ең көбі екі электрон болады.','n = 4 қабатындағы орбиталь саны қанша?',16,'4² = 16 орбиталь. Сыйымдылығы 32 электрон.'],
['periodic-table','Элементтер картасында үшінші периодтың негізгі топтарын ажырат. Ядро заряды артқанда сыртқы электрон саны қалай өзгереді?','Атом нөмірі Z','Сыртқы электрондар',11,18,x=>x-10,'Na–Ar бейтарап атомдарының алғашқы екі қабатында 10 электрон бар.','Үшінші периодта алты сыртқы электроны бар атомның реттік нөмірі қандай?',16,'10 + 6 = 16. Бұл күкірт.'],
['bonding','Модель жасаушы сызықтық, жазық үшбұрышты және тетраэдрлік пішіндерді ажыратуы керек. Бөлінбеген жұбы жоқ орталық атомда бұрыш қалай өзгереді?','Байланыс бағыты','Идеал бұрыш, °',2,4,x=>[0,0,180,120,109.5][x],'Екі бағытта 180°, үш бағытта 120°, төрт бағытта шамамен 109,5°.','Жазық үшбұрыш пен тетраэдр бұрыштарының айырмасы неше градус?',10.5,'120 − 109,5 = 10,5°.'],
['bonding-geometry','O₂, O₂⁻ және O₂²⁻ бөлшектерін салыстыр. Босаңдатушы орбитальға электрон қосылғанда байланыс қалай өзгереді?','O₂-ге қосылған электрон','Байланыс реті',0,2,x=>2-.5*x,'Байланыс реті = (байланыстырушы электрондар − босаңдатушы электрондар) / 2.','Байланыстырушы электрондар 8, босаңдатушы электрондар 5 болса, байланыс реті қанша?',1.5,'(8 − 5) / 2 = 1,5.'],
['entropy-gibbs','Үдеріс қай температурадан жоғары термодинамикалық тұрғыдан тиімді? ΔH және ΔS тұрақты деп ал.','Температура, K','ΔG, кДж/моль',100,500,x=>30-x*.1,'ΔG = ΔH − TΔS. ΔH = 30 кДж/моль, ΔS = 0,10 кДж/(моль·K).','ΔH = 40 кДж/моль және ΔS = 0,1 кДж/(моль·K) болса, ΔG = 0 болатын T неше K?',400,'T = ΔH / ΔS = 400 K. Бұл реакция жылдамдығын көрсетпейді.'],
['kinetics','Реактордағы бастапқы концентрация өзгерді. Бірінші ретті реакцияның бастапқы жылдамдығын екі есе арттыру үшін нені өзгертер едің?','Концентрация, ммоль/л','Жылдамдық, ммоль/(л·с)',1,20,x=>.2*x,'v = kс, k = 0,20 с⁻¹. Температура тұрақты.','v = 3 ммоль/(л·с) болса сол жағдайдағы с қанша ммоль/л?',15,'с = v / k = 3 / 0,2 = 15 ммоль/л.'],
['solutions','Зертханаға 0,1 моль еріген заттан 0,25 моль/л ерітінді қажет. Соңғы көлемді таңда.','Ерітінді көлемі, мл','Концентрация, моль/л',100,1000,x=>100/x,'c = n/V. Көлем литрмен алынады. Зат мөлшері өзгермейді.','0,20 моль заттан 0,50 моль/л ерітінді алу үшін соңғы көлем неше мл?',400,'V = 0,20 / 0,50 = 0,40 л = 400 мл.'],
['electrolytes','Ерітіндідегі бөлшек санын бағалау үшін CaCl₂ толық диссоциацияланады деп аламыз. Бір формулалық бірліктен қанша ион шығады?','CaCl₂, ммоль','Барлық ион, ммоль',1,20,x=>3*x,'CaCl₂ → Ca²⁺ + 2Cl⁻.','5 ммоль AlCl₃ толық ыдырағанда барлығы қанша ммоль ион шығады?',20,'5 × (1 + 3) = 20 ммоль.'],
['acid-base-ph','Су талдауында рН бір бірлікке өзгерді. 25 °C-та сұйылтылған ерітіндідегі рОН қалай өзгереді?','pH','pOH',1,13,x=>14-x,'25 °C-та pH + pOH ≈ 14.','pOH = 5,5 болса, pH нешеге тең?',8.5,'14 − 5,5 = 8,5.'],
['transition-complexes','Мыс иондарын анықтау үшін [Cu(NH₃)₄]²⁺ моделін қолдан. Кешен құрамындағы аммиактың теориялық мөлшері қандай?','Кешен, ммоль','Байланысқан NH₃, ммоль',1,10,x=>4*x,'Ықшам модельде әр Cu²⁺ ионына төрт NH₃ сәйкес келеді. Еркін лиганд есепке алынбайды.','24 ммоль байланысқан NH₃ қанша ммоль осындай кешенге сәйкес келеді?',6,'24 / 4 = 6 ммоль.'],
['redox','Электролиз цехына мыс тұндыру үшін қажет электрон мөлшерін болжа. Ток шығымы 100% деп ал.','Cu, ммоль','Электрон, ммоль',1,20,x=>2*x,'Cu²⁺ + 2e⁻ → Cu.','12 ммоль электрон Al³⁺ иондарынан ең көбі қанша ммоль Al түзеді?',4,'Al³⁺ + 3e⁻ → Al. 12 / 3 = 4 ммоль.']
];
const labMap={separate:'salt',states:'boiling',acid:'indicators',precipitate:'g9-precipitate',hydrolysis:'g9-hydrolysis',rate:'g9-rate',bond:'g10-bonds',ions:'g9-conductivity',equilibrium:'g10-equilibrium',redox:'g9-redox',hardness:'g8-hardness',complex:'g11-complex',electrolysis:'g10-electrolysis',buffer:'g11-buffer',titration:'g11-titration',metal:'g8-metals',halogen:'g9-halides',energy:'g8-energy',solubility:'g8-solutions',spectrum:'g9-flame',cell:'g10-galvanic',oxide:'g8-oxide',ammonia:'g9-nh3'};
function labAction(u){
 const id=labMap[u.family];if(!id)return '';
 const grade=id.match(/^g(\d+)-/)?.[1]||7;
 const url=new URL('mektep/teoriya/'+grade+'-synyp?model='+id+'#lab',document.baseURI);
 return '<a href="'+esc(url.href)+'" target="_blank" rel="noopener">'+grade+'-сынып · Виртуалды зертхана ↗</a>'
}
const methods=['Контекстік оқыту','Проблемалық оқыту','Зерттеуге негізделген оқыту','Интерактивті және виртуалды модельдеу','Диагностикаға негізделген дараланған оқыту'];
const bySlug=s=>SCHOOL_UNITS.find(u=>u.slug===s);
const fmt=x=>typeof x==='number'?String(+x.toFixed(4)).replace('.',','):String(x);
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const numeric=x=>/^[+−-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(x.trim())?Number(x.trim().replace(',','.').replace('−','-')):NaN;
function scenario(key){
 const uni=key.startsWith('uni-'),n=Number(key.slice(4)),d=uni?cases[n]:null,u=bySlug(uni?d[0]:key);
 const f=u.f,table=f.table;
 const [question,answer,unit,why]=f.worksheet[0];
 const entry=[(u.family==='equilibrium'?'N₂ + 3H₂ ⇌ 2NH₃. ':'')+question,answer,why,unit];
 const exit=uni?[d[8],d[9],d[10],'']:[table.question,table.answer,table.why,table.unit];
 return {uni,u,f,table,d,entry,exit,title:uni?UNIVERSITY_LECTURE_TOPICS[n]:u.title,problem:uni?d[1]:table.question};
}

const style=`
:host{display:block;clear:both;margin:18px 0;min-width:0;font:500 15px/1.55 system-ui,sans-serif;color:#143354;text-align:left;overflow-wrap:anywhere}
*{box-sizing:border-box}details{background:#f8fbff;border:1px solid #cbdfee;border-radius:20px;overflow:hidden;box-shadow:0 8px 24px #233d6511}
summary{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:14px;background:linear-gradient(110deg,#172e61,#164d97 57%,#027478);color:white;padding:18px 20px;list-style:none}
summary::-webkit-details-marker{display:none}summary:after{content:'＋';font-size:22px}details[open]>summary:after{content:'−'}summary b{display:block;font-size:clamp(18px,2vw,23px);line-height:1.3}summary small{color:#aef1ef;letter-spacing:1px;font-weight:bold}
section{padding:clamp(12px,3vw,24px)}small{font-size:12px}h3{margin:8px 0;font-size:19px;line-height:1.3}p{margin:8px 0 14px}ol{list-style:none;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:12px 0}li{background:#e5edf6;border-radius:10px;padding:9px;color:#43617d;font-size:13px}li.now{background:#194789;color:white}li.done{background:#c8f1e4;color:#075b4e}
label{display:block;font-weight:700;margin:10px 0 5px}input,textarea,select,button,a{font:inherit;border:1px solid #bbd0e3;border-radius:11px;padding:10px 13px;background:#fff;color:#16365d;max-width:100%;min-height:44px}
select,textarea,input[type=range]{width:100%}textarea{resize:vertical;min-height:80px}input[type=range]{accent-color:#13499a;padding:0;margin:0}
button,a{display:inline-block;cursor:pointer;font-weight:700;text-decoration:none}button.go{background:#154e9c;color:white;border-color:transparent}button:hover,a:hover{box-shadow:inset 0 0 0 2px #2394ab}button[aria-pressed=true]{background:#cff3ec;border-color:#088772}
:focus-visible{outline:3px solid #ec961d;outline-offset:2px}
article{background:white;padding:clamp(12px,2vw,22px);border-radius:16px;border:1px solid #dbe5ef}
aside{padding:12px 15px;border-radius:12px;background:#e4f1ff;margin:12px 0;border-left:4px solid #3477ce}
nav,.line{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0}.end{margin-left:auto}
output{display:block;color:#a43e11;font-weight:600}footer{color:#486483;font-size:13px;margin-top:14px}.good{background:#e1f6ef;border-color:#13856e}
.grid{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(156px,100%),1fr));margin:10px 0}
.cell{padding:12px;background:#edf4ff;border-radius:12px}.cell b{display:block;font-size:20px;color:#143d89}
meter{display:block;width:100%;height:14px;accent-color:#148a87}.row{padding:10px 0;border-top:1px solid #d6e1ed}
@media(max-width:650px){ol{display:flex;flex-wrap:wrap}li{font-size:12px;padding:5px 8px}li:not(.now) span{display:none}input{font-size:16px}.end{margin-left:0}summary{padding:14px}select{font-size:14px}article{font-size:14px}}
`;
const steps=['Жағдаят','Мәселе','Болжам','Модель','Жеке бағыт'];
const heading=['Сабақтағы бес әдіс','Бес қадаммен зертте','Мектептен ЖОО-ға дейінгі зерттеу'];
const selectOptions=(mode)=>[
 ...(mode==='uni'?[]:SCHOOL_UNITS.map(u=>[u.slug,u.grade+'-сынып · '+u.title])),
 ...UNIVERSITY_LECTURE_TOPICS.map((t,i)=>['uni-'+i,'ЖОО · '+(i+1)+'. '+t])
].map(([id,t])=>`<option value="${id}">${esc(t)}</option>`).join('');
const field=(id,text,value='')=>`<label for="${id}">${esc(text)}</label><textarea id="${id}" maxlength="750" rows="2">${esc(value)}</textarea>`;
const btn=(id,text,primary=false)=>`<button type="button" data-do="${id}" class="${primary?'go':''}">${esc(text)}</button>`;
const numberField=(q,v='')=>`<label for="number">${esc(q[0])}</label><div class="line"><input id="number" inputmode="decimal" autocomplete="off" placeholder="Сан енгіз" value="${esc(v)}" maxlength="22"><b>${esc(q[3])}</b></div>`;
function methodsCard(host,mode,key){
 const root=host.attachShadow({mode:'open'}),q=s=>root.querySelector(s);
 const fixed=mode==='school',teacher=mode==='teacher';
 root.innerHTML=`<style>${style}</style><details><summary><div><small>CHEMBRIDGE　 /　 5 ӘДІС</small><b>${heading[teacher?0:fixed?1:2]}</b></div></summary>
 <section><p style="margin-top:0;font-size:14px;color:#355976">Өмірлік жағдаяттан баста. Мәселені анықта, болжам ұсын, модельде тексер және жауабыңа сай келесі тапсырманы ал.</p>${fixed?'':`<label for="case">Зерттеу тақырыбы</label><select id="case">${selectOptions(mode)}</select>`}
 <div id="body"></div><footer>Жаттығу бағаланбайды. Жазба бет жабылғанда немесе тақырып ауысқанда өшеді. Соңында көшірмесін жүктей аласың.</footer></section></details>`;
 let s,r;
 function start(id){s=scenario(id);r={stage:0,points:[],index:s.uni?s.d[4]:0,attempts:0};if(!fixed)q('#case').value=id;draw(false)}
 function reading(i){return s.uni?[i,Number(s.d[6](i).toFixed(4))]:s.table.rows[i]}
 const labels=()=>s.uni?[s.d[2],s.d[3]]:s.table.headers;
 const evidence=i=>reading(i).map((v,j)=>labels()[j]+' — '+fmt(v)).join(' · ');
 function visual(){
 const vals=reading(r.index),h=labels(),all=s.uni?[reading(s.d[4]),reading(s.d[5])]:s.table.rows;
 return `<div class="grid">${vals.map((v,j)=>{
 const col=all.map(x=>x[j]),min=Math.min(0,...col),max=Math.max(0,...col);
 return `<div class="cell">${esc(h[j])}<b>${esc(fmt(v))}</b>${typeof v==='number'&&Number.isFinite(min+max)&&max>min?`<meter min="${min}" max="${max}" value="${v}" aria-label="${esc(h[j])}"></meter>`:''}</div>`
 }).join('')}</div>`
 }
 function brief(){
 const prompts=[s.uni?s.d[1]:s.u.life,s.uni?'Модель қандай шамаларды байланыстырады? Қандай шешім керек?':s.problem,'Бір факторды таңда. Нені салыстыруға болатынын және қандай нәтиже күтетініңді жаз.',s.uni?s.d[2]+' → '+s.d[3]:s.table.title,'Алғашқы жауап пен қорытынды тапсырманы салыстыр. Қиналған оқушыға үлгі есеп бер. Екеуін де орындаған оқушыдан модель шегін түсіндіруді сұра.'];
 return methods.map((m,i)=>`<div class="row"><b>${i+1}. ${m}</b><br>${esc(prompts[i])}</div>`).join('')
 }
 function draw(focus=true){
 const {u,uni,table,d,f,entry,exit}=s,a=r.stage;
 const context=uni?d[1]:u.life;
 const back=a>0&&a<5?btn('back','← Артқа'):'';
 let body='';
 if(a===0)body=`<aside>${esc(context)}</aside><h3>Бастапқы білімді тексер</h3>${numberField(entry,r.first)}<nav>${btn('entry','Жауапты тексеру',true)}${btn('help','Түсіндірме қажет')}</nav>`;
 if(a===1)body=`<aside class="${r.ready?'good':''}">${r.ready?'Бастапқы есеп дұрыс. Енді шешімнің шартын анықта.':'Алдымен осы тәсілді қарап шық. '+esc(entry[2])}</aside>
 <p>${esc(context)}</p><b>${esc(uni?'Өзгеретін шама — '+d[2]+'. Бақылау нәтижесі — '+d[3]+'.':table.title+' · '+s.problem)}</b>
 ${field('plan','Қандай шешім ұсынасың? Оны тексеру үшін қандай дерек қажет?',r.plan)}
 <nav>${back}${btn('plan','Болжамға өту →',true)}</nav>`;
 if(a===2)body=`<aside>${esc(r.plan)}</aside>
 <p>${esc(uni?d[2]+' мәнін '+d[4]+' мен '+d[5]+' аралығында өзгертесің.':table.headers[0]+' бойынша салыстырылатын нұсқалар — '+table.rows.map(x=>x[0]).join(', ')+'.')}</p>
 <p>Бақыланатын көрсеткіштер — ${esc(labels().slice(1).join(', '))}.</p>
 ${field('hyp','Екі жағдайды ата. Нәтижелер қалай ерекшеленеді деп ойлайсың? Неліктен?',r.hyp)}
 <nav>${back}${btn('hyp','Модельді ашу →',true)}</nav>`;
 if(a===3)body=`<aside>Болжамың · ${esc(r.hyp)}</aside><b>${esc(uni?d[1]:table.title)}</b>
 <p>${uni?'Жүгірткіні жылжытып, кемінде екі түрлі мәнді жазып ал.':'Оқу деректерінен әр үлгіні таңдап, бақылауыңды тірке. Қорытынды үшін барлық нұсқаны салыстыр.'}</p>
 ${uni?`<label for="factor">${esc(d[2])}</label><input type="range" id="factor" min="${d[4]}" max="${d[5]}" step="${d[5]===1000?10:d[5]===500?10:1}" value="${r.index}">`:`<nav>${table.rows.map((x,i)=>`<button type="button" data-do="row-${i}" aria-pressed="${r.index===i}">${esc(fmt(x[0]))}${r.points.includes(i)?' ✓':''}</button>`).join('')}</nav>`}
 <div id="readout" aria-live="polite">${visual()}</div>
 ${btn('record','＋ Бақылауды жазу')}<h3>Зерттеу жазбасы · ${r.points.length}</h3>
 ${r.points.map(i=>`<div class="row">${esc(evidence(i))}</div>`).join('')}
 <nav>${back}${btn('compare','Қорытындыға өту →',true)}${labAction(u)}</nav>`;
 if(a===4)body=`<aside>Болжамың · ${esc(r.hyp)}</aside>${r.points.map(i=>`<div class="row">${esc(evidence(i))}</div>`).join('')}
 ${field('conclusion','Болжамың расталды ма? Екі бақылауды салыстырып, шешіміңді негізде.',r.conclusion)}
 <h3>Өзіңді тексер</h3>${numberField(exit,r.last)}
 ${r.attempts?`<aside>Қайта салыстыр. ${esc(uni?d[7]:f.model)}</aside>`:''}
 <nav>${back}${btn('check','Жеке ұсыныс алу',true)}${r.attempts?btn('explain','Шешімін көру'):''}</nav>`;
 if(a===5)body=`<aside class="${r.correct?'good':''}"><b>${r.correct?'Сандық жауап дұрыс':'Шешу үлгісі'}</b><br>${esc(exit[2])}<br>Жауабы · ${esc(fmt(exit[1]))} ${esc(exit[3])}</aside>
 <h3>${esc(r.route)}</h3><p>${esc(r.advice)}</p>
 <div class="row"><b>Менің қорытындым</b><br>${esc(r.conclusion)}</div><small>Автоматты тексеру тек сандық жауаптарға қолданылады. Жазбаша дәлелді мұғаліммен талқыла.</small>
 <nav>${btn('download','Жазбаны жүктеу',true)}${btn('reset','Қайта бастау')}</nav>`;
 q('#body').innerHTML=`${teacher?`<h3>Сабақ жоспарына енгізу</h3>${brief()}<nav>${btn('outline','Жоспарды жүктеу')}</nav>`:''}
 <ol>${steps.map((t,i)=>`<li class="${i===a?'now':i<a?'done':''}" aria-label="${esc(methods[i])}">${i<a?'✓':i+1} <span>${t}</span></li>`).join('')}</ol>
 <article><small>${esc(s.title)} · ${esc(u.grade)}-сынып, ${esc(u.paras)}</small><h3 tabindex="-1" id="phase">${a===5?'Зерттеу нәтижесі':methods[a]}</h3>${body}<output role="status"></output></article>`;
 if(focus)q('#phase').focus({preventScroll:true});if(focus)q('#phase').scrollIntoView({block:'center'})
 }

 function download(plan){
 const lines=[s.title,s.u.grade+'-сынып · '+s.u.paras,''];
 if(plan)lines.push(q('#body').innerText.split('Жоспарды жүктеу')[0],'Бағалау өлшемдері','• Болжамды тексеруге болады.','• Екі дерек салыстырылған.','• Қорытынды дәлелге сүйенеді.',s.exit[0],s.exit[2]);
 else lines.push('Жағдаят',s.uni?s.d[1]:s.u.life,s.entry[0],r.first||'Түсіндірме таңдалды','Шешім',r.plan,'Болжам',r.hyp,'Деректер',...r.points.map(evidence),'Қорытынды',r.conclusion,s.exit[0],'Менің жауабым — '+r.last,s.exit[2],r.route,r.advice);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.download='ChemBridge-'+(plan?'plan':'study')+'-'+s.u.slug+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 const warn=msg=>{q('output').textContent=msg};
 root.addEventListener('input',e=>{if(e.target.id==='factor'){r.index=Number(e.target.value);q('#readout').innerHTML=visual()}
 if(['plan','hyp','conclusion'].includes(e.target.id))r[e.target.id]=e.target.value});
 if(!fixed)q('#case').onchange=e=>start(e.target.value);
 root.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.do;if(!k)return;
 if(k==='outline'||k==='download')return download(k==='outline');
 if(k==='reset')return start(fixed?key:q('#case').value);
 if(k==='back'){r.stage--;draw();return}
 if(k.startsWith('row-')){r.index=Number(k.slice(4));q('#readout').innerHTML=visual();root.querySelectorAll('[data-do^="row-"]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.do===k));return}
 if(k==='entry'||k==='help'){
 r.first=k==='entry'?q('#number').value.trim():'';
 if(k==='entry'&&!Number.isFinite(numeric(r.first)))return warn('Сан енгіз немесе түсіндірмені таңда.');
 r.ready=Math.abs(numeric(r.first)-s.entry[1])<1e-7;r.stage=1
 }else if(k==='plan'||k==='hyp'){
 r[k]=q('#'+k).value.trim();if(!r[k])return warn('Жауабыңды жазып, келесі қадамға өт.');
 r.stage=k==='plan'?2:3
 }else if(k==='record'){
 if(r.points.includes(r.index))return warn('Бұл мән тіркелді. Басқа нұсқаны таңда.');
 r.points.push(r.index);draw(false);q('[data-do="record"]').focus({preventScroll:true});return
 }else if(k==='compare'){
 if(r.points.length<(s.uni?2:s.table.rows.length))return warn(s.uni?'Кемінде екі түрлі мәнді тірке.':'Әр нұсқаны таңдап, бақылауды жаз.');
 r.stage=4
 }else if(k==='check'||k==='explain'){
 r.conclusion=q('#conclusion').value.trim();if(!r.conclusion)return warn('Алдымен бақылауларыңды салыстырып жаз.');
 r.last=q('#number').value.trim();if(k==='check'&&!Number.isFinite(numeric(r.last)))return warn('Сандық жауап енгіз. Мысалы, 0,5.');
 r.correct=k==='check'&&Math.abs(numeric(r.last)-s.exit[1])<1e-7;
 if(k==='check'&&!r.correct){r.attempts++;draw();warn('Мән сәйкес келмеді. Өлшем бірлігін және есептеуді тексер.');return}
 const core=s.uni?s.d[7]:s.u.notes[0];
 if(!r.correct){r.route='Қайталау · '+s.u.title;r.advice=core+' Жинаған деректеріңді қайта салыстыр да, есепті көмексіз шығарып көр.'}
 else if(!r.ready||r.attempts){r.route='Бекіту · ұқсас есеп';r.advice=(s.uni?s.d[7]:s.entry[2])+' Бастапқы шарттағы бір мәнді өзгертіп, нәтижені қайта есепте. Қай қатынас сақталды?'}
 else{r.route='Тереңдету · модель шегі';r.advice=(s.uni?s.d[7]:s.u.notes.at(-1))+' Қандай шарт өзгерсе, қорытындың жарамсыз болуы мүмкін? Оны тексеретін тағы бір бақылау ұсын.'}
 r.stage=5
 }
 draw()
 });
 start(key)
}
const topics={bond:'bonding',atom:'structure-isotopes',equivalent:'mole-avogadro',solutions:'solutions',redox:'redox'};
function mount(app){
 const unit=app.querySelector('[data-school-unit]'),teacher=app.querySelector('[data-teacher-journey]'),bridge=app.querySelector('.cb-module > .tj-page-head,.page-head.bridge');
 let anchor,mode,key;
 if(unit){
 anchor=unit.querySelector('#school-panel[aria-labelledby="school-tab-understand"]');mode='school';key=unit.dataset.schoolUnit;
 if(!bySlug(key))return
 }else if(teacher){
 anchor=teacher.querySelector('.tj-page-head');mode='teacher';key=topics[teacher.querySelector('[data-tj-topic][aria-pressed=true]')?.dataset.tjTopic]||'bonding'
 }else if(bridge){anchor=bridge;mode='bridge';key='bonding'}
 else if(/\/universitet\/teoriya\/?$/.test(location.pathname)){anchor=app.querySelector('.document-hub .resource-list,.document-hub h1,main h1');mode='uni';key='uni-0'}
 if(!anchor)return;
 const marker=mode+'_'+key;
 const prev=mode==='school'?anchor.firstElementChild:mode==='uni'&&anchor.matches('.resource-list')?anchor.previousElementSibling:anchor.nextElementSibling;
 if(prev?.dataset.methods===marker||app.querySelector('[data-methods="'+marker+'"]'))return;
 const host=document.createElement('div');host.dataset.methods=marker;
 methodsCard(host,mode,key);
 if(prev?.dataset.methods)prev.replaceWith(host);
 else if(mode==='school')anchor.prepend(host);
 else if(mode==='uni'&&anchor.matches('.resource-list'))anchor.before(host);
 else anchor.after(host)
}
if(typeof document!=='undefined'){
 const app=document.querySelector('#app');
 if(app){let scheduled=false;const update=()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;mount(app)})};
 new MutationObserver(update).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});update()}
}

