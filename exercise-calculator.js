const FORMULA_REFERENCE = [
 ['ρ = m / V','Тығыздық','ρ — тығыздық; m — масса; V — көлем.','кг/м³; г/см³; г/мл'],
 ['n = m / M','Зат мөлшері','n — зат мөлшері; m — масса; M — молярлық масса.','моль; г; г/моль'],
 ['M = m / n','Молярлық масса','Бір моль заттың массасы.','г/моль; кг/моль'],
 ['Mᵣ = Σ(Aᵣ × N)','Салыстырмалы молекулалық масса','Aᵣ — салыстырмалы атомдық масса; N — элемент атомдарының саны.','Өлшем бірлігі жоқ'],
 ['ω = m(зат) / m(қоспа) × 100%','Массалық үлес','Компонент массасының қоспа немесе ерітінді массасына қатынасы.','%'],
 ['β = m / V','Массалық концентрация','Еріген зат массасының ерітінді көлеміне қатынасы.','г/л; г/дм³'],
 ['C = n / V','Молярлық концентрация','C — молярлық концентрация; V — ерітінді көлемі.','моль/л; моль/дм³'],
 ['C₁V₁ = C₂V₂','Ерітіндіні сұйылту','Еріген зат мөлшері өзгермеген кездегі концентрация мен көлем байланысы.','C — моль/л; V — л (немесе бірдей көлем бірлігі)'],
 ['V = n · Vₘ','Газдың молярлық көлемі','Vₘ — молярлық көлем; қалыпты жағдайға жуық мәні 22,414 л/моль (0 °C; 101,325 кПа).','V — л; n — моль; Vₘ — л/моль'],
 ['PV = nRT','Идеал газ күйінің теңдеуі','R = 8,314 Дж/(моль·К); температураны Кельвинмен алыңыз.','P — Па; V — м³; n — моль; T — К'],
 ['D(A/B) = M(A) / M(B)','Газдың салыстырмалы тығыздығы','Бірдей температура мен қысымда газдардың молярлық массаларының қатынасы. Ауа үшін M ≈ 29 г/моль.','Өлшем бірлігі жоқ'],
 ['n(A)/ν(A) = n(B)/ν(B)','Стехиометриялық қатынас','ν — теңестірілген реакция теңдеуіндегі коэффициент. Алдымен теңдеуді теңестіріңіз.','n — моль; ν — өлшемсіз'],
 ['η = m(нақты) / m(теориялық) × 100%','Өнім шығымы','Нақты алынған өнім массасының теориялық массаға қатынасы.','%'],
 ['M(eq) = M / z','Эквиваленттің молярлық массасы','z — реакцияға тәуелді эквиваленттік фактор; реакция түрін ескеріңіз.','г/экв'],
 ['N = n · Nₐ','Бөлшектер саны','Nₐ = 6,02214076 × 10²³ моль⁻¹ — Авогадро тұрақтысы.','N — бөлшек саны; n — моль'],
 ['T = t + 273,15','Температураны Кельвинге ауыстыру','Газ заңдарында абсолют температура қолданылады.','T — К; t — °C'],
 ['1 атм = 101 325 Па','Қысым бірліктері','1 атм = 101,325 кПа = 760 мм сын. бағ.; 1 бар = 100 000 Па.','Па; кПа; атм; бар'],
 ['pH = −lg[H⁺]','Сутектік көрсеткіш','Мектептік жуық есептеуде [H⁺] — сутек иондарының молярлық концентрациясы.','pH — өлшем бірлігі жоқ; [H⁺] — моль/л']
];
export function exerciseCalculatorMarkup(){
 const reference=FORMULA_REFERENCE.map(([formula,name,meaning,unit])=>
  '<tr data-reference-entry data-search="'+[formula,name,meaning,unit].join(' ').toLocaleLowerCase('kk-KZ')+'"><th scope="row"><strong>'+formula+'</strong><small>'+name+'</small></th><td>'+meaning+'<small class="formula-unit"><b>Өлшем бірлігі:</b> '+unit+'</small></td></tr>'
 ).join('');
 return '<div class="exercise-tools-grid">'+
 '<section class="exercise-calculator" data-exercise-calculator aria-label="Есепке арналған кәдімгі калькулятор">'+
 '<div class="exercise-calculator-heading"><strong>🧮 Кәдімгі калькулятор</strong><span>Нәтижені жауап өрісіне көшіруге болады</span></div>'+
 '<label class="exercise-calculator-label">Калькулятор экраны<input type="text" data-calc-display inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0" aria-label="Калькулятор экраны"></label>'+
 '<div class="exercise-calculator-keys">'+
 [['7','8','9','/'],['4','5','6','*'],['1','2','3','-'],['0','.','%','+'],['(',')','⌫','=']].map(row=>row.map(key=>'<button type="button" data-calc-key="'+key+'"'+(key==='='?' class="calc-equals"':'')+' aria-label="'+({'/':'Бөлу','*':'Көбейту','-':'Азайту','+':'Қосу','⌫':'Соңғы таңбаны өшіру','=':'Есептеу'}[key]||key)+'">'+({'/':'÷','*':'×','-':'−','+':'+'}[key]||key)+'</button>').join('')).join('')+
 '</div><div class="exercise-calculator-actions"><button type="button" data-calc-clear>AC</button><button type="button" data-calc-use disabled>Жауап өрісіне енгізу ↓</button></div>'+
 '<p class="exercise-calculator-status" data-calc-status role="status" aria-live="polite">Сандар мен амалдарды енгізіңіз.</p></section>'+
 '<aside class="exercise-formula-reference" aria-label="Химиялық есеп формулалары мен өлшем бірліктері">'+
 '<div class="formula-reference-heading"><strong>📘 Формулалар анықтамалығы</strong><span>Формула · белгіленуі · өлшем бірлігі</span></div>'+
 '<label class="formula-reference-search">Формула немесе шаманы іздеу<input type="search" data-reference-search placeholder="Мысалы: тығыздық, қысым, моль"></label>'+
 '<div class="formula-reference-scroll"><table class="formula-reference-table"><thead><tr><th>Формула / атауы</th><th>Түсіндірме және өлшем бірлігі</th></tr></thead><tbody data-reference-list>'+reference+'</tbody></table><p data-reference-empty hidden>Сұрауыңыз бойынша формула табылмады.</p></div>'+
 '<p class="formula-reference-note">Ескерту: есептеуден бұрын барлық шаманы бір жүйедегі өлшем бірлігіне келтіріңіз.</p></aside></div>';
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
 const reference=root.parentElement?.querySelector('[data-reference-search]');
 const list=root.parentElement?.querySelector('[data-reference-list]');
 const empty=root.parentElement?.querySelector('[data-reference-empty]');
 reference?.addEventListener('input',()=>{
  const query=reference.value.trim().toLocaleLowerCase('kk-KZ');
  let visible=0;
  list?.querySelectorAll('[data-reference-entry]').forEach(row=>{
   const show=!query||row.dataset.search.includes(query);
   row.hidden=!show;if(show)visible++;
  });
  if(empty)empty.hidden=visible>0;
 });
 setDisplay();
}
