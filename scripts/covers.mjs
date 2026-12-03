// Static cover formats. Existing SVG-only products remain compatible.
const formats=["svg","png","webp"];
const maxRaster=5*1024*1024;
function coverExtension(slug,path){
 if(typeof slug!=="string"||!/^[a-z0-9][a-z0-9-]*$/.test(slug))throw Error("Invalid cover slug");
 const ext=formats.find(x=>path==="profile/ASSETS/"+slug+"."+x);
 if(!ext)throw Error("Invalid cover path "+slug);
 return ext;
}
function sourceCover(path="CATALOG_PUBLIC/COVER.svg"){
 const ext=formats.find(x=>path==="CATALOG_PUBLIC/COVER."+x);
 if(!ext)throw Error("Invalid source cover path");
 return ext;
}
function validateCover(ext,data){
 if(ext==="svg"){
  if(typeof data!=="string"||!/<svg\b/i.test(data)||data.length>1000000||/<(?:script|foreignObject|iframe|object|embed|animate|set)\b|<!DOCTYPE|<!ENTITY|\bon\w+\s*=|(?:href|src)\s*=\s*['"]\s*(?!#)[^'"]+|url\s*\(\s*['"]?\s*(?!#)/i.test(data))throw Error("Unsafe SVG cover");
  return data;
 }
 if(!(data instanceof Uint8Array)||data.length<24||data.length>maxRaster)throw Error("Invalid raster cover size");
 const match=(offset,values)=>values.every((v,i)=>data[offset+i]===v);
 const ascii=(offset,value)=>match(offset,Array.from(value,c=>c.charCodeAt(0)));
 if(ext==="png"){
  if(!match(0,[137,80,78,71,13,10,26,10])||!match(8,[0,0,0,13])||!ascii(12,"IHDR")||!match(data.length-12,[0,0,0,0,73,69,78,68,174,66,96,130]))throw Error("Invalid PNG cover signature");
  const dim=o=>data[o]*16777216+data[o+1]*65536+data[o+2]*256+data[o+3];
  if(dim(16)<1||dim(20)<1||dim(16)>8192||dim(20)>8192)throw Error("Invalid PNG dimensions");
 }else if(ext==="webp"){
  const size=data[4]+data[5]*256+data[6]*65536+data[7]*16777216;
  if(!ascii(0,"RIFF")||!ascii(8,"WEBP")||size+8!==data.length||!["VP8 ","VP8L","VP8X"].some(x=>ascii(12,x)))throw Error("Invalid WebP cover signature");
 }else throw Error("Unsupported cover format");
 return data;
}
export {coverExtension,sourceCover,validateCover,maxRaster};
