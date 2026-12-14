import { createStore } from "./store.js";

const store = createStore();
const $ = (selector, root=document) => root.querySelector(selector);
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const num = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const pct = row => row?.max_score > 0 && row?.score !== null && row?.score !== undefined ? Math.round(num(row.score) / num(row.max_score) * 100) : null;
const date = value => value ? new Intl.DateTimeFormat("kk-KZ",{dateStyle:"medium"}).format(new Date(value)) : "—";
const appHref = path => new URL(String(path || "").replace(/^\/+/, ""), new URL("./", document.location.href)).href;
let currentUser = null;
let personalRows = [];
let contentItems = [];
let adminData = null;

function showState(id) {
  ["#loading","#login-required","#load-error","#dashboard"].forEach(selector => $(selector).hidden = selector !== id);
}
function metric(label,value,note="") {
  return `<article class="metric-card"><span>${esc(label)}</span><strong>${esc(value)}</strong><small>${esc(note)}</small></article>`;
}
function rowTitle(row) {
  const item = contentItems.find(entry => entry.id === row.item_id);
  return { title:item?.title || row.title || row.item_id || "Оқу материалы", path:item?.path || "" };
}
function personalCsv() {
  const rows = [["item_id","topic","progress_percent","completed","score","max_score","score_percent","attempt_count","tested_at","updated_at"]];
  personalRows.forEach(row => {
    const item = rowTitle(row);
    rows.push([row.item_id,item.title,row.progress ?? 0,row.completed ? 1 : 0,row.score ?? "",row.max_score ?? "",pct(row) ?? "",row.attempt_count ?? "",row.tested_at ?? "",row.updated_at ?? ""]);
  });
  return makeCsv(rows);
}
function makeCsv(rows) {
  const cell = value => '"' + String(value ?? "").replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""') + '"';
  return "\ufeff" + rows.map(row => row.map(cell).join(",")).join("\r\n");
}
function downloadCsv(name, rows) {
  const blob = new Blob([makeCsv(rows)],{type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}
function renderPersonal() {
  const tested = personalRows.filter(row => pct(row) !== null);
  const avgScore = tested.length ? Math.round(tested.reduce((sum,row)=>sum+pct(row),0)/tested.length) + "%" : "—";
  const avgProgress = personalRows.length ? Math.round(personalRows.reduce((sum,row)=>sum+num(row.progress),0)/personalRows.length) + "%" : "—";
  const completed = personalRows.filter(row=>row.completed).length;
  $("#learner-name").textContent = currentUser.display_name || currentUser.full_name || "Химиялық білім паспортым";
  $("#learner-meta").textContent = [currentUser.participant_type || "Қатысушы",currentUser.role==="admin"?"Әкімші":""].filter(Boolean).join(" · ");
  $("#passport-metrics").innerHTML = [
    metric("Оқу жазбалары",personalRows.length,"Платформада сақталған тақырыптар"),
    metric("Аяқталған бөлімдер",completed,"Аяқталды деп белгіленген"),
    metric("Орташа тест нәтижесі",avgScore,tested.length ? tested.length+" бағаланған жазба" : "Тест нәтижесі әзірге жоқ"),
    metric("Орташа оқу прогресі",avgProgress,"Тақырыптар бойынша орташа көрсеткіш")
  ].join("");

  const rows = personalRows.map(row => ({...row,...rowTitle(row),scorePercent:pct(row)})).sort((a,b)=>(a.scorePercent ?? 101)-(b.scorePercent ?? 101));
  $("#personal-results").innerHTML = rows.length ? '<div class="result-list">' + rows.map(row => {
    const progress = Math.max(0,Math.min(100,num(row.progress)));
    const needsWork = row.scorePercent !== null && row.scorePercent < 70;
    const status = row.completed ? "Аяқталған" : needsWork ? "Қайталау ұсынылады" : "Оқу жалғасуда";
    return `<article class="result-row">
      <div><span class="result-title">${esc(row.title)}</span><small class="result-sub">${row.tested_at ? "Соңғы тест: "+esc(date(row.tested_at)) : "Тест дерегі жоқ"}</small></div>
      <div class="progress-cell"><div class="progress-track" aria-label="Оқу прогресі ${progress}%"><div class="progress-fill" style="width:${progress}%"></div></div><small class="result-sub">Оқу прогресі · ${progress}%</small></div>
      <div class="result-value">${row.scorePercent === null ? "—" : row.scorePercent+"%"}</div>
      <div><span class="status-chip ${needsWork?"needs-work":""}">${status}</span></div>
      ${row.path ? '<div><a class="small-note" href="'+esc(appHref(row.path))+'">Тақырыпты ашу →</a></div>' : ""}
    </article>`;
  }).join("") + "</div>" : '<div class="empty-state">Әзірге сақталған оқу нәтижесі жоқ. Алдымен мектеп, университет немесе сабақтастық бөліміндегі тапсырманы орындаңыз.</div>';

  const suggested = rows.filter(row => !row.completed || row.scorePercent !== null && row.scorePercent < 70).slice(0,3);
  $("#next-steps").innerHTML = suggested.length ? suggested.map(row => `<article class="next-card"><strong>${esc(row.title)}</strong><p>${row.scorePercent !== null && row.scorePercent < 70 ? "Тест нәтижесі төменірек. Теорияны қайта қарап, тапсырманы қайталап көріңіз." : "Бұл бөлімдегі оқу әрекетін аяқтап, нәтижені тіркеңіз."}</p>${row.path ? '<a href="'+esc(appHref(row.path))+'">Оқуды жалғастыру →</a>' : '<a href="'+esc(appHref("/topics"))+'">Оқу бөлімдерін ашу →</a>'}</article>`).join("") : '<div class="empty-state">Қайта қарауды қажет ететін жазба анықталмады. Жаңа тақырыпты сабақтастық картасынан таңдауға болады.</div>';
}
function renderAdmin(data) {
  adminData = data;
  const users = data?.users || [];
  const details = data?.details || [];
  const tested = details.filter(row => row.max_score > 0 && row.score !== null && row.score !== undefined);
  const avgScore = tested.length ? Math.round(tested.reduce((sum,row)=>sum+num(row.score)/num(row.max_score)*100,0)/tested.length)+"%" : "—";
  const completed = details.filter(row=>row.completed).length;
  $("#admin-metrics").innerHTML = [
    metric("Қатысушылар",users.length,"Әкімші емес аккаунттар"),
    metric("Оқу жазбалары",details.length,"Сервердегі прогресс жазбалары"),
    metric("Аяқталған жазбалар",completed,"Аяқталды деп белгіленген"),
    metric("Орташа тест нәтижесі",avgScore,tested.length+" бағаланған жазба")
  ].join("");
  $("#analytics-status").textContent = "Жиынтық есеп жаңартылды: " + new Intl.DateTimeFormat("kk-KZ",{dateStyle:"medium",timeStyle:"short"}).format(new Date());
  $("#analytics-table").innerHTML = details.length ? `<table><thead><tr><th>Қатысушы</th><th>Қатысушы түрі</th><th>Тақырып</th><th>Прогресс</th><th>Тест</th><th>Талпыныс</th><th>Күні</th></tr></thead><tbody>${details.slice(0,250).map(row=>`<tr><td>${esc(row.display_name || row.full_name || "Қатысушы")}</td><td>${esc(row.participant_type || row.role || "—")}</td><td>${esc(row.title || row.item_id || "—")}</td><td class="num">${num(row.progress)}%</td><td class="num">${row.max_score > 0 && row.score !== null ? esc(row.score)+"/"+esc(row.max_score)+" ("+pct(row)+"%)" : "—"}</td><td class="num">${esc(row.attempt_count ?? 0)}</td><td>${esc(date(row.updated_at || row.tested_at))}</td></tr>`).join("")}</tbody></table>` : '<div class="empty-state">Әзірге зерттеу аналитикасына түсетін оқу жазбалары жоқ.</div>';
}
function adminCsv() {
  const rows = [["participant_id","participant_type","item_id","topic","progress_percent","completed","score","max_score","score_percent","attempt_count","tested_at","updated_at"]];
  (adminData?.details || []).forEach(row => rows.push([row.user_id || "",row.participant_type || row.role || "",row.item_id,row.title || "",row.progress ?? 0,row.completed ? 1 : 0,row.score ?? "",row.max_score ?? "",pct(row) ?? "",row.attempt_count ?? "",row.tested_at ?? "",row.updated_at ?? ""]));
  return rows;
}
async function refreshAnalytics() {
  $("#analytics-status").textContent = "Аналитика жаңартылуда…";
  try {
    const data = await store.getAnalytics();
    if (currentUser?.role !== "admin") return;
    renderAdmin(data);
  } catch (error) {
    $("#analytics-status").textContent = "Аналитиканы жүктеу мүмкін болмады: " + (error?.message || "рұқсатты тексеріңіз");
  }
}
async function load() {
  showState("#loading");
  try {
    await store.init();
    currentUser = await store.currentUser();
    if (!currentUser) { showState("#login-required"); return; }
    const [progress,items] = await Promise.all([store.getProgress(),store.listContent(false)]);
    personalRows = Array.isArray(progress) ? progress : [];
    contentItems = Array.isArray(items) ? items : [];
    renderPersonal();
    $("#admin-link").hidden = currentUser.role !== "admin";
    $("#admin-research").hidden = currentUser.role !== "admin";
    showState("#dashboard");
    if (currentUser.role === "admin") await refreshAnalytics();
  } catch (error) {
    const message = String(error?.message || "Белгісіз қате");
    if (/session|auth|login|not authenticated|jwt/i.test(message)) { showState("#login-required"); return; }
    $("[data-error-message]").textContent = message;
    showState("#load-error");
  }
}
document.addEventListener("click",event=>{
  const target=event.target.closest("button");
  if(!target)return;
  if(target.matches("[data-refresh]"))load();
  if(target.matches("[data-refresh-analytics]"))refreshAnalytics();
  if(target.matches("[data-export-personal]")){const rows=[["item_id","topic","progress_percent","completed","score","max_score","score_percent","attempt_count","tested_at","updated_at"]];personalRows.forEach(row=>{const item=rowTitle(row);rows.push([row.item_id,item.title,row.progress??0,row.completed?1:0,row.score??"",row.max_score??"",pct(row)??"",row.attempt_count??"",row.tested_at??"",row.updated_at??""]);});downloadCsv("ChemBridge-my-passport.csv",rows);}
  if(target.matches("[data-export-admin]"))downloadCsv("ChemBridge-research-data.csv",adminCsv());
});
load();
