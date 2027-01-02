const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const r=require('../src/render.js'),c=require('../src/catalog.json');
const s=c.projects.find(p=>p.id==='stereography');
assert(r.matches(s,c,'stereographische','point','script'));
assert(!r.matches(s,c,'stereographic','magnetic','quiz'));
const sp=l=>[...r.appCard(s,c,l).matchAll(/href="([^"]+)"/g)].map(x=>x[1]),sb='https://symcrys.org/stereographic-projection/';
assert.deepEqual(sp('en'),['','#learn=1','notes.html','quiz.html','help.html'].map(f=>sb+f));
assert.deepEqual(sp('de'),['?lang=de','?lang=de#learn=1','notes.de.html?lang=de','quiz.html?lang=de','help.html?lang=de'].map(f=>sb+f));
// An address in one language only is marked with it.
assert(r.appCard({...s,resources:[{kind:'app',lang:'de',url:sb}]},c,'en').includes('hreflang="de"'));
// Both ways into an app are buttons; the second one is the one a phone hides.
assert(r.appCard(s,c,'en').includes('class="button button--secondary" data-kind="learn"'));
// One address per language: the German view opens the German page.
const pg=c.projects.find(p=>p.id==='plane-groups'),hrefs=l=>[...r.appCard(pg,c,l).matchAll(/href="([^"]+)"/g)].map(x=>x[1]),base='https://symcrys.org/plane-groups/';
assert.deepEqual(hrefs('en'),['','notes.html','quiz.html','help.html'].map(f=>base+f));
assert.deepEqual(hrefs('de'),['?lang=de','notes.de.html?lang=de','quiz.html?lang=de','help.html?lang=de'].map(f=>base+f));
const bt=c.projects.find(p=>p.id==='birss-tables'),tool=l=>[...r.toolCard(bt,c,l).matchAll(/href="([^"]+)"/g)].map(x=>x[1]),repo='https://github.com/symcrys/birss-tables';
assert.deepEqual(tool('en'),['https://symcrys.org/birss-tables/',repo]);
assert.deepEqual(tool('de'),['https://symcrys.org/birss-tables/?lang=de',repo]);
const root=require('node:path').join(__dirname,'..');
cp.execFileSync(process.execPath,['tools/build.cjs'],{cwd:root});
const html=fs.readFileSync(root+'/dist/index.html','utf8'),staticHtml=html.slice(0,html.lastIndexOf('<script>'));
// The phone rule needs both halves: the mark set in the browser and the style that hides by it.
assert(html.includes("setAttribute('data-phone','')")&&html.includes(':root[data-phone] [data-kind="learn"]{display:none}'));
for(const p of c.projects){assert(staticHtml.includes(r.esc(p.title.en)),p.id);for(const res of p.resources){const u=r.local(res.url,'en');assert(staticHtml.includes('href="'+r.esc(u)+'"'),u)}}
const ids=[...staticHtml.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size);
assert(!/portal-concept|scale-toggle|Demo</.test(staticHtml));
// Thresholds, independent of the number of real entries.
const module_=(i,app=true)=>({sections:['teaching'],resources:app?[{kind:'app'}]:[{kind:'script'}]});
const n=k=>Array.from({length:k},(_,i)=>module_(i));
assert(!r.showSearch(n(8)));assert(r.showSearch(n(9)));
assert(!r.showTopics(n(3)));assert(r.showTopics(n(4)));assert(r.showTopics([module_(0,false)]));
// Every local file the page refers to is in dist/.
for(const [,a,b] of html.matchAll(/(?:src|href)="((?:icons|fonts)\/[^"]+)"|url\((fonts\/[^)]+)\)/g))assert(fs.existsSync(root+'/dist/'+(a??b)),a??b);
for(const a of Object.values(c.assets))assert(fs.existsSync(root+'/dist/'+a),a);
// The legal page: both languages, the shared style sheet, every local file in dist/.
const legal=fs.readFileSync(root+'/dist/legal.html','utf8');
assert(staticHtml.includes('href="legal"'));
assert(legal.includes('<article lang="en">')&&legal.includes('<article lang="de">')&&legal.includes('@font-face'));
assert(!legal.includes('<!-- STYLE -->'),'style marker left in the legal page');
for(const [,a] of legal.matchAll(/(?:src|href)="((?:icons|fonts)\/[^"]+)"/g))assert(fs.existsSync(root+'/dist/'+a),a);
console.log('PASS');
