const $=id=>document.getElementById(id);
const display=$('basic-calc-display');
let expr='',finished=false;
const allowed=/^[0-9+*/().%\-\s]+$/;
function render(){display.value=expr||'0';display.setAttribute('aria-label','Есептеу өрнегі: '+(expr||'0'));}
function append(v){if(finished&&!/[+*/%)]/.test(v))expr='';finished=false;if(expr.length<100)expr+=v;render();}
function evaluateExpression(source){
 const tokens=source.match(/\d+(?:\.\d+)?|[()+\-*/%]/g)||[];
 if(tokens.join('')!==source.replace(/\s/g,''))throw Error('invalid');
 let i=0;
 function primary(){
  const t=tokens[i++];
  if(t==='+'||t==='-'){const v=primary();return t==='-'?-v:v;}
  if(t==='('){const v=add();if(tokens[i++]!==')')throw Error('paren');return v;}
  if(!t||!/^\d/.test(t))throw Error('number');
  return Number(t);
 }
 function mul(){let v=primary();while(['*','/','%'].includes(tokens[i])){const op=tokens[i++],n=primary();v=op==='*'?v*n:op==='/'?v/n:v%n;}return v;}
 function add(){let v=mul();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],n=mul();v=op==='+'?v+n:v-n;}return v;}
 const v=add();if(i!==tokens.length||!Number.isFinite(v))throw Error('result');return v;
}
function calculate(){
 if(!expr.trim())return;
 if(!allowed.test(expr)||/[+*/.%-]$/.test(expr)){$('basic-calc-status').textContent='Өрнекті тексеріңіз.';return;}
 try{const value=evaluateExpression(expr);expr=String(Number(value.toPrecision(12)));finished=true;$('basic-calc-status').textContent='Нәтиже';render();}
 catch{$('basic-calc-status').textContent='Өрнекті есептеу мүмкін болмады.';}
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
