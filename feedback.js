const $=id=>document.getElementById(id);
const config=window.__CHEM_CONFIG__||{};
const root=String(config.supabaseUrl||'').replace(/\\/$/,'');
const key=config.supabaseAnonKey||'';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg=(id,value,error=false)=>{const el=$(id);el.textContent=value;el.classList.toggle('status-error',error);};
// The session is read from the existing ChemBridge Supabase store convention.
// No passwords or service-role keys are stored or transmitted by this page.
const sessionKey='chem_supabase_session_v1';
function readSession(){try{return JSON.parse(localStorage.getItem(sessionKey)||'null');}catch{return null;}}
async function token(){let s=readSession();if(!s?.access_token)return null;const exp=s.expires_at||0;if(exp*1000>Date.now()+60000)return s.access_token;
 if(!s.refresh_token)return null;
 const response=await fetch(root+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'apikey':key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.refresh_token})});
 if(!response.ok)throw Error('Сессия аяқталды. Қайта кіріңіз.');const next=await response.json();s={...s,...next,expires_at:next.expires_at||Math.floor(Date.now()/1000)+(next.expires_in||3600)};
 localStorage.setItem(sessionKey,JSON.stringify(s));return s.access_token;
}
const headers=(access,extra={})=>({'apikey':key,'Content-Type':'application/json',...(access?{Authorization:'Bearer '+access}:{}),...extra});
async function api(path,options={}){if(!root||!key)throw Error('Пікір қызметі әлі қосылмаған.');const r=await fetch(root+'/rest/v1/'+path,{...options,headers:headers(options.access,options.headers)});const json=await r.json().catch(()=>null);if(!r.ok)throw Error(json?.message||json?.hint||'Пікір қызметінде қате бар. Әкімшіге хабарласыңыз.');return json;}
let loggedIn=false,isAdmin=false;
const reviewText=r=>'<article class="review-card"><header><strong>'+escape(r.nickname)+'</strong><span class="stars" aria-label="'+r.rating+' / 5">'+('★'.repeat(r.rating)+'☆'.repeat(5-r.rating))+'</span></header><p>'+escape(r.body)+'</p><small>'+new Date(r.created_at).toLocaleDateString('kk-KZ')+'</small></article>';
async function loadReviews(){
 try{const rows=await api('chembridge_reviews?status=eq.approved&select=id,nickname,rating,body,created_at&order=created_at.desc&limit=30');$('review-list').innerHTML=rows.length?rows.map(reviewText).join(''):'Алғашқы пікірді қалдырыңыз!';}
 catch(e){msg('review-list','Жарияланған пікірлерді жүктеу мүмкін болмады. Дерекқордың пікірлер кестесі қосылғанын тексеріңіз.',true);}
}
async function loadPending(){if(!isAdmin)return;try{const access=await token();if(!access)return;const rows=await api('chembridge_reviews?status=eq.pending&select=id,nickname,rating,body,created_at&order=created_at.asc&limit=100',{access});
 $('review-pending').innerHTML=rows.length?rows.map(r=>'<article class="review-card" data-review="'+r.id+'">'+reviewText(r)+'<button class="primary" type="button" data-action="approved">Мақұлдау</button><button class="secondary" type="button" data-action="rejected">Қабылдамау</button></article>').join(''):'Мақұлдауды күтіп тұрған пікір жоқ.';
 }catch(e){msg('review-pending',e.message,true);}}
$('review-pending').onclick=async event=>{const b=event.target.closest('[data-action]'),card=b?.closest('[data-review]');if(!card||!isAdmin)return;b.disabled=true;try{const access=await token();if(!access)throw Error('Қайта кіріңіз.');await api('rpc/moderate_chembridge_review',{method:'POST',access,body:JSON.stringify({p_id:card.dataset.review,p_status:b.dataset.action})});await Promise.all([loadPending(),loadReviews()]);}catch(e){alert(e.message);b.disabled=false;}};
async function initReviews(){if(!root||!key){msg('review-auth','Пікірлерді серверге сақтау үшін Supabase бапталуы қажет.',true);return;}try{const access=await token();if(access){const rows=await api('profiles?select=id,role&limit=1',{access});loggedIn=rows.length>0;isAdmin=rows.some(r=>r.role==='admin');}
 $('review-form').hidden=!loggedIn;$('review-admin').hidden=!isAdmin;
 $('review-auth').innerHTML=loggedIn?'Жүйеге кірдіңіз. Пікіріңіз тек модерациядан кейін көрсетіледі.':'Пікір қалдыру үшін алдымен <a href="./login">жүйеге кіріңіз</a>. Жарияланған пікірлерді бәрі көре алады.';
 if(isAdmin)loadPending();
 }catch(e){msg('review-auth','Кіру күйін тексеру мүмкін болмады. Сайтқа қайта кіріп көріңіз.',true);}
}
$('review-form').onsubmit=async event=>{event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const submit=$('review-submit');submit.disabled=true;msg('review-status','Пікір жіберіліп жатыр…');
 try{const access=await token();if(!access)throw Error('Алдымен жүйеге кіріңіз.');const nickname=$('review-nickname').value.trim(),body=$('review-body').value.trim(),rating=Number($('review-rating').value);
 if(nickname.length<2||nickname.length>32||body.length<10||body.length>1000||rating<1||rating>5||!Number.isInteger(rating))throw Error('Атау, баға және пікір ұзындығын тексеріңіз.');
 await api('rpc/submit_chembridge_review',{method:'POST',access,body:JSON.stringify({p_nickname:nickname,p_rating:rating,p_body:body})});
 form.reset();msg('review-status','Рақмет! Пікіріңіз қабылданды. Әкімші мақұлдаған соң жарияланады.');if(isAdmin)loadPending();
 }catch(e){msg('review-status',e.message,true);}finally{submit.disabled=false;}};
loadReviews();initReviews();
