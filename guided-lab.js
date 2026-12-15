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
 const l=lab(),s=state();root.innerHTML='<header class="cg-header"><strong>ChemBridge <span>/ Виртуалды практикум</span></strong><span class="cg-demo">'+grade+'-сынып · зертханалық журнал</span></header><div class="cg-top"><label>Зертханалық жұмыс<select data-lab>'+LABS.map(x=>'<option value="'+x.id+'" '+(x.id===active?'selected':'')+'>'+esc(x.no+' · '+x.title)+'</option>').join('')+'</select></label><div class="cg-timer"><span>Жұмыс уақыты</span><output data-clock aria-live="off">'+clock(elapsed(s))+'</output><button data-pause '+(s.finished?'disabled':'')+'>'+(s.runningSince===null?'Жалғастыру':'Кідірту')+'</button></div></div><section class="cg-title"><span>'+l.no+' · '+esc(l.source||('оқулықтың '+l.pages+'-беті'))+'</span><h1>'+esc(l.title)+'</h1><p><b>Мақсаты:</b> '+esc(l.goal)+'</p></section><div class="cg-layout"><aside class="cg-tools"><h2>Құралдар мен реактивтер</h2><p>Үстелге қосу үшін «+» басыңыз немесе сүйреп апарыңыз.</p><div class="cg-tool-list">'+l.tools.map((t,i)=>'<button data-tool="'+i+'" draggable="true" aria-label="'+esc(t)+' үстелге қосу" '+(s.tools.includes(t)||task?'disabled':'')+'><span class="cg-tool-art" aria-hidden="true">'+(i%3===0?'▥':i%3===1?'◒':'▱')+'</span><span>'+esc(t)+'</span><b>'+(s.tools.includes(t)?'✓':'+')+'</b></button>').join('')+'</div><section class="cg-safety"><h3>Қауіпсіздік</h3><p>Барлық әрекет тек экранда орындалады. Реактивтердің дәмін татуға және ыдыстан тікелей иіскеуге болмайды.</p><p>'+esc(l.extra||'Нақты жұмысты тек мұғалімнің нұсқауымен орындаңыз. Құралдың бүтіндігін және орнықтылығын тексеріңіз.')+'</p></section></aside><section class="cg-bench" aria-label="Тәжірибе үстелі"><div class="cg-bench-top"><span>'+s.tools.length+'/'+l.tools.length+' құрал орналасты</span><button data-reset '+(task?'disabled':'')+'>'+(resetArmed?'Иә, жаңа талпыныс':'Қайта бастау')+'</button></div><div data-drop class="cg-drop">'+scene(l,s)+'</div><div class="cg-installed">'+s.tools.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><div class="cg-action"><strong>'+(s.index<l.steps.length?'Келесі әрекет':'Барлық әрекет орындалды')+'</strong><p>'+esc(l.steps[s.index]?.label||'Бақылаулар мен қорытындыны толықтырып, есепті аяқтаңыз.')+'</p><button class="cg-primary" data-perform '+(task||s.index>=l.steps.length||s.finished?'disabled':'')+'>'+(task?'Орындалуда…':'Осы әрекетті орындау')+'</button><progress data-action-progress max="100" value="0" '+(!task?'hidden':'')+'></progress><p class="cg-feedback" role="status">'+esc(flash)+'</p></div></section><aside class="cg-procedure"><h2>Жұмыстың орындалу реті</h2><p>'+s.index+' / '+l.steps.length+' қадам орындалды</p><ol>'+l.steps.map((st,i)=>'<li class="'+(i<s.index?'complete':i===s.index?'current':'waiting')+'"><button data-step="'+i+'" aria-label="'+(i+1)+'. '+esc(st.label)+'"><span class="cg-step-dot">'+(i<s.index?'✓':i+1)+'</span><span>'+esc(st.label)+'<small>'+(i<s.index?'Орындалды':i===s.index?'Қазір орындалады':'Кезегін күтеді')+'</small></span></button></li>').join('')+'</ol><p class="cg-legend"><span>✓</span> Жасыл белгі — тәжірибе қадамы орындалды. Жазбаның сақталуы төменде бөлек көрсетіледі.</p></aside></div>'+notebook(l,s)+'<footer class="cg-source">'+esc(host.source||'М.Қ. Оспанова, Қ.С. Аухадиева, Т.Г. Белоусова. «Химия», 7-сынып. Мектеп, 2025. Көріністер мен сценарийлер — платформалық бейімдеу. Модельдегі құбылыстар көрсетіледі; нақты лабораториялық өлшеу дәлдігі берілмейді.')+'</footer>';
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
