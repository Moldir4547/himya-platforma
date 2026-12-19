// Map by the existing lesson topic/path, not the number printed in an uploaded file.
export const UNIVERSITY_LABS = [
 {slug:'zerthanalyq-sabaq-beiorganikalyq-qosylystardyn-negizgi-klastary-oksidter-qyshqyldar-negizder-tuzdar',file:'university-lab-classes.html',title:'Қышқылдар, негіздер және тұздар',description:'Заттардың қасиеттерін тәжірибеде бақылап, реакция теңдеулерін салыстырыңыз.'},
 {slug:'zerthanalyq-sabaq-5-komirteginin-iv-oksidinin-salystyrmaly-moldik-massasyn-anyqtau',file:'university-lab-co2.html',title:'CO₂ молярлық массасын анықтау',description:'Жағдайларды тіркеп, колбаны өлшеңіз, газбен толтырыңыз және нәтижені есептеңіз.',note:'Авторлық HTML файлда №4 деп белгіленген. Платформада осы тақырып №5 зертханалық сабаққа сәйкес келеді.'},
 {slug:'zerthanalyq-sabaq-4-metall-ekvialentin-sudy-ygystyru-adisimen-anyqtau-magniidin-ekvivalenttik-massasyn-anyqtau',file:'university-lab-metal.html',title:'Металдың эквиваленттік массасын анықтау',description:'Аспапты құрастырып, герметикалығын тексеріңіз. Металды өлшеп, бөлінген сутек көлемі арқылы эквиваленттік массасын есептеңіз.',note:'Авторлық HTML файлда №3 деп белгіленген. Платформада осы тақырып №4 зертханалық сабаққа сәйкес келеді.'}
 ,{slug:'reaction-rate-equilibrium',file:'university-lab-kinetics.html',title:'Химиялық реакция жылдамдығы және химиялық тепе-теңдік',description:'Концентрация мен температураның әсерін, кейін тепе-теңдіктің ығысуын қадаммен бақылаңыз.',note:'Жүктелген авторлық HTML нұсқа · №5.',matchTopic:'kinetics'}
 ,{slug:'solution-preparation',file:'university-lab-solutions.html',fullFile:'university-lab-solutions-full.html',title:'Әртүрлі концентрациялы ерітінділер дайындау',description:'Концентрлі ерітіндіден сұйылту, құрғақ тұздан ерітінді дайындау, масса мен көлемді есептеу және ареометрмен тығыздықты өлшеу.',note:'№6 жұмыстың толық нұсқасында бес тәжірибе бар, соның ішінде натрий карбонатының кристаллогидратынан 5 % ерітінді дайындау.',matchTopic:'solutions'}
 ,{slug:'zerthanalyq-sabaq-13-sudyn-iondyq-kobeitindisi-sutegindik-korsetkish-tuzdar-gidrolizi',file:'university-lab-hydrolysis.html',title:'Тұздардың гидролизі',description:'Индикатор арқылы pH анықтаңыз, тұз ерітінділерінің ортасын салыстырыңыз және температура, сұйылту мен қышқыл қосудың гидролизге әсерін бақылаңыз.',note:'Авторлық HTML файлда №9 деп белгіленген. Платформада осы тақырып №13 зертханалық сабаққа сәйкес келеді.',matchTopic:'hydrolysis'}
 ,{slug:'zerthanalyq-sabaq-15-totygu-totyqsyzdanu-reakciyalary',file:'university-lab-redox.html',title:'Тотығу-тотықсыздану реакциялары',description:'Виртуалды тәжірибелерде түс өзгерісін бақылап, реакцияларды электрондық баланс арқылы түсіндіріңіз.',note:'Авторлық файлда №11, ал платформадағы тізімде бұл тақырып №15 болып берілген.',matchTopic:'redox'}
 ,{slug:'zerthanalyq-sabaq-14-kompleksti-qosylystar',file:'university-lab-complexes.html',title:'Комплексті қосылыстар',description:'Комплекс иондарының түзілуін виртуалды тәжірибеде бақылап, ерітінділердің түсін салыстырыңыз.',note:'Авторлық файлда №10, ал платформадағы тізімде бұл тақырып №14 болып берілген.',matchTopic:'complexes'}
 ,{slug:'zerthanalyq-sabaq-12-elektrolittik-dissociaciya-elektrolit-eritindilerdegi-reakciyalar-erigishtik-kobeitindisi',file:'university-lab-electrolytes.html',title:'Электролиттер',description:'Электролиттер мен ион алмасу реакцияларына арналған екі виртуалды тәжірибе жинағы.',matchTopic:'electrolytes',companion:{file:'university-lab-ion-exchange.html',title:'Ион алмасу реакциялары'}}
];
// The atlas is keyed by the existing simulation file, never by display order
// or the inconsistent number printed on a teacher-supplied HTML file.
export const UNIVERSITY_LAB_COVER_ORDER=Object.freeze([
 'university-lab-classes.html','university-lab-metal.html','university-lab-co2.html',
 'university-lab-kinetics.html','university-lab-solutions.html','university-lab-electrolytes.html',
 'university-lab-hydrolysis.html','university-lab-complexes.html','university-lab-redox.html','safety'
]);
export function universityLabCoverCell(file){
 const index=UNIVERSITY_LAB_COVER_ORDER.indexOf(file);
 if(index<0)return null;
 return {x:(index%4)*100/3,y:Math.floor(index/4)*100/3};
}
function insertLabCover(parent,file,before=null){
 const cell=universityLabCoverCell(file);
 if(!cell||!parent||parent.querySelector(':scope > [data-university-lab-cover]'))return;
 const image=parent.ownerDocument.createElement('span');
 image.className='university-lab-cover';
 image.dataset.universityLabCover=file;
 image.setAttribute('aria-hidden','true');
 image.style.setProperty('--lab-cover-x',cell.x+'%');
 image.style.setProperty('--lab-cover-y',cell.y+'%');
 parent.insertBefore(image,before||parent.firstChild);
}
const course='/universitet/ozin-ozi-daiyndau';
export function labForPath(path,title=''){
 const clean=path.replace(/^\/himya-platforma(?=\/|$)/,'').replace(/\/$/,'');
 const exact=UNIVERSITY_LABS.find(lab=>clean===course+'/'+lab.slug);
 if(exact)return exact;
 // Existing administrator-created URLs can vary; match the complete topic,
 // never the printed laboratory number, and only inside this lab course.
 if(clean.startsWith(course+'/')&&/жылдам/iu.test(title)&&/тепе[\s–—-]*тең/iu.test(title))return UNIVERSITY_LABS.find(lab=>lab.matchTopic==='kinetics');
 if(clean.startsWith(course+'/')&&/ерітінді/iu.test(title)&&/(?:дайында|даярла)/iu.test(title))return UNIVERSITY_LABS.find(lab=>lab.matchTopic==='solutions');
 if(clean.startsWith(course+'/')&&/электролиттік\s+диссоциация/iu.test(title))return UNIVERSITY_LABS.find(lab=>lab.matchTopic==='electrolytes');
 if(clean.startsWith(course+'/')&&/гидролиз/iu.test(title))return UNIVERSITY_LABS.find(lab=>lab.matchTopic==='hydrolysis');
 if(clean.startsWith(course+'/')&&/комплекс(?:ті|тік)\s+қосылыстар/iu.test(title))return UNIVERSITY_LABS.find(lab=>lab.matchTopic==='complexes');
 if(clean.startsWith(course+'/')&&/тотығу[\s–—-]+тотықсыздану/iu.test(title))return UNIVERSITY_LABS.find(lab=>lab.matchTopic==='redox');
}
export function bindUniversityLabs(root,pathname=location.pathname){
 const path=pathname.replace(/^\/himya-platforma(?=\/|$)/,'').replace(/\/$/,'');
 const detailLab=labForPath(path,root.querySelector('h1')?.textContent||'');
 if(path!==course&&!detailLab)return;
 function insert(lab,anchor){
  if(!anchor||root.querySelector('[data-university-lab="'+lab.slug+'"]'))return;
  const section=document.createElement('section');
  section.className='university-html-lab';
  section.dataset.universityLab=lab.slug;
  const heading=document.createElement('h2');heading.textContent='Виртуалды зертхана · '+lab.title;
  const copy=document.createElement('p');copy.textContent=lab.description;
  section.append(heading,copy);
  if(lab.note){const note=document.createElement('p');note.className='university-lab-note';note.textContent=lab.note;section.append(note);}
  function addSimulation(sim,label,linkLabel){
  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent=label;details.append(summary);
  const frame=document.createElement('iframe');
  frame.title=sim.title;frame.setAttribute('sandbox','allow-scripts');
  const url=new URL(sim.file,document.baseURI).href;
  details.addEventListener('toggle',()=>{if(details.open&&!frame.hasAttribute('src'))frame.src=url;});
  details.append(frame);section.append(details);
  const link=document.createElement('a');
  link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=linkLabel;
  section.append(link);
  }
  addSimulation(lab,lab.companion?'№7 · Электролиттерді ашу':'Виртуалды нұсқаны ашу',lab.companion?'№7 · Жеке бетте ашу ↗':'Жеке бетте ашу ↗');
  if(lab.companion)addSimulation(lab.companion,'№8 · Ион алмасу реакцияларын ашу','№8 · Жеке бетте ашу ↗');
  if(lab.fullFile){
   const full=document.createElement('a');full.href=new URL(lab.fullFile,document.baseURI).href;
   full.target='_blank';full.rel='noopener noreferrer';full.textContent='№6 толық нұсқаны ашу · 5 тәжірибе ↗';
   section.append(document.createElement('br'),full);
  }
  anchor.after(section);
 }
 if(path===course){
  root.querySelectorAll('a.lms-unit-card').forEach(card=>{
   const lab=labForPath(new URL(card.getAttribute('href'),document.baseURI).pathname,card.textContent);
   if(lab){card.dataset.universityLabCard=lab.file;insertLabCover(card,lab.file);insert(lab,card);}
  });
  // The existing first safety lesson is in course materials, not a child module.
  for(const materials of root.querySelectorAll('.lms-course-materials')){
   const content=materials.querySelector(':scope > .rich-content');
   if(content&&/сақтық\s+шаралары|қауіпсіздік\s+техникасы/iu.test(content.textContent)){
    materials.dataset.universityLabSafety='';insertLabCover(materials,'safety',content);
   }
  }
 }else{
  const main=root.querySelector('.lesson-main');
  insert(detailLab,main?.querySelector('.resource-list')||main?.querySelector('.lesson-body'));
 }
}
