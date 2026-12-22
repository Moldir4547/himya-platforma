const $=id=>document.getElementById(id);
const display=$('basic-calc-display');
let expr='',finished=false;
const allowed=/^[0-9+*/().%\-\s]+$/;
function render(){display.value=expr||'0';display.setAttribute('aria-label','Есептеу өрнегі: '+(expr||'0'));}
function append(v){if(finished&&!/[+*/%)]/.test(v))expr='';finished=false;if(expr.length<100)expr+=v;render();}
function calculate(){
 if(!expr.trim())return;
 if(!allowed.test(expr)||/[+*/.%-]$/.test(expr)){$('basic-calc-status').textContent='Өрнекті тексеріңіз.';return;}
 try{
  // Only arithmetic characters are accepted; no identifiers, properties, or function calls.
  const value=Function('"use strict";return ('+expr+')')();
  if(!Number.isFinite(value))throw Error('Нәтиже анықталмайды.');
  expr=String(Number(value.toPrecision(12)));finished=true;$('basic-calc-status').textContent='Нәтиже';render();
 }catch{$('basic-calc-status').textContent='Өрнекті есептеу мүмкін болмады.';}
}
document.querySelectorAll('[data-basic-key]').forEach(b=>b.addEventListener('click',()=>append(b.dataset.basicKey)));
$('basic-calc-equals').addEventListener('click',calculate);
$('basic-calc-clear').addEventListener('click',()=>{expr='';finished=false;$('basic-calc-status').textContent='';render();});
$('basic-calc-back').addEventListener('click',()=>{expr=expr.slice(0,-1);finished=false;render();});
$('basic-calc-display').addEventListener('input',()=>{const v=display.value;if(v.length<=100&&allowed.test(v)){expr=v;finished=false;}else{display.value=expr;}});
document.addEventListener('keydown',e=>{
 if(e.target===$('basic-calc-display')){if(e.key==='Enter'){e.preventDefault();calculate();}return;}
 if(/^[0-9().%+*/-]$/.test(e.key)){append(e.key);}
 else if(e.key==='Enter'||e.key==='='){e.preventDefault();calculate();}
 else if(e.key==='Backspace'){expr=expr.slice(0,-1);render();}
 else if(e.key==='Escape'){expr='';render();}
});
render();
