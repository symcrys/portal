const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const storage={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
let lang='en',view='apps',mode='python',teachingExpanded=false,toolsExpanded=false;
const projects=CATALOG.projects;
const bySection=(ps,s)=>ps.filter(p=>p.sections.includes(s));
const urlLang=()=>{try{const l=new URLSearchParams(location.search).get('lang');return l==='de'||l==='en'?l:null}catch{return null}};
function put(id,html){q(id).innerHTML=html||empty(lang)}
function setMore(id,total,limit,expanded,callback){
  const bar=q(id);bar.hidden=total<=limit;
  if(bar.hidden){bar.replaceChildren();return;}
  bar.innerHTML='<span>'+esc(expanded?tr(lang,`All ${total} shown`,`Alle ${total} angezeigt`):tr(lang,`${limit} of ${total} shown`,`${limit} von ${total} angezeigt`))+'</span><button type="button" aria-expanded="'+expanded+'">'+esc(expanded?tr(lang,'Show less','Weniger anzeigen'):tr(lang,'Show all','Alle anzeigen'))+'</button>';
  bar.querySelector('button').onclick=callback;
}
function renderTeaching(){
  const active=bySection(projects,'teaching');
  const list=active.filter(p=>view==='topics'||resources(p,kinds[view]).length);
  const limit=8;
  const visible=teachingExpanded||list.length<=limit?list:list.slice(0,view==='apps'?6:8);
  // Only the active list needs truncation: all views available without reloading.
  if(view==='apps')put('#apps',visible.map(p=>appCard(p,CATALOG,lang)).join(''));
  if(view==='scripts')put('#scripts-list',resourceRows(visible,CATALOG,lang,'script'));
  if(view==='quizzes')put('#quizzes-list',resourceRows(visible,CATALOG,lang,'quiz'));
  if(view==='topics')put('#topics-list',sectionGroups(visible,CATALOG,lang,p=>row(p,lang),true));
  setMore('#teaching-more',list.length,list.length>limit?(view==='apps'?6:8):limit,teachingExpanded,()=>{teachingExpanded=!teachingExpanded;renderTeaching();q('#teaching-more button')?.focus()});
  // Resource-only modules are surfaced explicitly, even in Apps view.
  const resourceOnly=active.filter(p=>!resources(p,'app').length);
  const mention=q('#resource-only');mention.hidden=view!=='apps'||!resourceOnly.length;
  if(!mention.hidden){mention.textContent=tr(lang,`${resourceOnly.length} additional module(s) without an app — browse topics →`,`${resourceOnly.length} weitere Lernmodule ohne App – Themen ansehen →`);}
}
function renderTools(){
  const active=bySection(projects,'tools');
  const visible=toolsExpanded||active.length<=4?active:active.slice(0,4);
  put('#tools-grid',visible.map(p=>toolCard(p,CATALOG,lang)).join(''));
  setMore('#tools-more',active.length,4,toolsExpanded,()=>{toolsExpanded=!toolsExpanded;renderTools();q('#tools-more button')?.focus()});
}
function renderSearch(){
  if(q('#search-panel').hidden)return;
  const query=q('#search-query').value,topic=q('#search-topic').value,kind=q('#search-kind').value;
  const active=projects;
  const found=active.filter(p=>matches(p,CATALOG,query,topic,kind));
  q('#search-status').textContent=tr(lang,`${found.length} matching projects or modules`,`${found.length} passende Projekte oder Module`);
  put('#search-results',found.map(p=>row(p,lang,kind?resources(p,kind):p.resources,true)).join(''));
}
function fillFilters(){
  const t=q('#search-topic'),k=q('#search-kind'),tv=t.value,kv=k.value;
  t.replaceChildren(new Option(tr(lang,'All topics','Alle Themen'),''));
  for(const topic of CATALOG.topics)t.add(new Option(local(topic,lang),topic.id));
  t.value=tv;
  k.replaceChildren(new Option(tr(lang,'All resources','Alle Ressourcen'),''));
  for(const key of ['app','script','quiz','tool','help','documentation'])k.add(new Option(labels[key][lang==='de'?1:0],key));
  k.value=kv;
  q('#search-query').placeholder=tr(lang,'e.g. Wyckoff, tensors, quiz','z. B. Wyckoff, Tensoren, Quiz');
}
function searchOpen(open){
  q('#search-panel').hidden=!open;q('#search-toggle').setAttribute('aria-expanded',String(open));
  if(open){renderSearch();q('#search-query').focus();q('#search-panel').scrollIntoView({block:'nearest'});}
  else q('#search-toggle').focus();
}
function refresh(){renderTeaching();renderTools();renderSearch()}
function setLanguage(l){
  lang=l;document.documentElement.lang=l;
  qa('[data-en][data-de]').forEach(e=>e.textContent=e.dataset[l]);
  qa('[data-en-label]').forEach(e=>e.setAttribute('aria-label',e.getAttribute('data-'+l+'-label')));
  q('#language').textContent=l==='en'?'DE':'EN';q('#language').setAttribute('aria-label',tr(l,'DE – auf Deutsch wechseln','EN – switch to English'));
  q('#search-toggle').setAttribute('aria-label',tr(l,'Search catalogue','Katalog durchsuchen'));
  q('#search-toggle').title=tr(l,'Search catalogue','Katalog durchsuchen');
  // The legal page opens in the language shown here, also when it came from the address only.
  q('#legal-link').href='legal?lang='+l;
  updateThemeButton();fillFilters();refresh();chooseCode(mode);
}
function updateThemeButton(){
  const dark=document.documentElement.dataset.theme==='dark',b=q('#theme');b.textContent=dark?'☀':'☾';
  b.setAttribute('aria-label',dark?tr(lang,'Use light theme','Helles Design verwenden'):tr(lang,'Use dark theme','Dunkles Design verwenden'));
}
// Only a click is stored: without one, the page follows the system setting and the address.
function setTheme(t){document.documentElement.dataset.theme=t;updateThemeButton()}
function chooseView(v){
  view=v;teachingExpanded=false;qa('.view').forEach(e=>e.hidden=e.id!==v);qa('[data-view]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.view===v)));renderTeaching();
}
function chooseCode(c){
  mode=c;qa('[data-code]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.code===c)));q('#snippet').innerHTML=EXAMPLES[c].html;q('#copy').textContent=q('#copy').dataset[lang];
}
qa('[data-view]').forEach(e=>e.onclick=()=>chooseView(e.dataset.view));
qa('[data-code]').forEach(e=>e.onclick=()=>chooseCode(e.dataset.code));
q('#language').onclick=()=>{
  setLanguage(lang==='en'?'de':'en');storage.set('symcrys-portal-lang',lang);
  // Keep the address in step, so that a copied link opens in the same language.
  try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch{}
};
q('#theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(t);storage.set('symcrys-portal-theme',t)};
q('#search-toggle').onclick=()=>searchOpen(q('#search-panel').hidden);
q('#search-close').onclick=()=>searchOpen(false);
q('#search-panel').addEventListener('keydown',e=>{if(e.key==='Escape')searchOpen(false)});
q('#search-query').oninput=renderSearch;q('#search-topic').onchange=renderSearch;q('#search-kind').onchange=renderSearch;
q('#search-clear').onclick=()=>{q('#search-query').value='';q('#search-topic').value='';q('#search-kind').value='';renderSearch();q('#search-query').focus()};
q('#resource-only').onclick=()=>chooseView('topics');
q('#copy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(EXAMPLES[mode].raw);ok=true}catch{const t=document.createElement('textarea');t.value=EXAMPLES[mode].raw;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}q('#copy').textContent=ok?tr(lang,'Copied','Kopiert'):tr(lang,'Not copied','Nicht kopiert');setTimeout(()=>q('#copy').textContent=q('#copy').dataset[lang],1500)};
// A phone as the apps define it: touch is the primary pointer and the shorter side of the screen is below 600 px.
if(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600)document.documentElement.setAttribute('data-phone','');
q('#search-toggle').hidden=!showSearch(projects);
const systemDark=matchMedia('(prefers-color-scheme:dark)');
const startTheme=()=>storage.get('symcrys-portal-theme')??(systemDark.matches?'dark':'light');
setTheme(startTheme()==='dark'?'dark':'light');
systemDark.addEventListener('change',()=>setTheme(startTheme()==='dark'?'dark':'light'));
setLanguage(urlLang()??(storage.get('symcrys-portal-lang')==='de'?'de':'en'));
chooseView('apps');
