import fs from 'node:fs/promises';
import path from 'node:path';
import {generate} from './render.mjs';
const catalog=JSON.parse(await fs.readFile('profile/CATALOG.json','utf8'));
const covers={},downloads={};
for(const p of catalog.products){if(p.slug==='gino-2077')continue;if(!/^[a-z0-9][a-z0-9-]*$/.test(p.slug)||p.cover!=='profile/ASSETS/'+p.slug+'.svg')throw Error('Invalid slug or cover');covers[p.slug]=await fs.readFile(p.cover,'utf8');const d=p.download||{};if(p.visibility==='public'&&d.access==='public'&&d.redistribution_approved===true&&/^[A-Za-z0-9][A-Za-z0-9._-]*\.zip$/.test(d.filename)){downloads[p.slug]=await fs.readFile('profile/DOWNLOADS/'+p.slug+'/'+d.filename);}}
const output=generate(catalog,covers,downloads);
for(const dir of ['site/products','site/assets','site/downloads'])await fs.rm(dir,{recursive:true,force:true});
for(const [file,content] of Object.entries(output)){const dest=path.join('site',file);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,content);}
console.log('Generated '+Object.keys(output).length+' static assets.');
