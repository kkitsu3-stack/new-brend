"use strict";
function nextFrame(index,delta,count){if(!Number.isInteger(count)||count<1)return 0;const safe=Number.isInteger(index)?index:0;return ((safe+(Number.isInteger(delta)?delta:0))%count+count)%count;}
function readingPercent(top,height,viewport){const range=height-viewport;if(!Number.isFinite(range)||range<=0||!Number.isFinite(top))return 0;return Math.max(0,Math.min(100,top/range*100));}
function cinematicBoot(doc,win){
 const $=id=>doc.getElementById(id);
 const reduced=typeof win.matchMedia==="function"?win.matchMedia("(prefers-reduced-motion: reduce)"):null;
 const nodes=Array.from(doc.querySelectorAll("[data-reveal]"));
 let observer=null;
 function revealAll(){if(observer){observer.disconnect();observer=null;}for(const node of nodes)node.classList.remove("reveal-pending");}
 function setupReveal(){revealAll();if(reduced?.matches||typeof win.IntersectionObserver!=="function")return;
 try{observer=new win.IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.remove("reveal-pending");observer?.unobserve(entry.target);}},{threshold:0,rootMargin:"0px 0px 40px 0px"});
 for(const node of nodes){if(node.getBoundingClientRect().top>win.innerHeight){node.classList.add("reveal-pending");observer.observe(node);}}
 }catch{revealAll();}}
 setupReveal();reduced?.addEventListener?.("change",setupReveal);
 win.addEventListener("beforeprint",revealAll);
 win.addEventListener("pageshow",()=>{if(reduced?.matches)revealAll();updateProgress();});
 doc.addEventListener("focusin",e=>{const target=e.target?.closest?.("[data-reveal]");target?.classList.remove("reveal-pending");});
 const progress=$("reading-progress");let pending=false;
 function updateProgress(){pending=false;if(progress)progress.style.width=readingPercent(win.scrollY,doc.documentElement.scrollHeight,win.innerHeight)+"%";}
 function queueProgress(){if(!pending){pending=true;win.requestAnimationFrame(updateProgress);}}
 if(progress){updateProgress();win.addEventListener("scroll",queueProgress,{passive:true});win.addEventListener("resize",queueProgress);}
 const dialog=$("look-dialog"),open=$("look-open"),close=$("look-close"),prev=$("look-prev"),next=$("look-next"),counter=$("look-counter");
 const slides=Array.from(doc.querySelectorAll("[data-look-slide]"));let index=0;
 if(!dialog||!open||!close||!prev||!next||!counter||!slides.length||typeof dialog.showModal!=="function")return;
 function show(i){index=nextFrame(i,0,slides.length);slides.forEach((slide,j)=>{slide.hidden=j!==index;});counter.textContent=String(index+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");}
 open.hidden=false;open.addEventListener("click",()=>{show(0);if(!dialog.open){if(win.KITSUNE_MOTION)win.KITSUNE_MOTION.open(dialog,open);else dialog.showModal();}close.focus({preventScroll:true});});
 close.addEventListener("click",()=>{if(win.KITSUNE_MOTION)win.KITSUNE_MOTION.close(dialog);else dialog.close();});
 prev.addEventListener("click",()=>show(nextFrame(index,-1,slides.length)));
 next.addEventListener("click",()=>show(nextFrame(index,1,slides.length)));
 dialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();show(nextFrame(index,e.key==="ArrowRight"?1:-1,slides.length));}});
 dialog.addEventListener("close",()=>open.focus({preventScroll:true}));
 show(0);
}
if(typeof document!=="undefined"&&typeof window!=="undefined")cinematicBoot(document,window);
if(typeof module!=="undefined")module.exports={nextFrame,readingPercent,cinematicBoot};
