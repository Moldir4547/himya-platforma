import {LABS as DEFAULT_LABS} from './guided-lab-data.js';
import {fresh,validRecord,elapsed,completeStep} from './guided-lab-model.js';

export function mountGuidedLab(root,host){
'use strict';
const LABS=host.labs||DEFAULT_LABS,grade=host.grade||7;
let disposed=false;let visualMode='space';const cameraByLab=new Map();
const $=sel=>root.querySelector(sel);
const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=o=>JSON.parse(JSON.stringify(o));
let records={},active=host.selected||'hydrogen',dirty=false,task=null,saveTimer=null,selectedNote=0,resetArmed=false,saveBusy=false,flash='',generation=0;
let storageStatus='Өз бақылауыңызды жазып, сақтаңыз.';
for(const l of LABS)if(host.initial?.[l.id])records[l.id]=validRecord(l,host.initial[l.id]);
if(!LABS.some(l=>l.id===active))active=LABS[0].id;
const lab=()=>LABS.find(l=>l.id===active);
const state=()=>records[active]||(records[active]=fresh(lab()));
function pause(s){s.elapsedMs=elapsed(s);s.runningSince=null;}
function start(s){if(!s.finished&&s.runningSince===null)s.runningSince=Date.now();}
function clock(ms){const sec=Math.floor(ms/1000);return String(Math.floor(sec/3600)).padStart(2,'0')+':'+String(Math.floor(sec/60)%60).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');}
function mark(){dirty=true;generation++;state().updatedAt=Date.now();storageStatus='Сақталмаған өзгеріс бар';showStorage();clearTimeout(saveTimer);saveTimer=setTimeout(()=>save(false),1000);}
async function save(explicit=false){
 if(saveBusy||disposed)return false;
 if(host.admin){storageStatus='Әкімшіге арналған алдын ала қарау: жеке есеп сақталмайды.';showStorage();return false;}
 saveBusy=true;const owner=active,stamp=generation,snap=copy(state());snap.elapsedMs=elapsed(state());snap.runningSince=null;
 storageStatus='Сақталуда…';showStorage();
 try{await host.save(owner,snap);if(stamp===generation){dirty=false;storageStatus='Аккаунтыңызға сақталды · '+new Date().toLocaleTimeString('kk-KZ');}else storageStatus='Жаңа өзгерістер сақталуды күтеді.';}
 catch(e){dirty=true;storageStatus='Сақталмады: '+e.message+' Мәтін осы терезеде тұр. Қайта сақтаңыз.';}
 finally{saveBusy=false;if(!disposed){showStorage();if(stamp!==generation){clearTimeout(saveTimer);saveTimer=setTimeout(()=>save(false),500);}}}return !dirty;
}
function showStorage(){const el=$('[data-save-status]');if(el)el.textContent=storageStatus;const b=$('[data-save]');if(b)b.disabled=saveBusy;}
function scene(l,s){
 return guidedSpatialView(l,s,task,visualMode,host.scene||bench);
}
function notebook(l,s){return '<section class="cg-notebook"><div class="cg-section-head"><h2>Менің бақылауларым</h2><span>Дайын жауап берілмейді</span></div>'+l.steps.map((st,i)=>'<details '+(i===selectedNote&&i<s.index?'open':'')+' class="cg-note '+(i<s.index?'available':'')+'"><summary>'+String(i+1).padStart(2,'0')+' · '+esc(st.label)+' <span>'+((s.notes[i]||'').trim()?'Жазба бар':'Жазылмаған')+'</span></summary><label>Қандай құбылыс байқадыңыз? Оны қалай түсіндіресіз?<textarea data-note="'+i+'" maxlength="500" '+(i>=s.index?'disabled':'')+' placeholder="'+(i>=s.index?'Бұл қадамды орындағаннан кейін ашылады.':'Өз бақылауыңызды жазыңыз: түсі, көпіршік, тұнба, температура немесе басқа өзгеріс.')+'">'+esc(s.notes[i])+'</textarea></label></details>').join('')+'<label class="cg-conclusion-label">Жұмыстың қорытындысы<textarea data-conclusion maxlength="1500" placeholder="Мақсатқа жеттіңіз бе? Қандай бақылау қорытындыңызды дәлелдейді?">'+esc(s.conclusion)+'</textarea></label><div class="cg-save-row"><button data-save>Бақылауларды сақтау</button><button class="cg-primary" data-finish '+(s.finished?'disabled':'')+'>'+(s.finished?'Есеп аяқталды ✓':'Есепті аяқтау')+'</button></div><p class="cg-save-status" data-save-status role="status">'+esc(storageStatus)+'</p><p class="cg-small">Бақылаулар аккаунтыңызға сақталады. Есепті өз нәтижелеріңізден қайта ашуға болады; әкімші есепті көре алады. Жасыл белгі ғылыми жауаптың дұрыстығын бағаламайды.</p>'+(s.previous?'<details class="cg-previous"><summary>Алдыңғы талпыныстың сақталған есебі</summary><p>Уақыт: '+clock(s.previous.elapsedMs)+'</p>'+s.previous.notes.map((n,i)=>n?'<p><b>'+esc(l.steps[i]?.label||'Бақылау')+'</b><br>'+esc(n)+'</p>':'').join('')+'<p>'+esc(s.previous.conclusion)+'</p></details>':'')+'</section>';}
function render(){
 const previousOrbit=root.querySelector('cb-grade7-orbit');if(previousOrbit?.camera)cameraByLab.set(previousOrbit.dataset.kind,{...previousOrbit.camera});const prior=root.querySelector('cb-mix');const freeOpen=root.querySelector('[data-free-practice]')?.open||false;const l=lab(),s=state();root.innerHTML='<header class="cg-header"><strong>ChemBridge <span>/ Виртуалды практикум</span></strong><span class="cg-demo">'+grade+'-сынып · зертханалық журнал</span></header><div class="cg-top"><label>Зертханалық жұмыс<select data-lab>'+LABS.map(x=>'<option value="'+x.id+'" '+(x.id===active?'selected':'')+'>'+esc(x.no+' · '+x.title)+'</option>').join('')+'</select></label><div class="cg-timer"><span>Жұмыс уақыты</span><output data-clock aria-live="off">'+clock(elapsed(s))+'</output><button data-pause '+(s.finished?'disabled':'')+'>'+(s.runningSince===null?'Жалғастыру':'Кідірту')+'</button></div></div><section class="cg-title"><span>'+l.no+' · '+esc(l.source||('оқулықтың '+l.pages+'-беті'))+'</span><h1>'+esc(l.title)+'</h1><p><b>Мақсаты:</b> '+esc(l.goal)+'</p></section><div class="cg-layout"><aside class="cg-tools"><h2>Құралдар мен реактивтер</h2><p>Үстелге қосу үшін «+» басыңыз немесе сүйреп апарыңыз.</p><div class="cg-tool-list">'+l.tools.map((t,i)=>'<button data-tool="'+i+'" draggable="true" aria-label="'+esc(t)+' үстелге қосу" '+(s.tools.includes(t)||task?'disabled':'')+'><span class="cg-tool-art" aria-hidden="true">'+(i%3===0?'▥':i%3===1?'◒':'▱')+'</span><span>'+esc(t)+'</span><b>'+(s.tools.includes(t)?'✓':'+')+'</b></button>').join('')+'</div><section class="cg-safety"><h3>Қауіпсіздік</h3><p>Барлық әрекет тек экранда орындалады. Реактивтердің дәмін татуға және ыдыстан тікелей иіскеуге болмайды.</p><p>'+esc(l.extra||'Нақты жұмысты тек мұғалімнің нұсқауымен орындаңыз. Құралдың бүтіндігін және орнықтылығын тексеріңіз.')+'</p></section></aside><section class="cg-bench" aria-label="Тәжірибе үстелі"><div class="cg-bench-top"><span>'+s.tools.length+'/'+l.tools.length+' құрал орналасты</span><button data-reset '+(task?'disabled':'')+'>'+(resetArmed?'Иә, жаңа талпыныс':'Қайта бастау')+'</button></div><div data-drop class="cg-drop">'+scene(l,s)+'</div><div class="cg-installed">'+s.tools.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><div class="cg-action"><strong>'+(s.index<l.steps.length?'Келесі әрекет':'Барлық әрекет орындалды')+'</strong><p>'+esc(l.steps[s.index]?.label||'Бақылаулар мен қорытындыны толықтырып, есепті аяқтаңыз.')+'</p><button class="cg-primary" data-perform '+(task||s.index>=l.steps.length||s.finished?'disabled':'')+'>'+(task?'Орындалуда…':'Осы әрекетті орындау')+'</button><progress data-action-progress max="100" value="0" '+(!task?'hidden':'')+'></progress><p class="cg-feedback" role="status">'+esc(flash)+'</p></div></section><aside class="cg-procedure"><h2>Жұмыстың орындалу реті</h2><p>'+s.index+' / '+l.steps.length+' қадам орындалды</p><ol>'+l.steps.map((st,i)=>'<li class="'+(i<s.index?'complete':i===s.index?'current':'waiting')+'"><button data-step="'+i+'" aria-label="'+(i+1)+'. '+esc(st.label)+'"><span class="cg-step-dot">'+(i<s.index?'✓':i+1)+'</span><span>'+esc(st.label)+'<small>'+(i<s.index?'Орындалды':i===s.index?'Қазір орындалады':'Кезегін күтеді')+'</small></span></button></li>').join('')+'</ol><p class="cg-legend"><span>✓</span> Жасыл белгі — тәжірибе қадамы орындалды. Жазбаның сақталуы төменде бөлек көрсетіледі.</p></aside></div>'+notebook(l,s)+'<footer class="cg-source">'+esc(host.source||'М.Қ. Оспанова, Қ.С. Аухадиева, Т.Г. Белоусова. «Химия», 7-сынып. Мектеп, 2025. Көріністер мен сценарийлер — платформалық бейімдеу. Модельдегі құбылыстар көрсетіледі; нақты лабораториялық өлшеу дәлдігі берілмейді.')+'</footer>';
 if([7,8,9,10,11].includes(Number(grade))){
 const bench=prior?.getAttribute('lab')===l.id?prior:document.createElement('cb-mix');
 if(!prior && !root.dataset.selectedLab && !new URLSearchParams(location.search).has('lab')){
 const pick=new URLSearchParams(location.search).get('model')||({9:'g9-cations',10:'g10-bonds',11:'g11-aromatic'})[grade];
 if(pick)bench.setAttribute('model',pick);
 }
 bench.setAttribute('lab',l.id);bench.setAttribute('grade',grade);
 {const free=document.createElement('details');free.dataset.freePractice='';free.open=freeOpen;const heading=document.createElement('summary');heading.textContent='Қосымша еркін 3D тәжірибе (бағаланбайды)';free.append(heading,bench);const note=document.createElement('p');note.textContent='Еркін жаттығу қадамдары негізгі зертханалық есепке қосылмайды. Есепті жоғарыдағы практикумда орындаңыз.';free.insertBefore(note,bench);root.append(free);}
 }
 const orbit=root.querySelector('cb-grade7-orbit');if(orbit?.camera&&cameraByLab.has(l.id)){Object.assign(orbit.camera,cameraByLab.get(l.id));orbit.redraw?.();}
 bind();
}
function addTool(index){const l=lab(),s=state(),t=l.tools[index];if(!t||s.tools.includes(t)||task)return;s.tools.push(t);start(s);flash=t+' үстелге қосылды.';mark();render();}
function perform(){
 const l=lab(),s=state();if(task||s.index>=l.steps.length||s.finished)return;
 if(l.tools.some(t=>!s.tools.includes(t))){flash='Алдымен барлық қажетті құрал мен реактивті үстелге орналастырыңыз.';render();return;}
 start(s);task={id:active,index:s.index,at:elapsed(s),duration:l.steps[s.index].seconds*1000};flash='Әрекет аяқталғанша құбылысты бақылаңыз.';render();
}
function finish(){const l=lab(),s=state();if(task||s.index!==l.steps.length){flash='Алдымен барлық тәжірибе қадамын орындаңыз.';render();return;}const empty=s.notes.findIndex(n=>n.trim().length<15);if(empty>=0){selectedNote=empty;flash=(empty+1)+'-қадамға өз бақылауыңызды кемінде 15 таңбамен жазыңыз.';render();return;}if(s.conclusion.trim().length<20){flash='Қорытындыны кемінде 20 таңбамен жазыңыз.';render();return;}pause(s);s.finished=true;flash='Есеп аяқталды. Бақылау мәтіндеріне автоматты дұрыс/қате бағасы қойылмайды.';mark();render();save(true);}
function bind(){
 $('[data-lab]').onchange=async e=>{const chosen=e.target.value;pause(state());task=null;mark();await save(true);if(dirty&&!host.admin){e.target.value=active;flash='Алдымен осы зертхананың бақылауын сақтаңыз.';render();return;}active=chosen;selectedNote=0;resetArmed=false;flash='';storageStatus=host.initial?.[active]?'Аккаунттағы есеп қалпына келтірілді.':'Өз бақылауыңызды жазып, сақтаңыз.';render();};
 root.querySelectorAll('[data-tool]').forEach(b=>{b.onclick=()=>addTool(Number(b.dataset.tool));b.ondragstart=e=>{e.dataTransfer.setData('text/plain',b.dataset.tool);};});
 const drop=$('[data-drop]');drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();const raw=e.dataTransfer.getData('text/plain');if(/^\d+$/.test(raw))addTool(Number(raw));};
 root.querySelectorAll('[data-visual-mode]').forEach(b=>b.onclick=()=>{visualMode=b.dataset.visualMode;render();});
 $('[data-perform]').onclick=perform;
 $('[data-pause]').onclick=()=>{const s=state();if(s.finished)return;if(s.runningSince===null)start(s);else pause(s);mark();render();};
 $('[data-reset]').onclick=async()=>{const l=lab(),s=state();if(!resetArmed){resetArmed=true;flash='Алдыңғы талпыныстың мәтіні сақталады. Жаңа жұмыс бастау үшін қайта басыңыз.';render();return;}pause(s);mark();await save(true);if(dirty&&!host.admin){flash='Алдыңғы есеп сақталмады. Қайта сақтаңыз.';render();return;}const prior=copy(s);delete prior.previous;records[active]={...fresh(l),attempt:s.attempt+1,previous:prior};task=null;resetArmed=false;selectedNote=0;flash='Жаңа талпыныс дайын. Алдыңғы есеп төменде сақталған.';mark();render();save(true);};
 root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.step);if(i<state().index){selectedNote=i;flash=(i+1)+'-қадамның бақылауын төменде жаза аласыз.';render();}else if(i===state().index)perform();else{flash='Қадамдар ретімен орындалады. Алдымен '+(state().index+1)+'-қадамды аяқтаңыз.';render();}});
 root.querySelectorAll('[data-note]').forEach(t=>t.oninput=()=>{state().notes[Number(t.dataset.note)]=t.value;state().finished=false;const finishButton=$('[data-finish]');if(finishButton){finishButton.disabled=false;finishButton.textContent='Есепті аяқтау';}mark();});
 $('[data-conclusion]').oninput=e=>{state().conclusion=e.target.value;state().finished=false;const finishButton=$('[data-finish]');if(finishButton){finishButton.disabled=false;finishButton.textContent='Есепті аяқтау';}mark();};
 $('[data-save]').onclick=()=>save(true);$('[data-finish]').onclick=finish;
}
let autoAt=Date.now();
const interval=setInterval(()=>{
 const s=state(),now=Date.now();const c=$('[data-clock]');if(c)c.textContent=clock(elapsed(s,now));
 if(task&&task.id===active){const progress=Math.min(100,(elapsed(s,now)-task.at)/task.duration*100);const bar=$('[data-action-progress]');if(bar)bar.value=progress;
 if(progress>=100){records[active]=completeStep(lab(),s,task.index);selectedNote=task.index;task=null;flash='Қадам орындалды ✓ Енді байқалған құбылысты өз сөзіңізбен жазыңыз.';mark();render();save(false);}}
 if(now-autoAt>5000&&s.runningSince!==null&&!task){autoAt=now;save(false);}
},250);
const onHide=()=>{pause(state());if(dirty)save(false);};window.addEventListener('pagehide',onHide);
render();
return ()=>{pause(state());if(dirty)save(false);disposed=true;clearInterval(interval);clearTimeout(saveTimer);window.removeEventListener('pagehide',onHide);};
}

