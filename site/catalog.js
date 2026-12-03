'use strict';
const ROOT='https://raw.githubusercontent.com/Portable-AI-Systems/.github/main/';
const ORG='https://github.com/Portable-AI-Systems/';
const detail=document.querySelector('#product-detail');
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
  const cover=link(productURL(p),'cover');cover.setAttribute('aria-label','View '+p.name+' product page');
  const img=elem('img');img.src=ROOT+p.cover;img.alt=p.name+' — '+p.subtitle;img.width=1920;img.height=1080;img.loading='lazy';img.decoding='async';cover.append(img);
  const title=elem('h3');title.append(link(productURL(p),'',p.name));
  const open=link(productURL(p),'open','Explore product →');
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
  if(detail){drawDetail();}else{query.disabled=false;query.addEventListener('input',draw);draw();}
 }catch(error){
  if(count)count.textContent='Catalog temporarily unavailable';notice.hidden=false;notice.replaceChildren(document.createTextNode('Unable to load the live catalog. '),link('https://github.com/Portable-AI-Systems','','Browse products on GitHub ↗'));
 }finally{(detail||grid).setAttribute('aria-busy','false');}
}
function productURL(p){return '/product.html?id='+encodeURIComponent(p.slug);}
function drawDetail(){
 const slug=new URLSearchParams(location.search).get('id');
 const p=products.find(item=>item.slug===slug);
 if(!p){document.title='Product not found — Portable AI Systems';notice.hidden=false;notice.replaceChildren(document.createTextNode('Product not found. '),link('/','','Return to catalog'));return;}
 notice.hidden=true;
 document.title=p.name+' — Portable AI Systems';
 document.querySelector('meta[name="description"]').setAttribute('content',p.description);
 const hero=elem('section','product-hero');
 const picture=elem('img','product-cover');picture.src=ROOT+p.cover;picture.alt=p.name+' — '+p.subtitle;picture.width=1920;picture.height=1080;
 const info=elem('div','product-info');
 const heading=elem('h1','',p.name);
 const subtitle=elem('p','product-subtitle',p.subtitle);
 const action=link(p.repository,'primary',p.status==='in-preparation'?'View repository ↗':p.visibility==='private'?'Open guide on GitHub (private) ↗':'Open product on GitHub ↗');
 const availability=p.status==='in-preparation'?'This product is in preparation. No release or download is currently advertised.':p.visibility==='private'?'This candidate is hosted in a private repository. Only authorized GitHub users can access its guide and package.':'Check the repository for the current candidate, guide and release information.';
 info.append(elem('p','meta',status(p)),heading,subtitle,elem('p','product-description',p.description),action,elem('p','access-note',availability));
 hero.append(picture,info);
 const overview=elem('section','product-section');overview.append(elem('h2','','Product overview'),elem('p','',p.description));
 const access=elem('section','product-section');access.append(elem('h2','','Access & documentation'),elem('p','',availability),link(p.repository,'open','Repository on GitHub ↗'));
 const facts=elem('dl','facts');for(const [k,v] of [['Repository',p.slug],['Visibility',p.visibility==='private'?'Private':'Public'],['Status',p.status==='in-preparation'?'In preparation':'Candidate']]){facts.append(elem('dt','',k),elem('dd','',v));}access.append(facts);
 const more=elem('section','product-section');more.append(elem('h2','','Explore the collection'));const list=elem('div','related');for(const item of products.filter(i=>i.slug!==p.slug)){const a=link(productURL(item),'related-link',item.name+' →');list.append(a);}more.append(list);
 detail.replaceChildren(hero,overview,access,more);
}
load();