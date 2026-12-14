"use strict";
function navBoot(doc,win){
 const $=id=>doc.getElementById(id),header=$("site-header"),toggle=$("menu-toggle"),menu=$("mobile-menu");
 if(!header||!toggle||!menu)return;
 const mobile=typeof win.matchMedia==="function"?win.matchMedia("(max-width: 900px)"):null;
 let expanded=false;
 function setMenu(open,restore=false){expanded=!!open&&!!mobile?.matches;menu.hidden=!expanded;toggle.setAttribute("aria-expanded",String(expanded));if(restore)toggle.focus();}
 function sync(){toggle.hidden=!mobile?.matches;if(!mobile?.matches)setMenu(false);}
 function scrollState(){header.classList.toggle("is-scrolled",win.scrollY>48);}
 toggle.addEventListener("click",()=>setMenu(!expanded));
 menu.addEventListener("click",e=>{if(e.target?.closest?.("a"))setMenu(false);});
 doc.addEventListener("keydown",e=>{if(e.key==="Escape"&&expanded){e.preventDefault();setMenu(false,true);}});
 doc.addEventListener("click",e=>{if(expanded&&!header.contains(e.target))setMenu(false);});
 $("bag-open")?.addEventListener("click",()=>setMenu(false));
 mobile?.addEventListener?.("change",sync);win.addEventListener("resize",sync,{passive:true});
 win.addEventListener("scroll",scrollState,{passive:true});win.addEventListener("pageshow",()=>{setMenu(false);sync();scrollState();});
 sync();scrollState();
}
if(typeof document!=="undefined"&&typeof window!=="undefined")navBoot(document,window);
if(typeof module!=="undefined")module.exports={navBoot};