const clip01=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clip01(x)**2*(3-2*clip01(x));
const noise=n=>Math.abs(Math.sin(n*153.87+1)*729.32)%1;
function guidedSpatialView(l,s,task,mode,detail){
 const phase=s.index+(task?1:0);
 const escape=v=>String(v||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 let supplemental='';
 if(mode==='space'&&/^g(?:10|11)-/.test(l.id)&&s.tools.length===l.tools.length){
  // Keep the existing calculation readings visible next to the spatial bench.
  const template=document.createElement('template');template.innerHTML=detail(l,s,task);
  supplemental=template.content.querySelector('.cg-readings')?.outerHTML||'';
 }
 const controls='<div class="cg-scene-modes" aria-label="Зертхана көрінісі"><button type="button" data-visual-mode="space" aria-pressed="'+(mode==='space')+'">3D үстел</button><button type="button" data-visual-mode="detail" aria-pressed="'+(mode==='detail')+'">Құбылысты жақыннан бақылау</button></div>';
 return controls+(mode==='space'?'<cb-grade7-orbit data-kind="'+l.id+'" data-phase="'+phase+'" data-stop="'+(s.runningSince===null||s.finished?'1':'0')+'"></cb-grade7-orbit><p class="cg-scene-caption">'+escape(l.steps[phase-1]?.label||'Құралдарды үстелге орналастырыңыз')+'</p>'+supplemental+(l.equation&&s.index===l.steps.length?'<p class="school-equation">'+escape(l.equation)+'</p>':''):detail(l,s,task));
}
function bench(l,s,task){
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const step=s.index+(task?1:0);
 const offset=task?Math.max(0,s.elapsedMs+(s.runningSince==null?0:Date.now()-s.runningSince)-task.at):0;
 const title=(task?l.steps[s.index]:l.steps[s.index-1])?.label||'Құралдарды дайындаңыз';
 return `<div class="cg-visual"><cb-bench-seven style="display:block" data-kind="${l.id}" data-phase="${step}" data-duration="${task?.duration||0}" data-offset="${offset}" data-stop="${s.runningSince==null||s.finished?1:0}"><canvas width="1440" height="840" role="img" aria-label="${esc(l.title+' · '+title)}" style="display:block;width:100%;height:auto"></canvas></cb-bench-seven></div><p class="cg-scene-caption">${esc(title)}</p>${l.equation&&s.index===l.steps.length?'<p class="school-equation">'+esc(l.equation)+'</p>':''}`;
}
function paint(c,id,step,p,time){
 const g=(x,y,X,Y,...colors)=>{const a=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a};
 const fill=(f,stroke,w=1)=>{if(f){c.fillStyle=f;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}};
 const oval=(x,y,a,b,f,s,w)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);fill(f,s,w)};
 const path=(d,f,s,w=1)=>{const a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}};
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
 const label=(x,y,s,col='#163b51',size=20)=>{c.fillStyle=col;c.font='600 '+size+'px system-ui,sans-serif';c.textAlign='center';c.fillText(s,x,y)};
 const mist=(x,y,r,col)=>{let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'rgba(255,255,255,0)');oval(x,y,r,r,a)};
 const at=n=>step>n?1:step<n?0:p;
 const t=time/1000;
 c.setTransform(2,0,0,2,0,0);c.lineJoin='round';c.lineCap='round';
 rect(0,0,720,420,g(0,0,700,280,'#d0e8f2','#f3fbff','#a2c5d2'));
 for(let j=0;j<8;j++)rect(22+j*100,0,4,288,'#ffffff50');
 rect(0,262,720,14,'#90acb8');rect(0,276,720,144,g(0,276,0,420,'#c0dae1','#f5fbfc','#c6dce3'));
 rect(0,372,720,48,'#123751');
 const water='#a9deed',white='#f5f8fb',ink='#133b54',blue='#339edb',pink='#dd4483',violet='#9158c7';
 const box=(x,y,w,h,f)=>{c.fillStyle=f;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,8);else c.rect(x,y,w,h);c.fill()};
 const move=(x,y,scale,draw)=>{c.save();c.translate(x,y);c.scale(scale,scale);draw();c.restore()};
 const flow=n=>smooth((at(n)-.29)/.51);
 const mix=(a,b,r)=>{let val=i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-r)+parseInt(b.slice(i,i+2),16)*r);return '#'+[1,3,5].map(i=>val(i).toString(16).padStart(2,'0')).join('')};
 const note=s=>label(360,404,s,white,20);
 function glass(x,name,{h=0,color=water,gas=0,sed=0,grain='',scale=1,pour=0,tag='',heat=false,drop=0,deposit=blue,stir=false}={}){
  const y=307-h;
  move(x,313*(1-scale),scale,()=>{
   oval(5,312,92,11,'#133b5425');oval(0,312,59,6,'#23506244');
   if(heat){box(-81,305,162,22,'#2f495e');box(-71,303,142,6,'#ff8146')}
   const body='M-56 131V286Q-56 317 0 317Q56 317 56 286V131';
   path(body,g(-56,0,56,0,'#538d9a55','#fffd','#c7ebf655','#f9ffff88','#5994a066'),'#507789',2);
   oval(0,131,57,9,'#ecfeff88','#5b8293',3);
   c.save();c.clip(new Path2D(body));
   if(h>0){
    rect(-53,y,106,318-y,g(-53,0,53,0,mix(color,ink,.14),mix(color,white,.23),color,mix(color,ink,.18)));
    oval(0,y,53,8,mix(color,white,.32),'#407c9688',2);
   }
   if(stir)path('M'+(34*Math.sin(t*6))+' 107L-4 300',null,'#57798899',6);
   if(grain)for(let i=0;i<24;i++)oval(noise(i)*84-42,304-noise(i+32)*13,6,4,grain,'#63748088');
   if(sed){
    const settle=smooth(sed);
    c.globalAlpha=clip01(sed*4);
    for(let i=0;i<165;i++){
     const v=noise(i+24),xx=(noise(i)-.5)*94;
     oval(xx+Math.sin(t*1.6+i)*4,304-(h-8)*v*(1-settle*.89),2+v*5,2+v*4,deposit+'99')
    }
    rect(-54,310-14*settle,108,22,deposit);c.globalAlpha=1
   }
   if(gas&&h>15)for(let i=0;i<gas;i++){
    const q=(noise(i)*3+t*(.53+noise(i+32)*.8))%1,r=1.5+noise(i+17)*3;
    const xx=(noise(i+21)-.5)*83+Math.sin(8*q+i)*5,yy=293-q*(288-y);
    oval(xx,yy,r,r*1.15,'#f6ffff66','#3886a1aa');oval(xx-r*.25,yy-r*.4,r*.4,r*.32,'#fff')
   }
   c.restore();
   path('M-48 144V281Q-48 303 -21 306 M47 148V273',null,'#ffffffb3',5);
   for(let i=0;i<6;i++)rect(29,157+i*22,i%2?13:20,1.6,'#517584a0');
   if(pour>0&&pour<1){
    const r=smooth(pour/.25)-smooth((pour-.74)/.26);
    const f=clip01((pour-.18)/.1)-clip01((pour-.74)/.1);
    c.save();c.translate(-13,75);c.rotate(-.88+1.14*r);
    path('M0 0H-91V-52H-7L-6 -7Z','#effbffa8','#406f81',2);
    path('M-87 -3H-7L-11 -'+(5+22*(1-r))+'H-87Z',color);
    path('M-86 -47H-16',null,'white',3);c.restore();
    if(f>0){
     const end=75+(y-73)*clip01((pour-.18)/.12);
     path('M-13 75Q2 84 0 '+end,null,'#589fc2',8*f);path('M-14 75Q-1 84 -1 '+end,null,'white',2*f);
     for(let n=0;n<3;n++){let a=(t*2+n/3)%1;oval(0,y,3+45*a,2+5*a,null,'#ffffffb5',1.5)}
    }
    label(46,58,tag,ink,18)
   }
   if(drop>0&&drop<1){
    box(-9,38,18,58,'#30999e');rect(-3,90,6,25,'#587681');
    oval(0,115+(y-115)*((drop*5)%1)**2,4,7,blue);
    label(0,27,tag,ink,19)
   }
  });
  label(x,355,name,ink,19)
 }
 function steam(x,y){
  for(let n=0;n<50;n++){const q=(noise(n)+t*.38)%1;mist(x+Math.sin(n+6*q)*28,y-124*q,11+q*27,'rgba(255,255,255,'+(.62*(1-q))+')')}
 }
 function flame(x,y,size,col='#ff9e20'){
  move(x,y,size,()=>{const a=Math.sin(11*t)*5;mist(0,-25,69,col+'77');path('M0 0Q-30 -4 '+a+' -65Q25 -9 0 0',col);oval(0,-12,6,14,'#fff9cf')})
 }
 function tray(x,title,amount,shade){
   oval(x,298,98,22,'#6c929f');oval(x,293,98,22,white,'#6a92a4',2);
   for(let n=0;n<amount;n++)oval(x+(noise(n)-.5)*132,294+(noise(n+20)-.5)*19,4,3,typeof shade==='function'?shade(n):shade,'#345c7333');
   label(x,355,title,ink,19)
 }
 function line(x,y,X,Y,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);fill(null,color,w)}
 function lens(x,y){oval(x,y,32,24,'#aceafa77','#254f62',6)}
 const i=step;
 if(id==='signs'){
  tray(125,'Қант',i>=2?70:0,mix(white,'#562d18',at(2)));
  if(i===2)flame(123,274,.95);
  glass(353,'Сода + сірке суы',{grain:i===3?white:'',h:87*flow(4),pour:at(4),tag:'2 мл',gas:i===4?39:0});
  glass(592,'CuSO₄ + NaOH',{color:mix(blue,water,flow(6)),h:55*flow(5)+55*flow(6),pour:i===5?at(5):at(6),tag:'1 мл',sed:i===6?flow(6)*(.4+.6*clip01((t+(p===1?1.5:0))/3)):0});
  note(i===6?'Cu(OH)₂ ↓   ·   көк тұнба':i===4?'CO₂ ↑   ·   газ бөлінуі':'Үш бөлек үлгі')
 }else if(id==='indicators'){
  const colors=[[pink,'#f6cf23','#385bb7'],['#edf9fa','#df3639','#d83862'],['#edf9fa','#f6cf23',violet]];
  ['Фенолфталеин','Метилоранж','Лакмус'].forEach((s,n)=>label(235+176*n,36,s,ink,18));
  for(let a=0;a<3;a++){
   const y=92+a*104;
   label(68,y+6,['NaOH','HCl','NaCl'][a]);
   for(let b=0;b<3;b++){
    let x=235+b*176,q=smooth((at(2+a)-b*.2)*1.8);
    box(x-21,y-41,42,85,'#ffffffdd');box(x-17,y-9,34,50,mix(water,colors[a][b],q));
    oval(x,y-40,21,4,'#efffff','#588495',2);
    if(q>0&&q<1)oval(x,y-47+q*40,3,5,'#259dbc')
   }
  }
  note('Үш орта  ·  тоғыз бөлек сынауық')
 }else if(id==='cooling'||id==='boiling'){
  const cool=id==='cooling',temp=[20,20,60,52,42,42,30];
  for(let j=0;j<(cool?1:2);j++){
   const x=cool?360:j?528:192;
   const n=j?5:2,r=at(n),hot=!cool&&(i===(j?6:4)),q=hot?(j?smooth((p-.72)*4):smooth(p*3)):0;
   glass(x,cool?'Салол':j?'NaCl ерітіндісі':'Таза су',{h:cool?95*at(2):104*flow(n),grain:cool&&i===1?white:'',color:cool?mix('#e5daaf',white,at(5)):water,heat:cool?i===2:hot||(!j&&i===3),gas:45*q,pour:cool?0:r,tag:'50 мл',sed:cool?at(5):0,deposit:white});
   if(hot&&q>.3)steam(x,194);
   if(i>=n&&(!j||i===6)&&!(i===2&&!cool)&&!(i>=5&&!j&&!cool)){
    const value=cool?temp[i-1]+(temp[i]-temp[i-1])*p:j?20+85*smooth(p*1.32):i===3?20+50*p:70+30*smooth(p*3);
    box(x+24,57,14,222,'#f9ffff');rect(x+29,273-value*1.8,4,value*1.8,'#cf3953');oval(x+31,276,7,9,'#cf3953');
    box(x-65,10,130,37,ink);label(x,36,Math.round(value)+' °C',white,21)
   }
  }
  note(cool?'Оқу моделі · қатаю аймағы ≈ 42 °C':'Модель · 1 атм · ерітінді мәні құрамға тәуелді')
 }else if(id==='zinc'||id==='hydrogen'||id==='carbonate'){
  const co=id==='carbonate',one=id==='zinc',n=co?2:one?3:4,x=one?360:178;
  glass(x,co?'CaCO₃ + HCl':'Zn + HCl',{h:92*flow(n),grain:i>=n-1?(co?white:'#758694'):'',pour:at(n),tag:'HCl',gas:i>=n?(i===n?35:15):0});
  if(!one&&i>=2&&at(n)===1){
   box(x-59,117,118,22,'#67574b');
   if(co&&i>=4){
    glass(536,i<6?'Әк суы':i===6?'NaOH + индикатор':'Су + лакмус',{h:101,color:i===6?mix(pink,'#ebfaff',p):i===7?mix(violet,'#d25d74',p):water,gas:19,sed:i===4?p:i===5?1-p:0,deposit:white});
   }
   if(!co&&i===6){
    rect(446,260,197,54,'#78c4deaa');
    path('M489 288V158Q489 100 538 100Q587 100 587 158V288','#efffff88','#49758c',3);
    rect(493,139+119*p,90,149-119*p,'#89d3ecbb');label(537,355,'Газ жинағыш');
   }
   if((!co&&i===7)||(co&&i===3)){
    glass(526,co?'Бөлек CO₂ үлгісі':'Бөлек H₂ үлгісі');
    line(538,132,629,72,'#956542',7);
    if(co&&p<.7)flame(537,129,1-p);
    if(!co&&p<.6)flame(537,130,1.4*Math.sin(p*5),'#45a1ed');
    if(!co)label(531,58,'«поп»',ink,27)
   }
   const collect=co?i>=4:i===6;
   const tube='M178 133V73H387'+(collect?(co?'H536V278':'V293H538V268'):'V112');
   path(tube,null,'#527484',10);path(tube,null,'#deeff6',5)
  }
  note(i<n?'Реакцияға дейін':co?['CO₂ ↑','Жалын сөнеді','CaCO₃ ↓  ·  лайлану','Артық CO₂  ·  қайта мөлдірлену','Таңқурай түсі жойылады','Лакмус қызарады'][i-2]:'Zn + 2HCl → ZnCl₂ + H₂ ↑')
 }else if(id==='breathing'||id==='candle'){
  const candle=id==='candle';
  if(candle){
   rect(176,222,44,91,g(176,0,220,0,'#d9b692','#fff','#edd3a6'));rect(195,204,6,19,'#553d38');
   if(i>=2)flame(198,210,1.13);
   label(198,355,'Балауыз шам')
  }else{
   for(let j=0;j<2;j++)glass(144+j*208,j?'Демдегі ауа':'Бөлме ауасы',{h:78,gas:i===j+2?15:0,sed:j?.62*at(3):0,deposit:white,scale:.83})
  }
  if(i>=(candle?3:4)){
    const x=candle?198:566,y=candle?65:173;
    box(x-87,y-42,174,110,candle&&i===4?'#fcfffcee':'#54829399');
    for(let n=0;n<50;n++)oval(x-73+noise(n)*146,y-30+noise(n+7)*84,3,3+noise(n+8)*4,'#ffffffbb');
    if(candle)label(502,186,i===3?'Су тамшылары':'Әк суы лайланады');else label(x,355,'Айна')
  }
  note(candle?'Жану өнімдері · H₂O және CO₂':'Бірдей көлемдегі ауа үлгілері')
 }else if(id==='neutralization'||id==='food'){
  const food=id==='food';
  glass(176,food?'Нәруыз':'HCl + лакмус',{h:80*at(2)+16*at(3),color:food?mix(water,violet,at(3)):mix('#e36379',violet,at(4)),drop:at(3),tag:food?'CuSO₄':'NaOH'});
  if(food){
   box(292,177,140,135,white);if(i>=4)oval(362,242,41,32,'#d8bb6e88');label(360,355,'Май дағы');
   oval(576,252,76,53,'#f8d891','#99672e',6);if(i>=5)oval(572,249,46*p,29*p,'#26346a');label(576,355,'Крахмал');
   note('Нәруыз  ·  май  ·  крахмал')
  }else{
   tray(510,'Сағат шынысы',i===6?90*p:0,white);
   if(i>=5)for(let j=0;j<2;j++)oval(484+j*47,291,21*(1-at(6)),9*(1-at(6)),water);
   note('HCl + NaOH → NaCl + H₂O')
  }
 }else if(id==='salt'){
  glass(171,'Бастапқы қоспа',{h:98*flow(3)*(1-at(6)),grain:i>=2&&i<6?'#91826b':'',pour:at(3),tag:'20 мл',stir:i===4});
  if(i<7){
   glass(514,'Сүзінді',{h:86*at(6)});
   if(i>=5){
    path('M423 41H605L521 134V168H507V134Z','#fffdf5','#578696',2);
    if(i===6){if(p<.95){
     c.save();c.translate(500,25);c.rotate(.12);
     path('M0 0H-115V-24H-8Z','#b9e4f2','#517384',2);c.restore();
     path('M500 25Q514 26 514 97',null,'#8cacc2',6);
    }oval(514,104,23,10,'#99816a');if(p<1)oval(514,172+(t*3%1)*49,4,6,water)}
   }
  }else{
   tray(514,'Тұз кристалдары',120*p,white);if(p<.9)steam(514,278)
  }
  note('Еріту   →   сүзу   →   буландыру')
 }else if(id==='mixture'){
  tray(188,i<3?'Темір':'Fe + S',i>=2?130:0,n=>i<3||n%2?'#455766':'#f3c934');
  if(i===5){glass(515,'Су',{h:85*flow(5),grain:'#596576',pour:p,tag:'Су'});if(p>.35)for(let n=0;n<20;n++)oval(475+noise(n)*80,307-85*flow(5)+noise(n+2)*4,4,2,'#d9ad25')}
  else tray(515,i>=6?'FeS':'Күкірт',i>=2?110:0,i>=6?mix('#eac938','#313b45',at(6)):'#efcc42');
  if(i===4||i===7){
   let x=i===4?188:515;
   path('M'+(x-36)+' 198v-55a36 36 0 0 1 72 0v55',null,'#c13e49',23);
   if(i===4)for(let n=0;n<22;n++)oval(x+(n%2?36:-36)+noise(n)*15-7,292-80*p-noise(n+1)*8,4,4,'#465767')
  }
  note('Қоспа мен қосылыстың қасиеттерін салыстыру')
 }else if(id==='combustion'){
  if(i>=6)glass(360,'Күкірт оксиді + су',{h:90*flow(6),pour:at(6),tag:'Су',color:mix(water,'#e47584',at(7))});
  else for(let j=0;j<2;j++){
   const x=195+330*j;glass(x,j?'O₂':'Ауа');
   if(i>=2&&(!j||i>=3)){
    line(x,62,x,258,'#586e79',5);oval(x,258,20,7,'#526071');
    if(i<5)flame(x,252,j?1.75:.86,i===4?'#fffad8':'#267fe1');
    else if(j)for(let n=0;n<30;n++){let q=(t+noise(n))%1;oval(x+Math.sin(n)*44*q,250-88*Math.sin(q*3),2,4,'#ffaf29')}
   }
  }
  note(i<2?'Виртуалды көрсетілім':i<4?'Күкірт':i===4?'Фосфор':i===5?'Темір':'Индикатор арқылы ортаны анықтау')
 }else{
  if(i>=2){lens(120,182);lens(195,182);line(152,180,163,180,ink,5)}
  if(i>=3){rect(330,65,10,239,ink);rect(278,301,117,12,ink);rect(335,152,96,8,ink)}
  if(i>=4){c.save();c.translate(411,153);c.rotate(.56);path('M-14 -67V80Q0 103 14 80V-67','#eefcffad','#457083',3);c.restore()}
  oval(576,276,47,39,'#b6dce9','#446779',3);rect(556,226,40,22,ink);
  if(i===5){if(p<.74)flame(576,229,1-p);box(550,137+72*p,52,38,'#405463')}
  label(155,355,'Көзілдірік');label(344,355,'Тұрғы');label(576,355,'Спиртшам');note('Қауіпсіздік · виртуалды көрсетілім')
 }
}
if(typeof customElements!=='undefined'&&!customElements.get('cb-bench-seven')){
 customElements.define('cb-bench-seven',class extends HTMLElement{
  connectedCallback(){
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const {kind,phase:step,duration,offset,stop}=this.dataset;
   let start=performance.now(),last=-100,repeat=false;
   const frame=now=>{
    if(!this.isConnected)return;
    const canvas=this.querySelector('canvas');
    if(!canvas){this.anim=requestAnimationFrame(frame);return}
    const dt=stop==='1'&&!repeat?0:now-start;
    const progress=repeat?clip01(dt/3800):duration>0?clip01((+offset+dt)/duration):1;
    if(now-last>=32||progress===1&&repeat){
     last=now;paint(canvas.getContext('2d'),kind,+step,reduced&&!repeat?1:progress,dt);
    }
    if(repeat&&progress>=1)repeat=false;
    if(repeat||(!reduced&&stop!=='1'&&(progress<1||['boiling','hydrogen','carbonate','zinc','candle','combustion'].includes(kind)||(+step>=2&&dt<4500))))this.anim=requestAnimationFrame(frame);
   };
   this.anim=requestAnimationFrame(frame);
   if(!Number(duration)&&Number(step)>0){
    const btn=document.createElement('button');btn.type='button';btn.textContent='↻ Қадамды баяу қайталау';
    btn.style.cssText='display:block;margin:8px auto 12px;padding:10px 16px;min-height:44px;background:#096c78;color:white;border-radius:12px;border:0;cursor:pointer';
    btn.onclick=e=>{e.stopPropagation();cancelAnimationFrame(this.anim);start=performance.now();last=-100;repeat=true;this.anim=requestAnimationFrame(frame)};
    this.append(btn);
   }
  }
  disconnectedCallback(){cancelAnimationFrame(this.anim)}
 });
}

