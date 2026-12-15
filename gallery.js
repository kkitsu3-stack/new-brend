"use strict";
const galleryViews=["front","back","side","detail"];
function validGalleryView(v){return galleryViews.includes(v)?v:"front";}
function galleryStep(v,delta){return galleryViews[((galleryViews.indexOf(validGalleryView(v))+delta)%galleryViews.length+galleryViews.length)%galleryViews.length];}
function gallerySwipe(dx,dy){return Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4?(dx<0?1:-1):0;}
function visibleGalleryView(frames,top,bottom,fallback="front"){
 let best=0,result=validGalleryView(fallback);
 for(const f of frames){const visible=Math.max(0,Math.min(bottom,f.bottom)-Math.max(top,f.top));if(visible>best){best=visible;result=validGalleryView(f.view);}}
 return result;
}
function galleryBoot(doc){
 const buttons=[...doc.querySelectorAll("[data-gallery-view]")],main=[...doc.querySelectorAll("[data-gallery-main]")],zoom=[...doc.querySelectorAll("[data-gallery-zoom]")],photo=doc.getElementById("zoom-open");if(!buttons.length||!photo)return;
 const win=doc.defaultView,dialog=doc.getElementById("zoom-dialog");
 const activeViews=galleryViews.filter(v=>main.some(e=>e.dataset.galleryMain===v)&&buttons.some(b=>b.dataset.galleryView===v));if(!activeViews.length)return;const step=(v,delta)=>activeViews[((activeViews.indexOf(v)+delta)%activeViews.length+activeViews.length)%activeViews.length];
 let current=activeViews[0],zoomView=current,x=0,y=0,start=false,suppressUntil=0,scrollQueued=false;
 const counter=doc.createElement("span");counter.className="gallery-counter";counter.setAttribute("aria-live","polite");photo.append(counter);
 function set(v,animate=false){
  const previous=current;current=activeViews.includes(v)?v:activeViews[0];
  for(const b of buttons)b.setAttribute("aria-pressed",String(b.dataset.galleryView===current));
  for(const el of main){el.hidden=el.dataset.galleryMain!==current;el.classList.remove("motion-gallery-in");if(!el.hidden&&animate&&previous!==current){void el.offsetWidth;el.classList.add("motion-gallery-in");}}
  for(const el of zoom)el.hidden=false;
  counter.textContent=(activeViews.indexOf(current)+1)+" / "+activeViews.length;
 }
 buttons.forEach(b=>b.addEventListener("click",()=>set(b.dataset.galleryView,true)));
 photo.addEventListener("touchstart",e=>{start=e.touches.length===1;suppressUntil=0;if(start){x=e.touches[0].clientX;y=e.touches[0].clientY;}},{passive:true});
 photo.addEventListener("pointerdown",()=>{suppressUntil=0;},{passive:true});
 photo.addEventListener("touchcancel",()=>{start=false;suppressUntil=0;},{passive:true});
 photo.addEventListener("touchend",e=>{if(!start||!e.changedTouches.length)return;start=false;const t=e.changedTouches[0],delta=gallerySwipe(t.clientX-x,t.clientY-y);if(delta&&activeViews.length>1){suppressUntil=Date.now()+400;set(step(current,delta),true);}},{passive:true});
 photo.addEventListener("click",e=>{if(e.detail!==0&&Date.now()<suppressUntil){e.stopImmediatePropagation();e.preventDefault();suppressUntil=0;}},true);
 photo.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();set(step(current,e.key==="ArrowRight"?1:-1),true);}});
 if(dialog){
  dialog.classList.add("video-zoom");
  function measure(){if(!dialog.open)return;const r=dialog.getBoundingClientRect(),header=dialog.querySelector(".dialog-head");const top=Math.max(r.top,header?.getBoundingClientRect().bottom??r.top);zoomView=visibleGalleryView(zoom.map(el=>{const b=el.getBoundingClientRect();return {view:el.dataset.galleryZoom,top:b.top,bottom:b.bottom};}),top,r.bottom,zoomView);}
  photo.addEventListener("click",()=>{if(!dialog.open)return;zoomView=current;const el=zoom.find(e=>e.dataset.galleryZoom===current);if(el){const r=dialog.getBoundingClientRect(),b=el.getBoundingClientRect(),head=dialog.querySelector(".dialog-head");dialog.scrollTop+=b.top-r.top-(head?.offsetHeight||0);}});
  dialog.addEventListener("scroll",()=>{if(scrollQueued)return;scrollQueued=true;(win?.requestAnimationFrame||((fn)=>fn()))(()=>{scrollQueued=false;measure();});},{passive:true});
  dialog.addEventListener("kitsune:beforeclose",measure);
  dialog.addEventListener("close",()=>{set(zoomView);});
 }
 set("front");
}
if(typeof document!=="undefined")galleryBoot(document);
if(typeof module!=="undefined")module.exports={validGalleryView,galleryStep,gallerySwipe,visibleGalleryView,galleryBoot};
