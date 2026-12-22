import {TABLE,ELEMENTS,superscript} from './electron-shells-data.js';
const $=id=>document.getElementById(id);
const config=window.__CHEM_CONFIG__||{};
const root=String(config.supabaseUrl||'').replace(/\/$/,'');
const key=config.supabaseAnonKey||'';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg=(id,value,error=false)=>{const el=$(id);el.textContent=value;el.classList.toggle('status-error',error);};
const format=(n,d=4)=>Number(n).toLocaleString('kk-KZ',{maximumFractionDigits:d});
const data={H:1.008,He:4.0026,Li:6.94,Be:9.0122,B:10.81,C:12.011,N:14.007,O:15.999,F:18.998,Ne:20.180,Na:22.990,Mg:24.305,Al:26.982,Si:28.085,P:30.974,S:32.06,Cl:35.45,Ar:39.948,K:39.098,Ca:40.078,Sc:44.956,Ti:47.867,V:50.942,Cr:51.996,Mn:54.938,Fe:55.845,Co:58.933,Ni:58.693,Cu:63.546,Zn:65.38,Ga:69.723,Ge:72.630,As:74.922,Se:78.971,Br:79.904,Kr:83.798,Rb:85.468,Sr:87.62,Y:88.906,Zr:91.224,Nb:92.906,Mo:95.95,Ag:107.868,Cd:112.414,Sn:118.710,I:126.904,Ba:137.327,Pt:195.084,Au:196.967,Hg:200.592,Pb:207.2};
function parseFormula(input){
 const formula=String(input).replace(/\s/g,'').replace(/[·•]/g,'·');
 if(!formula||formula.length>100)throw Error('Формуланы 1–100 таңбамен жазыңыз.');
 let i=0;
 function sequence(close='',depth=0){
  if(depth>8)throw Error('Жақшалар тым көп.');
  const counts={};
  const add=(symbol,n)=>counts[symbol]=(counts[symbol]||0)+n;
  let found=false;
  while(i<formula.length){
   const char=formula[i];
   if(close&&char===close){i++;if(!found)throw Error('Бос жақшаға болмайды.');return counts;}
   if(char===')'||char===']')throw Error('Жақша дұрыс жабылмаған.');
   if(char==='('||char==='['){
    i++;const inner=sequence(char==='('?')':']',depth+1),factor=readCount();
    Object.entries(inner).forEach(([s,n])=>add(s,n*factor));found=true;
   }else if(/[A-Z]/.test(char)){
    let symbol=formula[i++];if(i<formula.length&&/[a-z]/.test(formula[i]))symbol+=formula[i++];
    if(!Object.hasOwn(data,symbol))throw Error('Бұл калькуляторда '+symbol+' элементінің атомдық массасы әлі жоқ.');
    add(symbol,readCount());found=true;
   }else throw Error('Формат қате: мысалы, H2SO4, Ca(OH)2 немесе CuSO4·5H2O.');
  }
  if(close)throw Error('Жақша жабылмаған.');
  if(!found)throw Error('Химиялық формуланы енгізіңіз.');
  return counts;
 }
 function readCount(){const start=i;while(i<formula.length&&/[0-9]/.test(formula[i]))i++;const value=start===i?1:Number(formula.slice(start,i));if(!Number.isSafeInteger(value)||value<1||value>10000)throw Error('Индекстер 1–10000 аралығында болсын.');return value;}
 const sum={};const segments=formula.split('·');if(segments.some(x=>!x))throw Error('Кристаллогидрат дұрыс жазылмаған.');
 for(const segment of segments){
  let factor=1;const m=segment.match(/^([1-9][0-9]*)(?=[A-Z([])/);const body=m?segment.slice(m[1].length):segment;
  if(m){factor=Number(m[1]);if(factor>1000)throw Error('Коэффициент тым үлкен.');}
  const old=formula;i=0;
  // sequence reads its source using the module-local cursor; swap per segment below.
  const counts=parseSegment(body);
  Object.entries(counts).forEach(([sym,n])=>sum[sym]=(sum[sym]||0)+n*factor);
 }
 return sum;
 function parseSegment(body){i=0;const source=body;const originalFormula=formula; // direct parser with explicit source
  function num(){const s=i;while(i<source.length&&/[0-9]/.test(source[i]))i++;const n=i===s?1:Number(source.slice(s,i));if(!Number.isSafeInteger(n)||n<1||n>10000)throw Error('Жарамсыз индекс.');return n;}
  function group(close='',level=0){if(level>8)throw Error('Жақша тым терең.');let result={},any=false;
   while(i<source.length){const c=source[i];if(close&&c===close){i++;if(!any)throw Error('Бос жақша.');return result;}
    if(')]'.includes(c))throw Error('Жақша артық.');
    if('(['.includes(c)){i++;const part=group(c==='('?')':']',level+1),k=num();for(const [s,n] of Object.entries(part))result[s]=(result[s]||0)+n*k;any=true;}
    else if(/[A-Z]/.test(c)){let s=source[i++];if(i<source.length&&/[a-z]/.test(source[i]))s+=source[i++];if(!Object.hasOwn(data,s))throw Error(s+' элементі әлі қолдау таппайды.');result[s]=(result[s]||0)+num();any=true;}
    else throw Error('Формат қате. Мысалы: Ca(OH)2.');
   }
   if(close)throw Error('Жақша жабылмаған.');if(!any)throw Error('Формула бос.');return result;
  }
  return group();
 }
}
function masses(formula){const counts=parseFormula(formula);const parts=Object.entries(counts).map(([sym,n])=>({sym,n,mass:data[sym]*n}));const sum=parts.reduce((a,x)=>a+x.mass,0);return{parts,sum};}
$('periodic-head').innerHTML='<tr><th>Период</th>'+Array.from({length:18},(_,i)=>'<th>'+(i+1)+'</th>').join('')+'</tr>';
const tbody=$('periodic-body');
function draw(search=''){
 const q=search.trim().toLocaleLowerCase('kk-KZ');
 tbody.innerHTML=TABLE.map(({label,cells})=>'<tr><th>'+escape(label)+'</th>'+cells.map(z=>{if(!z)return '<td></td>';if(typeof z==='string')return '<td><button class="series" type="button" disabled>'+escape(z)+'</button></td>';const e=ELEMENTS[z-1];if(q&&!([e.name.toLocaleLowerCase('kk-KZ'),e.symbol.toLowerCase(),String(e.z)].some(v=>v.includes(q))))return '<td></td>';return '<td><button type="button" data-z="'+e.z+'" aria-label="'+escape(e.name)+'"><small>'+e.z+'</small><strong>'+escape(e.symbol)+'</strong></button></td>';}).join('')+'</tr>').join('');
}
function showElement(z){const e=ELEMENTS[z-1];if(!e)return;tbody.querySelectorAll('button[data-z]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.z)===z)));
 const conf=e.terms.map(t=>t.orbital+superscript(t.count)).join(' ');
 $('element-details').innerHTML='<h3>'+e.z+' · '+escape(e.symbol)+' — '+escape(e.name)+'</h3><ul><li><b>Протон / электрон:</b> '+z+' / '+z+'</li><li><b>Период:</b> '+e.period+'</li><li><b>Қабаттары:</b> '+e.shells.join(' · ')+'</li><li><b>Электрондық конфигурация:</b> '+escape(conf)+'</li></ul><p><a href="electron-shells.html?z='+z+'">Осы элементпен жаттығу →</a></p>';
}
draw();showElement(8);
$('periodic-body').addEventListener('click',ev=>{const b=ev.target.closest('[data-z]');if(b)showElement(Number(b.dataset.z));});
$('element-search').addEventListener('input',ev=>draw(ev.target.value));
let calcMode='mass';
const definitions={
 mass:'<label>Химиялық формула<input name="formula" required value="H2SO4" placeholder="Мысалы, CuSO4·5H2O"></label>',
 mole:'<label>Формула<input name="formula" required value="H2O"></label><label>Зат массасы, г<input name="m" type="number" min="0" step="any" required value="36"></label>',
 solution:'<label>Еріген зат массасы, г<input name="solute" type="number" min="0" step="any" required value="10"></label><label>Ерітінді массасы, г<input name="total" type="number" min="0.00001" step="any" required value="200"></label>',
 gas:'<label>Зат мөлшері, моль<input name="n" type="number" min="0" step="any" required value="2"></label><label>Молярлық көлем Vₘ, л/моль<input name="vm" type="number" min="0.00001" step="any" required value="22.4"></label>'
};
function updateMode(){document.querySelectorAll('[data-calc]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.calc===calcMode)));$('calc-fields').className='field-grid';$('calc-fields').innerHTML=definitions[calcMode];$('calc-result').textContent='Берілгендерді енгізіп, «Есептеу» түймесін басыңыз.';}
document.querySelectorAll('[data-calc]').forEach(b=>b.onclick=()=>{calcMode=b.dataset.calc;updateMode();});updateMode();
$('calc-form').addEventListener('submit',event=>{
 event.preventDefault();const f=new FormData(event.currentTarget),number=k=>{const v=Number(f.get(k));if(!Number.isFinite(v)||v<0)throw Error('Оң сан енгізіңіз.');return v;};const line=[];
 try{
 if(!event.currentTarget.reportValidity())return;
 if(calcMode==='mass'||calcMode==='mole'){const formula=String(f.get('formula'));const {parts,sum}=masses(formula);line.push('M('+formula+') = '+parts.map(x=>x.n+' × '+data[x.sym]+' ('+x.sym+')').join(' + '));line.push('M = '+format(sum,5)+' г/моль');if(calcMode==='mole'){const m=number('m');line.push('n = m / M = '+format(m)+' / '+format(sum,5)+' = '+format(m/sum,5)+' моль');}}
 if(calcMode==='solution'){const solute=number('solute'),total=number('total');if(total<=0||solute>total)throw Error('Ерітіндінің массасы оң және еріген зат массасынан кем емес болуы керек.');line.push('ω = m(еріген зат) / m(ерітінді) × 100%');line.push('ω = '+format(solute)+' / '+format(total)+' × 100% = '+format(100*solute/total)+'%');}
 if(calcMode==='gas'){const n=number('n'),vm=number('vm');if(vm<=0)throw Error('Молярлық көлем оң сан болуы тиіс.');line.push('V = n × Vₘ = '+format(n)+' × '+format(vm)+' = '+format(n*vm)+' л');line.push('22,4 л/моль шамасы тек көрсетілген стандартты жағдайға жуық қолданылады.');}
 msg('calc-result',line.join('\n'));
 }catch(error){msg('calc-result',error.message,true);}
});
const quizElements=ELEMENTS.slice(0,36),shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
let questions=[],qIndex=0,correct=0,locked=false;
function resetQuiz(){questions=shuffle(quizElements).slice(0,5);qIndex=correct=0;renderQuiz();}
function renderQuiz(){locked=false;if(qIndex===questions.length){$('quiz').innerHTML='<h3>Нәтиже: '+correct+' / '+questions.length+'</h3><p>Қате болған элементтерді периодтық кестеден қайта зерттеңіз.</p>';return;}
 const e=questions[qIndex],choices=shuffle([e,...shuffle(quizElements.filter(x=>x!==e)).slice(0,3)]);
 $('quiz').innerHTML='<p><b>'+(qIndex+1)+'/5.</b> <strong>'+e.symbol+'</strong> элементінің қазақша атауы қандай?</p><div class="options">'+choices.map(x=>'<button type="button" data-choice="'+x.z+'">'+escape(x.name)+'</button>').join('')+'</div><p id="quiz-feedback" role="status"></p>';}
$('quiz').addEventListener('click',ev=>{const b=ev.target.closest('[data-choice]');if(!b||locked)return;locked=true;const e=questions[qIndex];const ok=Number(b.dataset.choice)===e.z;if(ok)correct++;document.querySelectorAll('[data-choice]').forEach(el=>{el.disabled=true;if(Number(el.dataset.choice)===e.z)el.classList.add('good');else if(el===b)el.classList.add('bad');});$('quiz-feedback').textContent=ok?'Дұрыс!':'Дұрыс жауабы: '+e.name;const next=document.createElement('button');next.type='button';next.className='primary';next.textContent=qIndex===4?'Нәтижені көру':'Келесі сұрақ →';next.onclick=()=>{qIndex++;renderQuiz();};$('quiz').append(next);});
$('quiz-reset').onclick=resetQuiz;resetQuiz();
// The session is read from the existing ChemBridge Supabase store convention.
// No passwords or service-role keys are stored or transmitted by this page.
const sessionKey='chem_supabase_session_v1';
function readSession(){try{return JSON.parse(localStorage.getItem(sessionKey)||'null');}catch{return null;}}
async function token(){let s=readSession();if(!s?.access_token)return null;const exp=s.expires_at||0;if(exp*1000>Date.now()+60000)return s.access_token;
 if(!s.refresh_token)return null;
 const response=await fetch(root+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'apikey':key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.refresh_token})});
 if(!response.ok)throw Error('Сессия аяқталды. Қайта кіріңіз.');const next=await response.json();s={...s,...next,expires_at:next.expires_at||Math.floor(Date.now()/1000)+(next.expires_in||3600)};
 localStorage.setItem(sessionKey,JSON.stringify(s));return s.access_token;
}
const headers=(access,extra={})=>({'apikey':key,'Content-Type':'application/json',...(access?{Authorization:'Bearer '+access}:{}),...extra});
async function api(path,options={}){if(!root||!key)throw Error('Пікір қызметі әлі қосылмаған.');const r=await fetch(root+'/rest/v1/'+path,{...options,headers:headers(options.access,options.headers)});const json=await r.json().catch(()=>null);if(!r.ok)throw Error(json?.message||json?.hint||'Пікір қызметінде қате бар. Әкімшіге хабарласыңыз.');return json;}
let loggedIn=false,isAdmin=false;
const reviewText=r=>'<article class="review-card"><header><strong>'+escape(r.nickname)+'</strong><span class="stars" aria-label="'+r.rating+' / 5">'+('★'.repeat(r.rating)+'☆'.repeat(5-r.rating))+'</span></header><p>'+escape(r.body)+'</p><small>'+new Date(r.created_at).toLocaleDateString('kk-KZ')+'</small></article>';
async function loadReviews(){
 try{const rows=await api('chembridge_reviews?status=eq.approved&select=id,nickname,rating,body,created_at&order=created_at.desc&limit=30');$('review-list').innerHTML=rows.length?rows.map(reviewText).join(''):'Алғашқы пікірді қалдырыңыз!';}
 catch(e){msg('review-list','Жарияланған пікірлерді жүктеу мүмкін болмады. Дерекқордың пікірлер кестесі қосылғанын тексеріңіз.',true);}
}
async function loadPending(){if(!isAdmin)return;try{const access=await token();if(!access)return;const rows=await api('chembridge_reviews?status=eq.pending&select=id,nickname,rating,body,created_at&order=created_at.asc&limit=100',{access});
 $('review-pending').innerHTML=rows.length?rows.map(r=>'<article class="review-card" data-review="'+r.id+'">'+reviewText(r)+'<button class="primary" type="button" data-action="approved">Мақұлдау</button><button class="secondary" type="button" data-action="rejected">Қабылдамау</button></article>').join(''):'Мақұлдауды күтіп тұрған пікір жоқ.';
 }catch(e){msg('review-pending',e.message,true);}}
$('review-pending').onclick=async event=>{const b=event.target.closest('[data-action]'),card=b?.closest('[data-review]');if(!card||!isAdmin)return;b.disabled=true;try{const access=await token();if(!access)throw Error('Қайта кіріңіз.');await api('rpc/moderate_chembridge_review',{method:'POST',access,body:JSON.stringify({p_id:card.dataset.review,p_status:b.dataset.action})});await Promise.all([loadPending(),loadReviews()]);}catch(e){alert(e.message);b.disabled=false;}};
async function initReviews(){if(!root||!key){msg('review-auth','Пікірлерді серверге сақтау үшін Supabase бапталуы қажет.',true);return;}try{const access=await token();if(access){const rows=await api('profiles?select=id,role&limit=1',{access});loggedIn=rows.length>0;isAdmin=rows.some(r=>r.role==='admin');}
 $('review-form').hidden=!loggedIn;$('review-admin').hidden=!isAdmin;
 $('review-auth').innerHTML=loggedIn?'Жүйеге кірдіңіз. Пікіріңіз тек модерациядан кейін көрсетіледі.':'Пікір қалдыру үшін алдымен <a href="./login">жүйеге кіріңіз</a>. Жарияланған пікірлерді бәрі көре алады.';
 if(isAdmin)loadPending();
 }catch(e){msg('review-auth','Кіру күйін тексеру мүмкін болмады. Сайтқа қайта кіріп көріңіз.',true);}
}
$('review-form').onsubmit=async event=>{event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const submit=$('review-submit');submit.disabled=true;msg('review-status','Пікір жіберіліп жатыр…');
 try{const access=await token();if(!access)throw Error('Алдымен жүйеге кіріңіз.');const nickname=$('review-nickname').value.trim(),body=$('review-body').value.trim(),rating=Number($('review-rating').value);
 if(nickname.length<2||nickname.length>32||body.length<10||body.length>1000||rating<1||rating>5||!Number.isInteger(rating))throw Error('Атау, баға және пікір ұзындығын тексеріңіз.');
 await api('rpc/submit_chembridge_review',{method:'POST',access,body:JSON.stringify({p_nickname:nickname,p_rating:rating,p_body:body})});
 form.reset();msg('review-status','Рақмет! Пікіріңіз қабылданды. Әкімші мақұлдаған соң жарияланады.');if(isAdmin)loadPending();
 }catch(e){msg('review-status',e.message,true);}finally{submit.disabled=false;}};
loadReviews();initReviews();