// Grade 7: a spatial, rotatable apparatus model, driven by the SAME journal phase.
// All values are illustrative. The animated close-up remains the source for step-specific observations.
export function gradeSevenScene(id,phase){
 const p=Math.max(0,phase),out=[];
 const cup=(x,z,name,o={})=>out.push({type:'cup',x,z,name,level:0,color:'#b6e5ef',...o});
 const tray=(x,z,name,color,count=28)=>out.push({type:'tray',x,z,name,color,count});
 const prop=(type,x,z,name,o={})=>out.push({type,x,z,name,...o});
 const water='#b6e5ef',white='#f4f5ef',blue='#4d9bd1',pink='#e74890',purple='#8c5eb9';
 switch(id){
 case 'safety':prop('goggles',-125,5,'Көзілдірік',{worn:p>=2});prop('stand',0,12,'Тұрғы және қысқыш',{clamped:p>=3,tilted:p>=4});prop('burner',125,15,'Спиртшам',{capped:p>=5});break;
 case 'mixture':tray(-120,0,p>=3?'Fe + S':'Fe',p>=3?'#7b8690':'#596675',p?35:0);tray(120,0,p>=6?'FeS':'S',p>=6?'#343d46':'#e8c545',p?30:0);if(p>=4)prop('magnet',-120,-35,'Магнит',{active:p===4});if(p===5)cup(0,80,'Сумен салыстыру',{level:.55,grain:'#d6aa29'});if(p===6)prop('heater',0,-68,'Виртуалды қыздыру');break;
 case 'salt':cup(-115,10,'Құм + тұз',{level:p>=3&&p<6?.6:0,grain:p>=2&&p<6?'#a78b66':null,stir:p===4});cup(115,10,'Сүзінді',{level:p>=6&&p<7?.55:0});if(p>=5&&p<7)prop('funnel',115,10,'Сүзгі',{residue:p>=6});if(p>=7)tray(115,10,'Тұз кристалдары',white,40);break;
 case 'signs':tray(-145,15,'Қант',p>=2?'#63391f':white,p?28:0);cup(0,15,'Сода + сірке суы',{level:p>=4?.5:0,grain:p===3?white:null,bubbles:p>=4});cup(145,15,'CuSO₄ + NaOH',{level:p>=5?.55:0,color:p===5?blue:water,sediment:p>=6?blue:null});break;
 case 'cooling':cup(0,5,'Салол',{level:p>=2&&p<6?.6:0,color:'#e3d8ad',grain:p===1||p>=5?white:null});prop('heater',0,5,'Қыздырғыш',{on:p===2});if(p>=3)prop('thermometer',48,0,'Термометр',{value:[0,0,60,60,52,42,30][Math.min(p,6)]+' °C'});break;
 case 'boiling':cup(-120,10,'Таза су',{level:p>=2?.65:0,bubbles:p===4});cup(120,10,'NaCl ерітіндісі',{level:p>=5?.65:0,bubbles:p>=6});if(p>=3)prop('heater',-120,10,'Қыздырғыш',{on:p<=4});if(p>=6)prop('heater',120,10,'Қыздырғыш',{on:true});if(p>=3)prop('thermometer',-65,0,'Термометр',{value:p>=4?'100 °C':'70 °C'});if(p>=6)prop('thermometer',175,0,'Термометр',{value:'>100 °C'});break;
 case 'candle':prop('candle',-95,10,'Балауыз шам',{flame:p>=2});if(p===3)prop('mirror',-95,10,'Салқын шыны',{raised:true,dew:true});cup(110,10,'Әк суы',{level:p>=4?.45:0,sediment:p>=4?white:null});break;
 case 'combustion':cup(-120,10,'Ауа');cup(120,10,'O₂');if(p>=2&&p<=5){prop('burner',-120,10,p===5?'Темір':p===4?'Фосфор':'Күкірт',{flame:p<=4,blue:p<4});if(p>=3)prop('burner',120,10,p===5?'Темір':p===4?'Фосфор':'Күкірт',{flame:p<=4,blue:p<4,sparks:p===5});}if(p>=6){cup(0,80,'Жану өнімдері + су',{level:.45,color:p>=7?'#e67587':water});}break;
 case 'indicators':{const matrix=[['#ed3892','#efcb36','#4166c3'],[water,'#df3939','#e65a78'],[water,'#edce37',purple]];for(let a=0;a<3;a++)for(let b=0;b<3;b++)cup((b-1)*122,(a-1)*76,['NaOH','HCl','NaCl'][a]+' · '+['ФФ','МО','Л'][b],{r:20,h:90,level:.52,color:p>=a+2?matrix[a][b]:water});break;}
 case 'neutralization':cup(-110,10,'HCl + лакмус',{level:p>=2?.56:0,color:p>=4?purple:'#e36c80'});if(p===3)prop('dropper',-110,10,'NaOH');tray(110,10,'Сағат шынысы',p>=6?white:water,p>=5?15:0);break;
 case 'zinc':cup(0,10,'Zn + HCl',{level:p>=3?.55:0,grain:p>=2?'#738391':null,bubbles:p>=3});prop('stand',75,25,'Тұрғы');break;
 case 'hydrogen':cup(-120,10,'Газ генераторы',{level:p>=4?.55:0,grain:p>=3?'#758691':null,bubbles:p>=4});cup(120,10,'Газ жинағыш',{level:p===6?.35:0});if(p>=2)prop('tube',0,10,'Газ түтігі');if(p>=7)prop('spark',120,10,'Бөлек үлгі · виртуалды сынақ');break;
 case 'carbonate':cup(-120,10,'CaCO₃ + HCl',{level:p>=2?.55:0,grain:p>=2?white:null,bubbles:p>=2});cup(120,10,p===6?'NaOH + фенолфталеин':p>=7?'Су + лакмус':'Әк суы',{level:p>=4?.5:0,sediment:p===4?white:null,color:p>=7?'#de7189':water});if(p>=4)prop('tube',0,10,'Газ түтігі');if(p===3)prop('spark',120,10,'Бөлек CO₂ үлгісі',{off:true});break;
 case 'food':cup(-145,10,'Нәруыз',{level:p>=2?.5:0,color:p>=3?purple:water});prop('paper',0,10,'Май дағы',{stain:p>=4});tray(145,10,'Картоп',p>=5?'#25386c':'#e9c383',32);break;
 case 'breathing':cup(-120,10,'Бөлме ауасы',{level:p>=1?.5:0,bubbles:p===2});cup(55,10,'Демдегі ауа',{level:p>=1?.5:0,bubbles:p===3,sediment:p>=3?white:null});prop('mirror',180,10,'Салқын айна',{dew:p>=4});break;
 default:throw Error('Unknown grade 7 laboratory: '+id);
 }
 return out;
}
// Grades 8–11: apparatus and observations correspond to the existing ordered
// journal phases. Quantities are the same illustrative readings as the detailed
// views; the models neither simulate real reaction kinetics nor grade a report.
export function upperGradeScene(id,phase){
 const p=Math.max(0,phase),out=[],water='#b6e5ef',white='#f5f5ed',blue='#4cadd7',pink='#e8a0bb',metal='#8498a2',copper='#b97955',clear='#d0e9ea',rust='#a26e56';
 const cup=(x,z,name,o={})=>out.push({type:'cup',x,z,name,level:0,color:water,...o});
 const vial=(x,name,o={})=>cup(x,0,name,{r:24,h:110,...o});
 const prop=(type,x,z,name,o={})=>out.push({type,x,z,name,...o});
 const temp=(x,z,value)=>prop('thermometer',x,z,'Термометр',{value});
 const meter=(x,z,name,value)=>prop('meter',x,z,name,{value});
 const tray=(x,z,name,color,count=22)=>prop('tray',x,z,name,{color,count});
 const fx=(x,z,name,o={})=>prop('flask',x,z,name,{level:0,color:water,...o});
 const drops=(x,z,name)=>prop('dropper',x,z,name);
 const pair=(a,b,optsA={},optsB={})=>{vial(-112,a,optsA);vial(112,b,optsB);};
 const three=(labels,opts)=>labels.forEach((label,i)=>vial((i-1)*120,label,opts[i]));
 const filled=(at=2)=>p>=at?.55:0;
 switch(id){
 case 'g8-mass':prop('balance',0,0,'Таразы',{value:p>=2?'80,00 г':'—'});cup(0,0,'Жабық жүйе',{base:24,level:filled(),color:blue,sediment:p>=3?blue:null,capped:true,inner:p<3});break;
 case 'g8-metals':pair('Zn','Cu',{level:filled(3),grain:p>=2?metal:null,bubbles:p>=3?8:0},{level:filled(3),grain:p>=2?copper:null});if(p===3)drops(0,-70,'HCl');break;
 case 'g8-energy':pair('NaOH + су','NH₄NO₃ + су',{level:filled(),stir:p===3},{level:filled(),stir:p===4});temp(-65,0,p>=3?'28 °C':'20 °C');temp(159,0,p>=4?'14 °C':'20 °C');break;
 case 'g8-hydrogen':case 'g8-oxygen':{const h=id==='g8-hydrogen';fx(-115,5,h?'Zn + HCl':'H₂O₂ + MnO₂',{level:filled(h?3:2),grain:p>= (h?2:3)?h?metal:'#41484a':null,bubbles:p>=3&&p<(h?6:5)?8:0,capped:true});prop('bath',115,5,'Су ваннасы');cup(115,5,'Газ жинағыш',{base:35,level:p>= (h?5:4)?.18:.58,inverted:true,r:29,h:110});if(p>=1)prop('tube',0,5,'Газ жолы');if(p>=(h?6:5))prop('spark',115,5,h?'Бөлек H₂ үлгісі':'O₂ · шоқтанған шырпы');break;}
 case 'g8-solutions':prop('balance',-115,0,'Таразы',{value:p>=5?'100 г':p>=3?'90 г':p>=2?'10 г':'—'});tray(-115,0,'NaCl',white,p>=2&&p<4?25:0);cup(100,0,'Ерітінді',{level:filled(3),stir:p===4});break;
 case 'g8-oxide':pair('CuO + су','CuO + HCl',{level:filled(3),grain:p>=2?'#343d41':null},{level:filled(4),grain:p>=2&&p<4?'#343d41':null,color:p>=4?'#60bac7':water});if(p===4)drops(112,0,'HCl');break;
 case 'g8-neutralization':three(['HCl','NaOH','H₂O'],[{level:filled(),color:p>=4?'#9875bf':p>=2?'#e16f81':water},{level:filled(),color:p>=2?'#537ac5':water},{level:filled(),color:p>=2?'#9875bf':water}]);if(p===4)drops(-120,0,'NaOH');break;
 case 'g8-salts':case 'g9-precipitate':pair('CuSO₄ + NaOH','Су + NaOH',{level:filled(),color:blue,sediment:p>=3?blue:null},{level:filled()});if(p===3)drops(0,-70,'NaOH');break;
 case 'g8-carbonate':fx(-130,0,'CaCO₃ + HCl',{level:filled(3),grain:p>=2?white:null,bubbles:p>=3&&p<=5?8:0});vial(40,'Әк суы',{level:filled(4),sediment:p>=4?white:null});vial(170,'Артық CO₂',{level:filled(5)});if(p>=4)prop('link',-45,0,'Газ жолы',{a:[-130,122,0],b:[40,55,0],color:'#7798a8'});break;
 case 'g8-hardness':cup(-115,0,'Кермек су',{level:filled(1),foam:p>=2?2:0});cup(115,0,'Қайнатылған су',{level:filled(1),sediment:p===3?white:null,bubbles:p===3?7:0,foam:p>=5?14:0});if(p===3)prop('heater',115,0,'Қыздырғыш',{on:true});if(p===4)prop('funnel',115,0,'Сүзгі',{residue:true});break;
 case 'g9-conductivity':three(['Дистилденген су','NaCl','Қант'],[0,1,2].map(()=>({level:filled(1)})));[-120,0,120].forEach((x,i)=>prop('electrodes',x,0,'Датчик',{tested:p>=i+2,on:i===1&&p>=3}));break;
 case 'g9-hydrolysis':three(['NaCl','NH₄Cl','Na₂CO₃'],['#90c78e','#e9b16e','#6d98cc'].map(color=>({level:filled(),color:p>=3?color:water})));if(p===3)drops(0,-70,'Индикатор');break;
 case 'g9-cations':three(['Cu²⁺','Fe²⁺','Fe³⁺'],[blue,'#d3dfb3','#e7d591'].map((color,i)=>({level:filled(),color,sediment:p>=3?[blue,p>=5?rust:'#9ab287',rust][i]:null})));if(p===3)drops(0,-70,'NaOH');break;
 case 'g9-rate':cup(-112,0,'Бор кесегі',{level:filled(3),grain:p>=2?white:null,bubbles:p>=3&&p<5?3:0,chunk:true});cup(112,0,'Бор ұнтағы',{level:filled(3),grain:p>=2?white:null,bubbles:p>=3&&p<5?12:0});if(p>=3)meter(0,-118,'Уақыт','Бірдей');break;
 case 'g9-catalyst':cup(-112,0,'H₂O₂',{level:filled(1),bubbles:p>=2&&p<5?2:0});cup(112,0,'H₂O₂ + MnO₂',{level:filled(1),grain:p>=3?'#4d5351':null,bubbles:p>=3&&p<5?12:0});break;
 case 'g9-equilibrium':case 'g10-equilibrium':three(['+ Fe³⁺','+ SCN⁻',id==='g9-equilibrium'?'Бақылау':'+ су'],[p>=3?'#a83929':'#d58d61',p>=4?'#a83929':'#d58d61',id==='g10-equilibrium'&&p>=5?'#e3ad88':'#d58d61'].map(color=>({level:filled(1),color})));if(p===3||p===4)drops(p===3?-120:0,0,p===3?'Fe³⁺':'SCN⁻');break;
 case 'g9-redox':pair('Fe + CuSO₄','Fe + су',{level:filled(),color:p>=4?'#b7d3bc':blue},{level:filled()});if(p>=3){prop('strip',-112,0,'Fe',{color:copper});prop('strip',112,0,'Fe',{color:metal});}break;
 case 'g9-aluminium':three(['+ HCl','+ артық NaOH','Бақылау'],[{level:filled(),sediment:p>=2&&p<3?white:null},{level:filled(),sediment:p>=2&&p<4?white:null},{level:filled(),sediment:p>=2?white:null}]);break;
 case 'g9-halides':three(['Cl⁻','Br⁻','I⁻'],[white,'#e8ddb2','#eed865'].map(sediment=>({level:filled(),sediment:p>=4?sediment:null})));if(p===3||p===4)drops(0,-70,p===3?'HNO₃':'AgNO₃');break;
 case 'g9-sulfate':pair('Na₂SO₄','Na₂CO₃',{level:filled(),sediment:p>=4?white:null},{level:filled(),bubbles:p===3?8:0});if(p===4)drops(0,-70,'BaCl₂');break;
 case 'g9-ammonium':prop('hood',0,-10,'Тартпа шкаф');pair('NH₄Cl + NaOH','NaCl + NaOH',{level:filled(),bubbles:p===3?3:0},{level:filled()});if(p===3)prop('heater',0,0,'Су моншасы',{on:true});if(p>=4){prop('litmus',-112,0,'Лакмус',{color:'#658cca'});prop('litmus',112,0,'Лакмус',{color:'#dc8894'});}break;
 case 'g9-silicate':case 'g11-silicate':pair('Na₂SiO₃ + HCl','Су + HCl',{level:filled(),gel:p>=4,color:p>=4?'#e4e9e2':water},{level:filled()});break;
 case 'g10-gas':fx(-135,0,'Mg + HCl',{level:filled(4),grain:p>=2&&p<5?metal:null,bubbles:p===4?9:0,capped:true});prop('syringe',105,0,'H₂ · газ шприці',{value:p>=5?24:p>=4?14:0});if(p>=3)prop('link',-20,0,'Газ жолы',{a:[-135,120,0],b:[30,120,0],color:'#7999a6'});if(p>=2)meter(-135,100,'Mg массасы','0,0243 г');break;
 case 'g10-calorimetry':cup(0,0,'Калориметр',{r:48,h:100,level:p>=4?.72:filled(3),insulated:true,stir:p===4});temp(42,0,p>=5?'26,8 °C':'20,0 °C');vial(-135,'HCl',{level:p<3?filled(2):0});vial(145,'NaOH',{level:p<4?filled(2):0});break;
 case 'g10-dissolution':cup(-120,0,'NH₄Cl + су',{level:filled(1),insulated:true,stir:p===3});cup(120,0,'CaCl₂ + су',{level:filled(1),insulated:true,stir:p===4});temp(-65,0,p>=3?'16,8 °C':'20,0 °C');temp(175,0,p>=4?'28,3 °C':'20,0 °C');break;
 case 'g10-kinetics':[-120,120].forEach((x,i)=>{fx(x,65,i?'1,00 М HCl':'0,50 М HCl',{level:filled(3),grain:p<5?metal:null,bubbles:p>=3&&p<5?(i?10:3):0,capped:true});prop('syringe',x,-65,'H₂ шприці',{value:p>=5?24.5:p>=4?(i?18:8):p>=3?(i?7:3):0,small:true});if(p>=2)prop('link',x,0,'Газ жолы',{a:[x,120,65],b:[x-50,110,-65],color:'#7798a8'});});break;
 case 'g10-titration':case 'g11-titration':{const perm=id==='g10-titration',end=perm?6:5,v=p>=end?(perm?10.05:10.02):p>=end-1?9.8:0;fx(0,0,perm?'Fe²⁺ үлгісі':'HCl + фенолфталеин',{level:filled(3),color:p>=end?pink:clear,small:true});prop('burette',0,0,perm?'KMnO₄':'NaOH',{level:p>= (perm?2:1)?.8-v/25:0,color:perm?'#806291':clear,dropping:p===end-1||p===end});meter(145,35,'Бюретка',v.toFixed(2)+' мл');break;}
 case 'g10-galvanic':cup(-125,15,'ZnSO₄',{level:filled()});cup(125,15,'CuSO₄',{level:filled(),color:blue});if(p>=2){prop('strip',-125,15,'Zn (−)',{color:metal});prop('strip',125,15,'Cu (+)',{color:copper});}if(p>=3)prop('link',0,15,'Тұз көпірі',{a:[-103,45,15],b:[103,45,15],height:140,color:'#cfddd3'});meter(0,-110,'Вольтметр',p>=4&&p<6?'1,10 V':'—');if(p>=4&&p<6){prop('link',0,-30,'Сыртқы тізбек',{a:[-125,125,15],b:[125,125,15],height:168,color:'#566b76',flow:true});}break;
 case 'g10-electrolysis':case 'g11-plating':{const plating=id==='g11-plating',on=p===4,after=p>=5;cup(0,0,'CuSO₄',{level:filled(3),color:blue});for(const [x,name,color] of [[-25,'Анод (+)',copper],[25,plating?'Қасық (−)':'Катод (−)',plating&&p<4?metal:copper]])prop('strip',after?x*5:x,0,name,{color,thin:x<0&&p>=4,thick:x>0&&p>=4,spoon:x>0&&plating});meter(-145,-90,after?'Анод массасы':'Ток көзі',after?(plating?'4,980 г':'4,960 г'):on?'ҚОСУЛЫ':'ӨШІРУЛІ');meter(145,-90,after?'Катод массасы':'Амперметр',after?(plating?'10,020 г':'5,040 г'):on?(plating?'0,10 A':'0,20 A'):'0,00 A');if(p>=3&&!after)prop('link',0,0,'Тізбек',{a:[-25,130,0],b:[25,130,0],height:167,color:'#566b76',flow:on});break;}
 case 'g10-chromatography':prop('chromatogram',0,0,'Қағаз хроматографиясы',{phase:p});break;
 case 'g10-halogens':prop('hood',0,-20,'Тартпа шкаф');three(['KCl','KBr','KI'],[water,'#e7ab54','#bb824f'].map((color,i)=>({level:filled(),color:p>=3&&p<6?color:water})));break;
 case 'g10-softening':cup(-115,0,'Кермек су',{level:filled(1),foam:p>=2?2:0});cup(115,0,'Жұмсартылған су',{level:filled(1),sediment:p===3?white:null,foam:p>=5?14:0});if(p===4)prop('funnel',115,0,'Сүзгі',{residue:true});break;
 case 'g11-ph':fx(-110,0,'HCl · 100 мл',{level:p>=4?.9:filled(3)*.2,volumetric:true});fx(110,0,'NaOH · 100 мл',{level:p>=5?.9:filled(3)*.2,volumetric:true});meter(-110,-95,'pH(HCl)',p>=2?(p>=4?'3,00':'2,00'):'—');meter(110,-95,'pH(NaOH)',p>=2?(p>=5?'11,00':'12,00'):'—');break;
 case 'g11-buffer':{const h=.1*.1/1000,n=.01*.1,c=h/.1001,waterPH=-Math.log10((c+Math.sqrt(c*c+4e-14))/2),bufferPH=7.21+Math.log10((n-h)/(n+h));cup(-115,0,'Су',{level:filled(),stir:p===3});cup(115,0,'Фосфат буфері',{level:filled(),stir:p===4});prop('probe',-115,0,'pH');prop('probe',115,0,'pH');meter(-115,-105,'Су · pH',p>=2?(p>=3?waterPH.toFixed(2):'7,00'):'—');meter(115,-105,'Буфер · pH',p>=2?(p>=4?bufferPH.toFixed(2):'7,21'):'—');break;}
 case 'g11-complex':prop('hood',-55,-30,'Тартпа шкаф');vial(-150,'Cu²⁺ + NH₃',{level:filled(),color:p>=4?'#365eaa':blue,sediment:p===3?'#a4cddc':null});vial(-10,'Cu²⁺ + су',{level:filled(),color:blue});if(p>=4)prop('complex',155,0,'6 лиганд');break;
 default:throw Error('Unknown upper grade laboratory: '+id);
 }
 return out;
}

