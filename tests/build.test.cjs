const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const r=require('../src/render.js'),c=require('../src/catalog.json');
const s=c.projects.find(p=>p.id==='stereography');
assert(r.matches(s,c,'stereographische','point','script'));
assert(!r.matches(s,c,'stereographic','magnetic','quiz'));
assert(r.appCard(s,c,'en').includes('hreflang="de"'));
const root=require('node:path').join(__dirname,'..');
cp.execFileSync(process.execPath,['tools/build.cjs'],{cwd:root});
const html=fs.readFileSync(root+'/dist/index.html','utf8'),staticHtml=html.slice(0,html.lastIndexOf('<script>'));
for(const p of c.projects){assert(staticHtml.includes(r.esc(p.title.en)),p.id);for(const res of p.resources)assert(staticHtml.includes('href="'+r.esc(res.url)+'"'),res.url)}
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
console.log('PASS');
