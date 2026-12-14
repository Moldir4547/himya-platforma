const addResearchLink = () => {
  const nav = document.querySelector("#main-nav");
  if (!nav || nav.querySelector("[data-research-link]")) return;
  if (!nav.querySelector('a[href="/kabinet"]')) return;
  const link = document.createElement("a");
  link.dataset.researchLink = "true";
  link.className = "nav-pill";
  link.href = new URL("research-cabinet.html", document.baseURI).href;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Зерттеуші кабинеті";
  nav.insertBefore(link, nav.querySelector('a[href="/kabinet"]'));
};
const observer = new MutationObserver(addResearchLink);
observer.observe(document.querySelector("#app") || document.documentElement, {childList:true,subtree:true});
addResearchLink();
