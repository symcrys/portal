const fs=require('node:fs'),path=require('node:path');
const {esc,appCard,toolCard,sectionGroups,resourceRows,row,showTopics}=require('../src/render.js');
const root=path.join(__dirname,'..'),base=path.join(root,'src'),read=f=>fs.readFileSync(path.join(base,f),'utf8');
const catalog=JSON.parse(read('catalog.json')),examples=JSON.parse(read('examples.json'));
const outputArg=process.argv.find(a=>a.startsWith('--out='));
const out=outputArg?path.resolve(outputArg.slice(6)):path.join(root,'dist/index.html');
function validate(c){
 const ids=new Set(),topics=new Set(c.topics.map(t=>t.id));
 for(const p of c.projects){
  if(ids.has(p.id))throw Error('Duplicate id '+p.id);ids.add(p.id);
  if(!p.sections.length||p.sections.some(s=>!['teaching','tools','library'].includes(s)))throw Error('Invalid section '+p.id);
  if(!['published','experimental','planned'].includes(p.status))throw Error('Invalid status '+p.id);
  if(p.topics.some(t=>!topics.has(t)))throw Error('Unknown topic '+p.id);
  if(!p.title.en||!p.title.de||!p.desc.en||!p.desc.de)throw Error('Missing translation '+p.id);
  if(p.visual&&!c.assets[p.visual.asset])throw Error('Unknown visual '+p.id);
  for(const r of p.resources){
   const perLang=r.url&&typeof r.url==='object',urls=perLang?[r.url.en,r.url.de]:[r.url];
   if(urls.some(u=>(perLang||u!==null)&&!/^https:\/\/[^\s<>]+$/i.test(u)))throw Error('Invalid URL '+p.id);
   if(p.status==='published'&&!urls.every(Boolean))throw Error('Published resource without URL '+p.id);
   if(p.preview&&urls.some(Boolean))throw Error('Preview resource must not link out '+p.id);
  }
 }
}
validate(catalog);
const all=catalog.projects,teaching=all.filter(p=>p.sections.includes('teaching')),tools=all.filter(p=>p.sections.includes('tools'));
const app=teaching.filter(p=>p.resources.some(r=>r.kind==='app'));
const search=`<section id="search-panel" class="search-panel" aria-labelledby="search-title" hidden>
<div class="section-head"><h2 id="search-title" data-en="Search catalogue" data-de="Katalog durchsuchen">Search catalogue</h2><button class="icon-btn" id="search-close" aria-label="Close search">×</button></div>
<div class="catalog-controls"><label><span data-en="Search" data-de="Suche">Search</span><input id="search-query" type="search" autocomplete="off"></label><label><span data-en="Topic" data-de="Thema">Topic</span><select id="search-topic"></select></label><label><span data-en="Resource" data-de="Ressource">Resource</span><select id="search-kind"></select></label><button id="search-clear" data-en="Clear" data-de="Zurücksetzen">Clear</button></div>
<p class="search-status" id="search-status" role="status" aria-live="polite"></p><div class="search-results" id="search-results"></div></section>`;
let template=read('template.html').replace('<div class="controls">','<div class="controls"><button class="icon-btn js-only" id="search-toggle" hidden aria-label="Search catalogue" aria-expanded="false" aria-controls="search-panel"><svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>');
if(!showTopics(all))template=template.replace('<body>','<body class="no-topics">');
const json=x=>JSON.stringify(x).replace(/</g,'\\u003c');
const replacements={
 'EXTRA_CSS':read('extra.css'),'APPS':app.map(p=>appCard(p,catalog,'en')).join(''),
 'SCRIPTS':resourceRows(teaching,catalog,'en','script'),'QUIZZES':resourceRows(teaching,catalog,'en','quiz'),
 'TOPICS':sectionGroups(teaching,catalog,'en',p=>row(p,'en'),true),
 'TOOLS':tools.map(p=>toolCard(p,catalog,'en')).join(''),
 'CODE':examples.python.html,'SEARCH':search,
 'TEACHING_FILTER':'<button type="button" class="resource-only iconless js-only" id="resource-only" hidden></button>',
 'SCRIPT':'<script>\nconst CATALOG='+json(catalog)+';\nconst EXAMPLES='+json(examples)+';\n'+read('render.js')+'\n'+read('runtime.js')+'\n</script>'
};
for(const [key,value] of Object.entries(replacements)){
 const token='<!-- '+key+' -->';if(!template.includes(token))throw Error('Missing template marker '+key);template=template.replace(token,()=>value);
}
template=template.replace('</style>','.resource-only{color:var(--link);background:none;border:0;font-size:13px;padding:0 0 10px;text-align:left;font-weight:650;text-decoration:underline}\n.no-topics [data-view=topics],.no-topics #topics{display:none!important}\n</style>');
const dist=path.dirname(out);
if(!outputArg)fs.rmSync(dist,{recursive:true,force:true});
fs.mkdirSync(dist,{recursive:true});fs.writeFileSync(out,template);
// The legal page shares the style sheet of the front page.
const style=template.slice(template.indexOf('<style>'),template.indexOf('</style>')+8);
if(!read('legal.html').includes('<!-- STYLE -->'))throw Error('Missing template marker <!-- STYLE -->');
fs.writeFileSync(path.join(dist,'legal.html'),read('legal.html').replace('<!-- STYLE -->',()=>style));
fs.cpSync(path.join(root,'public'),dist,{recursive:true});
console.log('Built '+out+' with '+all.length+' projects');
