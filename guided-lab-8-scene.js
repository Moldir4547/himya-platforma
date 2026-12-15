const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function scene8(l,s,task){
 if(['g8-metals','g8-salts','g8-hardness','g8-mass'].includes(l.id)&&typeof customElements!=='undefined')return bench(l,s,task);
 const i=Math.min(l.steps.length,s.index+(task?1:0)),k=l.kind;
 const reacted=i>=3,late=i>=4,done=i===l.steps.length;
 let a='#c8e9f1',b='#c8e9f1',solidA='',solidB='',gas=false,precip=false,foam=false,reading='';
 let left='Бірінші үлгі',right='Салыстыру үлгісі';
 if(k==='metal'){left='Zn + сұйылтылған HCl';right='Cu + сұйылтылған HCl';solidA=i>=2?'#9da9ad':'';solidB=i>=2?'#bc764f':'';gas=reacted;}
 if(k==='hydrogen'){left='Zn + HCl генераторы';right='Бөлек газ үлгісі';solidA=i>=2?'#9da9ad':'';gas=reacted;reading=i>=5?'Газ жинағышта түссіз газ бар.':'';}
 if(k==='oxygen'){left='H₂O₂ + MnO₂';right='Газ жинағыш';solidA=reacted?'#46443d':'';gas=reacted;reading=i>=5?'Шоқтанған шырпы қайта тұтанды.':'';}
 if(k==='energy'){left='Су + NaOH';right='Су + NH₄NO₃';a=reacted?'#e8cbb7':a;b=late?'#b9d9e7':b;reading='Модельдік температура: '+(reacted?'28':'20')+' °C / '+(late?'14':'20')+' °C';}
 if(k==='solution'){left='NaCl + су';right='Дайын ерітінді';solidA=i>=2&&i<4?'#f4f2e9':'';reading=i>=3?'m(NaCl) = 10 г; m(су) = 90 г':i>=2?'m(NaCl) = 10 г':'';if(done)reading+='; m(ерітінді) = 100 г';}
 if(k==='oxide'){left='CuO + су';right='CuO + HCl';solidA=i>=2?'#353b39':'';solidB=i>=2&&i<4?'#353b39':'';b=late?'#60bac7':b;}
 if(k==='neutralization'){left='HCl + лакмус';right='NaOH + лакмус';a=i>=2?'#d68396':a;b=i>=2?'#6587c7':b;if(i>=4)a='#9c7ab9';reading=i>=2?'Су + лакмус: күлгін':'';}
 if(k==='precipitate'){left=l.topic==='equations-conservation'?'Жабық реакция ыдысы':'CuSO₄ үлгісі';right=l.topic==='equations-conservation'?'Таразы көрсеткіші':'Су + NaOH бақылауы';a=i>=2?'#6dc1e1':a;precip=reacted;reading=l.topic==='equations-conservation'&&i>=2?'Жабық жүйенің массасы: 80,00 г (модель)':'';}
 if(k==='carbonate'){left='CaCO₃ + HCl';right='Әк суы';solidA=i>=2?'#e9e5dc':'';gas=reacted;b=i===4?'#e6e8df':b;reading=i===4?'Әк суы лайланды.':i>=5?'CO₂ артық өткен үлгі қайта мөлдірленді.':'';}
 if(k==='hardness'){left='Өңделмеген кермек су';right='Қайнатылып, сүзілген су';b=i===3?'#e5e6db':b;foam=i>=5;reading=i>=2?'Сабынның қосылған мөлшері бірдей.':'';}
 const bubbles=(x,on)=>on?Array.from({length:9},(_,n)=>'<circle class="cg-bubble" style="--delay:'+n*.15+'s" cx="'+(x+14+n*19%66)+'" cy="'+(245-n%3*22)+'" r="'+(3+n%3)+'" fill="none" stroke="white" stroke-width="2"/>').join(''):'';
 const vessel=(x,color,solid,deposit,which)=>'<g><path d="M'+x+' 140h100v145q-50 24-100 0z" fill="url(#g8glass)" stroke="#6d939e" stroke-width="3"/><path d="M'+(x+4)+' 210h92v73q-46 20-92 0z" fill="'+color+'" opacity=".78"/><path d="M'+(x+11)+' 151v112" stroke="white" stroke-width="5" opacity=".7"/>'+[0,1,2,3].map(n=>'<path d="M'+(x+80)+' '+(166+n*25)+'h15" stroke="#698f9d" stroke-width="1"/>').join('')+(solid?'<path d="M'+(x+20)+' 270l20-9 18 13 23-8 6 20h-70z" fill="'+solid+'"/>':'')+(deposit?'<path d="M'+(x+7)+' 279q40-13 86 0v8q-43 13-86 0z" fill="#2296c2"/>':'')+bubbles(x,which==='left'&&gas)+(which==='right'&&foam?'<path d="M'+(x+5)+' 210q10-22 20-6 10-24 21-5 10-23 22-3 12-16 24 10v10h-87z" fill="#ffffff" stroke="#b9d1d2"/>':'')+'</g>';
 const collected=['hydrogen','oxygen'].includes(k);
 const tube=gas&&['hydrogen','oxygen','carbonate'].includes(k)?'<rect x="216" y="132" width="108" height="12" rx="3" fill="#968374"/><path d="'+(collected?'M270 136V95H640V278H520V245':'M270 136V95H520V250')+'" fill="none" stroke="#89a9b4" stroke-width="8"/>':'';
 const receiver=collected?'<path d="M430 250v62h190v-62" fill="#c3e3ef88" stroke="#6d939e" stroke-width="3"/><path d="M480 285V160a40 40 0 0 1 80 0v125" fill="url(#g8glass)" stroke="#6d939e" stroke-width="3"/><path d="M484 '+(i>=4?225:170)+'h72v60h-72" fill="#abd3e277"/><text x="520" y="305" text-anchor="middle" font-size="12">Төңкерілген газ жинағыш</text>':vessel(470,b,solidB,false,'right');
 const second=l.topic==='equations-conservation'?'<rect x="445" y="185" width="160" height="75" rx="10" fill="#284d51"/><rect x="455" y="195" width="140" height="45" fill="#d8f0d9"/><text x="525" y="225" text-anchor="middle" font-size="23" fill="#244b36">80,00 г</text>':receiver;
 const test=k==='oxygen'&&i>=5?'<path d="M528 175l45-65" stroke="#997255" stroke-width="6"/><path class="cg-flame" d="M570 116q-19-17 2-36 18 20-2 36" fill="#edaf4c"/>':k==='hydrogen'&&done?'<text x="505" y="85" font-size="24" fill="#a95d3c">«поп»</text>':'';
 const caption=task?'Әрекет орындалуда':s.index?l.steps[s.index-1].label:'Құралдарды дайындаңыз';
 return '<div class="cg-visual '+(s.runningSince===null?'paused':'')+'"><svg viewBox="0 0 760 400" role="img" aria-label="'+esc(l.title)+' · '+esc(caption)+'"><defs><linearGradient id="g8glass"><stop stop-color="#c1dce133"/><stop offset=".2" stop-color="#ffffff99"/><stop offset=".8" stop-color="#b2cdd544"/><stop offset="1" stop-color="#ffffff88"/></linearGradient><linearGradient id="g8wall" x2="0" y2="1"><stop stop-color="#e3ede8"/><stop offset="1" stop-color="#c4d9ce"/></linearGradient></defs><rect width="760" height="400" fill="url(#g8wall)"/><path d="M0 340h760v60H0z" fill="#45685e"/><path d="M0 345h760" stroke="#92b2a6" stroke-width="5"/><path d="M142 335V65M115 335h60M143 155h76" stroke="#72888a" stroke-width="7" fill="none"/><ellipse cx="270" cy="310" rx="74" ry="12" fill="#24483c22"/><ellipse cx="520" cy="310" rx="74" ry="12" fill="#24483c22"/>'+vessel(220,a,solidA,precip,'left')+second+tube+test+'<text x="270" y="332" text-anchor="middle" font-size="14" fill="#24423f">'+esc(left)+'</text><text x="520" y="332" text-anchor="middle" font-size="14" fill="#24423f">'+esc(right)+'</text><text x="25" y="376" font-size="14" fill="white">'+esc(reading||'Құбылысты бақылап, журналға өз сөзіңізбен жазыңыз.')+'</text></svg></div><p class="cg-scene-caption">'+esc(caption)+'</p>'+(done?'<p class="school-equation">'+esc(l.equation)+'</p>':'');
}

