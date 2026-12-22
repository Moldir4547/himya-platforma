const addResearchLink=()=>{const nav=document.querySelector('#main-nav');if(!nav)return;const anchor=[...nav.querySelectorAll('a')].find(a=>a.textContent.trim()==='Жеке кабинет');if(!anchor)return;for(const [id,file,title] of [['syllabus','syllabus-map.html','15 дәріс картасы'],['research','research-cabinet.html','Білім паспорты'],['feedback','feedback.html','Пікірлер мен ұсыныстар']]){if(nav.querySelector('[data-extra-link="'+id+'"]'))continue;const a=document.createElement('a');a.dataset.extraLink=id;a.href=new URL(file,document.baseURI).href;a.target='_blank';a.rel='noopener';a.textContent=title;nav.insertBefore(a,anchor);}};new MutationObserver(addResearchLink).observe(document.querySelector('#app')||document.documentElement,{childList:true,subtree:true});addResearchLink();
/* The app replaces the page after internal navigation. Resolve the map
   anchor after that render as well as on direct visits and Back. */
let lastMap;
function revealMap(){
 const map=location.hash==='#continuity-ladder' && document.getElementById('continuity-ladder');
 if(map && map!==lastMap) requestAnimationFrame(()=>{
   if(map.isConnected && location.hash==='#continuity-ladder') map.scrollIntoView({block:'start',behavior:'instant'});
 });
 lastMap=map;
}
new MutationObserver(revealMap).observe(document.querySelector('#app'),{childList:true});
window.addEventListener('hashchange',revealMap);
revealMap();
