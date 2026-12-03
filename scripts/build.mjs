import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateCover} from './covers.mjs';
import {render} from './render.mjs';
const types={'PORTABLE-SYSTEMS':'Portable System','SKILLS':'Skill','PLUGINS':'Plugin','MASTER-PROMPTS':'Master Prompt','WEB-APPS':'Web App'};
const products=[], seen=new Set(), assets=new Map();
const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[a-f0-9]{40}$/.test(revision))throw Error('Invalid Git revision');
let resourceCount=0;
const fail=s=>{throw Error(s)};
const str=(v,label,max=30000)=>typeof v==='string'&&v.trim()&&v.length<=max?v:fail('Invalid '+label);
const list=(v,label)=>Array.isArray(v)&&v.length<=100?v.map(x=>str(x,label)):fail('Invalid '+label);
const pairs=(v,label,key='text')=>Array.isArray(v)&&v.length<=100?v.map(x=>({title:str(x.title,label+' title',300),[key]:str(x[key],label+' '+key)})):fail('Invalid '+label);
async function readFile(file,max){const s=await fs.lstat(file);if(!s.isFile()||s.isSymbolicLink()||s.size<1||s.size>max)fail('Invalid file '+file);return fs.readFile(file);}
for(const type of Object.keys(types)){
 const category='PRODUCTS/'+type;
 for(const entry of await fs.readdir(category,{withFileTypes:true})){
  if(!entry.isDirectory())continue;
  const slug=entry.name, dir=category+'/'+slug;
  if(!/^[a-z0-9][a-z0-9-]*$/.test(slug))fail('Invalid slug '+slug);
  const m=JSON.parse((await readFile(dir+'/PRODUCT.json',1024*1024)).toString('utf8'));
  if(m.schema_version!==1||m.type!==type||m.slug!==slug||typeof m.publish!=='boolean')fail('Invalid product '+dir);
  if(!m.publish)continue;
  if(seen.has(slug))fail('Duplicate slug '+slug);seen.add(slug);
  if(typeof m.public_release_approved!=='boolean')fail('Missing rights gate '+slug);
  if(!/^COVER\.(svg|png|webp)$/.test(m.cover))fail('Invalid cover path '+slug);
  const ext=m.cover.split('.').pop(),bytes=await readFile(dir+'/'+m.cover,5*1024*1024);
  assets.set('assets/'+slug+'.'+ext,validateCover(ext,ext==='svg'?bytes.toString('utf8'):bytes));
  const p={...m,_resources:{},_revision:revision};
  for(const field of ['name','subtitle','description','status','version','license','author','audience'])str(p[field],slug+' '+field);
  for(const field of ['features','workflow','outputs','quick_start'])p[field]=list(p[field]||[],field);
  for(const field of ['benefits','steps','compatibility','faq','guide_sections'])p[field]=pairs(p[field]||[],field);
  p.examples=pairs(p.examples||[],'examples','prompt');
  const names={zip:'DOWNLOAD.zip',skill:'SKILL.md',master_prompt:'MASTER.md',instructions:'INSTALL.md'};
  if(!m.resources||Array.isArray(m.resources)||typeof m.resources!=='object')fail('Invalid resources '+slug);
  if(Object.keys(m.resources).length&&!m.public_release_approved)fail('Unapproved resources '+slug);
  if(m.public_release_approved&&!Object.hasOwn(m.resources,'zip'))fail('Public release requires DOWNLOAD.zip: '+slug);
  for(const [key,r] of Object.entries(m.resources)){
   if(!Object.hasOwn(names,key)||r.path!==names[key]||!r.sha256||!/^[a-f0-9]{64}$/.test(r.sha256))fail('Invalid release asset '+slug+' '+key);
   const b=await readFile(dir+'/'+r.path,key==='zip'?25*1024*1024:1024*1024);
   if(createHash('sha256').update(b).digest('hex')!==r.sha256)fail('Digest mismatch '+slug+' '+key);
   if(key==='zip'&&(b.length<4||b[0]!==80||b[1]!==75||b[2]!==3||b[3]!==4))fail('Invalid ZIP '+slug);
   const raw='https://raw.githubusercontent.com/Portable-AI-Systems/.github/'+revision+'/'+dir+'/'+r.path;
   p._resources[key]={url:raw,sha256:r.sha256,...(key==='master_prompt'?{text:b.toString('utf8')}:{})};resourceCount++;
  }
  products.push(p);
 }
}
products.sort((a,b)=>a.type.localeCompare(b.type)||a.name.localeCompare(b.name));
const html=render(products,types);
for(const [name,data] of Object.entries(html))if(!name.endsWith('.html')||typeof data!=='string'||!data.includes('</html>'))fail('Invalid output '+name);
for(const dir of ['site/products','site/assets','site/downloads'])await fs.rm(dir,{recursive:true,force:true});
for(const [name,content] of [...Object.entries(html),...assets]){
 const dest=path.join('site',name);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,content);
}
console.log('PASS: generated '+products.length+' product pages, '+assets.size+' covers and '+resourceCount+' approved GitHub resource links.');
