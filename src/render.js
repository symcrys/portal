/* Shared by static build and browser; data never inserted as raw HTML. */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local = (v,l) => typeof v==='object' && v ? (v[l]??v.en??v.de??'') : (v??'');
const tr = (l,en,de)=>l==='de'?de:en;
const labels = {app:['App','App'],learn:['Learn','Lernen'],script:['Script','Skript'],quiz:['Quiz','Quiz'],help:['Help','Hilfe'],tool:['Tool','Tool'],source:['GitHub','GitHub'],reference:['Reference tables','Referenztabellen'],documentation:['Documentation','Dokumentation']};
const kinds = {apps:'app',scripts:'script',quizzes:'quiz'};
const label = (r,l)=>local(r.label,l)|| (labels[r.kind]||[r.kind,r.kind])[l==='de'?1:0];
const langs = {de:'DE',en:'EN'};
// Search and the topic view appear only once the catalogue is large enough to need them.
const SEARCH_FROM = 9;   // projects in the catalogue
const TOPICS_FROM = 4;   // teaching modules (or any module without an app)
const showSearch = ps => ps.length>=SEARCH_FROM;
const showTopics = ps => { const t=ps.filter(p=>p.sections.includes('teaching')); return t.length>=TOPICS_FROM||t.some(p=>!p.resources.some(r=>r.kind==='app')); };
const urlAllowed = u => typeof u==='string' && /^https:\/\/[^\s<>]+$/i.test(u);
function status(p,l) {
  if(p.preview) return '<span class="demo-pill">'+tr(l,'Demo','Demo')+'</span>';
  if(p.status==='published') return '';
  return '<span class="demo-pill">'+esc(p.status==='experimental'?tr(l,'Experimental','Experimentell'):tr(l,'Planned','Geplant'))+'</span>';
}
// A url is one address, or one per language ({en, de}) where the target has both.
// data-kind="learn": hidden on a phone (runtime.js), where the app has no such area.
function link(r,p,l,primary=false) {
  const url=local(r.url,l);
  const suffix=r.lang?' <small class="resource-lang" aria-label="'+esc(r.lang==='de'?tr(l,'German','Deutsch'):tr(l,'English','Englisch'))+'">'+esc(langs[r.lang]||r.lang.toUpperCase())+'</small>':'';
  const text=primary?(r.kind==='app'?tr(l,'Open app','App öffnen'):r.kind==='tool'?tr(l,'Open tool','Tool öffnen'):label(r,l))+' →':label(r,l);
  if(p.preview||!urlAllowed(url))return '<span class="'+(primary?'unavailable':'muted-resource')+'" title="'+esc(tr(l,'Not available','Nicht verfügbar'))+'">'+esc(primary?tr(l,'Preview only','Nur Vorschau'):label(r,l))+suffix+'</span>';
  const cls=primary?' class="button'+(r.kind==='learn'?' button--secondary':'')+'"':'';
  return '<a'+cls+(r.kind==='learn'?' data-kind="learn"':'')+' href="'+esc(url)+'"'+(r.lang?' hreflang="'+esc(r.lang)+'"':'')+'>'+esc(text)+suffix+'</a>';
}
const resources=(p,kind)=>p.resources.filter(r=>r.kind===kind);
// The ways into an app, shown as buttons on its card.
const isEntry=r=>r.kind==='app'||r.kind==='learn';
function picture(p,c,l,cls){
  const v=p.visual,src=v&&c.assets[v.asset];
  if(src)return '<div class="'+cls+'"><img src="'+esc(src)+'" alt="'+esc(local(v.alt,l))+'" loading="lazy">'+(cls==='art'&&p.symbol?'<small>'+esc(p.symbol)+'</small>':v.caption?'<small>'+esc(local(v.caption,l))+'</small>':'')+'</div>';
  if(cls==='art')return '<div class="art art-symbol"><span aria-hidden="true">'+esc(p.symbol||'◇')+'</span></div>';
  return '';
}
function appCard(p,c,l){
  return '<article class="project">'+picture(p,c,l,'art')+'<div class="project-body"><h3>'+esc(local(p.title,l))+status(p,l)+'</h3><p>'+esc(local(p.desc,l))+'</p><div class="project-launch">'+p.resources.filter(isEntry).map(r=>link(r,p,l,true)).join('')+'</div></div><div class="project-links">'+p.resources.filter(r=>!isEntry(r)).map(r=>link(r,p,l)).join('')+'</div></article>';
}
function toolCard(p,c,l){
  const visual=picture(p,c,l,'tool-visual');
  return '<article class="tool'+(!visual?' tool--compact':'')+'"><div class="tool-body"><h3>'+esc(local(p.title,l))+status(p,l)+'</h3><p>'+esc(local(p.desc,l))+'</p>'+(p.detail?'<p class="detail">'+esc(local(p.detail,l))+'</p>':'')+'<div class="actions">'+p.resources.map(r=>link(r,p,l,r.kind==='tool')).join('')+'</div></div>'+visual+'</article>';
}
function row(p,l,rs=p.resources,description=false){
  return '<article class="resource-row"><div class="resource-title"><strong>'+esc(local(p.title,l))+status(p,l)+'</strong>'+(description?'<p>'+esc(local(p.desc,l))+'</p>':'')+'</div><div class="topic-links">'+rs.map(r=>link(r,p,l)).join('')+'</div></article>';
}
function sectionGroups(items,c,l,render,force=false){
  if(!force&&items.length<4)return items.map(render).join('');
  const groups=c.topics.map(t=>({t,items:items.filter(p=>p.topics.includes(t.id))})).filter(g=>g.items.length);
  const unassigned=items.filter(p=>!p.topics.some(id=>c.topics.some(t=>t.id===id)));
  // A topic view deliberately lists the same project in every relevant topic.
  return groups.map(g=>'<section class="topic-group"><h3 class="topic-heading">'+esc(local(g.t,l))+'</h3>'+g.items.map(render).join('')+'</section>').join('')+(unassigned.length?'<section class="topic-group"><h3 class="topic-heading">'+tr(l,'Other','Weitere')+'</h3>'+unassigned.map(render).join('')+'</section>':'');
}
function resourceRows(items,c,l,kind){
  const filtered=items.filter(p=>resources(p,kind).length);
  // List views contain each module once, grouped by its primary topic.
  const primary=filtered.map(p=>({...p,topics:p.topics.slice(0,1)}));
  return sectionGroups(primary,c,l,p=>row(p,l,resources(p,kind)));
}
function matches(p,c,query,topic,kind){
  if(topic&& !p.topics.includes(topic))return false;
  if(kind&&!p.resources.some(r=>r.kind===kind))return false;
  const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ß/g,'ss');
  const hay=norm(JSON.stringify([p.title,p.desc,p.detail,p.symbol,p.id,p.status,p.resources.map(r=>[r.kind,r.label,r.lang,labels[r.kind]]),c.topics.filter(t=>p.topics.includes(t.id))]));
  return norm(query).trim().split(/\s+/).filter(Boolean).every(term=>hay.includes(term));
}
function empty(l){return '<p class="empty">'+tr(l,'No matching resources.','Keine passenden Ressourcen.')+'</p>'}
if(typeof module!=='undefined')module.exports={esc,local,tr,appCard,toolCard,row,sectionGroups,resourceRows,matches,empty,showSearch,showTopics};
