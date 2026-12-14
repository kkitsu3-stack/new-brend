"use strict";
(function(){
const ids=["shadow","ash","form","ember","noir","sand","fox-cap","stone","mist","dusk"];
function assetIdForTile(x,y){const col=-parseFloat(x)/100,row=-parseFloat(y)/100;const i=row*4+col;return Number.isInteger(col)&&Number.isInteger(row)&&col>=0&&col<4&&row>=0?ids[i]||null:null;}
function start(doc,pack){
 if(!pack||!Object.keys(pack).length)return;
 const valid=k=>pack[k]&&typeof pack[k].src==="string"&&pack[k].src.startsWith("data:image/webp;base64,")&&Number.isFinite(pack[k].width)&&Number.isFinite(pack[k].height);
 const pageId=doc.getElementById("product-detail")?.dataset.productId;
 function photo(node,key,cover=false){
  if(!node||!valid(key)||node.dataset.premiumKey===key)return;
  const a=pack[key],old=node.querySelector(":scope > .premium-photo");
  node.dataset.premiumKey=key;const im=doc.createElement("img");im.className="premium-photo"+(cover?" premium-cover":"")+(key.endsWith("-model")?" premium-model":"");im.dataset.imageKey=key;im.alt=(key.startsWith("campaign-")?"KITSUNE campaign":key.replace(/-/g," "))+" — AI concept";im.width=a.width;im.height=a.height;im.decoding="async";im.loading=node.closest(".ref-primary,.drop-visual,.look-cover-image,.video-campaign:first-child")?"eager":"lazy";if(im.loading==="eager")im.fetchPriority="high";
  im.addEventListener("error",()=>{if(node.dataset.premiumKey===key){node.classList.remove("premium-ready");node.classList.add("premium-unavailable");im.remove();}});
  im.addEventListener("load",()=>{if(node.dataset.premiumKey!==key){im.remove();return;}if(old&&old!==im)old.remove();node.classList.remove("premium-unavailable");node.classList.add("premium-ready");});
  node.append(im);im.src=a.src;if(im.complete&&im.naturalWidth>0){if(old&&old!==im)old.remove();node.classList.add("premium-ready");}
 }
 function scan(){
  const banners=[...doc.querySelectorAll(".ref-banner-image")];banners.forEach((el,i)=>photo(el,["campaign-primary","campaign-secondary"][i],true));
  [...doc.querySelectorAll(".video-campaign-media")].forEach((el,i)=>photo(el,["campaign-collection","campaign-signature","campaign-new","campaign-essentials"][i],true));
  for(const el of doc.querySelectorAll(".atlas-frame")){
   if(el.closest(".ref-banner-image,.video-campaign-media"))continue;
   const campaign=el.classList.contains("atlas-campaign");
   const key=campaign?(el.closest(".drop-visual")?"campaign-collection":el.closest(".look-cover-image,.cinema-dialog")?"campaign-signature":"campaign-primary"):el.classList.contains("atlas-shadow")?"shadow-front":el.classList.contains("atlas-ash")?"ash-front":el.classList.contains("atlas-form")?"form-front":null;
   if(key)photo(el,key,campaign);
  }
  for(const el of doc.querySelectorAll(".studio-tile")){
   if(el.closest(".ref-banner-image,.video-campaign-media"))continue;
   const link=el.closest("a[href$='.html']"),name=link?.getAttribute("href")?.split("/").pop()?.replace(/\.html$/,"");
   const raw=assetIdForTile(el.style.getPropertyValue("--tile-x"),el.style.getPropertyValue("--tile-y"));
   const isModel=!!doc.getElementById("shop-model")?.checked&&!!el.closest(".product-art")&&ids.includes(name);
   const key=isModel?name+"-model":raw?raw+"-front":el.style.getPropertyValue("--tile-x").trim()==="-200%"&&el.style.getPropertyValue("--tile-y").trim()==="-200%"?"noir-model":el.style.getPropertyValue("--tile-x").trim()==="-300%"&&el.style.getPropertyValue("--tile-y").trim()==="-200%"?"mist-model":null;
   if(key&&valid(key))photo(el,key,false);
   if(isModel&&valid(key))el.closest(".product-art")?.querySelector(".model-concept-label")?.remove();
  }
  if(pageId&&ids.includes(pageId)){
   for(const el of doc.querySelectorAll("[data-gallery-main],[data-gallery-zoom],[data-gallery-view]")){
    const view=el.dataset.galleryMain||el.dataset.galleryZoom||el.dataset.galleryView;
    if(view!=="back"&&view!=="side")continue;
    const img=el.querySelector("img.studio-sketch"),key=pageId+"-"+view;
    if(img&&valid(key)&&img.dataset.premiumKey!==key){const a=pack[key],probe=doc.createElement("img");img.dataset.premiumKey=key;img.classList.add("premium-sketch-pending");probe.onload=()=>{img.src=a.src;img.width=a.width;img.height=a.height;img.alt=pageId+" "+view+" — AI concept";img.classList.remove("premium-sketch-pending");};probe.onerror=()=>{img.classList.remove("premium-sketch-pending");};probe.src=a.src;}
   }
   for(const e of doc.querySelectorAll(".detail-media .detail-muted [data-mn][data-en]")){e.dataset.mn="AI концепц зураг. Байхгүй хажуугийн дүрслэл нь вектор зураглал. Бодит үйлдвэрлэлийн дээж биш.";e.dataset.en="AI concept imagery. Missing side views remain vector studies. Not verified production samples.";e.textContent=e.dataset[doc.documentElement.lang==="en"?"en":"mn"];}
  }
  const note=doc.getElementById("model-note")?.querySelector("[data-mn][data-en]");if(note){note.dataset.mn="Бүтээгдэхүүн тус бүрийн AI моделийн концепц. Бодит өмсгөл баталгаажаагүй.";note.dataset.en="AI model concept for each piece. Not verified fit photography.";note.textContent=note.dataset[doc.documentElement.lang==="en"?"en":"mn"];}
 }
 function setupSecondary(){
  const section=doc.querySelector(".ref-secondary"),node=section?.querySelector(".ref-banner-image");if(!node)return;
  const keys=["campaign-secondary","campaign-signature","campaign-new","campaign-collection"].filter(valid);if(keys.length<2)return;
  const original=node.querySelector(":scope > .premium-photo");if(!original)return;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)"),controls=doc.createElement("div");controls.className="banner-rotate-controls";
  const make=(txt,aria)=>{const b=doc.createElement("button");b.type="button";b.textContent=txt;b.setAttribute("aria-label",aria);return b;};
  const prev=make("‹","Previous banner"),pause=make("Ⅱ","Pause banner autoplay"),next=make("›","Next banner"),count=doc.createElement("span");count.className="banner-count";controls.append(prev,count,pause,next);section.append(controls);
  let index=0,current=original,busy=false,paused=false,until=0,hover=false;
  const update=()=>{count.textContent=(index+1)+" / "+keys.length;pause.textContent=paused||reduce.matches?"▶":"Ⅱ";pause.disabled=reduce.matches;pause.setAttribute("aria-label",paused?"Resume banner autoplay":"Pause banner autoplay");};update();reduce.addEventListener?.("change",update);
  async function change(delta){if(busy)return;busy=true;const i=(index+delta+keys.length)%keys.length,a=pack[keys[i]],im=doc.createElement("img");im.className="premium-photo premium-cover";im.dataset.imageKey=keys[i];im.alt="KITSUNE campaign — AI concept";im.width=a.width;im.height=a.height;im.style.opacity="0";im.setAttribute("aria-hidden","true");im.src=a.src;
   try{await im.decode();node.append(im);const previous=current;index=i;current=im;node.dataset.slideIndex=String(i);update();requestAnimationFrame(()=>{requestAnimationFrame(()=>{im.style.opacity="1";previous.style.opacity="0";im.removeAttribute("aria-hidden");previous.setAttribute("aria-hidden","true");setTimeout(()=>{previous.remove();busy=false;},reduce.matches?0:680);});});}catch{busy=false;}
  }
  prev.addEventListener("click",()=>{until=Date.now()+8000;change(-1);});next.addEventListener("click",()=>{until=Date.now()+8000;change(1);});pause.addEventListener("click",()=>{paused=!paused;update();});
  section.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hover=true;});section.addEventListener("pointerleave",()=>{hover=false;});section.addEventListener("pointerdown",()=>{until=Date.now()+8000;},{passive:true});
  setInterval(()=>{const r=section.getBoundingClientRect();if(!doc.hidden&&!reduce.matches&&!paused&&!hover&&Date.now()>=until&&r.bottom>0&&r.top<innerHeight&&!controls.contains(doc.activeElement)&&!doc.querySelector("dialog[open]"))change(1);},5000);
 }
 let queued=false;const queue=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;scan();});};
 scan();setupSecondary();new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains("premium-photo"))))queue();}).observe(doc.body,{childList:true,subtree:true});
 doc.getElementById("shop-model")?.addEventListener("change",queue);doc.documentElement.dataset.premiumAssets="ready";
}
if(typeof module!=="undefined")module.exports={assetIdForTile};
if(typeof document!=="undefined"){const script=document.createElement("script");script.src="assets/premium-images.js?v=1.1.1";script.onload=()=>start(document,window.KITSUNE_PREMIUM);script.onerror=()=>{document.documentElement.dataset.premiumAssets="unavailable";};document.head.append(script);}
})();
