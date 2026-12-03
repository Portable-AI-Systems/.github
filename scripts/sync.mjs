import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {sourceCover,validateCover,maxRaster} from './covers.mjs';
const org='Portable-AI-Systems';
const catalog=JSON.parse(await fs.readFile('profile/CATALOG.json','utf8'));
const token=process.env.CATALOG_READ_TOKEN||'';
const headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(token?{'Authorization':'Bearer '+token}:{})};
async function api(endpoint,missing=false){const r=await fetch('https://api.github.com'+endpoint,{headers,signal:AbortSignal.timeout(30000)});if(missing&&r.status===404)return null;if(!r.ok)throw Error('GitHub API '+r.status+' '+endpoint);return r.json();}
async function file(repo,ref,path,missing=false){const f=await api('/repos/'+org+'/'+repo+'/contents/'+path.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(ref),missing);if(!f)return null;if(f.type!=='file'||f.encoding!=='base64'||typeof f.content!=='string')throw Error('Unexpected file '+repo+'/'+path);return Buffer.from(f.content,'base64');}
const allowed=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]*$/.test(s)&&s!=='gino-2077';
const text=(v,max=10000)=>{if(typeof v!=='string'||!v.trim()||v.length>max)throw Error('Invalid public text');return v;};
const strings=v=>{if(!Array.isArray(v)||v.length>40)throw Error('Invalid public list');return v.map(x=>text(x));};
const previous=new Map(catalog.products.filter(p=>allowed(p.slug)).map(p=>[p.slug,p]));
const repos=new Map();
for(let page=1;;page++){const items=await api('/orgs/'+org+'/repos?type=all&per_page=100&page='+page);for(const r of items)if(allowed(r.name))repos.set(r.name,r);if(items.length<100)break;}
const products=[];
for(const slug of new Set([...previous.keys(),...repos.keys()])){
 const r=repos.get(slug),old=previous.get(slug);
 if(!r){if(old&&old.visibility==='private'&&!token){products.push(old);console.log('Retained private snapshot: '+slug);continue;}if(old)throw Error('Cannot verify repository '+slug+'; refusing to publish incomplete catalog');continue;}
 const ref=(await api('/repos/'+org+'/'+slug+'/commits/'+encodeURIComponent(r.default_branch),true))?.sha;
 if(!ref){if(old)products.push(old);continue;}
 const bytes=await file(slug,ref,'CATALOG_PUBLIC/PRODUCT.json',true);
 if(!bytes){if(old)products.push(old);continue;}
 const m=JSON.parse(bytes.toString('utf8'));
 if(m.publish===false)continue;
 if(m.schema_version!==1||m.publish!==true||m.slug!==slug)throw Error('Invalid public manifest '+slug);
 const coverPath=m.cover_path===undefined?'CATALOG_PUBLIC/COVER.svg':m.cover_path;
 const ext=sourceCover(coverPath);
 let cover;
 if(ext==='svg'){
  cover=validateCover(ext,(await file(slug,ref,coverPath)).toString('utf8'));
 }else{
  if(typeof m.cover_sha256!=='string'||!/^[a-f0-9]{64}$/i.test(m.cover_sha256))throw Error('Missing raster cover digest '+slug);
  const endpoint='/repos/'+org+'/'+slug+'/contents/'+coverPath.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(ref);
  const meta=await api(endpoint);
  if(meta.type!=='file'||!Number.isInteger(meta.size)||meta.size<24||meta.size>maxRaster)throw Error('Invalid cover size '+slug);
  const response=await fetch('https://api.github.com'+endpoint,{headers:{...headers,Accept:'application/vnd.github.raw+json'},signal:AbortSignal.timeout(60000)});
  if(!response.ok)throw Error('Cover fetch failed '+slug);
  const raw=Buffer.from(await response.arrayBuffer());
  if(raw.length!==meta.size||createHash('sha256').update(raw).digest('hex')!==m.cover_sha256.toLowerCase())throw Error('Cover digest mismatch '+slug);
  cover=validateCover(ext,raw);
 }
 const q=m.presentation||{},visibility=r.private?'private':'public';
 const p={slug,name:text(m.name,180),subtitle:text(m.subtitle,300),description:text(m.description),repository:'https://github.com/'+org+'/'+slug,cover:'profile/ASSETS/'+slug+'.'+ext,status:text(m.status,80),visibility,cover_kind:m.status==='in-preparation'?'catalog-preview':'product-cover',presentation:{audience:text(q.audience),features:strings(q.features),workflow:strings(q.workflow),outputs:strings(q.outputs)},download:{access:'unavailable'}};
 if(q.version_label!==undefined)p.presentation.version_label=text(q.version_label,300);
 if(q.quick_start!==undefined)p.presentation.quick_start=text(q.quick_start,30000);
 if(q.source_readme_sha!==undefined&&/^[a-f0-9]{40}$/.test(q.source_readme_sha))p.presentation.source_readme_sha=q.source_readme_sha;
 if(Array.isArray(q.sections))p.presentation.sections=q.sections.slice(0,30).map(s=>({title:text(s.title,180),text:text(s.text,30000)}));
 if(q.sales!==undefined){
 const s=q.sales;
 const pairs=(a,first,second,limit=20)=>{if(!Array.isArray(a)||a.length>limit)throw Error('Invalid sales list');return a.map(x=>({[first]:text(x[first],300),[second]:text(x[second],15000)}));};
 const a=s.activation;
 const safePath=(v,expected)=>{if(v!==expected)throw Error('Invalid private reference');return v;};
 p.presentation.sales={tagline:text(s.tagline,300),audience:text(s.audience),benefits:pairs(s.benefits,'title','text'),steps:pairs(s.steps,'title','text'),activation:{master:text(a.master,15000),github:text(a.github,15000),skill_path:safePath(a.skill_path,'SKILL.md'),instructions_path:safePath(a.instructions_path,'INSTALL.md')},quick_steps:strings(s.quick_steps),examples:pairs(s.examples,'title','prompt'),compatibility:pairs(s.compatibility,'title','text'),faq:pairs(s.faq,'title','text'),version:text(s.version,100),license:text(s.license,300),author:text(s.author,180),status:text(s.status,180)};
 }
 const d=m.download||{},validName=typeof d.filename==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]*\.zip$/.test(d.filename);
 if(d.access==='private'&&visibility==='private'&&validName&&d.path==='DOWNLOAD/'+d.filename){p.download={access:'private',filename:d.filename,path:d.path};}
 if(d.access==='public'&&visibility==='public'&&d.redistribution_approved===true&&validName&&d.path==='DOWNLOAD/'+d.filename&&/^[a-f0-9]{64}$/i.test(d.sha256||'')){
  const meta=await api('/repos/'+org+'/'+slug+'/contents/'+d.path.split('/').map(encodeURIComponent).join('/')+'?ref='+ref);
  if(meta.type!=='file'||meta.size>25*1024*1024)throw Error('Invalid ZIP size '+slug);
  const zipResponse=await fetch('https://api.github.com/repos/'+org+'/'+slug+'/contents/'+d.path.split('/').map(encodeURIComponent).join('/')+'?ref='+ref,{headers:{...headers,Accept:'application/vnd.github.raw+json'},signal:AbortSignal.timeout(60000)});
  if(!zipResponse.ok)throw Error('ZIP fetch failed '+slug);
  const zip=Buffer.from(await zipResponse.arrayBuffer());
  if(zip.length!==meta.size||zip.length<4||zip.readUInt16LE(0)!==0x4b50||createHash('sha256').update(zip).digest('hex')!==d.sha256.toLowerCase())throw Error('Invalid ZIP '+slug);
  await fs.mkdir('profile/DOWNLOADS/'+slug,{recursive:true});await fs.writeFile('profile/DOWNLOADS/'+slug+'/'+d.filename,zip);
  p.download={access:'public',filename:d.filename,path:d.path,redistribution_approved:true,sha256:d.sha256.toLowerCase()};
 }
 await fs.mkdir('profile/ASSETS',{recursive:true});await fs.writeFile(p.cover,cover);products.push(p);console.log('Synced '+slug);
}
await fs.writeFile('profile/CATALOG.json',JSON.stringify({...catalog,products},null,2)+'\n');
