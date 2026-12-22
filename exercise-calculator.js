export function exerciseCalculatorMarkup(){
 return '<section class="exercise-calculator" data-exercise-calculator aria-label="Есепке арналған кәдімгі калькулятор">'+
 '<div class="exercise-calculator-heading"><strong>🧮 Кәдімгі калькулятор</strong><span>Есептеу нәтижесін жауапқа көшіруге болады</span></div>'+
 '<label class="exercise-calculator-label">Калькулятор экраны<input type="text" data-calc-display inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0" aria-label="Калькулятор экраны"></label>'+
 '<div class="exercise-calculator-keys">'+
 [['7','8','9','/'],['4','5','6','*'],['1','2','3','-'],['0','.','%','+'],['(',')','⌫','=']].map(row=>row.map(key=>'<button type="button" data-calc-key="'+key+'"'+(key==='='?' class="calc-equals"':'')+' aria-label="'+({'/':'Бөлу','*':'Көбейту','-':'Азайту','+':'Қосу','⌫':'Соңғы таңбаны өшіру','=':'Есептеу'}[key]||key)+'">'+({'/':'÷','*':'×','-':'−','+':'+'}[key]||key)+'</button>').join('')).join('')+
 '</div><div class="exercise-calculator-actions"><button type="button" data-calc-clear>AC</button><button type="button" data-calc-use disabled>Жауап өрісіне енгізу ↓</button></div>'+
 '<p class="exercise-calculator-status" data-calc-status role="status" aria-live="polite">Сандар мен амалдарды енгізіңіз.</p></section>';
}
function evaluate(source){
 const text=String(source).replace(/,/g,'.').replace(/\s+/g,'');
 if(!text||text.length>100||!/[0-9]/.test(text))throw Error('Есептеу өрнегін енгізіңіз.');
 const tokens=text.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/%]/g)||[];
 if(tokens.join('')!==text)throw Error('Өрнекте рұқсат етілмеген таңба бар.');
 let i=0;
 function primary(){
  const token=tokens[i++];
  if(token==='+'||token==='-'){const n=primary();return token==='-'?-n:n;}
  if(token==='('){const n=add();if(tokens[i++]!==')')throw Error('Жақша толық жабылмаған.');return percent(n);}
  if(!token||!/^\d|^\./.test(token))throw Error('Санды дұрыс енгізіңіз.');
  return percent(Number(token));
 }
 function percent(n){while(tokens[i]==='%'){i++;n/=100;}return n;}
 function multiply(){let n=primary();while(tokens[i]==='*'||tokens[i]==='/'){const op=tokens[i++],v=primary();if(op==='/'&&v===0)throw Error('Нөлге бөлуге болмайды.');n=op==='*'?n*v:n/v;}return n;}
 function add(){let n=multiply();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],v=multiply();n=op==='+'?n+v:n-v;}return n;}
 const result=add();
 if(i!==tokens.length||!Number.isFinite(result))throw Error('Өрнекті есептеу мүмкін болмады.');
 return Number(result.toPrecision(12));
}
export function wireExerciseCalculator(card){
 const root=card.querySelector('[data-exercise-calculator]');
 if(!root)return;
 const display=root.querySelector('[data-calc-display]'),status=root.querySelector('[data-calc-status]');
 const clear=root.querySelector('[data-calc-clear]'),use=root.querySelector('[data-calc-use]');
 let expression='',hasResult=false;
 const setStatus=value=>{status.textContent=value;};
 const setDisplay=()=>{display.value=expression;use.disabled=!hasResult||!card.querySelector('.exercise-check input');};
 function append(key){
  if(hasResult&&/[0-9.(]/.test(key))expression='';
  hasResult=false;expression+=key;
  if(expression.length>100)expression=expression.slice(0,100);
  setDisplay();setStatus('');
 }
 function calculate(){
  expression=display.value.trim();
  try{const value=evaluate(expression);expression=String(value);hasResult=true;setDisplay();setStatus('Нәтиже: '+expression);}
  catch(error){hasResult=false;setDisplay();setStatus(error.message);}
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.calcKey!==undefined){
   const key=button.dataset.calcKey;
   if(key==='='){calculate();return;}
   if(key==='⌫'){expression=expression.slice(0,-1);hasResult=false;setDisplay();setStatus('');return;}
   append(key);return;
  }
  if(button===clear){expression='';hasResult=false;setDisplay();setStatus('Калькулятор тазартылды.');return;}
  if(button===use){
   const answer=card.querySelector('.exercise-check input');
   if(!answer||!hasResult)return;
   answer.value=expression;
   answer.dispatchEvent(new Event('input',{bubbles:true}));
   answer.focus();
   setStatus('Нәтиже сандық жауап өрісіне енгізілді. Енді жауапты тексеріңіз.');
  }
 });
 display.addEventListener('input',()=>{expression=display.value;hasResult=false;setDisplay();setStatus('');});
 display.addEventListener('keydown',event=>{
  if(event.key==='Enter'){event.preventDefault();calculate();}
  if(event.key==='Escape'){expression='';hasResult=false;setDisplay();setStatus('');}
 });
 setDisplay();
}
