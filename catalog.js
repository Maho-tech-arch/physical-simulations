"use strict";
const catalogElement = document.querySelector("#catalog");
const strings = {
  de: {empty:"Noch keine Simulationen veröffentlicht.", loading:"Simulationen werden geladen.", error:"Die Simulationsliste konnte nicht geladen werden.", open:"Simulation öffnen", download:"HTML-Datei herunterladen", exercise:"Übungsaufgabe (PDF)", solution:"Lösung", site:"Theoretische Physik", language:"Sprache"},
  en: {empty:"No simulations published yet.", loading:"Loading simulations.", error:"The simulation list could not be loaded.", open:"Open simulation", download:"Download HTML file", exercise:"Exercise (PDF)", solution:"Solution", site:"Theoretical Physics", language:"Language"}
};
const languages=["de","en"];
let lang="de", catalog=null, failed=false;
function localText(v){return typeof v?.[lang]==="string" ? v[lang] : (typeof v?.de==="string" ? v.de : v?.en||"");}
function el(tag, cls, text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
// Use plain text for prose. Only the short inline expression goes through Temml.
function abstractText(text){
 const paragraph=el("p","summary",text);
 const match=/^([^$]*)\$([^$\n]{1,90})\$([^$]*)$/.exec(text);
 if(!match||!window.temml)return paragraph;
 const formula=el("span","formula");
 try{
  window.temml.render(match[2],formula,{displayMode:false,trust:false,strict:true,throwOnError:true,
   maxExpand:120,maxSize:[8,64],macros:{}});
  if(!formula.querySelector("math")||formula.querySelectorAll("*").length>360||
     formula.querySelector("a,img,script,style,svg,iframe,annotation-xml,[href],[src]"))return paragraph;
  paragraph.replaceChildren(match[1],formula,match[3]);
 }catch{ /* Keep the original text readable if the expression is unsupported. */ }
 return paragraph;
}
function pathFor(id, value){
 if(typeof value!=="string" || !/^[a-z0-9][a-z0-9-]*$/.test(id))return null;
 const prefix="simulations/"+id+"/";
 if(!value.startsWith(prefix)||!/^simulations\/[a-z0-9-]+\/[a-zA-Z0-9_./-]+$/.test(value)||value.split("/").some(part=>part===".."||part==="."||part===""))return null;
 return value;
}
function itemPath(item, key) {const obj=item[key];return pathFor(item.id,obj?.[lang]||obj?.de||obj?.en);}
function appendLink(parent,href,label,download=false,primary=false){
 if(!href)return;const a=el("a",primary?"mainlink":"",label);a.href=href;if(download)a.download=href.substring(href.lastIndexOf("/")+1);parent.append(a);
}
function message(text){const p=el("p","empty",text);p.setAttribute("role","status");catalogElement.replaceChildren(p);}
function validItem(item){
 return item && typeof item.id==="string" && /^[a-z0-9][a-z0-9-]*$/.test(item.id) && languages.every(l=>typeof item.title?.[l]==="string"&&item.title[l].trim()&&typeof item.description?.[l]==="string"&&item.description[l].trim()&&pathFor(item.id,item.simulation?.[l]));
}
function render(){
 const t=strings[lang];
 if(failed)return message(t.error);
 if(!catalog)return message(t.loading);
 const opened=new Set([...catalogElement.querySelectorAll("details[open]")].map(d=>d.dataset.id));
 const fragment=document.createDocumentFragment(), seen=new Set(), allowed=new Set();
 for(const cat of catalog.categories){
  if(typeof cat.id!=="string"||!cat.title?.de||!cat.title?.en||allowed.has(cat.id))continue;allowed.add(cat.id);
  const items=catalog.simulations.filter(item=>item?.category===cat.id&&validItem(item)&&!seen.has(item.id));
  if(!items.length)continue;
  const section=el("section");
  const heading=el("h1","topic",localText(cat.title));section.append(heading);
  for(const item of items){
   if(seen.has(item.id))continue;seen.add(item.id);
   const article=el("article","entry"),content=el("div"),details=el("details","description");
   details.dataset.id=item.id;details.open=opened.has(item.id);
   const summary=el("summary"),title=el("h2","",localText(item.title));summary.append(title);details.append(summary);
   details.append(abstractText(localText(item.description)));
   const links=el("div","links"),sim=itemPath(item,"simulation");
   appendLink(links,sim,t.open,false,true);
   const exercise=itemPath(item,"exercise");
   if(exercise && /\.pdf$/i.test(exercise))appendLink(links,exercise,t.exercise);
   appendLink(links,sim,t.download,true);
   appendLink(links,itemPath(item,"solution"),t.solution);
   details.append(links);content.append(details);article.append(content);
   const imagePath=pathFor(item.id,item.preview?.src);
   if(imagePath){
    const figure=el("figure","preview"),img=el("img");
    img.src=imagePath;img.alt=localText(item.preview.alt)||localText(item.title);img.loading="lazy";
    figure.append(img);
    const caption=localText(item.preview.caption);if(caption)figure.append(el("figcaption","",caption));
    article.append(figure);
   }
   section.append(article);
  }
  fragment.append(section);
 }
 if(!seen.size)return message(t.empty);
 catalogElement.replaceChildren(fragment);
}
function choose(next){
 lang=languages.includes(next)?next:"de";const en=lang==="en",t=strings[lang];
 document.documentElement.lang=lang;
 document.querySelectorAll("[data-de][data-en]").forEach(node=>{node.textContent=node.dataset[lang]});
 document.getElementById("de").setAttribute("aria-pressed",String(!en));
 document.getElementById("en").setAttribute("aria-pressed",String(en));
 document.getElementById("language").setAttribute("aria-label",t.language);
 document.title="Mahir Giersberg | "+t.site;
 try{localStorage.setItem("academic-language",lang)}catch{}
 render();
}
document.getElementById("de").onclick=()=>choose("de");
document.getElementById("en").onclick=()=>choose("en");
try{const urlLang=new URLSearchParams(location.search).get("lang");choose(languages.includes(urlLang)?urlLang:localStorage.getItem("academic-language")==="en"?"en":"de")}catch{choose("de")}
fetch("catalog.json",{cache:"no-cache"}).then(response=>{
 if(!response.ok)throw new Error("Catalog HTTP "+response.status);return response.json();
}).then(data=>{
 if(data.schema_version!==1||!Array.isArray(data.categories)||!Array.isArray(data.simulations))throw new Error("Unsupported catalog");
 catalog=data;render();
}).catch(()=>{failed=true;render()});