// Live bench. Positions are in a 720 × 420 logical viewport.
const clip01=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clip01(x)**2*(3-2*clip01(x));
const noise=n=>Math.abs(Math.sin(n*153.87+1)*729.32)%1;
function bench(l,s,task){
 const step=s.index+(task?1:0);
 const offset=task?Math.max(0,s.elapsedMs+(s.runningSince==null?0:Date.now()-s.runningSince)-task.at):0;
 const title=(task?l.steps[s.index]:l.steps[s.index-1])?.label||'Құралдарды дайындаңыз';
 return `<div class="cg-visual"><cb-bench-eight style="display:block" data-kind="${l.id}" data-phase="${step}" data-duration="${task?.duration||0}" data-offset="${offset}" data-stop="${s.runningSince==null||s.finished?1:0}"><canvas width="1440" height="840" role="img" aria-label="${esc(l.title+' · '+title)}" style="display:block;width:100%;height:auto"></canvas></cb-bench-eight></div><p class="cg-scene-caption">${esc(title)}</p>${s.index===l.steps.length?'<p class="school-equation">'+esc(l.equation)+'</p>':''}`;
}
function paint(c,id,step,p,time){
 const metal=id==='g8-metals',closed=id==='g8-mass',hard=id==='g8-hardness',salt=id==='g8-salts';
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
 const message=metal?['Zn  ·  Cu','Екі таза сынауық','Zn және Cu үлгілері','HCl қосу · Zn бетінде H₂ бөлінеді','Zn ↑ H₂    •    Cu — газ бөлінбейді','Zn біртіндеп ериді, Cu өзгермейді']:
 hard?['Кермек су','Кермек судың екі үлгісі','Сабын аз көбіктенеді','Қайнау · CaCO₃ түзіледі','Сүзу · қатты қалдық бөлінеді','Жұмсарған суда көбік көбірек']:
 closed?['Жабық жүйе','Жабық ыдыс','Ерітінділер бөлек','Тығын жабық · ерітінділер араласады','Cu(OH)₂ ↓ · көк тұнба','Масса өзгермейді']:
 ['Екі үлгіні салыстыру','Екі таза ыдыс','CuSO₄ ерітіндісі және су','NaOH қосу · көк тұнба түзіледі','Cu(OH)₂ ↓ · суда тұнба жоқ','Тұнба түбіне шөгеді'];
 label(360,404,message[step],'#efffff',21);
 function pour(x,phase,name,tint,dir){
  if(phase<=0||phase>=1)return;
  const tilt=smooth(phase/.27)-smooth((phase-.72)/.28),flow=smooth((phase-.18)/.12)-smooth((phase-.68)/.1);
  c.save();c.translate(x,100-18*(1-tilt));c.scale(dir,1);
  if(flow>0){
   path('M-11 0 Q0 10 0 43 L1 191','', '#4cabc8aa',8*flow);
   path('M-12 0 Q-2 10 -2 43 L-1 191','', '#faffff',3*flow);
  }
  c.translate(-12,0);c.rotate(-1.08+1.43*tilt);
  path('M0 0 L-94 0 Q-102 0 -102 -9 L-102 -52 Q-102 -59 -94 -59 H-5 L-6 -8 Z',g(0,-59,0,0,'#ffffffaa','#94cedea0','#fff9'),'#588598',2.4);
  const h=40-34*smooth((phase-.2)/.58);
  path('M-98 -4H-5L-10 -'+(flow>0?9:h)+'H-98Z',tint);
  path('M-94 -52H-17 M-95 -7H-17',null,'#fff',3);
  c.restore();label(x-dir*75,24,name,'#13415e',18)
 }
 for(let j=0;j<(closed?1:2);j++){
  const x=closed?238:j?524:196,dir=j?-1:1;
  const stage=at(hard?1:metal?3:2),extra=at(hard?(j?5:2):3);
  const phase=metal?stage:hard&&step>1?extra:salt&&step===3?extra:stage;
  const pouring=!closed&&phase>0&&phase<1;
  const rise=smooth((stage-.28)/.56),add=smooth((extra-.27)/.53);
  const height=metal?96*rise:closed?73*stage+27*add:76*rise+24*add;
  const y=306-height,blue=(salt||closed)&&!j,boil=hard&&j&&step===3;
  const react=blue?smooth((at(3)-.32)/.55):hard&&j?smooth((at(3)-.18)/.8)*(1-at(4)):0;
  const settle=blue?.16*react+.48*at(4)+.33*at(5):.31;
  if(pouring)pour(x,phase,metal?'HCl':hard&&step>1?'Сабын':salt&&step===3?'NaOH':blue?'CuSO₄':'H₂O',blue&&step===2?'#2596dc':'#71bbd4ab',dir);
  c.save();c.translate(x,0);
  oval(8,318,95,13,'#3f71802b');oval(0,315,66,7,'#16465d33');
  if(boil){
   rect(-74,313,148,12,'#496273');rect(-62,312,124,4,'#ff804b');
   c.save();c.globalAlpha=smooth(at(3)*3);
   for(let n=0;n<48;n++){
    const q=(noise(n)+t*.48)%1;
    mist((noise(n+70)-.5)*73+Math.sin(6*q+n)*q*27,150-147*q,11+q*29,'rgba(255,255,255,'+(.63*(1-q))+')');
   }c.restore();
  }
  const body='M-59 145 L-59 291 Q-59 318 0 318 Q59 318 59 291 L59 145';
  path(body,g(-59,0,59,0,'#49788788','#faffffee','#bce4eb44','#ffffff55','#77a8b177','#fff9'),'#497687',2.6);
  oval(0,145,60,10,'#e3f4f577','#638999',3);
  if(closed){
   rect(-62,130,124,18,g(-60,0,60,0,'#264856','#7296a0','#244452'));
   c.save();c.translate(23,184);c.rotate(2.13*smooth(at(3)*1.8));
   path('M-13 -30V27Q0 41 13 27V-30','#e9faff99','#44758e',2);
   if(step>=2)rect(-10,26-38*(1-add),20,38*(1-add),'#7db7d3');
   c.restore();
   if(extra>.26&&extra<.79)path('M-9 182L-13 256',null,'#72bddd',5);
  }
  c.save();c.clip(new Path2D(body));
  if(height>0){
   const liquid=blue?g(-55,0,55,0,'#2681c8','#82dafa','#40a3db','#147aba'):g(-55,0,55,0,'#68b2c6ba','#c6f4fc9e','#a3dfebbb','#539cb499');
   rect(-56,y,112,320-y,liquid);
   if(blue){c.save();c.globalAlpha=react*.84;rect(-56,y,112,320-y,'#c9f2fc');c.restore()}
   oval(0,y,56,8,blue&&react<.5?'#66cefa':'#d0f6ff','#539db6',1.7);
   if(pouring&&phase<.8){
    rect(-3,y-10,6,13,'#d9fcff');for(let n=0;n<3;n++){const q=(t*3+n/3)%1;oval(0,y,4+49*q,1+6*q,null,'rgba(255,255,255,'+(1-q)+')',2)}
   }
  }
  if(metal&&step>=2){
   const drop=205*(1-smooth(at(2)*1.65));
   for(let n=0;n<4;n++){c.save();c.translate(-32+n*21,296+(n%2)*7-drop);c.rotate(n*.53);
    const size=j?1:1-.32*at(5);c.scale(size,size);
    path('M-12 -5L-6 -13L10 -7L12 6L-7 9Z',g(0,-13,0,8,...(j?['#ffc085','#b76134','#672511']:['#eff5f7','#8399a7','#374957'])),'#42515a',1);
    path('M-10 -4L-4 -9L7 -5',null,'#fff9',2);c.restore()}
  }
  if(react>0){
   c.save();c.globalAlpha=react;
   for(let n=0;n<155;n++){
    const q=noise(n+18),f=(1-settle)*q+settle*Math.pow(q,10);
    const xx=(noise(n+8)-.5)*102+Math.sin(n+2*t)*(1-settle)*5;
    const yy=302-f*(296-y);
    oval(xx,yy,2+noise(n)*6,2+noise(n+9)*6,blue?'#168bed55':'#ffffffaa');
   }
   path('M-56 303Q-25 '+(301-27*settle)+' 0 '+(302-18*settle)+'T56 298V320H-56Z',blue?'#0781d5':'#e3ebec');c.restore();
  }
  if((metal&&!j&&rise>.12)||boil){
   const count=boil?30:step===5?11:34;
   for(let n=0;n<count;n++){
    const q=(noise(n)*3+t*(.55+noise(n+2)*.54))%1;
    const xx=(noise(n+34)-.5)*82+4*Math.sin(n+q*8),yy=288-q*(288-y),r=(1.2+noise(n+43)*3.2)*(1+q*.36);
    if(yy<y+1)continue;
    oval(xx,yy,r,r*1.06,'#f2ffff6b','#397d98aa',.9);oval(xx-r*.28,yy-r*.36,r*.38,r*.29,'white')
   }
  }
  if(hard&&add>0)for(let n=0;n<(j?82:14)*add;n++)oval(noise(n)*96-48,y-noise(n+33)*(j?26:5),3+noise(n+24)*6,6,'#ffffffcc','#9cbfce');
  c.restore();
  path('M-50 156V288Q-50 306 -30 308M47 160V278',null,'#ffffffbb',5);
  for(let n=0;n<6;n++)rect(30,169+21*n,n%2?18:11,1.8,'#426677bb');
  if(!closed)path('M-59 145Q0 164 59 145',null,'white',3);
  label(0,355,metal?(j?'Cu · мыс':'Zn · мырыш'):hard?(j?'II · өңделетін су':'I · кермек су'):closed?'Жабық ыдыс':j?'Су · бақылау':'CuSO₄', '#183849',21);
  c.restore()
 }
 if(closed){
  rect(419,200,222,116,'#284753');rect(432,212,196,64,'#c4f8dc');
  label(530,255,step>=2?'80,00 г':'—','#184539',32);label(530,303,'ТАРАЗЫ','#d4ebef',17);label(530,355,'Жүйе массасы')
 }
}

if(typeof customElements!=='undefined'&&!customElements.get('cb-bench-eight')){
 customElements.define('cb-bench-eight',class extends HTMLElement{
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
    if(repeat||(!reduced&&stop!=='1'&&(progress<1||+step>=3)))this.anim=requestAnimationFrame(frame);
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
