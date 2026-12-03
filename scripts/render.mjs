function generate(catalog,covers,downloads={}){
 const E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 if(catalog.schema_version!==1||!Array.isArray(catalog.products))throw Error("Unsupported catalog");
 const ps=catalog.products.filter(p=>p.slug!=="gino-2077"), seen=new Set(),out={};
 for(const p of ps){if(!/^[a-z0-9][a-z0-9-]*$/.test(p.slug)||seen.has(p.slug)||p.cover!=="profile/ASSETS/"+p.slug+".svg"||typeof p.name!=="string"||typeof p.description!=="string"||typeof p.subtitle!=="string"||typeof p.status!=="string"||!["private","public"].includes(p.visibility)||!covers[p.slug])throw Error("Invalid entry "+p.slug);seen.add(p.slug);out["assets/"+p.slug+".svg"]=covers[p.slug];}
 const U=p=>"/products/"+p.slug+"/", I=p=>"/assets/"+p.slug+".svg";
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
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${E(desc)}"><meta name="theme-color" content="#111111"><title>${E(title)}</title><link rel="stylesheet" href="/style.css">${search?'<script defer src="/search.js"></script>':""}</head><body><a class="skip" href="#content">Skip to content</a><header class="wrap mast"><a class="brand" href="/">PORTABLE / AI SYSTEMS</a><a href="/">All products</a></header><main class="wrap" id="content">${body}</main><footer class="wrap footer"><p>Made with ♥ in Milan by Emanuele BDC.</p><a href="/">The collection</a></footer></body></html>`;}
 const cards=ps.map(p=>`<article class="card" data-product><a class="cover" href="${U(p)}"><img src="${I(p)}" alt="${E(p.name)}" width="1920" height="1080" loading="lazy"></a><p class="meta">${E(S(p))}</p><h3><a href="${U(p)}">${E(p.name)}</a></h3><p class="subtitle">${E(p.subtitle)}</p><p class="description">${E(p.description)}</p><a class="open" href="${U(p)}">Explore product →</a></article>`).join("\n");
 out["index.html"]=shell("Portable AI Systems — Catalog","Explore specialized portable AI systems.",`<section class="hero"><p class="eyebrow">Independent AI systems · Milan, Italy</p><h1>Portable<br>AI Systems.</h1><p class="intro">Specialized AI tools. Practical workflows. One portable approach.</p></section><section class="library"><div class="tools"><div><h2>The collection</h2><p id="count" aria-live="polite">${ps.length} products</p></div><div class="search"><label for="query">Search products</label><input id="query" type="search" placeholder="Search the collection" autocomplete="off"></div></div><div class="grid">${cards}</div><p id="empty" hidden>No matching products.</p></section>`,true);
 for(const p of ps){
 const d=p.presentation||{},pending=p.status==="in-preparation";
 const avail=pending?"This product is in preparation. The information below describes the intended product, not a released implementation.":p.visibility==="private"?"This candidate is hosted privately. Public distribution and universal compatibility have not been established.":"Review the release information before using this product.";
 const extra=Array.isArray(d.sections)?d.sections.filter(s=>s&&typeof s.title==="string"&&typeof s.text==="string").map(s=>`<details><summary>${E(s.title)}</summary><p>${E(s.text)}</p></details>`).join(""):"";
 const body=`<nav class="crumb" aria-label="Breadcrumb"><a href="/">← All products</a></nav><section class="product-hero"><img class="product-cover" src="${I(p)}" alt="${E(p.name)}" width="1920" height="1080"><div class="product-info"><p class="meta">${E(S(p))}</p><h1>${E(p.name)}</h1><p class="product-subtitle">${E(p.subtitle)}</p><p class="product-description">${E(p.description)}</p>${download(p)}</div></section><section class="product-section"><h2>Overview</h2><p>${E(p.description)}</p><p>${E(avail)}</p></section><section class="product-section"><h2>Who it is for</h2><p>${E(d.audience||"Audience information is not yet available.")}</p></section><section class="product-section"><h2>${pending?"Planned capabilities":"Key capabilities"}</h2>${list(d.features)}</section><section class="product-section"><h2>${pending?"Planned workflow":"How it works"}</h2>${list(d.workflow,true)}</section><section class="product-section"><h2>${pending?"Intended outputs":"Expected outputs"}</h2>${list(d.outputs)}</section>${extra?`<section class="product-section"><h2>Product guide</h2>${extra}</section>`:""}<section class="product-section"><h2>Get the Portable</h2>${download(p)}</section><section class="product-section"><h2>Explore the collection</h2><div class="related">${ps.filter(q=>q.slug!==p.slug).map(q=>`<a class="related-link" href="${U(q)}">${E(q.name)} →</a>`).join("")}</div></section>`;
 out["products/"+p.slug+"/index.html"]=shell(p.name+" — Portable AI Systems",p.description,body);
 }
 out["404.html"]=shell("Page not found — Portable AI Systems","Page not found.",'<section class="product-section"><h1>Page not found</h1><p><a href="/">Return to the collection →</a></p></section>');
 return out;
}
export {generate};
