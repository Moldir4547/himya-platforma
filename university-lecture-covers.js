// Decorative lecture previews are matched to the numbered university files.
// They never replace, reorder or re-create the actual resource cards.
export const UNIVERSITY_LECTURE_TOPICS=Object.freeze([
 'Бейорганикалық қосылыстардың негізгі кластары',
 'Атом-молекулалық ілім және химияның негізгі заңдары',
 'Эквивалент және эквивалент заңы',
 'Атом құрылысы',
 'Атом құрылысының кванттық моделі',
 'Периодтық жүйе және периодтық заң',
 'Химиялық байланыстар және валенттік байланыс әдісі',
 'Молекулалық орбитальдар әдісі',
 'Химиялық процестердің энергетикасы мен бағыты',
 'Химиялық реакциялар кинетикасы',
 'Ерітінділер және ерігіштік',
 'Электролиттік диссоциациялану теориясы',
 'Судың электролиттік диссоциациялануы',
 'Комплексті қосылыстар',
 'Тотығу-тотықсыздану реакциялары'
]);
export function isUniversityLectureRoute(path=''){
 return /^(?:\/himya-platforma)?\/universitet\/teoriya\/?$/.test(String(path));
}
export function lectureCoverCell(filename=''){
 const match=String(filename).match(/(?:^|[\s._-])(?:дәріс|лекция|lecture)\s*(?:№|#)?\s*(\d+)(?=$|[\s.,:;_-])/iu);
 const n=Number(match?.[1]);
 if(!Number.isInteger(n)||n<1||n>UNIVERSITY_LECTURE_TOPICS.length)return null;
 const i=n-1;
 return {number:n,topic:UNIVERSITY_LECTURE_TOPICS[i],x:(i%4)*100/3,y:Math.floor(i/4)*100/3};
}
export function enhanceUniversityLectureCards(root,path){
 if(!root)return 0;
 const active=isUniversityLectureRoute(path);
 if(!active){
  for(const cover of root.querySelectorAll('[data-university-lecture-cover]'))cover.remove();
  for(const list of root.querySelectorAll('[data-university-lecture-grid]'))list.removeAttribute('data-university-lecture-grid');
  return 0;
 }
 let count=0;
 for(const list of root.querySelectorAll('.document-hub .resource-list')){
  let covered=0;
  for(const card of list.querySelectorAll(':scope > .resource-card')){
   const cell=lectureCoverCell(card.querySelector(':scope > strong')?.textContent);
   let cover=card.querySelector(':scope > [data-university-lecture-cover]');
   if(!cell){cover?.remove();continue;}
   if(!cover){cover=card.ownerDocument.createElement('span');cover.className='university-lecture-cover';cover.setAttribute('aria-hidden','true');card.prepend(cover);}
   if(cover.dataset.universityLectureCover!==String(cell.number)){
    cover.dataset.universityLectureCover=String(cell.number);
    cover.style.setProperty('--lecture-x',cell.x+'%');
    cover.style.setProperty('--lecture-y',cell.y+'%');
   }
   covered++;count++;
  }
  if(covered)list.setAttribute('data-university-lecture-grid','');
  else list.removeAttribute('data-university-lecture-grid');
 }
 return count;
}
if(typeof document!=='undefined'){
 const start=()=>{
  const root=document.querySelector('#app');
  if(!root)return;
  const update=()=>enhanceUniversityLectureCards(root,location.pathname);
  let queued=false;
  const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;update();});};
  new MutationObserver(schedule).observe(root,{subtree:true,childList:true,characterData:true});
  window.addEventListener('popstate',schedule);
  update();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
}
