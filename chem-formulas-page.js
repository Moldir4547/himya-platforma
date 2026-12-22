import {COMPOUNDS, FORMULA_CATEGORIES, prettyFormula, searchCompounds} from './chem-formula-catalog.js';
import {attachMolarMassCalculator} from './chem-molar-mass.js';
const $=id=>document.getElementById(id);
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const featured=['H2O','CO2','H2SO4','NaCl','Ca(OH)2','Al2(SO4)3','CuSO4·5H2O','K4[Fe(CN)6]'];
if($('molar-mass-form')){
 const suggest=$('formula-suggestions');
 suggest.innerHTML=COMPOUNDS.map(item=>'<option value="'+escape(item.formula)+'" label="'+escape(item.name)+'"></option>').join('');
 $('featured-formulas').innerHTML=featured.map(formula=>'<button type="button" data-molar-example="'+escape(formula)+'">'+escape(prettyFormula(formula))+'</button>').join('');
 attachMolarMassCalculator();
 const formula=new URL(location.href).searchParams.get('formula');
 if(formula&&formula.length<=140){
   $('molar-formula').value=formula;
   $('molar-mass-form').requestSubmit();
 }else{
   $('molar-mass-form').requestSubmit();
 }
}
if($('formula-list')){
 const search=$('formula-search'),category=$('formula-category');
 category.innerHTML+='
'+FORMULA_CATEGORIES.map(item=>'<option value="'+escape(item)+'">'+escape(item)+'</option>').join('');
 function render(){
  const list=searchCompounds(search.value,category.value);
  $('formula-count').textContent='Табылған формулалар: '+list.length+' / '+COMPOUNDS.length;
  $('formula-list').innerHTML=list.map(item=>
    '<article class="compound-card"><span class="category">'+escape(item.category)+'</span><div class="formula">'+escape(prettyFormula(item.formula))+'</div><h3>'+escape(item.name)+'</h3><p>'+escape(item.description)+'</p><a href="molar-mass-calculator.html?formula='+encodeURIComponent(item.formula)+'">Массасын есептеу →</a></article>'
  ).join('')||'<p>Сәйкес қосылыс табылмады. Басқа атау немесе формула енгізіңіз.</p>';
 }
 const q=new URL(location.href).searchParams.get('q');
 if(q&&q.length<100)search.value=q;
 search.addEventListener('input',render);category.addEventListener('change',render);render();
}