function drawGradeSeven3D(canvas,model,camera,time=0){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 if(!ctx)return;
 ctx.clearRect(0,0,W,H);const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#d3e9f4');bg.addColorStop(.62,'#eff7fa');bg.addColorStop(1,'#b0c9d8');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const ca=Math.cos(camera.yaw),sa=Math.sin(camera.yaw),ce=Math.cos(camera.tilt),se=Math.sin(camera.tilt),scale=(model.some(o=>['burette','hood','chromatogram'].includes(o.type))?1.18:1.43)*camera.zoom*W/900;
 const project=([x,y,z])=>{const u=x*ca-z*sa,v=x*sa+z*ca,depth=v*ce+y*se,k=750/(750-depth);return [W/2+u*k*scale,H*.68-(y*ce-v*se)*k*scale,depth]};
 const faces=[],labels=[];
 const face=(pts,color,stroke=null,width=1)=>{const points=pts.map(project);faces.push({points,color,stroke,width,d:points.reduce((a,p)=>a+p[2],0)/points.length});};
 const ring=(x,y,z,r,n=24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y,z+r*Math.sin(i*2*Math.PI/n)]);
 function cylinder(x,z,r,h,base,col,{top=col,glass=false}={}){const a=ring(x,base,z,r),b=ring(x,base+h,z,r);face(a,glass?'#8baeb844':col,'#547b8f55');for(let i=0;i<a.length;i++){const j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],glass?(i%5===0?'#ffffff32':'#a1d0e51a'):col,glass?'#6e9eb03c':'#304b621c',.45)}face(b,top,glass?'#56869b':'#566e7f44',glass?1.3:.7);}
 function cuboid(x,y,z,w,h,d,col){const a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y,z+j*d/2]);const b=a.map(([X,Y,Z])=>[X,Y+h,Z]);face(b,col,'#334f6433');for(let i=0;i<4;i++){const j=(i+1)%4;face([a[i],a[j],b[j],b[i]],col,'#334f6455');}}
 const dot=(x,y,z,r,col)=>{const at=project([x,y,z]);faces.push({dot:true,points:[at],r:r*scale,color:col,d:at[2]});};
 const line=(a,b,col,width=4)=>{const pts=[project(a),project(b)];faces.push({line:true,points:pts,color:col,width,d:(pts[0][2]+pts[1][2])/2});};
 const mark=(o,y=0)=>labels.push({name:o.name,at:project([o.x,y,o.z+8])});
 cuboid(0,-11,0,530,10,350,'#92aebd');
 for(const o of model){const {x,z}=o;switch(o.type){
 case 'cup':{const r=o.r||38,h=o.h||115;const bottom=o.base||8;const level=o.level*h;if(level)cylinder(x,z,r-3,level,bottom,o.color+'cc',{top:o.color+'dd'});if(o.grain||o.sediment)for(let i=0;i<24;i++){let a=i*2.4,rr=8+(i*11)%Math.max(10,r-12);dot(x+Math.cos(a)*rr,bottom+3+(i%4),z+Math.sin(a)*rr,o.chunk?6:3,o.sediment||o.grain)}if(o.bubbles&&level)for(let i=0;i<(typeof o.bubbles==='number'?o.bubbles:17);i++){let a=i*2.4,yy=bottom+5+((i*19+time*21)%Math.max(10,level-10));dot(x+Math.cos(a)*(r*.62),yy,z+Math.sin(a)*r*.6,2.7,'#ffffffd9');}cylinder(x,z,r,h,bottom,'#c4e5f2',{glass:true,top:'#edfaff22'});if(o.insulated)cylinder(x,z,r+2,h*.7,bottom,'#dedbd0',{top:'#e7eee133'});if(o.capped)cylinder(x,z,r+1,7,bottom+h,'#71818a');if(o.inverted)cylinder(x,z,r+1,5,bottom+h,'#c3e4eb',{top:'#d7eef5'});if(o.inner){cylinder(x+r*.35,z,7,h*.32,bottom+10,'#b5e4ed88');cylinder(x+r*.35,z,8,h*.65,bottom+10,'#dce9ef',{glass:true,top:'#e0efff55'});}if(o.foam)for(let i=0;i<o.foam;i++){let a=i*2.4,rr=7+i%Math.max(8,r-9);dot(x+Math.cos(a)*rr,bottom+level+4+(i%5),z+Math.sin(a)*rr,5,'#f9ffff');}if(o.gel&&level){for(let i=0;i<18;i++)dot(x+Math.sin(i)*r*.7,bottom+6+(i*13)%level,z+Math.cos(i)*r*.7,5,'#ecefe8aa');}if(o.stir)line([x-15,18,z],[x+17,155,z-11],'#7596a7',5);mark(o,bottom+h+12);break;}
 case 'flask':{
  const r=o.small?32:42,base=7,profile=o.volumetric?[[0,20],[9,r*.85],[36,r],[64,r*.62],[76,10],[130,10]]:[[0,r],[10,r],[75,11],[112,11]];
  const shell=(pts,col,glass)=>{for(let j=0;j<pts.length-1;j++){const a=ring(x,base+pts[j][0],z,pts[j][1]),b=ring(x,base+pts[j+1][0],z,pts[j+1][1]);for(let i=0;i<a.length;i++){let k=(i+1)%a.length;face([a[i],a[k],b[k],b[i]],col,glass?'#6799ac44':'#79a8b622',.6);}}};
  if(o.level){let y=o.level*profile.at(-1)[0],pts=profile.filter(a=>a[0]<y).map(a=>[a[0],a[1]-2]),next=profile.find(a=>a[0]>=y),prev=profile[profile.indexOf(next)-1]||profile[0];if(next&&next[0]>prev[0])pts.push([y,prev[1]+(next[1]-prev[1])*(y-prev[0])/(next[0]-prev[0])-2]);if(pts.length>1){shell(pts,o.color+'b8',false);face(ring(x,base+y,z,Math.max(2,pts.at(-1)[1])),o.color+'d0');}if(o.bubbles)for(let i=0;i<o.bubbles;i++)dot(x+Math.sin(i)*r*.45,base+3+(i*13+time*23)%Math.max(8,y),z+Math.cos(i)*r*.38,2.8,'#ffffffd9');}
  if(o.grain)for(let i=0;i<15;i++)dot(x+Math.sin(i)*r*.55,base+4+i%4,z+Math.cos(i)*r*.55,3,o.grain);
  shell(profile,'#c6e7f02c',true);const last=profile.at(-1);face(ring(x,base+last[0],z,last[1]),'#d7f5f326','#6f9aac',1.3);if(o.capped)cylinder(x,z,last[1]+2,7,base+last[0],'#798a86');if(o.volumetric)face(ring(x,base+105,z,11),'#b66d6770','#b66d67',2);mark(o,base+last[0]+15);break;
 }
 case 'bath':cuboid(x,2,z,119,7,98,'#839da9');cuboid(x,9,z,113,21,92,'#a8d7e383');cuboid(x,29,z,116,3,94,'#c7e4ec77');break;
 case 'balance':cuboid(x,1,z,120,19,88,'#405b70');cuboid(x,20,z,108,3,79,'#b3c5d0');labels.push({name:o.name+' · '+o.value,at:project([x,22,z+60])});break;
 case 'meter':cuboid(x,4,z,108,35,56,'#365668');cuboid(x,39,z,85,2,39,'#d7e9bc');labels.push({name:o.name+' · '+o.value,at:project([x,57,z])});break;
 case 'electrodes':{for(const q of [-1,1])line([x+q*9,32,z],[x+q*9,130,z],'#6b8798',5);line([x-9,130,z],[x-9,145,z],'#536f7e',3);line([x-9,145,z],[x+9,145,z],'#536f7e',3);line([x+9,145,z],[x+9,130,z],'#536f7e',3);dot(x,145,z,9,o.on?'#ffe36c':o.tested?'#829ca7':'#cadce1');break;}
 case 'strip':{let w=o.thick?18:o.thin?8:13;cuboid(x,22,z,w,105,8,o.color);if(o.spoon)dot(x,30,z,15,o.color);mark(o,137);break;}
 case 'probe':line([x,45,z],[x,140,z],'#667f8d',7);dot(x,45,z,6,'#d0e8e0');break;
 case 'link':{const h=o.height||156,a=[o.a[0],h,o.a[2]],b=[o.b[0],h,o.b[2]];line(o.a,a,o.color,5);line(a,b,o.color,5);line(b,o.b,o.color,5);if(o.flow){const q=(time*.45)%1;dot(a[0]+(b[0]-a[0])*q,h,a[2]+(b[2]-a[2])*q,3,'#f5c957');}mark(o,h+13);break;}
 case 'hood':{cuboid(x,1,z-70,360,9,26,'#658795');for(const q of [-1,1])cuboid(x+q*177,11,z-70,6,190,14,'#8aaeb8');cuboid(x,201,z-70,360,15,85,'#8caeb8');face([[x-177,10,z-78],[x+177,10,z-78],[x+177,201,z-78],[x-177,201,z-78]],'#d2e1e73d','#9db8c0');mark(o,223);break;}
 case 'litmus':cuboid(x,139,z,24,4,34,o.color);mark(o,155);break;
 case 'syringe':{const len=o.small?100:145,y=o.small?110:120,r=12,start=x-len/2,end=x+len/2,plunger=start+len*Math.min(1,o.value/50);
  const rr=(X)=>Array.from({length:20},(_,i)=>[X,y+r*Math.cos(i*Math.PI/10),z+r*Math.sin(i*Math.PI/10)]),a=rr(start),b=rr(end);for(let i=0;i<20;i++){let j=(i+1)%20;face([a[i],a[j],b[j],b[i]],'#dcebf43b','#7292a24d',.8);}face(a,'#d7eaf32b','#6b8b9a');face(b,'#d7eaf32b','#6b8b9a');face(rr(plunger),'#7a9aa9','#596e7c');line([plunger,y,z],[end+32,y,z],'#728b99',5);line([end+32,y-12,z],[end+32,y+12,z],'#728b99',6);for(let i=0;i<=5;i++)line([start+i*len/5,y+r,z],[start+i*len/5,y+r+5,z],'#526f82',1);line([start-10,y,z],[start,y,z],'#6e8c9a',5);cuboid(x-38,2,z,52,7,46,'#536f83');cylinder(x-38,z,3,y-8,9,'#8ca6b6');mark({...o,name:o.name+' · '+o.value.toFixed(1)+' мл'},y+28);break;}
 case 'burette':{cuboid(x-83,0,z,70,7,65,'#526c80');cylinder(x-83,z,4,208,7,'#8ca8b5');line([x-83,193,z],[x,193,z],'#607d8c',6);if(o.level)cylinder(x,z,7,92*o.level,125,o.color+'bb',{top:o.color});cylinder(x,z,9,100,125,'#bddef0',{glass:true,top:'#e5f4f844'});for(let j=0;j<9;j++)line([x+9,135+j*10,z],[x+15,135+j*10,z],'#6b8996',1);line([x,111,z],[x,125,z],'#7093a5',4);line([x-12,119,z],[x+12,119,z],'#5a7686',4);if(o.dropping)dot(x,104-(time*16)%13,z,3,o.color);mark(o,236);break;}
 case 'chromatogram':{const q=o.phase,inside=q<6; if(inside)cylinder(x,z,60,147,4,'#d2eaf0',{glass:true,top:'#e9f9fc22'});if(inside&&q>=1)cylinder(x,z,57,10,5,'#b6dceaaa');let y=19;face([[x-27,y,z],[x+27,y,z],[x+27,154,z],[x-27,154,z]],'#fff9e8','#a7aeac');if(q>=2)line([x-27,37,z+1],[x+27,37,z+1],'#777e75',2);if(q>=3){if(q<5)dot(x,37,z+2,6,'#343a80');else for(const [i,c] of ['#d7a234','#5984be','#9a58a3'].entries())dot(x,37+(q>=6?[24,48,64][i]:[12,24,32][i]),z+2,5,c);}if(q>=5)line([x-27,q>=6?117:77,z+1],[x+27,q>=6?117:77,z+1],'#6da9bd',2);mark(o,171);break;}
 case 'complex':{const y=91;dot(x,y,z,16,'#648abe');for(const [dx,dy,dz,i] of [[49,0,0,0],[-49,0,0,0],[0,0,49,0],[0,0,-49,0],[0,54,0,1],[0,-54,0,1]]){line([x,y,z],[x+dx,y+dy,z+dz],i?'#92b5c9':'#5c8498',4);dot(x+dx,y+dy,z+dz,10,i?'#e6a7a3':'#77accf');}labels.push({name:'4 NH₃ + 2 H₂O',at:project([x,165,z])});break;}
 case 'tray':cylinder(x,z,46,6,3,'#d7e1e7',{top:'#f9fbfc'});for(let i=0;i<o.count;i++){let a=i*2.4,r=8+i%30;dot(x+Math.cos(a)*r,12+i%4,z+Math.sin(a)*r,3.8,o.color);}mark(o,22);break;
 case 'stand':cuboid(x,2,z,70,8,58,'#486479');cylinder(x,z,5,151,10,'#7a99aa');if(o.clamped||o.name==='Тұрғы')line([x,115,z],[x+42,115,z],'#526d7e',7);if(o.clamped)line([x+42,45,z],[x+(o.tilted?70:42),140,z],'#81b8ce',16);mark(o,170);break;
 case 'goggles':for(let q of [-1,1]){cuboid(x+q*23,25,z,42,24,13,o.worn?'#8bcfdebb':'#e7f9ffbb');line([x+q*23-17,48,z],[x+q*23+17,48,z],'#2e6278',4);}line([x-12,37,z],[x+12,37,z],'#365c71',5);mark(o,62);break;
 case 'heater':cuboid(x,0,z,96,9,87,'#384f61');cylinder(x,z,31,3,10,o.on?'#e96c42':'#6f8290');mark(o,16);break;
 case 'thermometer':line([x,15,z],[x,145,z],'#748e9f',6);line([x,15,z],[x,80,z],'#d14156',3);dot(x,16,z,6,'#d14156');labels.push({name:o.value,at:project([x,157,z])});break;
 case 'funnel':{const a=ring(x,153,z,44),b=ring(x,102,z,6);for(let i=0;i<a.length;i++){let j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],o.residue?'#c3a881aa':'#fcf9e5bb','#7396a855',.6)}cylinder(x,z,5,25,79,'#aac8d5');mark(o,170);break;}
 case 'magnet':for(let q of [-1,1])cuboid(x+q*25,35,z,20,47,24,'#d34b57');cuboid(x,70,z,70,15,24,'#d34b57');if(o.active)for(let i=0;i<12;i++)dot(x+(i%2?25:-25),24+i%4,z+Math.sin(i)*10,3,'#66737d');mark(o,95);break;
 case 'candle':case 'burner':cylinder(x,z,o.type==='candle'?18:27,o.type==='candle'?66:30,5,o.type==='candle'?'#f6dfad':'#819cb0');{const y=o.type==='candle'?72:36;line([x,y,z],[x,y+11,z],'#3a3c42',4);if(o.capped)cylinder(x,z,17,15,y,'#50677c');if(o.flame)for(let i=0;i<8;i++)dot(x+Math.sin(time*5+i)*3,y+12+i*4,z,Math.max(2,11-i),o.blue?'#489fea99':'#ffad4099');if(o.sparks)for(let i=0;i<14;i++)dot(x+Math.sin(i)*22,y+((i*13+time*20)%45),z+Math.cos(i)*16,2,'#f6bd42');mark(o,y+47);}break;
 case 'tube':line([-120,123,z],[-120,166,z],'#5d8295',7);line([-120,166,z],[120,166,z],'#5d8295',7);line([120,166,z],[120,65,z],'#5d8295',7);mark(o,180);break;
 case 'dropper':line([x,120,z],[x,170,z],'#4b7995',6);dot(x,173,z,12,'#215b82');mark(o,190);break;
 case 'mirror':case 'paper':{let y=o.raised?145:10;face([[x-47,y,z-30],[x+47,y,z-30],[x+47,y,z+30],[x-47,y,z+30]],o.type==='paper'?'#f6f1dd':'#a6d0e0','#66879c',2);if(o.dew||o.stain)for(let i=0;i<20;i++)dot(x+Math.sin(i)*30,y+2,z+Math.cos(i*2)*20,3,o.dew?'#f3fbff':'#d3b57b');mark(o,y+17);break;}
 case 'spark':line([x+16,60,z],[x+70,110,z],'#aa7843',5);if(!o.off)dot(x+16,70,z,8,'#fcb44b');mark(o,135);break;
 }}
 faces.sort((a,b)=>a.d-b.d);for(const f of faces){ctx.beginPath();const a=f.points[0];if(f.dot){ctx.arc(a[0],a[1],Math.max(1,f.r),0,Math.PI*2);ctx.fillStyle=f.color;ctx.fill();continue;}ctx.moveTo(a[0],a[1]);for(const q of f.points.slice(1))ctx.lineTo(q[0],q[1]);if(f.line){ctx.strokeStyle=f.color;ctx.lineWidth=f.width*scale;ctx.lineCap='round';ctx.stroke();continue;}ctx.closePath();if(f.color){ctx.fillStyle=f.color;ctx.fill();}if(f.stroke){ctx.strokeStyle=f.stroke;ctx.lineWidth=f.width;ctx.stroke();}}
 ctx.font='600 '+Math.max(13,18*W/900)+'px system-ui';ctx.textAlign='center';const placed=[];for(const l of labels){
  let [x,y]=l.at;const width=Math.min(W-16,ctx.measureText(l.name).width+14);
  if(x<-60||x>W+60||y<-80||y>H+40)continue;
  x=Math.max(8+width/2,Math.min(W-8-width/2,x));y=Math.max(23,Math.min(H-15,y));
  const overlap=(xx,yy)=>placed.some(b=>Math.abs(xx-b.x)<(width+b.w)/2+3&&Math.abs(yy-b.y)<26);
  if(overlap(x,y)){let base=y;for(let k=1;k<8;k++){let next=base+(k%2?1:-1)*Math.ceil(k/2)*27;if(next>=23&&next<=H-15&&!overlap(x,next)){y=next;break;}}}
  placed.push({x,y,w:width});ctx.fillStyle='#16384ce8';ctx.beginPath();ctx.roundRect(x-width/2,y-15,width,24,5);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(l.name,x,y+2,width-10);
 }
}
if(typeof customElements!=='undefined'&&!customElements.get('cb-grade7-orbit')){
 customElements.define('cb-grade7-orbit',class extends HTMLElement{
 connectedCallback(){if(this.firstChild)return;this.innerHTML='<canvas width="900" height="520" role="img" aria-label="Тәжірибенің айналмалы кеңістіктік моделі"></canvas><div class="cg-orbit-controls" aria-label="3D көріністі басқару"><button type="button" data-camera="left" aria-label="Солға бұру">↶</button><button type="button" data-camera="right" aria-label="Оңға бұру">↷</button><button type="button" data-camera="top">Үстінен</button><button type="button" data-camera="in" aria-label="Жақындату">＋</button><button type="button" data-camera="out" aria-label="Алыстату">−</button><button type="button" data-camera="reset">Бастапқы</button></div><p class="cg-orbit-note">3D оқу моделі · нақты өлшеу емес. Қадамның анимациясын «Құбылысты жақыннан бақылау» режимінен көріңіз.</p>';
 const canvas=this.querySelector('canvas'),{kind,phase}=this.dataset,model=kind.startsWith('g')&&/^g(?:8|9|10|11)-/.test(kind)?upperGradeScene(kind,+phase):gradeSevenScene(kind,+phase),cam={yaw:-.21,tilt:.36,zoom:1};this.camera=cam;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let clock=0;const redraw=()=>drawGradeSeven3D(canvas,model,cam,clock);this.redraw=redraw;
 this.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.camera;if(k==='left')cam.yaw-=Math.PI/8;if(k==='right')cam.yaw+=Math.PI/8;if(k==='top')cam.tilt=cam.tilt>.9?.36:1.18;if(k==='in')cam.zoom=Math.min(1.25,cam.zoom+.12);if(k==='out')cam.zoom=Math.max(.7,cam.zoom-.12);if(k==='reset')Object.assign(cam,{yaw:-.21,tilt:.36,zoom:1});redraw()});let drag=null;canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId)};canvas.onpointermove=e=>{if(!drag)return;cam.yaw+=(e.clientX-drag[0])*.012;cam.tilt=Math.max(.12,Math.min(1.2,cam.tilt+(e.clientY-drag[1])*.007));drag=[e.clientX,e.clientY];redraw()};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};redraw();
 if(!reduced&&this.dataset.stop!=='1'&&model.some(o=>o.bubbles||o.flame||o.sparks||o.flow||o.dropping)){let last=0;const tick=t=>{if(!this.isConnected)return;if(t-last>42){last=t;clock=t/1000;redraw()}this.anim=requestAnimationFrame(tick)};this.anim=requestAnimationFrame(tick);}
 }
 disconnectedCallback(){cancelAnimationFrame(this.anim)}
 });
}

