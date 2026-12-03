import {coverExtension} from './covers.mjs';
function renderMarkdown(markdown,p,E){
 const inline=text=>{
  const re=/\[(\*\*[^*\n]+\*\*|[^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|`([^`\n]+)`/g;
  let s="",pos=0;
  for(const match of text.matchAll(re)){
   s+=E(text.slice(pos,match.index));pos=match.index+match[0].length;
   if(match[1]!==undefined){
    const label=E(match[1].replace(/^\*\*|\*\*$/g,"")),url=match[2];
    let href="",external=false;
    if(/^#[a-z0-9-]+$/i.test(url))href=url;
    else if(/^DOWNLOAD\/[A-Za-z0-9._-]+\.zip$/.test(url))href="#download";
    else if(/^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(url)&&!url.split("/").includes("..")){href="https://github.com/Portable-AI-Systems/"+p.slug+"/blob/main/"+url;external=true;}
    else if(/^https:\/\/(?:github\.com\/Portable-AI-Systems(?:\/[A-Za-z0-9._/-]*)?|linktr\.ee\/emaf205)$/.test(url)){href=url;external=true;}
    s+=href?`<a href="${E(href)}"${external?' class="reference-link" title="External reference; repository access may be required"':""}>${label}${external?" ↗":""}</a>`:label;
   }else if(match[3]!==undefined)s+="<strong>"+E(match[3])+"</strong>";
   else s+="<code>"+E(match[4])+"</code>";
  }
  return s+E(text.slice(pos));
 };
 const lines=String(markdown||"").replace(/\r\n/g,"\n").split("\n"),out=[];
 let i=0;
 const split=row=>row.trim().replace(/^\||\|$/g,"").split("|").map(x=>x.trim());
 const blockStart=s=>/^```|^#{1,6}\s|^\s*[-*]\s|^\s*\d+\.\s|^\s*\||^---$/.test(s);
 while(i<lines.length){
  const line=lines[i];if(!line.trim()){i++;continue;}
  if(/^```/.test(line)){
   const lang=line.slice(3).trim(),code=[];i++;
   while(i<lines.length&&!/^```\s*$/.test(lines[i]))code.push(lines[i++]);
   if(i===lines.length)throw Error("Unclosed code block "+p.slug);i++;
   out.push(`<div class="prompt-box"><div class="prompt-bar"><span>${lang==="bash"?"Terminal command":"Copy-ready prompt"}</span><button type="button" class="copy-prompt" aria-label="Copy ${lang==="bash"?"command":"prompt"}">Copy</button></div><pre><code>${E(code.join("\n"))}</code></pre></div>`);continue;
  }
  if(/^\s*\|/.test(line)&&i+1<lines.length&&/^\s*\|[\s:|-]+\|\s*$/.test(lines[i+1])){
   const headers=split(line);i+=2;const rows=[];
   while(i<lines.length&&/^\s*\|/.test(lines[i]))rows.push(split(lines[i++]));
   out.push(`<div class="table-scroll" tabindex="0" role="region" aria-label="Guide table"><table><thead><tr>${headers.map(x=>"<th scope=\"col\">"+inline(x)+"</th>").join("")}</tr></thead><tbody>${rows.map(row=>"<tr>"+row.map(x=>"<td>"+inline(x)+"</td>").join("")+"</tr>").join("")}</tbody></table></div>`);continue;
  }
  const h=line.match(/^#{1,6}\s+(.*)$/);if(h){out.push("<h3>"+inline(h[1])+"</h3>");i++;continue;}
  if(/^---$/.test(line)){out.push("<hr>");i++;continue;}
  const item=line.match(/^\s*(?:([-*])|(\d+)\.)\s+(.*)$/);
  if(item){const ordered=!!item[2],tag=ordered?"ol":"ul",re=ordered?/^\s*\d+\.\s+(.*)$/:/^\s*[-*]\s+(.*)$/,items=[];while(i<lines.length&&re.test(lines[i]))items.push("<li>"+inline(lines[i++].match(re)[1])+"</li>");out.push("<"+tag+">"+items.join("")+"</"+tag+">");continue;}
  const paragraph=[line];i++;while(i<lines.length&&lines[i].trim()&&!blockStart(lines[i]))paragraph.push(lines[i++]);out.push("<p>"+inline(paragraph.join(" "))+"</p>");
 }
 return out.join("\n");
}
function previewSalesData(p){
 const d=p.presentation||{},section=title=>(d.sections||[]).find(x=>x.title===title)?.text||"";
 const example=String(d.quick_start||"").match(/```(?:text)?\s*\n([\s\S]*?)\n```/);
 return {tagline:p.subtitle,audience:d.audience,benefits:(d.features||[]).map(x=>({title:x,text:""})),steps:(d.workflow||[]).map((x,i)=>({title:"Step "+(i+1),text:x})),activation:null,quick_steps:d.workflow||[],examples:example?[{title:"Illustrative request",prompt:example[1]}]:[],compatibility:[{title:"Host requirements and limits",text:section("Compatibility and limits")}],faq:[{title:"What are the intended outputs?",text:(d.outputs||[]).join(" · ")},{title:"Is the package available?",text:"This is a catalog preview. Public ZIP, native Skill and standalone Master Prompt downloads are not approved. Independent runtime validation remains pending."}],version:d.version_label||"Candidate",license:"Private evaluation only · Public package distribution not approved",author:"Emanuele BDC · EmaF205",status:"In preparation — not certified"};
}
function salesPage(p,E,I,download){
 const d=p.presentation,s=d.sales||previewSalesData(p),ready=Boolean(s.activation);
 const text=v=>E(v||"");
 const band=(n,title,body,id="")=>`<section class="product-section sales-band"${id?` id="${id}"`:""}><p class="eyebrow">${n}</p><h2>${text(title)}</h2>${body}</section>`;
 const cards=(items,cls="sales-cards")=>`<div class="${cls}">${items.map(x=>`<article><h3>${text(x.title)}</h3>${x.text?`<p>${text(x.text)}</p>`:""}</article>`).join("")}</div>`;
 const prompt=(title,value)=>`<div class="prompt-box"><div class="prompt-bar"><span>${text(title)}</span><button type="button" class="copy-prompt" aria-label="${text("Copy "+title)}">Copy</button></div><pre><code>${text(value)}</code></pre></div>`;
 const reference=(path,label)=>`<a class="secondary" href="https://github.com/Portable-AI-Systems/${p.slug}/blob/main/${encodeURIComponent(path)}">${text(label)} ↗</a>`;
 const guide=`https://github.com/Portable-AI-Systems/${p.slug}/blob/main/README.md`;
 const faq=s.faq.map(q=>`<details class="guide-section"><summary>${text(q.title)}</summary><div class="guide-content"><p>${text(q.text)}</p></div></details>`).join("");
 return `<div class="sales-page"><nav class="crumb" aria-label="Breadcrumb"><a href="/">← All products</a></nav><section class="product-hero sales-hero"><img class="product-cover" src="${I(p)}" alt="${text(p.name)}" width="1920" height="1080"><div class="product-info"><p class="meta">${text(s.version)} · ${text(s.status)}</p><h1>${text(p.name)}</h1><p class="product-subtitle">${text(s.tagline)}</p><p class="product-description">${text(p.description)}</p><a class="primary" href="#download">Get the Portable ↓</a> <a class="secondary" href="#quick-start">Quick Start ↓</a><p class="access-note">${text(s.license)}</p></div></section>
 ${band("02",p.slug==="book-creator-pro"?"Your expertise. A structured manuscript.":"Who it is for",`<p>${text(s.audience)}</p>${p.slug==="book-creator-pro"?"<p>From a clear reader brief to a coherent outline, substantial chapters and an ordered manuscript.</p>":""}`)}
 ${band("03",ready?"Five superpowers":"Planned capabilities",cards(s.benefits))}
 ${band("04","How it works",cards(s.steps.map((x,i)=>({title:String(i+1).padStart(2,"0")+" — "+x.title,text:x.text})),"sales-cards three"))}
 ${band("05","Get the Portable",ready?`<div class="delivery-grid"><article><h3>Universal ZIP</h3>${download(p)}</article><article><h3>Skill</h3>${reference(s.activation.skill_path,"Download Skill (SKILL.md)")}<p class="access-note">Private access. The universal ZIP contains the required dependencies. Standalone native installation is not certified.</p></article><article><h3>Instructions</h3>${reference(s.activation.instructions_path,"Download Instructions")}<p class="access-note">Private access to the Markdown installation guide; select Download raw file.</p></article><article><h3>Complete User Guide</h3><a class="secondary" href="${guide}">Read full documentation ↗</a><p class="access-note">Complete technical guide · authorized repository access.</p></article></div><h3>Copy Master Prompt</h3><p>Attach the trusted ZIP first. This launcher starts setup using the original resources; it is not the standalone ${p.slug==="book-creator-pro"?"editorial engine":"product engine"}.</p>${prompt("Master Prompt",s.activation.master)}<details class="guide-section"><summary>Copy GitHub Activation</summary><div class="guide-content"><p>Use an AI assistant with authorized access to the private repository.</p>${prompt("GitHub Activation",s.activation.github)}</div></details>`:`<div class="delivery-grid"><article><h3>Universal ZIP</h3>${download(p)}</article><article><h3>Skill</h3><button type="button" class="secondary" disabled>Download Skill — not available</button><p class="access-note">No native Skill release has been approved.</p></article><article><h3>Instructions</h3><a class="secondary" href="${guide}">Read product instructions ↗</a></article><article><h3>Complete User Guide</h3><a class="secondary" href="${guide}">Read product guide ↗</a><p class="access-note">Catalog edition; runtime documentation is not yet released here.</p></article></div><h3>Master Prompt</h3><button type="button" class="secondary" disabled>Copy Master Prompt — not available</button><h3>GitHub Activation</h3><button type="button" class="secondary" disabled>Copy GitHub Activation — not available</button><p class="access-note">Activation requires an authorized complete candidate package, not the public catalog files.</p>`,"download")}
 ${band("06","Quick Start",ready?`<ol class="feature-list">${s.quick_steps.map(x=>`<li>${text(x)}</li>`).join("")}</ol><a class="secondary" href="#download">Get activation resources ↑</a>`:`<p class="access-note">For authorized private candidate users only; this page is not an executable package.</p><ol class="feature-list">${s.quick_steps.map(x=>`<li>${text(x)}</li>`).join("")}</ol>`,"quick-start")}
 ${band("07","Try it now",`<p>${ready?"After setup, copy one of these five practical requests.":"Illustrative request for an authorized candidate; not an independently observed test."}</p>${s.examples.map(x=>`<details class="guide-section"><summary>${text(x.title)}</summary><div class="guide-content">${prompt(x.title,x.prompt)}</div></details>`).join("")}`)}
 ${band("08","Compatibility",`<p>Intended routes — independent host testing is pending. Actual file access, context and installation capabilities must be verified.</p>${cards(s.compatibility)}`)}
 ${band("09","Frequently asked questions",faq)}
 ${band("10","Product information",`<dl class="product-facts"><dt>Version</dt><dd>${text(s.version)}</dd><dt>Quality status</dt><dd>${text(s.status)}</dd><dt>License</dt><dd>${text(s.license)}</dd><dt>Author</dt><dd>${text(s.author)}</dd></dl><a class="primary" href="#download">Get the Portable ↑</a> <a class="secondary" href="${guide}">Complete User Guide ↗</a><p id="copy-status" class="sr-only" aria-live="polite"></p>`)}
 </div>`;
}
function generate(catalog,covers,downloads={}){
 const E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 if(catalog.schema_version!==1||!Array.isArray(catalog.products))throw Error("Unsupported catalog");
 const ps=catalog.products.filter(p=>p.slug!=="gino-2077"), seen=new Set(),out={};
 for(const p of ps){if(!/^[a-z0-9][a-z0-9-]*$/.test(p.slug)||seen.has(p.slug)||typeof p.name!=="string"||typeof p.description!=="string"||typeof p.subtitle!=="string"||typeof p.status!=="string"||!["private","public"].includes(p.visibility)||!covers[p.slug])throw Error("Invalid entry "+p.slug);seen.add(p.slug);out["assets/"+p.slug+"."+coverExtension(p.slug,p.cover)]=covers[p.slug];}
 const U=p=>"/products/"+p.slug+"/", I=p=>"/assets/"+p.slug+"."+coverExtension(p.slug,p.cover);
 const S=p=>p.status==="in-preparation"?"In preparation":p.status.startsWith("candidate")?"Candidate":p.status;
 const list=(items,ordered=false)=>{const t=ordered?"ol":"ul";return `<${t} class="feature-list">${(Array.isArray(items)?items:[]).map(x=>"<li>"+E(x)+"</li>").join("")}</${t}>`;};
 function download(p){
  const d=p.download||{};
  if(d.access==="public"&&p.visibility==="public"&&d.redistribution_approved===true&&typeof d.filename==="string"&&/^[A-Za-z0-9][A-Za-z0-9._-]*\.zip$/.test(d.filename)&&downloads[p.slug]){
   out["downloads/"+p.slug+"/"+d.filename]=downloads[p.slug];
   return `<a class="primary" href="/downloads/${p.slug}/${E(d.filename)}" download>Download ZIP ↓</a><p class="access-note">Download the published package directly from this website.</p>`;
  }
  if(d.access==="private"&&p.visibility==="private"&&typeof d.filename==="string"&&/^[A-Za-z0-9][A-Za-z0-9._-]*\.zip$/.test(d.filename)&&d.path==="DOWNLOAD/"+d.filename){
   return `<a class="primary" href="https://github.com/Portable-AI-Systems/${p.slug}/blob/main/DOWNLOAD/${encodeURIComponent(d.filename)}">Download ZIP — private access ↗</a><p class="access-note">The package is not publicly distributed. Authorized users can open it in GitHub and select Download raw file.</p>`;
  }
  return `<button type="button" class="primary" disabled>Download ZIP — not available</button><p class="access-note">No public ZIP has been approved and published for this product.</p>`;
 }
 function shell(title,desc,body,search=false){return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${E(desc)}"><meta name="theme-color" content="#111111"><title>${E(title)}</title><link rel="stylesheet" href="/style.css">${search?'<script defer src="/search.js"></script>':'<script defer src="/copy.js"></script>'}</head><body><a class="skip" href="#content">Skip to content</a><header class="wrap mast"><a class="brand" href="/">PORTABLE / AI SYSTEMS</a><a href="/">All products</a></header><main class="wrap" id="content">${body}</main><footer class="wrap footer"><p>Made with ♥ in Milan by Emanuele BDC.</p><a href="/">The collection</a></footer></body></html>`;}
 const cards=ps.map(p=>`<article class="card" data-product><a class="cover" href="${U(p)}"><img src="${I(p)}" alt="${E(p.name)}" width="1920" height="1080" loading="lazy"></a><p class="meta">${E(S(p))}</p><h3><a href="${U(p)}">${E(p.name)}</a></h3><p class="subtitle">${E(p.subtitle)}</p><p class="description">${E(p.description)}</p><a class="open" href="${U(p)}">Explore product →</a></article>`).join("\n");
 out["index.html"]=shell("Portable AI Systems — Catalog","Explore specialized portable AI systems.",`<section class="hero"><p class="eyebrow">Independent AI systems · Milan, Italy</p><h1>Portable<br>AI Systems.</h1><p class="intro">Specialized AI tools. Practical workflows. One portable approach.</p></section><section class="library"><div class="tools"><div><h2>The collection</h2><p id="count" aria-live="polite">${ps.length} products</p></div><div class="search"><label for="query">Search products</label><input id="query" type="search" placeholder="Search the collection" autocomplete="off"></div></div><div class="grid">${cards}</div><p id="empty" hidden>No matching products.</p></section>`,true);
 for(const p of ps){
 const d=p.presentation||{},pending=p.status==="in-preparation";
 const avail=pending?"This product is in preparation. The information below describes the intended product, not a released implementation.":p.visibility==="private"?"This candidate is hosted privately. Public distribution and universal compatibility have not been established.":"Review the release information before using this product.";
 const extra=Array.isArray(d.sections)?d.sections.filter(s=>s&&typeof s.title==="string"&&typeof s.text==="string").map((s,i)=>`<details class="guide-section" id="guide-${i+1}"><summary>${E(s.title)}</summary><div class="guide-content">${renderMarkdown(s.text,p,E)}</div></details>`).join(""):"";
 const defaultBody=`<nav class="crumb" aria-label="Breadcrumb"><a href="/">← All products</a></nav><section class="product-hero"><img class="product-cover" src="${I(p)}" alt="${E(p.name)}" width="1920" height="1080"><div class="product-info"><p class="meta">${E(S(p))}</p><h1>${E(p.name)}</h1><p class="product-subtitle">${E(p.subtitle)}</p><p class="product-description">${E(p.description)}</p>${download(p)}</div></section><section class="product-section"><h2>Overview</h2><p>${E(p.description)}</p><p>${E(avail)}</p></section><section class="product-section"><h2>Who it is for</h2><p>${E(d.audience||"Audience information is not yet available.")}</p></section><section class="product-section"><h2>${pending?"Planned capabilities":"Key capabilities"}</h2>${list(d.features)}</section><section class="product-section"><h2>${pending?"Planned workflow":"How it works"}</h2>${list(d.workflow,true)}</section><section class="product-section"><h2>${pending?"Intended outputs":"Expected outputs"}</h2>${list(d.outputs)}</section>${extra?`<section class="product-section"><h2>Product guide</h2>${extra}</section>`:""}<section class="product-section"><h2>Get the Portable</h2>${download(p)}</section><section class="product-section"><h2>Explore the collection</h2><div class="related">${ps.filter(q=>q.slug!==p.slug).map(q=>`<a class="related-link" href="${U(q)}">${E(q.name)} →</a>`).join("")}</div></section>`;
 const body=(d.sales||(d.quick_start&&extra))?salesPage(p,E,I,download):defaultBody;
 out["products/"+p.slug+"/index.html"]=shell(p.name+" — Portable AI Systems",p.description,body);
 }
 out["404.html"]=shell("Page not found — Portable AI Systems","Page not found.",'<section class="product-section"><h1>Page not found</h1><p><a href="/">Return to the collection →</a></p></section>');
 return out;
}
export {generate};
