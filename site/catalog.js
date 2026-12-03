'use strict';
const ROOT='https://raw.githubusercontent.com/Portable-AI-Systems/.github/main/';
const ORG='https://github.com/Portable-AI-Systems/';
const grid=document.querySelector('#products'), count=document.querySelector('#count'), notice=document.querySelector('#notice'), query=document.querySelector('#query');
let products=[];
function elem(tag,cls,value){const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;}
function link(url,cls,label){const a=elem('a',cls,label);a.href=url;return a;}
function normalize(p){
 if(!p||typeof p.slug!=='string'||!/^[a-z0-9][a-z0-9-]*$/.test(p.slug)||p.slug==='gino-2077')return null;
 if(p.repository!==ORG+p.slug||p.cover!=='profile/ASSETS/'+p.slug+'.svg')return null;
 if(!['name','subtitle','description','status','visibility'].every(k=>typeof p[k]==='string'))return null;
 return p;
}
function status(p){return p.status==='in-preparation'?'In preparation · '+(p.visibility==='private'?'Private repository':'Public repository'):p.visibility==='private'?'Candidate · Private access':'Candidate · Public access';}
function draw(){
 const q=query.value.toLowerCase().trim();
 const list=products.filter(p=>[p.name,p.subtitle,p.description].join(' ').toLowerCase().includes(q));
 grid.replaceChildren();
 count.textContent=list.length+' of '+products.length+' products';
 for(const p of list){
  const card=elem('article','card');
  const cover=link(p.repository,'cover');cover.setAttribute('aria-label','Open '+p.name+' on GitHub');
  const img=elem('img');img.src=ROOT+p.cover;img.alt=p.name+' — '+p.subtitle;img.width=1920;img.height=1080;img.loading='lazy';img.decoding='async';cover.append(img);
  const title=elem('h3');title.append(link(p.repository,'',p.name));
  const open=link(p.repository,'open',p.status==='in-preparation'?'View repository ↗':p.visibility==='private'?'Open guide (authorized access) ↗':'Open product guide ↗');
  card.append(cover,elem('p','meta',status(p)),title,elem('p','subtitle',p.subtitle),elem('p','description',p.description),open);grid.append(card);
 }
 if(!list.length){notice.hidden=false;notice.textContent='No products match your search.';}else{notice.hidden=true;}
}
async function load(){
 try{
  const response=await fetch(ROOT+'profile/CATALOG.json',{cache:'no-store'});
  if(!response.ok)throw Error('Catalog request failed');
  const data=await response.json();
  if(data.schema_version!==1||!Array.isArray(data.products))throw Error('Invalid catalog');
  products=data.products.map(normalize).filter(Boolean);
  if(!products.length)throw Error('Empty catalog');
  query.disabled=false;query.addEventListener('input',draw);draw();
 }catch(error){
  count.textContent='Catalog temporarily unavailable';notice.hidden=false;notice.replaceChildren(document.createTextNode('Unable to load the live catalog. '),link('https://github.com/Portable-AI-Systems','','Browse products on GitHub ↗'));
 }finally{grid.setAttribute('aria-busy','false');}
}
load();