// Independent practice bench. One row per sample, actions run in order.
if(typeof customElements!=='undefined' && !customElements.get('cb-mix')){
const benchBooks=[[],[],[],[],[]];
let list=benchBooks[0];
const add=(id,page,title,...samples)=>list.push({id,page,title,samples});
const sample=(name,initial,...actions)=>({name,initial,actions});
const act=(name,view,note,kind='pour')=>({name,view,note,kind});
const tool=(n,v,t)=>act(n,v,t,'tool'), solid=(n,v,t)=>act(n,v,t,'solid');
const lime=act('CO₂','white lime','Әк суы лайланды. Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O','gas');
const acid=act('HCl','clear gas metal','Мырыш бетінде сутек көпіршіктері пайда болды. Zn + 2HCl → ZnCl₂ + H₂↑');
const chalk=sample('Бор · CaCO₃','dry chalk',act('HCl','clear gas chalk','Бор еріп, CO₂ бөлінеді. CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑'));
const blue=act('NaOH','clear blueppt','Көгілдір тұнба түзілді. Cu²⁺ + 2OH⁻ → Cu(OH)₂↓');
const zinc=sample('Мырыш','dry metal',acid);
const h2=()=>[zinc,sample('Газ жинағыш','clear',tool('H₂ жинау','clear low gas','Сутек суды ығыстырады. Газ түссіз.'))];
add('safety','18–20','Құралдарды тану',sample('Көзді қорғау','goggles',tool('Көзілдірік','goggles ok','Қорғаныш көзілдірігі көзді шашыраған сұйықтықтан қорғайды.')),sample('Сынауықты ұстау','tube',tool('Қысқыш','tube ok','Қысқыш сынауықтың жоғарғы бөлігін ұстайды.')));
add('mixture','21–22','Қоспа мен қосылыс',sample('Fe + S','dry mix',tool('Магнит','dry split','Темір түйіршіктері магнитке тартылып, сары күкірттен бөлінеді.')),sample('Таза FeS','dry black',tool('Магнит','dry black magnet','Темір сульфидінен темірді магнитпен бөле алмаймыз.')));
add('salt','22','Ас тұзын тазарту',sample('Құм мен тұз','dry sand',act('Су','clear sand','Тұз ериді, құм ерімейді.'),tool('Сүзу','clear','Сүзгіде құм қалды. Сүзіндіде еріген тұз бар.'),tool('Буландыру','dry crystal','Су буланып, тұз кристалдары қалды.')));
add('signs','39','Реакция белгілері',sample('Ас содасы','dry chalk',act('Сірке қышқылы','clear gas','Көпіршіктер пайда болды. HCO₃⁻ + H⁺ → CO₂↑ + H₂O')),sample('CuSO₄','aqua',blue));
add('cooling','39–40','Салолдың салқындауы',sample('Балқыған салол','clear 50°C',tool('Салқындату','clear crystal 42°C','Кристалдану кезінде температура шамамен тұрақты.'),tool('Әрі қарай суыту','dry crystal 30°C','Қатқан салолдың температурасы төмендейді.')));
add('boiling','40','Қайнау температурасын салыстыру',sample('Таза су','clear',tool('Қыздыру','clear boil 100°C','Қалыпты атмосфералық қысымда таза су 100 °C-та қайнайды.')),sample('Су','clear',solid('Ас тұзы','clear','Тұз еріді.'),tool('Қыздыру','clear boil >100°C','Бірдей қысымда тұз ерітіндісі жоғарырақ температурада қайнайды.')));
add('candle','65','Шамның жану өнімдері',sample('Балауыз шам','wax fire',tool('Салқын шыны','wax fire dew','Шыныда су тамшылары жиналды.')),sample('Әк суы','clear',lime));
add('combustion','65–66','Күкірттің жануы',...['Ауа','Оттек'].map((n,i)=>sample(n,'dry sulfur',tool('Жануды көрсету','dry sulfur fire bluefire'+(i?' bright':''),i?'Оттекте жалын айқынырақ. S + O₂ → SO₂':'Ауада әлсіз көк жалын көрінеді.'))));
const indicators=(name,i)=>sample(name,'clear',...['Лакмус','Метилоранж','Фенолфталеин'].map((n,j)=>act(n,[['red','purple','blue'],['red','yellow','yellow'],['clear','clear','pink']][j][i],['Қышқыл','Бейтарап','Сілтілік'][i]+' орта. Әр индикаторға жаңа үлгі алынды.','drop')));
add('indicators','75','Индикаторлар · әр жолы жаңа үлгі',...['HCl','NaCl','NaOH'].map(indicators));
add('neutralization','76','Бейтараптану',sample('HCl','clear',act('Лакмус','red','Қышқыл ортада лакмус қызарады.','drop'),act('NaOH','purple','Эквиваленттік нүктеде лакмус күлгін. H⁺ + OH⁻ → H₂O'),act('NaOH','blue','Артық сілті лакмусты көк түске өзгертті.')));
add('zinc','76','Мырыш пен қышқыл',zinc,sample('Бақылау · Zn','dry metal',act('Су','clear metal','Бөлме температурасында көзге көрінетін өзгеріс жоқ.')));
add('hydrogen','76–77','Сутек жинау',...h2());
add('carbonate','77–78','Карбонаттар',chalk,sample('Әк суы','clear',lime));
add('food','118','Қоректік заттар',sample('Картоп','dry potato',act('Йод ерітіндісі','dry starch','Крахмал йодпен қою көк түс береді.','drop')),sample('Нәруыз','clear',act('NaOH','clear','Сілтілік орта түзілді.'),act('CuSO₄','purple','Күлгін түс нәруыздың бар екенін көрсетеді.','drop')));
add('breathing','118','Тыныс алу',sample('Әк суы A','clear',act('Бөлме ауасы','clear','Қысқа уақытта лайлану байқалмайды.','gas')),sample('Әк суы B','clear',act('Дем шығарған ауа','white lime','Көмірқышқыл газы көбірек болғандықтан әк суы тезірек лайланады.','gas')));
list=benchBooks[1];
add('atoms','22','Атом модельдері',...['Көміртек','Оттек'].map((n,i)=>sample(n,'atom',tool(i?'8 электрон':'6 электрон','atom e'+(i?8:6),'Электрондардың қабаттар бойынша таралуы — 2, '+(i?6:4)+'.'))));
add('ratio','41','Тұнба мөлшері · 5 мл KOH, екі ерітінді де 0,5 М',...['1','2,5','3,5'].map((n,i)=>sample('KOH · '+String.fromCharCode(65+i),'clear vol5',act(n+' мл CuSO₄',['clear blueppt thin vol6','clear blueppt thick vol7.5','aqua blueppt thick vol8.5'][i],n+' мл CuSO₄. '+['Cu²⁺ толық жұмсалды, сілті артық.','Cu²⁺ пен OH⁻ мөлшерлерінің қатынасы 1:2.','Тұнба көбеймейді, артық Cu²⁺ ерітіндіні көгілдір етеді.'][i]))));
add('g8-metals','54','Металдар мен сұйылтылған қышқыл',zinc,sample('Темір','dry metal',act('HCl','green slow metal','Fe + 2HCl → FeCl₂ + H₂↑. Сутек баяу бөлінеді.')),sample('Мыс','dry copper',act('HCl','clear copper','Мыс сұйылтылған HCl-дан сутекті ығыстырмайды.')));
add('activity','54','Металдардың белсенділігі',sample('CuSO₄','aqua',solid('Темір','green copper','Темірдің бетіне мыс қонады. Fe + CuSO₄ → FeSO₄ + Cu')),sample('AgNO₃','clear',solid('Мыс','aqua silver','Күміс кристалдары бөлінеді. Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag')));
add('g8-energy','85','Жылу алмасу',sample('Су','clear',solid('KOH','clear ↑°C','Ерігенде жылу бөлінеді. Температура жоғарылайды.')),sample('Лимон қышқылы','clear',solid('NaHCO₃','clear gas ↓°C','Қоспа салқындайды, CO₂ бөлінеді.')));
add('g8-hydrogen','107','Сутек',...h2());
add('g8-oxygen','108','Оттекті анықтау',sample('H₂O₂','clear',solid('MnO₂','clear black gas','Катализатор ыдырауды жылдамдатады. 2H₂O₂ → 2H₂O + O₂↑')),sample('Жиналған O₂','dry',tool('Шоқты тексеру','dry fire splint','Шоқ қайта тұтанады. Оттек жануды қолдайды.')));
add('solubility','146','Заттардың ерігіштігі',...['NaCl','CaCO₃','CaSO₄'].map((n,i)=>sample('Су · '+String.fromCharCode(65+i),'clear',solid(n,i?'clear chalk':'clear',n+' '+['жақсы ериді.','іс жүзінде ерімейді.','аз ериді, қатты қалдық қалады.'][i]))));
add('temperature','146','Температура мен ерігіштік',sample('Су','clear',solid('MgSO₄','clear crystal','Артық тұз түбінде қалды.'),tool('Жылыту','clear','Осы үлгідегі кристалдар еріді.'),tool('Салқындату','clear crystal','Кристалдар қайта түзіледі.')));
add('g8-solutions','146–147','Ерітінді концентрациясы',sample('90 г су','clear',solid('10 г NaCl','clear','ω = 10 / (90 + 10) × 100% = 10%.'),act('100 г су','clear full','Сұйылтылған ерітіндіде ω = 5%.')),sample('0,1 моль NaCl','dry crystal',act('1 л-ге дейін су','clear full','Ерітіндінің соңғы көлемі 1 л. c = 0,1 моль/л.')));
add('g8-oxide','179','Оксидтердің қасиеттері',sample('CaO','dry chalk',act('Су','white ↑°C','CaO + H₂O → Ca(OH)₂. Жылу бөлінеді.'),act('Фенолфталеин','pink','Сілтілік ортада таңқурай түске боялады.','drop')),sample('Әк суы','clear',lime));
add('acids','180','Қышқылдардың қасиеттері',zinc,chalk,sample('CuO','dry black',act('HCl','aqua','CuO + 2HCl → CuCl₂ + H₂O. Қара оксид еріді.')));
add('g8-neutralization','181','Негіздердің қасиеттері',sample('NaOH','clear',act('Фенолфталеин','pink','Сілтілік орта.','drop'),act('HCl','clear','Қышқыл жеткілікті болғанда түс жойылады. NaOH + HCl → NaCl + H₂O')),sample('Әк суы','clear',lime));
add('g8-salts','181–182','Тұздардың қасиеттері',sample('CuCl₂','aqua',blue),sample('FeCl₃','yellow',act('NaOH','clear rust','Қызыл қоңыр тұнба. Fe³⁺ + 3OH⁻ → Fe(OH)₃↓')),sample('NaCl','clear',act('AgNO₃','clear snow','Ақ тұнба. Ag⁺ + Cl⁻ → AgCl↓')));
add('carbon','196','Белсендірілген көмір',sample('Боялған су','blue',solid('Белсенді көмір','gray black','Бояғыш көмір бетіне адсорбцияланады.'),tool('Сүзу','clear','Сүзінді түсі әлсірейді.')),sample('Бақылау','blue',tool('Сүзу','blue','Еріген бояғыш жай сүзгіден өтеді.')));
add('g8-carbonate','197','Көмірқышқыл газы',chalk,sample('Әк суы','clear',lime,act('Артық CO₂','clear','Лай жоғалады. CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂','gas')));
add('g8-hardness','207','Судың кермектігі',...['Кермек су','Қайнатылған су','Дистилденген су'].map((n,i)=>sample(n,'clear',act('Сабын ерітіндісі',['white little','clear foam','clear more'][i],['Сабын кальций және магний иондарымен ерімейтін тұздар түзеді.','Уақытша кермектік азайды. Көбік көбірек.','Көбік мол.'][i]))));
add('g8-mass','','Жабық жүйе · қосымша модель',sample('Бөлек бөліктер','clear',tool('Ішкі бөлікті ашу','clear snow sealed','AgNO₃ пен NaCl ерітінділері араласты. AgCl тұнбаға түсті. Жабық жүйенің массасы өзгермеді.')));

// Textbook references use printed page numbers in the uploaded two-volume editions.
const exp=(id,num,part,page,title,...ss)=>add(id,part+'-бөлім · '+page,'№'+num+' · '+title,...ss);
const pair=(name,init,reagent,result,note,kind)=>sample(name,init,act(reagent,result,note,kind));
const model=(name,code,note)=>sample(name,'mol '+code,tool('Құрастыру','mol '+code+' built',note));
const ions=()=>[pair('Fe²⁺','green','NaOH','clear mint','Fe²⁺ + 2OH⁻ → Fe(OH)₂↓. Жасылдау тұнба ауада біртіндеп қоңырланады.'),pair('Fe³⁺','yellow','NaOH','clear rust','Fe³⁺ + 3OH⁻ → Fe(OH)₃↓'),sample('Cu²⁺','aqua',blue)];
const halides=()=>['Cl⁻','Br⁻','I⁻'].map((x,i)=>pair(x,'clear','AgNO₃',['clear snow','clear cream','clear gold'][i],['AgCl — ақ тұнба.','AgBr — ақшыл сары тұнба.','AgI — сары тұнба.'][i]));
const sulfate=()=>pair('SO₄²⁻','clear','BaCl₂','clear snow','Ba²⁺ + SO₄²⁻ → BaSO₄↓');
const gasRate=()=>[pair('Zn · А','dry metal','5% HCl','clear slow metal','Газ баяуырақ бөлінеді.'),pair('Zn · B','dry metal','10% HCl','clear gas metal','Бірдей температурада және бірдей бет ауданында реакция жылдамырақ.')];
const vinegar=()=>[pair('Mg','dry metal','CH₃COOH','clear gas metal','Магниймен әрекеттескенде сутек бөлінеді.'),pair('Na₂CO₃','clear','CH₃COOH','clear gas','Карбонатпен әрекеттескенде CO₂ бөлінеді.'),pair('NaOH + индикатор','pink','CH₃COOH','clear','Сілті бейтараптанғанда фенолфталеин түссізденеді.')];
const n2=model('N₂','nitrogen','Екі азот атомын үштік байланыс ұстап тұр.');
const ammonia=model('NH₃','ammonia','Үш N–H байланысы үшбұрышты пирамида түзеді.');
const baseTest=pair('NH₄⁺','clear','NaOH','clear litmus','Сілті әсерінен бөлінетін аммиак ылғал қызыл лакмусты көгертеді.');
const starch=pair('Крахмал','white','Йод','navy','Крахмал мен йод кешені қою көк түске боялады.','drop');
const protein=pair('Нәруыз','clear','Қыздыру','white snow','Нәруыздың кеңістіктік құрылымы бұзылып, ұйынды пайда болды.','tool');
const flow=pair('CuSO₄','aqua rods','Токты қосу','aqua plated rods','Катодта Cu²⁺ + 2e⁻ → Cu. Мыс анодтан ерітіндіге өтеді.','tool');
const titrate=sample('NaOH + фенолфталеин','pink',act('HCl · 1 үлес','pink','Сілті әлі артық.'),act('HCl · 1 үлес','clear','Индикатор түссізденді. Осы модельде қышқыл мен сілтінің зат мөлшері теңесті.'));
list=benchBooks[2];
exp('g9-ph',1,1,41,'Ерітінділердің pH мәні',...['HCl','Су','NaOH'].map((x,i)=>pair(x,'clear','Әмбебап индикатор',['red','emerald','purple'][i],['Қышқыл орта, pH < 7.','25 °C-та бейтарап орта, pH = 7.','Сілтілік орта, pH > 7.'][i],'drop')));
exp('g9-hydrolysis',2,1,42,'Тұздар гидролизі',...['AlCl₃','KCl','Na₂CO₃'].map((x,i)=>pair(x,'clear','Индикатор',['orange','emerald','blue'][i],['Al³⁺ гидролизі ортаны қышқыл етеді.','Бейтарапқа жуық орта.','CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻. Сілтілік орта.'][i],'drop')));
exp('g9-flame',3,1,53,'Жалын түстері',...['Li⁺','Na⁺','K⁺'].map((x,i)=>pair(x,'dry wire','Спектрді бақылау','dry wire flame '+['red','yellow','purple'][i],['Кармин қызыл','Ашық сары','Боз күлгін'][i]+' жалын.','tool')));
exp('g9-cations',4,1,53,'Катиондарды тану',...ions());
exp('g9-halides',5,1,54,'Аниондарды тану · галогенидтер',...halides());
exp('g9-rate',6,1,62,'Концентрация мен жылдамдық',...gasRate());
exp('g9-equilibrium',7,1,68,'Тепе-теңдіктің ығысуы',pair('NH₃ ерітіндісі + фенолфталеин','pink','NH₄Cl','clear','NH₄⁺ көбейгенде NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ тепе-теңдігі солға ығысады.','solid'));
exp('g9-calcium',8,1,116,'Кальцийдің қасиеттері',pair('Ca · A','dry metal','Су + фенолфталеин','pink gas','Ca(OH)₂ түзіледі, сутек бөлінеді.'),pair('Ca · B','dry metal','HCl','clear gas','Ca + 2HCl → CaCl₂ + H₂↑'));
exp('g9-aluminium',9,1,116,'Алюминий мен қышқыл және сілті',...['HCl','NaOH'].map((x,i)=>pair('Al · '+(i?'B':'A'),'dry metal',x,'clear gas metal','Оксид қабаты еріген соң сутек бөлінеді. '+(i?'Ерітіндіде алюминат түзіледі.':'Ерітіндіде алюминий хлориді түзіледі.'))));
exp('g9-hcl',10,2,66,'Тұз қышқылы',zinc,pair('MgO','dry chalk','HCl','clear','MgO + 2HCl → MgCl₂ + H₂O'));
exp('g9-n2',11,2,66,'Азот молекуласы',n2);
exp('g9-nh3',12,2,66,'Аммиак молекуласы',ammonia);
exp('g9-nitric',13,2,66,'Азот қышқылы',pair('NaOH + фенолфталеин','pink','HNO₃','clear','HNO₃ + NaOH → NaNO₃ + H₂O. Индикатор түссізденді.'));
exp('g9-bone',14,2,84,'Кальций тұздары',pair('Жұмыртқа қабығы','dry chalk','Сірке қышқылы','clear gas chalk','Қабықтағы кальций карбонатынан CO₂ бөлінеді.'));
exp('g9-carbon',15,2,84,'Тағамдағы көміртек',pair('Глюкоза','dry crystal','Қыздыру моделі','dry black','Глюкоза термиялық ыдырағанда көмірленген қалдық қалады.','tool'));
exp('g9-acetic',16,2,168,'Сірке қышқылы',...vinegar());
exp('g9-protein',17,2,169,'Денатурация',protein);
add('g9-precipitate','1-бөлім · 42','ПЖ 1 · Ион алмасу · үлгі',...ions().slice(1));
add('g9-qualitative','1-бөлім · 55','ПЖ 2 · Сапалық талдау · үлгі',ions()[2],halides()[0],sulfate());
add('g9-conductivity','','Электрөткізгіштік',...['NaCl ерітіндісі','Қант ерітіндісі'].map((x,i)=>pair(x,'clear rods','Тізбекті тұйықтау',i?'clear rods off':'clear rods on',i?'Қант иондарға ыдырамайды.':'Қозғалмалы иондар ток өткізеді.','tool')));
add('g9-sulfate','1-бөлім · 54','Сульфат ионы',sulfate());
add('g9-ammonium','2-бөлім · 68','ПЖ 6 · Аммиак және аммоний ионы · үлгі',baseTest,pair('Су + индикатор','clear','NH₃ виртуалды моделі','blue','NH₃ + H₂O ⇌ NH₄⁺ + OH⁻. Ерітіндіде сілтілік орта түзіледі.','tool'));
const catalysis=()=>[pair('H₂O₂ · A','clear','MnO₂','clear black gas','Оттек қарқынды бөлінеді.','solid'),pair('H₂O₂ · B','clear','Бақылау','clear','Катализаторсыз ыдырау баяу жүреді.','tool')];
add('g9-catalyst','1-бөлім · 62','ПЖ 3 · Катализатор әсері · үлгі',...catalysis());
const iron=pair('CuSO₄','aqua','Fe','green copper','Fe + CuSO₄ → FeSO₄ + Cu. Қызғылт мыс бөлінді.','solid');
add('g9-redox','1-бөлім · 117','ПЖ 4 · Металдар · эксперименттік есеп үлгісі',iron,pair('CuSO₄','aqua','Zn','clear copper','Zn + CuSO₄ → ZnSO₄ + Cu. Мыс бөлінеді.','solid'),pair('FeSO₄','green','Cu','green metal','Мыс темірді оның тұзынан ығыстырмайды.','solid'));
add('g9-sulfuric','2-бөлім · 67','ПЖ 5 · Сұйылтылған күкірт қышқылы · үлгі',pair('MgO','dry chalk','H₂SO₄','clear','MgO + H₂SO₄ → MgSO₄ + H₂O.'),pair('NaOH + фенолфталеин','pink','H₂SO₄','clear','2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O. Бейтараптану моделі.'),sulfate());
const gel=pair('Na₂SiO₃','clear','HCl','white lime','Гидратталған кремний диоксидінің гелі түзіледі.');
add('g9-silicate','','Силикаттар',gel);
list=benchBooks[3];
exp('g10-bonds',1,1,86,'Ковалентті байланыс',n2,model('O₂','oxygen','Оттек молекуласында қос байланыс бар.'),model('Алмаз','diamond','Тор фрагментінде орталық көміртек төрт көрші атоммен байланысқан.'));
exp('g10-catalyst',2,1,157,'Пероксидтің ыдырауы · салыстыру',pair('H₂O₂','clear','CuSO₄','aqua gas','Мыс иондары пероксидтің ыдырауын катализдей алады.'),catalysis()[1]);
exp('g10-equilibrium',3,1,170,'Динамикалық тепе-теңдік',...['FeCl₃','KSCN'].map((x,i)=>pair('FeSCN²⁺ · '+(i?'B':'A'),'orange',x,'red','Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺. Қызыл түс қоюланады.')));
exp('g10-chromatography',4,2,12,'Қағаз хроматографиясы',sample('Сия','paper',tool('Еріткішті көтеру','paper bands','Компоненттер әртүрлі жылдамдықпен қозғалып, жеке дақтарға бөлінді.')));
exp('g10-halogens',5,2,25,'Галогенид иондары',...halides());
exp('g10-alkaline',6,2,37,'ІІА топ элементтері',pair('Ca','dry metal','Су','white gas','Кальций сумен әрекеттесіп, сутек бөледі.'),pair('Mg','dry metal','Су','clear metal','Салқын суда магнийдің реакциясы өте баяу.'));
exp('g10-organic',7,2,79,'Көмірсутек модельдері',model('Метан','methane','CH₄ пішіні тетраэдрлік.'),model('Этен','ethene','C₂H₄ молекуласы жазық. Екі көміртек арасында қос байланыс бар.'));
exp('g10-unsaturated',8,2,139,'Қанықпаған байланыс',pair('Бром суы','orange','Этен','clear','Қос байланысқа бром қосылады, ерітінді түссізденеді.','gas'));
exp('g10-alcohol',9,2,165,'Спирттерді салыстыру',pair('Cu(OH)₂ · A','clear blueppt','Глицерин','blue','Көпатомды спиртпен қанық көк кешен түзілді.'),pair('Cu(OH)₂ · B','clear blueppt','Этанол','clear blueppt','Тұнба ерімейді.'));
add('g10-calorimetry','1-бөлім · 117','Бейтараптану жылуы',pair('HCl','clear','NaOH','clear ↑°C','H⁺ + OH⁻ → H₂O. Жылу бөлінді.'));
add('g10-kinetics','1-бөлім · 157','Жылдамдықты салыстыру',...gasRate());
add('g10-metals','1-бөлім · 205','Металдардың белсенділігі',iron,pair('FeSO₄','green','Cu','green copper','Мыс темірді ығыстырмайды.','solid'));
add('g10-gas','','Сутек бөлінуі',zinc);
add('g10-dissolution','','Еру жылуы',pair('Су','clear','KOH','clear ↑°C','Ерігенде жылу бөлінді.','solid'));
add('g10-titration','','Перманганатпен титрлеу',sample('Қышқыл ортадағы Fe²⁺','green',act('KMnO₄','clear','Перманганат түссізденеді.','drop'),act('KMnO₄','blush','Әлсіз қызғылт түс сақталады. Титрлеудің соңғы нүктесі.','drop')));
add('g10-electrolysis','','Электролиз',flow);
add('g10-galvanic','','Гальваникалық жұп',pair('Zn және Cu · электролит','clear rods','Тұйықтау','clear rods on','Мырыш тотығады, электрондар сыртқы тізбекпен мысқа өтеді.','tool'));
add('g10-softening','','Кермек суды жұмсарту',pair('CaCl₂','clear','Na₂CO₃','clear snow','Ca²⁺ + CO₃²⁻ → CaCO₃↓'));
list=benchBooks[4];
exp('g11-aromatic',1,1,17,'Ароматты сақина',model('Бензол','benzene','C₆H₆ · алты көміртек бір жазықтықта.'),model('Толуол','toluene','Бір сутек орнына метил тобы жалғанған.'));
exp('g11-carboxyl',2,1,56,'Карбон қышқылдары',...vinegar());
exp('g11-ester',3,1,57,'Эфир түзілуі',pair('Қышқыл мен спирт','clear','Реакция моделі','clear layer','Изоамил ацетаты суда нашар ериді. Сумен араластырғанда органикалық қабат жоғарыда бөлінеді.','tool'));
exp('g11-amines',4,1,69,'Аммиак және аминдер',ammonia,model('Метиламин','amine','CH₃NH₂ · азотқа бір метил тобы жалғанған.'));
exp('g11-amino',5,1,69,'Аминқышқылдарының құрылысы',model('Глицин','gly','α-көміртекте екі бірдей сутек бар.'),model('Аланин','ala','α-көміртекке төрт түрлі топ жалғанады. Бұл хиралдық орталық.'));
exp('g11-amph',6,1,69,'Аминқышқылдарының ортасы',...['Глицин','Глутамин қышқылы'].map((x,i)=>pair(x,'clear','Әмбебап индикатор',i?'orange':'limegreen',i?'Қосымша карбоксил тобы қышқылдық қасиетті арттырады.':'Глицин ерітіндісінің ортасы әлсіз қышқылға жақын.','drop')));
exp('g11-glucose',7,1,112,'Көмірсулар',starch,pair('Глюкоза + Cu(OH)₂','blue','Жылыту','clear brick','Cu₂O кірпіш қызыл тұнбаға түседі.','tool'));
exp('g11-dna',8,1,113,'ДНҚ қос шиыршығы',model('ДНҚ · сұлба','dna','Қос тізбектің арасында A–T және G–C жұптары орналасады.'));
exp('g11-polymer',9,1,133,'Полимерлену',model('Тізбек сұлбасы','poly','Мономерлер ковалентті байланыстар арқылы ортақ тізбекке бірігеді. Әр шар бір буынды көрсетеді.'));
exp('g11-tin',10,1,175,'Қалайы және қорғасын тұздары',pair('SnCl₂','clear','Zn','clear silver','Zn + Sn²⁺ → Zn²⁺ + Sn.','solid'),pair('Pb²⁺','clear','SO₄²⁻','clear snow','PbSO₄ ақ тұнбасы. Тек виртуалды модель.'));
exp('g11-ions',11,2,43,'Сапалық реакциялар',baseTest,sulfate());
exp('g11-plating',12,2,103,'Мыспен қаптау',flow);
exp('g11-complex',13,2,115,'Кешенді иондар',sample('CuSO₄','aqua',act('NH₃ ерітіндісі','clear blueppt','Аз мөлшерде көгілдір тұнба түзіледі.'),act('Артық NH₃','navy','Тұнба еріп, қанық көк аммин кешені түзіледі.')));
add('g11-protein','1-бөлім · 113','Нәруыз реакциялары',protein,pair('Нәруыз + NaOH','clear','CuSO₄','purple','Биурет реакциясы күлгін түс береді.','drop'));
add('g11-titration','2-бөлім · 68','Күшті негізді титрлеу',titrate);
add('g11-ph','2-бөлім · 56','Сұйылту және pH',pair('HCl · pH 2','red','10 есе сұйылту','orange full','Идеалданған модельде pH ≈ 3.','tool'),pair('NaOH · pH 12','purple','10 есе сұйылту','blue full','25 °C-та pH ≈ 11.','tool'));
add('g11-buffer','2-бөлім · 57','Буфердің әсері',pair('Су + индикатор','emerald','Аз мөлшерде HCl','orange','Судың pH мәні күрт төмендейді.','drop'),pair('Буфер + индикатор','emerald','Аз мөлшерде HCl','emerald','Буфер ерітіндісінің pH мәні аз өзгереді.','drop'));
add('g11-silicate','','Силикаттар',gel);

const colors={clear:'#caeffa',white:'#fcffff',aqua:'#60c9f9',red:'#ff344d',pink:'#f40a90',purple:'#9747dc',green:'#a2dbac',yellow:'#ffca19',blue:'#295de3',gray:'#75818e'};
function paint(canvas,view,action,t,count){
 const c=canvas.getContext('2d'),has=k=>view.split(' ').includes(k),cl=x=>Math.min(1,Math.max(0,x)),tau=2*Math.PI;
 c.setTransform(2.4,0,0,2.4,0,0);c.clearRect(0,0,200,250);
 function oval(x,y,w,h,f,b){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=1.6;c.stroke()}}
 function box(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function line(x,y,X,Y,f,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
 function grad(x,w,...cs){let g=c.createLinearGradient(x,0,x+w,0);cs.forEach((f,i)=>g.addColorStop(i/(cs.length-1),f));return g}
 const a=action&&action.kind==='pour',p=cl((t-.2)/.34);
 let surface=209;
 const glass=grad(40,120,'#5597c485','#ffffffab','#ffffff20','#ffffff15','#ffffff9e','#447db584');
 oval(105,231,75,10,'#13435c29');
 if(has('atom')){
 for(let i=0;i<2;i++){let r=39+37*i;oval(100,133,r,r,null,'#5576b0');let n=has('e8')||has('e6')?i?has('e8')?6:4:2:0;for(let j=0;j<n;j++)oval(100+r*Math.sin(tau*j/n),133+r*Math.cos(tau*j/n),7,7,'#1281ed','#fff')}
 oval(100,133,21,21,'#fa5577');return}
 if(has('goggles')){box(18,130,164,13,'#203e68',6);for(let x of [62,138]){oval(x,147,37,32,glass,'#2463ab');line(x-20,143,x-8,128,'white',6)}}
 else if(has('tube')){box(80,64,40,160,glass,18);oval(100,70,21,6,glass,'#3984ac');if(has('ok'))box(75,94,110,16,'#af6b30',6)}
 else if(!has('wax')){
 const ml=Number(view.match(/vol([0-9.]+)/)?.[1]);
 let y=ml?218-ml*11:has('dry')?218:has('full')?119:has('low')?192:163-9*Math.min(3,count);

 if(a&&t>=.21)y+=(ml?(ml-5)*11:action.prev.includes('dry')?218-y:9)*(1-p);
 surface=y;
 const color=colors[view.split(' ')[0]]||colors.clear;
 box(40,99,120,129,glass,13);oval(100,217,60,12,glass,'#669bc5');
 if(y<218){
 let water=grad(42,116,color+'ce',color+'88',color+'bb',color+'fa');
 box(42,y,116,220-y,water,3);oval(100,218,58,10,water);
 oval(100,y,58,8,color+'ac','#ffffffde');
 if(a&&p>0&&p<1)oval(98,y,12+20*((p*6)%1),4,null,'#ffffffbe');
 }
 let ppt=has('blueppt')?'#18aeff':has('rust')?'#ae4721':has('snow')||has('lime')?'#fff':null;
 if(ppt){let settle=cl((t-.38)*1.7),h=has('thin')?9:has('thick')?23:15;
 c.globalAlpha=.7*settle;box(43,218-h,114,h,ppt);oval(100,218,57,9,ppt);oval(100,218-h,57,7,ppt);
 for(let i=0;i<210;i++){c.globalAlpha=.12+.42*settle;let u=(i*59%101)/101;
 oval(48+(i*47%105)+4*Math.sin(i+t*12),y+((214-y)*u)*(1-settle)+settle*(219-y-h*u),3+(i%3),3,ppt)}c.globalAlpha=1}
 const grains={metal:'#828e96',black:'#273041',copper:'#c5683d',silver:'#dddddf',sulfur:'#ffc42b',crystal:'#fff',chalk:'#faf9ef',sand:'#ba8549',mix:'#ffc42b',split:'#ffc42b'};
 for(let k in grains)if(has(k))for(let i=0;i<62;i++){
 let z=(k==='mix'||k==='split')&&i%2,m=z&&k==='split';
 box(51+(i*43%92),m?110+12*Math.sin(i):211+8*Math.sin(i),6,6,z?'#485365':grains[k],1)}
 if(has('split')||has('magnet')){box(60,81,80,18,'#ed364f');box(100,81,40,18,'#2675dd')}
 if(has('potato')||has('starch'))oval(100,207,44,18,has('starch')?'#191c63':'#ffe39a','#b58354');
 if(action?.name==='Буландыру'||has('gas')||has('slow')||has('boil')||action?.kind==='gas'&&t<.85){
 for(let i=0;i<(has('slow')?6:32);i++){let f=(i*.327+t*(2+i%4))%1,r=1+f*3;oval(53+(i*37%94)+4*Math.sin(i+t*24),213-(208-y)*f,r,r,'#ffffff54','#fff')}
 if(has('boil')||action?.name==='Буландыру')for(let i=0;i<48;i++){let f=(i*.23+t*2)%1;c.globalAlpha=(1-f)*.19;oval(66+i%7*10+11*Math.sin(f*7+i),111-f*97,8+f*12,10+f*10,'#fff')}c.globalAlpha=1}
 if(has('foam')||has('more')||has('little'))for(let i=0;i<(has('more')?130:has('foam')?65:11);i++)oval(49+i*39%103,y-4-Math.floor(i/18)*6+4*Math.sin(i),5,5,'#ffffffb0','#fff');
 for(let i=0;i<6;i++)line(153,119+i*16,141-i%2*9,119+i*16,'#ffffffca');
 box(49,108,5,99,'#ffffff94',3);oval(100,99,62,10,glass,'#417ca3');oval(100,97,63,10,null,'white');
 if(has('sealed'))box(36,89,128,15,'#184979',6);
 if(view.includes('°C')){box(66,53,68,31,'#123657',9);c.fillStyle='white';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText(view.split(' ').pop(),100,74)}
 }
 if(has('ok')){c.fillStyle='#00875e';c.font='bold 30px sans-serif';c.fillText('✓',145,62)}
 if(has('wax')){box(80,136,40,93,'#fff8d0',6);line(100,136,100,123,'#473d30',4)}
 if(has('splint'))line(118,136,168,20,'#a77846',7);
 if(has('fire')){let y=has('wax')?126:has('splint')?142:211,h=(has('bright')?72:has('bluefire')?28:59)+4*Math.sin(39*t);
 for(let i=0;i<2;i++){c.beginPath();c.moveTo(100,y-h);c.bezierCurveTo(90,y-h/2,70,y,100,y);c.bezierCurveTo(125,y,106,y-h/2,100,y-h);c.fillStyle=has('bluefire')?i?'#80ffff':'#2960ff':i?'#fff78b':'#ff8420';c.fill();h*=.6}}
 if(has('dew')){box(41,23,118,95,glass,12);for(let i=0;i<21;i++)oval(50+(i*47%101),40+(i*17%67),3,5,'#9ddbf8','#fff')}
 if(!action||t>.58)return;
 let f=cl((t-.1)/.36),ink=action.name.includes('CuSO')?'#1bb8ef':action.name.includes('Йод')?'#a85106':'#74cdf9';
 if(a||action.kind==='solid'||action.kind==='drop'){
 c.save();c.translate(95,62);c.rotate((.25+.96*Math.min(1,t*8,Math.max(0,(.58-t)*7))));
 if(action.kind==='drop'){line(0,0,0,64,'#507ba7',8);box(-9,43,18,30,'#253864',8)}
 else{box(0,0,49,70,grad(0,49,'#5193b9aa','#fff','#78b4d5aa'),6);c.beginPath();c.rect(2,2,45,66);c.clip();c.rotate(-(.25+.96*Math.min(1,t*8,Math.max(0,(.58-t)*7))));box(-80,4+53*f,180,90,a?ink:'#eee',2)}
 c.restore();
 if(t>.12&&t<.51){const end=surface;
 if(a){let start=62+cl((t-.45)/.06)*(end-62),bottom=62+cl((t-.12)/.08)*(end-62);line(95,start,99,bottom,ink,7);line(94,start,98,bottom,'#ffffffbf',1.8)}
 else for(let i=0;i<(action.kind==='drop'?1:14);i++)oval(96+Math.sin(i)*8,64+(end-64)*((t*6+i*.34)%1)**2,3,4,action.kind==='drop'?ink:'#fff')}
 }
}

// Software 3D renderer. World Y points up. Draw curved walls as two shells around the contents.
Object.assign(colors,{orange:'#ff8727',navy:'#1537a6',emerald:'#00b977',blush:'#ffa6c8',limegreen:'#acd640'});
function volume(canvas,view,action,t,count,camera){
 const has=x=>view.split(' ').includes(x);
 if(['atom','goggles','tube','wax','fire','mix','split','magnet','potato','starch'].some(has))return paint(canvas,view,action,t,count);
 const c=canvas.getContext('2d'),{sin,cos,PI}=Math,turn=2*PI,cl=x=>Math.max(0,Math.min(x,1));
 c.setTransform(canvas.width/240,0,0,canvas.height/300,0,0);c.clearRect(0,0,240,300);
 let yaw=camera.yaw,tilt=camera.tilt,zoom=camera.zoom;
 const ease=u=>cl(u)**2*(3-2*cl(u)),molecule=has('mol');
 if(molecule&&action)yaw+=turn*ease(t);
 function project([x,y,z]){
 const X=x*cos(yaw)+z*sin(yaw),Z=z*cos(yaw)-x*sin(yaw),Y=y-(molecule?0:100),depth=Y*sin(tilt)+Z*cos(tilt),k=zoom*620/(680-depth);
 return [120+X*k,(molecule?145:162)-(Y*cos(tilt)-Z*sin(tilt))*k,k,depth]}
 function path(ps,fill,edge,w=1){c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
 function gradient(x,X,stops){let g=c.createLinearGradient(x,0,X,0);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
 function disk(x,y,r,f,b){c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=f;c.fill();if(b){c.strokeStyle=b;c.lineWidth=.9;c.stroke()}}
 function sphere(p,r,f,glass=false){
 let [x,y,k]=project(p);r*=k;
 const g=c.createRadialGradient(x-.34*r,y-.39*r,.04*r,x,y,r);
 g.addColorStop(0,'white');g.addColorStop(.29,glass?'#ffffff25':f);g.addColorStop(.8,glass?'#328ab72b':f);g.addColorStop(1,glass?'#ffffffd9':'#11213f');
 disk(x,y,r,g,glass?'#ffffffcf':'#12284650')}
 function rod(p,q,w,f){let a=project(p),b=project(q);c.lineCap='round';path([a,b],null,f,w*a[2]);path([[a[0]-w*.15,a[1]-w*.15],[b[0]-w*.15,b[1]-w*.15]],null,'#ffffff63',w*.22)}
 const world=(a,y,r=61)=>[r*cos(a),y,r*sin(a)];
 const ring=(y,r=61,from=0,len=turn)=>Array.from({length:49},(_,j)=>project(world(yaw+from+len*j/48,y,r)));
 const shell=(lo,hi,r,f,front=true)=>path([...ring(lo,r,front?0:PI,PI),...ring(hi,r,front?0:PI,PI).reverse()],f);
 const shadow=c.createRadialGradient(127,253,3,127,253,99);shadow.addColorStop(0,'#04264785');shadow.addColorStop(1,'#24527d00');
 c.save();c.translate(0,193);c.scale(1,.24);c.fillStyle=shadow;c.fillRect(0,145,240,225);c.restore();
 if(molecule){
 const key=view.split(' ')[1],nodes=[],edges=[],shade={C:'#344359',H:'#ebf4ff',O:'#ef3548',N:'#2676ea',A:'#f8b32d',T:'#12cda0',G:'#f55187',B:'#847aff'};
 const atom=(el,x,y,z,parent=-1,n=1)=>{if(parent>=0)edges.push([parent,nodes.length,n]);nodes.push({el,p:[x,y,z]});return nodes.length-1};
 const tetra=[[1,1,1],[-1,-1,1],[1,-1,-1],[-1,1,-1]];
 if(key==='dna'){for(let i=0;i<16;i++){
 let a=i*.59;for(let j=0;j<2;j++)atom(['A','T','G','B'][2*(i%2)+j],(j?-1:1)*49*cos(a),i*13-98,(j?-1:1)*49*sin(a),2*i+j-2);
 edges.push([i*2,i*2+1,1])}}
 else if(key==='poly'){for(let i=0;i<9;i++)atom(i%2?'T':'B',i*24-96,20*sin(i*1.8),24*cos(i*1.8),i-1)}
 else if(['nitrogen','oxygen','ethene'].includes(key)){
 let e=key==='ethene'?'C':key==='oxygen'?'O':'N';
 atom(e,-30,0,0);atom(e,30,0,0,0,e==='N'?3:2);
 if(e==='C')for(let d of [-1,1])for(let h of [-1,1])atom('H',d*56,h*45,0,d===1?1:0)}
 else if(['benzene','toluene'].includes(key)){
 let scale=key==='benzene'?1:.83;
 for(let i=0;i<6;i++){let a=i*PI/3;atom('C',scale*58*cos(a)-9,scale*58*sin(a),0,i-1,i%2?2:1)}
 edges.push([5,0,1]);for(let i=0;i<6;i++){let a=i*PI/3;atom(!i&&key==='toluene'?'C':'H',scale*101*cos(a)-9,scale*101*sin(a),0,i)}
 if(key==='toluene')for(let j=0;j<3;j++)atom('H',89,32*cos(turn*j/3),32*sin(turn*j/3),6)}
 else if(['ammonia','amine'].includes(key)){
 atom('N',0,19,0);for(let j=0;j<3;j++){let a=j*turn/3;atom(!j&&key==='amine'?'C':'H',56*cos(a),-6,56*sin(a),0)}
 if(key==='amine'){atom('H',88,19,0,1);atom('H',58,-29,33,1);atom('H',58,-29,-33,1)}}
 else if(['ala','gly'].includes(key)){
 atom('C',0,0,0);atom('N',-50,25,0,0);atom('H',-77,6,19,1);atom('H',-55,55,-12,1);atom('C',50,25,0,0);atom('O',56,70,0,4,2);atom('O',88,0,0,4);atom('H',87,-32,0,6);atom('H',0,-32,-39,0);
 atom(key==='ala'?'C':'H',0,-32,39,0);if(key==='ala'){atom('H',0,-14,78,9);atom('H',33,-56,36,9);atom('H',-33,-56,36,9)}}
 else{atom('C',0,0,0);tetra.forEach(d=>atom(key==='diamond'?'C':'H',...d.map(n=>n*39),0))}
 const phase=has('built')?action?ease((t-.12)/.67):1:0;
 nodes.forEach((o,i)=>{o.p=o.p.map((v,j)=>v*phase+(1-phase)*[Math.cos(i*2.4)*88,Math.sin(i*2.4)*89,32*cos(i*1.2)][j])});
 const queue=[];
 for(let [a,b,n] of edges){let P=nodes[a].p,Q=nodes[b].p;if(phase<.5)continue;
 for(let j=0;j<n;j++){let off=(j-(n-1)*.5)*9,dx=Q[0]-P[0],dy=Q[1]-P[1],len=Math.hypot(dx,dy)||1;
 let shift=([x,y,z])=>[x+dy*off/len,y-dx*off/len,z];queue.push([(project(P)[3]+project(Q)[3])/2-3,()=>rod(shift(P),shift(Q),n>1?5:7,'#7e96b0')])}}
 nodes.forEach(({el,p})=>queue.push([project(p)[3]+10,()=>sphere(p,key==='dna'?7:el==='H'?11:18,shade[el])]));
 queue.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]());return}
 const fluid=colors[view.split(' ')[0]]||colors.clear;
 const ml=Number(view.match(/vol([0-9.]+)/)?.[1]);
 const level=(str,k)=>str.includes('dry')?5:str.includes('full')?122:str.includes('low')?32:str.includes('paper')?22:str.includes('vol')?Number(str.match(/vol([0-9.]+)/)[1])*12:67+Math.min(k,3)*11;
 const pouring=action?.kind==='pour',progress=cl((t-.2)/.39);
 let height=level(view,count);
 if(pouring&&t>=.21)height=level(action.prev,count-1)*(1-progress)+height*progress;
 if(action?.name==='Буландыру')height=5+65*(1-ease(t/.8));
 const glass=gradient(47,193,['#4e82a870','#ffffff98','#bde6f221','#ffffff06','#ffffff22','#ffffff66','#24548578']);
 shell(0,146,64,glass,false);path(ring(0,64),'#84bfd346','#618cb9',2);path(ring(4,61),'#b1dcf57a','#ffffffc0',2);
 if(height>5){
 let g=gradient(52,186,[fluid+'eb',fluid+'80',fluid+'c7',fluid+'fa']);
 shell(5,height,60,g,false);shell(5,height,60,g);path(ring(height,60),fluid+'bd','#ffffffd4',1.5);
 path(ring(height-2,60,0,PI),null,fluid,2);
 if(has('layer')){shell(height,height+24,60,'#ffdf7ea6');path(ring(height+24,60),'#fff4a8ce','#fff')}
 if(pouring&&progress>0&&progress<1)path(ring(height+1,8+43*(progress*4%1)),null,'#ffffffce',1.8);
 }
 const ppt={snow:'#ffffff',lime:'#f7fbff',mint:'#75bd95',rust:'#aa502d',blueppt:'#219bff',gold:'#ffe045',cream:'#fff3bf',brick:'#cf4922'};
 const deposit=ppt[Object.keys(ppt).find(has)];
 if(deposit){
 const u=action&&!action.prev.includes(Object.keys(ppt).find(has))?ease((t-.33)/.64):1;
 const h=(has('thin')?8:has('thick')?21:15)*u;
 shell(5,5+h,59,deposit);path(ring(5+h,59),deposit);
 for(let i=0;i<150;i++){let a=i*2.4,r=Math.sqrt(i/150)*55,dy=(sin(i*17)+1)*.47;
 let [x,y,k]=project(world(a+t*(1-u),7+h+(1-u)*(height-h-10)*dy,r));disk(x,y,k*(2+2*dy),deposit+'99')}
 }
 let solids={metal:'#83909a',chalk:'#f5f6ea',copper:'#d5723a',silver:'#d7e0e6',black:'#263444',crystal:'#fafafa',sand:'#ba8443'};
 for(let key in solids)if(has(key))for(let i=0;i<41;i++)sphere(world(2.4*i,10+4*sin(i),Math.sqrt(i/41)*48),4+i%4,solids[key]);
 if(has('gas')||has('slow')||has('boil')||action?.kind==='gas'&&t<.85){
 for(let i=0;i<(has('slow')?6:29);i++){let u=(i*.618+t*(i%3+2))%1;sphere(world(i*2.4+.09*sin(t*28+i),10+u*(height-11),13+i%32),1.7+u*3,'#ffffff',true)}}
 if(has('boil')||action?.name==='Буландыру')for(let i=0;i<65;i++){
 let u=(i*.413+t*1.9)%1,[x,y]=project(world(i+u,132+u*112,20+12*sin(i+u*8)));c.globalAlpha=.12*(1-u);disk(x,y,9+u*14,'white')}c.globalAlpha=1;
 if(has('foam')||has('more')||has('little'))for(let i=0;i<(has('more')?150:has('foam')?74:12);i++)sphere(world(i*2.4,height+Math.floor(i/33)*8,Math.sqrt(i%33/33)*54),6,'#fff',true);
 if(has('rods')){
 for(let s of [-1,1])rod([s*32,30,0],[s*32,176,0],12,s===1&&has('plated')?'#de7848':'#5b6778');
 path([project([-32,176,0]),project([-32,198,0]),project([32,198,0]),project([32,176,0])],null,'#194168',3);sphere([0,198,0],14,has('on')?'#ffce08':'#9aaabb')}
 if(has('litmus'))rod([-30,162,0],[30,162,0],12,'#2367ec');
 if(has('paper')){
 let v=has('bands')?(action?ease((t-.15)/.76):1):0;
 path([[-26,14,0],[26,14,0],[26,192,0],[-26,192,0]].map(project),'#fffcf2','#cebfa3');
 for(let i=0;i<3;i++)sphere([0,39+v*(34+41*i),1],7,v?['#e74392','#137cef','#ffaf20'][i]:'#202051')}
 if(has('wire')){rod([-46,40,0],[15,43,0],4,'#6e7885');if(has('flame')){let [x,y]=project([11,45,0]);for(let i=1;i<27;i++)disk(x+3*sin(t*33+i*.1),y-i*3,18-i*.62,colors[view.split(' ').at(-1)]+'50')}}
 shell(0,146,64,glass);path(ring(147,66),null,'#4979a8',3.8);path(ring(148,66),null,'#fff',2.4);
 for(let a of [0,PI])path([project(world(yaw+a,0,64)),project(world(yaw+a,145,64))],null,'#427c9aac',1.5);
 for(let j=0;j<11;j++){let a=1.05-yaw;if(sin(a)>0)path(ring(20+j*11,64,a,j%2?.14:.29),null,'#386687b0',1.3)}
 for(let a of [2.47,.48])path([project(world(yaw+a,16,64)),project(world(yaw+a,136,64))],null,'#ffffffa8',a>1?5:2);
 const tip=project(world(.35,149,73));path([project(world(.17,148,65)),tip,project(world(.53,148,65))],'#ffffffb3','#507dab',1.5);
 if(has('sealed'))path(ring(148,66),'#253d65');
 if(view.includes('°C')){c.fillStyle='#123562';c.font='bold 17px system-ui';c.textAlign='center';c.fillText(view.split(' ').pop(),120,39)}
 if(action&&t<.62&&['pour','solid','drop'].includes(action.kind)){
 let ink=action.name.includes('CuSO')?'#36a9e8':action.name.includes('Йод')?'#965828':'#78c8eb',u=ease(t/.13)*(1-ease((t-.48)/.14));
 const lip=project([0,185,0]),end=project([0,height,0]);
 if(t>.13&&t<.58){
 let top=ease((t-.49)/.09),bottom=ease((t-.13)/.08);
 if(pouring){let y=lip[1]+top*(end[1]-lip[1]),Y=lip[1]+bottom*(end[1]-lip[1]);path([[lip[0],y],[end[0],Y]],null,ink,7);path([[lip[0]-2,y],[end[0]-2,Y]],null,'#ffffffbf',2)}
 else for(let i=0;i<(action.kind==='drop'?1:14);i++)sphere([sin(i)*7,185-(185-height)*((t*6+i*.43)%1)**2,0],3.8,action.kind==='drop'?ink:'#fff')}
 c.save();c.translate(...lip.slice(0,2));c.rotate(.5+u*.73);
 if(action.kind==='drop'){path([[0,0],[0,60]],null,'#214473',7);path([[0,41],[0,61]],null,'#437ee5',17)}
 else{c.beginPath();c.roundRect(0,0,43,65,6);c.fillStyle=gradient(0,43,['#75b9de','#f0fbff','#a9d4ef']);c.fill();c.strokeStyle='#578cb2';c.lineWidth=1.4;c.stroke();c.clip();c.rotate(-.5-u*.73);c.fillStyle=pouring?ink:'#fff';c.fillRect(-80,3+61*progress,165,90)}
 c.restore()}
}

customElements.define('cb-mix',class extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'})}
 disconnectedCallback(){cancelAnimationFrame(this.frame);this.busy=false}
 connectedCallback(){
 const books=benchBooks[Number(this.getAttribute('grade'))-7];if(!books)return;
 const root=this.shadowRoot;
 if(root.firstChild){this.resume?.();return}
 root.innerHTML=`<style>
 :host{display:block;margin:16px 0;color:#102f55;font:500 15px/1.45 system-ui;text-align:left}
 *{box-sizing:border-box}article{border-radius:23px;overflow:hidden;background:#f3faff;border:1px solid #bfddf6;box-shadow:0 7px 22px #143b6e13}
 header{background:linear-gradient(112deg,#222579,#1959ac 53%,#00888d);color:white;padding:15px 18px}small{font-size:12px}strong{display:block;font-size:20px}
 select,button{font:inherit;font-weight:650;cursor:pointer;border:0;border-radius:13px;color:#15375e;background:white;padding:10px;min-height:44px;max-width:100%}
 select{width:100%;margin-top:9px}nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:13px 9px}
 nav button{border:1px solid #ccdeee;display:flex;align-items:center;gap:8px;overflow-wrap:anywhere}
 nav button[aria-pressed=true],button:focus-visible{outline:3px solid #6642ef;outline-offset:1px;background:#f0edff}
 i{background:linear-gradient(90deg,#ffffff40,#ffffff99,transparent),var(--h);width:21px;height:25px;border-radius:6px;position:relative;flex:none;margin-top:4px;box-shadow:inset 0 0 0 1px #16457930}
 i:before{content:"";position:absolute;left:4px;top:-5px;width:13px;height:6px;background:#26436b;border-radius:2px}
 main{background:radial-gradient(ellipse at 60% 38%,#ffffffb5,transparent 60%),linear-gradient(#96c7ed,#dff8fc 70%,#a4c5dd 70%,#e3f3ff);display:flex;justify-content:center;gap:1%;padding:6px 2% 12px}
 main button{background:transparent;flex:1;max-width:245px;min-width:0;padding:0;font-size:clamp(12px,2vw,15px);overflow-wrap:anywhere;align-self:start}
 canvas{width:100%;display:block}main span{display:block;background:#ffffffdf;border-radius:12px;padding:6px 2px}
 main button:hover span{background:#253f95;color:white}footer{padding:13px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}output{flex:1;min-width:min(200px,100%);overflow-wrap:anywhere}footer button{background:#143d71;color:white}
 p{margin:0;padding:8px 14px 0;text-align:center;font-size:14px}
 aside{background:#163556;display:flex;gap:6px;align-items:center;justify-content:center;padding:8px;flex-wrap:wrap}aside b{color:#62efdf;font-weight:900;letter-spacing:2px;margin-right:6px}
 aside button{min-width:41px;min-height:40px;background:#ffffff1c;color:#fff;padding:6px 11px;font-size:14px;border:1px solid #ffffff20}
 aside button:hover,aside button:focus-visible{background:#117890;color:white}
 main{position:relative;background:radial-gradient(ellipse at 50% 39%,#f4fcffcc,transparent 64%),linear-gradient(90deg,#26609c1a,#fff4 25%,#a6c9f31c 53%,#fff3 82%,#2475a126),linear-gradient(#a6d7ef,#d5ebf3 63%,#99baca 64%,#e2f9ff);padding-top:0}
 canvas{touch-action:pan-y}main button:only-child{max-width:305px}main span{box-shadow:0 3px 8px #0c344c18}
 @media(max-width:520px){aside{gap:4px}aside button{min-width:34px;padding:6px;font-size:13px}aside b{margin:0}header{padding:12px}nav button{font-size:14px}main:has(button:nth-child(3)){flex-wrap:wrap;gap:7px}main:has(button:nth-child(3)) button{flex:0 0 47%}}
 </style><article><header><small>CHEMBRIDGE　 /　 ${this.getAttribute('grade')}-СЫНЫП　 ·　 ЕРКІН ТӘЖІРИБЕ</small><strong>Өзің тәжірибе жаса</strong><select aria-label="Еркін тәжірибе">${books.map(l=>`<option value="${l.id}">${l.page?l.page+'-бет · ':''}${l.title}</option>`).join('')}</select></header>
 <p>Реактивті не құралды таңда да, үлгіні бас. Үлгіні бұру үшін жанға сырғыт.</p>
 <nav></nav><aside aria-label="Көріністі басқару"><b>3D</b><button aria-label="Солға бұру">↶</button><button aria-label="Оңға бұру">↷</button><button aria-label="Жоғарыдан қарау">Үстінен</button><button aria-label="Жақындату">＋</button><button aria-label="Алыстату">−</button><button aria-label="Бастапқы көрініс">Бастапқы</button></aside><main></main><footer><output aria-live="polite"></output><button>↻ Қайта бастау</button></footer>
 <div style="padding:0 14px 12px"><small>Оқулық бойынша ықшамдалған модель. Уақыт пен көлем шартты. Журналға баға қойылмайды.</small></div></article>`;
 const q=s=>root.querySelector(s),sel=q('select'),nav=q('nav'),main=q('main'),out=q('output');
 sel.value=this.getAttribute('model')||this.getAttribute('lab');if(!sel.value)sel.selectedIndex=0;
 let lab,steps,selected;
 const home=()=>({yaw:-.24,tilt:.32,zoom:1}),camera=home();
 const display=(...args)=>volume(...args,camera);
 const rotate=(dx,dy=0)=>{camera.yaw+=dx;camera.tilt=Math.max(.11,Math.min(1.33,camera.tilt+dy));if(!this.busy)this.draw()};
 const controls=q('aside');
 [...controls.children].slice(1).forEach((btn,i)=>btn.onclick=()=>{
 if(i===0||i===1)return rotate(i?Math.PI/6:-Math.PI/6);
 if(i===2)camera.tilt=camera.tilt>1?.32:1.3;
 if(i===3||i===4)camera.zoom=Math.min(1.32,Math.max(.78,camera.zoom+(i===3?.12:-.12)));
 if(i===5)Object.assign(camera,home());
 if(!this.busy)this.draw()
 });
 const next=i=>lab.samples[i].actions[steps[i]];
 const view=i=>steps[i]?lab.samples[i].actions[steps[i]-1].view:lab.samples[i].initial;
 this.draw=()=>lab.samples.forEach((s,i)=>display(main.children[i].firstChild,view(i),null,1,steps[i]));
 const choose=n=>{if(this.busy)return;selected=n;for(let b of nav.children)b.setAttribute('aria-pressed',b.textContent===n);out.textContent=n+' таңдалды. Үлгіні бас.'};
 function refresh(){
 nav.replaceChildren();
 const names=[...new Set(lab.samples.flatMap(s=>s.actions.map(a=>a.name)))];
 names.forEach((n,j)=>{
 let b=document.createElement('button');b.draggable=true;b.setAttribute('aria-pressed','false');
 b.innerHTML=`<i style="--h:${n.includes('CuSO₄')?'#1eb1ee':['#09bac9','#f37148','#9757fc','#fcb018','#2176e4'][j%5]}"></i>${n}`;
 b.onclick=()=>choose(n);b.ondragstart=e=>{choose(n);e.dataTransfer.setData('text/plain',n)};nav.append(b)});
 lab.samples.forEach((s,i)=>main.children[i].lastChild.textContent=s.name+(next(i)?'':' ✓'));
 }
 const apply=i=>{
 if(this.busy)return;
 const s=lab.samples[i],a=next(i);
 if(!a){out.textContent=s.name+' · '+s.actions.at(-1).note;return}
 if(!selected){out.textContent='Алдымен таңдаңыз. '+s.name+' → '+a.name;return}
 if(selected!==a.name){out.textContent='Бұл қадамда '+s.name+' үлгісіне «'+a.name+'» қажет. Басқа комбинация модельденбеген.';return}
 if(i&&['hydrogen','g8-hydrogen','g8-oxygen','g8-carbonate','carbonate','candle'].includes(lab.id)&&next(0)){out.textContent='Алдымен бірінші үлгідегі өзгерісті бақыла.';return}
 const prev=view(i),canvas=main.children[i].firstChild;
 steps[i]++;this.busy=true;out.textContent=s.name+' · '+selected+'…';
 const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:2850;
 const tick=now=>{
 let t=Math.min(1,(now-start)/duration);
 const before=t<(a.name==='Буландыру'?.81:a.kind==='tool'?.12:.21);
 display(canvas,before?prev:a.view,{...a,prev},t,steps[i]-Number(before));
 if(t<1)this.frame=requestAnimationFrame(tick);
 else{this.busy=false;selected='';this.draw();refresh();out.textContent=s.name+' · '+a.note+(lab.samples.every((_,j)=>!next(j))?' ✓ Тәжірибе аяқталды.':'')}
 };this.frame=requestAnimationFrame(tick)
 };
 const reset=()=>{
 cancelAnimationFrame(this.frame);this.busy=false;selected='';lab=books[sel.selectedIndex];steps=lab.samples.map(()=>0);
 Object.assign(camera,home());
 controls.hidden=['safety','mixture','candle','combustion','atoms'].includes(lab.id);
 controls.style.display=controls.hidden?'none':'flex';
 q('p').textContent=controls.hidden?'Құралды таңдап, үлгіні бас.':lab.samples[0].initial.startsWith('mol ')?'«Құрастыру» батырмасын, содан кейін молекуланы бас. Модельді саусақпен не тінтуірмен бұра аласың.':'Реактивті не құралды таңда да, үлгіні бас. Ыдысты бұру үшін жанға сырғыт.';
 main.replaceChildren();main.scrollLeft=0;lab.samples.forEach((s,i)=>{
 const b=document.createElement('button');b.innerHTML='<canvas width="480" height="600"></canvas><span></span>';
 let start=null,moved=false;
 b.onpointerdown=e=>{moved=false;if(!controls.hidden&&!this.busy){start=[e.clientX,e.clientY];b.setPointerCapture?.(e.pointerId)}};
 b.onpointermove=e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];if(!moved&&Math.hypot(dx,dy)<5)return;moved=true;rotate(dx*.016,dy*.009);start=[e.clientX,e.clientY]};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{start=null};
 b.onclick=e=>{if(!moved||!e?.detail)apply(i);moved=false};b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();apply(i)};main.append(b)});
 refresh();this.draw();out.textContent='Бірінші қадам · '+next(0).name+' → '+lab.samples[0].name;
 };
 this.resume=()=>{selected='';refresh();this.draw();out.textContent=lab.samples.every((_,i)=>!next(i))?'Тәжірибе аяқталды.':'Тәжірибені жалғастыр.'};
 q('footer button').onclick=sel.onchange=reset;reset();
 }
});
}

