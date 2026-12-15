import {LABS as DEFAULT_LABS} from './guided-lab-data.js';
import {fresh,validRecord,elapsed,completeStep} from './guided-lab-model.js';

export function mountGuidedLab(root,host){
'use strict';
const LABS=host.labs||DEFAULT_LABS,grade=host.grade||7;
let disposed=false;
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
 if(host.scene)return host.scene(l,s,task);
 return bench(l,s,task);
}
function notebook(l,s){return '<section class="cg-notebook"><div class="cg-section-head"><h2>Менің бақылауларым</h2><span>Дайын жауап берілмейді</span></div>'+l.steps.map((st,i)=>'<details '+(i===selectedNote&&i<s.index?'open':'')+' class="cg-note '+(i<s.index?'available':'')+'"><summary>'+String(i+1).padStart(2,'0')+' · '+esc(st.label)+' <span>'+((s.notes[i]||'').trim()?'Жазба бар':'Жазылмаған')+'</span></summary><label>Қандай құбылыс байқадыңыз? Оны қалай түсіндіресіз?<textarea data-note="'+i+'" maxlength="500" '+(i>=s.index?'disabled':'')+' placeholder="'+(i>=s.index?'Бұл қадамды орындағаннан кейін ашылады.':'Өз бақылауыңызды жазыңыз: түсі, көпіршік, тұнба, температура немесе басқа өзгеріс.')+'">'+esc(s.notes[i])+'</textarea></label></details>').join('')+'<label class="cg-conclusion-label">Жұмыстың қорытындысы<textarea data-conclusion maxlength="1500" placeholder="Мақсатқа жеттіңіз бе? Қандай бақылау қорытындыңызды дәлелдейді?">'+esc(s.conclusion)+'</textarea></label><div class="cg-save-row"><button data-save>Бақылауларды сақтау</button><button class="cg-primary" data-finish '+(s.finished?'disabled':'')+'>'+(s.finished?'Есеп аяқталды ✓':'Есепті аяқтау')+'</button></div><p class="cg-save-status" data-save-status role="status">'+esc(storageStatus)+'</p><p class="cg-small">Бақылаулар аккаунтыңызға сақталады. Есепті өз нәтижелеріңізден қайта ашуға болады; әкімші есепті көре алады. Жасыл белгі ғылыми жауаптың дұрыстығын бағаламайды.</p>'+(s.previous?'<details class="cg-previous"><summary>Алдыңғы талпыныстың сақталған есебі</summary><p>Уақыт: '+clock(s.previous.elapsedMs)+'</p>'+s.previous.notes.map((n,i)=>n?'<p><b>'+esc(l.steps[i]?.label||'Бақылау')+'</b><br>'+esc(n)+'</p>':'').join('')+'<p>'+esc(s.previous.conclusion)+'</p></details>':'')+'</section>';}
function render(){
 const prior=root.querySelector('cb-mix');const l=lab(),s=state();root.innerHTML='<header class="cg-header"><strong>ChemBridge <span>/ Виртуалды практикум</span></strong><span class="cg-demo">'+grade+'-сынып · зертханалық журнал</span></header><div class="cg-top"><label>Зертханалық жұмыс<select data-lab>'+LABS.map(x=>'<option value="'+x.id+'" '+(x.id===active?'selected':'')+'>'+esc(x.no+' · '+x.title)+'</option>').join('')+'</select></label><div class="cg-timer"><span>Жұмыс уақыты</span><output data-clock aria-live="off">'+clock(elapsed(s))+'</output><button data-pause '+(s.finished?'disabled':'')+'>'+(s.runningSince===null?'Жалғастыру':'Кідірту')+'</button></div></div><section class="cg-title"><span>'+l.no+' · '+esc(l.source||('оқулықтың '+l.pages+'-беті'))+'</span><h1>'+esc(l.title)+'</h1><p><b>Мақсаты:</b> '+esc(l.goal)+'</p></section><div class="cg-layout"><aside class="cg-tools"><h2>Құралдар мен реактивтер</h2><p>Үстелге қосу үшін «+» басыңыз немесе сүйреп апарыңыз.</p><div class="cg-tool-list">'+l.tools.map((t,i)=>'<button data-tool="'+i+'" draggable="true" aria-label="'+esc(t)+' үстелге қосу" '+(s.tools.includes(t)||task?'disabled':'')+'><span class="cg-tool-art" aria-hidden="true">'+(i%3===0?'▥':i%3===1?'◒':'▱')+'</span><span>'+esc(t)+'</span><b>'+(s.tools.includes(t)?'✓':'+')+'</b></button>').join('')+'</div><section class="cg-safety"><h3>Қауіпсіздік</h3><p>Барлық әрекет тек экранда орындалады. Реактивтердің дәмін татуға және ыдыстан тікелей иіскеуге болмайды.</p><p>'+esc(l.extra||'Нақты жұмысты тек мұғалімнің нұсқауымен орындаңыз. Құралдың бүтіндігін және орнықтылығын тексеріңіз.')+'</p></section></aside><section class="cg-bench" aria-label="Тәжірибе үстелі"><div class="cg-bench-top"><span>'+s.tools.length+'/'+l.tools.length+' құрал орналасты</span><button data-reset '+(task?'disabled':'')+'>'+(resetArmed?'Иә, жаңа талпыныс':'Қайта бастау')+'</button></div><div data-drop class="cg-drop">'+scene(l,s)+'</div><div class="cg-installed">'+s.tools.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><div class="cg-action"><strong>'+(s.index<l.steps.length?'Келесі әрекет':'Барлық әрекет орындалды')+'</strong><p>'+esc(l.steps[s.index]?.label||'Бақылаулар мен қорытындыны толықтырып, есепті аяқтаңыз.')+'</p><button class="cg-primary" data-perform '+(task||s.index>=l.steps.length||s.finished?'disabled':'')+'>'+(task?'Орындалуда…':'Осы әрекетті орындау')+'</button><progress data-action-progress max="100" value="0" '+(!task?'hidden':'')+'></progress><p class="cg-feedback" role="status">'+esc(flash)+'</p></div></section><aside class="cg-procedure"><h2>Жұмыстың орындалу реті</h2><p>'+s.index+' / '+l.steps.length+' қадам орындалды</p><ol>'+l.steps.map((st,i)=>'<li class="'+(i<s.index?'complete':i===s.index?'current':'waiting')+'"><button data-step="'+i+'" aria-label="'+(i+1)+'. '+esc(st.label)+'"><span class="cg-step-dot">'+(i<s.index?'✓':i+1)+'</span><span>'+esc(st.label)+'<small>'+(i<s.index?'Орындалды':i===s.index?'Қазір орындалады':'Кезегін күтеді')+'</small></span></button></li>').join('')+'</ol><p class="cg-legend"><span>✓</span> Жасыл белгі — тәжірибе қадамы орындалды. Жазбаның сақталуы төменде бөлек көрсетіледі.</p></aside></div>'+notebook(l,s)+'<footer class="cg-source">'+esc(host.source||'М.Қ. Оспанова, Қ.С. Аухадиева, Т.Г. Белоусова. «Химия», 7-сынып. Мектеп, 2025. Көріністер мен сценарийлер — платформалық бейімдеу. Модельдегі құбылыстар көрсетіледі; нақты лабораториялық өлшеу дәлдігі берілмейді.')+'</footer>';
 if([7,8].includes(Number(grade))){
 const bench=prior?.getAttribute('lab')===l.id?prior:document.createElement('cb-mix');
 bench.setAttribute('lab',l.id);bench.setAttribute('grade',grade);
 root.prepend(bench);
 }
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

// Independent practice bench. One row per sample, actions run in order.
if(typeof customElements!=='undefined' && !customElements.get('cb-mix')){
const benchBooks=[[],[]];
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

const colors={clear:'#caeffa',white:'#fcffff',aqua:'#60c9f9',red:'#ff344d',pink:'#f40a90',purple:'#9747dc',green:'#a2dbac',yellow:'#ffca19',blue:'#295de3',gray:'#75818e'};
function paint(canvas,view,action,t,count){
 const c=canvas.getContext('2d'),has=k=>view.split(' ').includes(k),cl=x=>Math.min(1,Math.max(0,x)),tau=2*Math.PI;
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,200,250);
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

customElements.define('cb-mix',class extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'})}
 disconnectedCallback(){cancelAnimationFrame(this.frame);this.busy=false}
 connectedCallback(){
 const books=benchBooks[Number(this.getAttribute('grade'))-7];if(!books)return;
 const root=this.shadowRoot;
 if(root.firstChild){this.draw();return}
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
 </style><article><header><small>CHEMBRIDGE　 /　 ${this.getAttribute('grade')}-СЫНЫП　 ·　 ЕРКІН ТӘЖІРИБЕ</small><strong>Өзің тәжірибе жаса</strong><select aria-label="Еркін тәжірибе">${books.map(l=>`<option value="${l.id}">${l.page?l.page+'-бет · ':''}${l.title}</option>`).join('')}</select></header>
 <p>Реактивті не құралды таңда да, үлгіні бас. Компьютерде сүйреп апаруға болады.</p>
 <nav></nav><main></main><footer><output aria-live="polite"></output><button>↻ Қайта бастау</button></footer>
 <div style="padding:0 14px 12px"><small>Оқулық бойынша ықшамдалған модель. Уақыт пен көлем шартты. Журналға баға қойылмайды.</small></div></article>`;
 const q=s=>root.querySelector(s),sel=q('select'),nav=q('nav'),main=q('main'),out=q('output');
 sel.value=this.getAttribute('lab');if(!sel.value)sel.selectedIndex=0;
 let lab,steps,selected;
 const next=i=>lab.samples[i].actions[steps[i]];
 const view=i=>steps[i]?lab.samples[i].actions[steps[i]-1].view:lab.samples[i].initial;
 this.draw=()=>lab.samples.forEach((s,i)=>paint(main.children[i].firstChild,view(i),null,1,steps[i]));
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
 paint(canvas,before?prev:a.view,{...a,prev},t,steps[i]-Number(before));
 if(t<1)this.frame=requestAnimationFrame(tick);
 else{this.busy=false;selected='';this.draw();refresh();out.textContent=s.name+' · '+a.note+(lab.samples.every((_,j)=>!next(j))?' ✓ Тәжірибе аяқталды.':'')}
 };this.frame=requestAnimationFrame(tick)
 };
 const reset=()=>{
 cancelAnimationFrame(this.frame);this.busy=false;selected='';lab=books[sel.selectedIndex];steps=lab.samples.map(()=>0);
 main.replaceChildren();lab.samples.forEach((s,i)=>{
 const b=document.createElement('button');b.innerHTML='<canvas width="400" height="500"></canvas><span></span>';
 b.onclick=()=>apply(i);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();apply(i)};main.append(b)});
 refresh();this.draw();out.textContent='Бірінші қадам · '+next(0).name+' → '+lab.samples[0].name;
 };
 q('footer button').onclick=sel.onchange=reset;reset();
 }
});
}
