"use strict";
/* Shared native-dialog lifecycle. No intercepted links or external dependencies. */
function motionSettings(reduced,wide){return {panel:reduced?0:220,menu:reduced?0:180,zoom:reduced?0:150,slide:wide?"translateX(100%)":"translateX(100%)"};}
function swipeDirection(dx,dy){return Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4?(dx<0?1:-1):0;}
function motionBoot(doc,win){
 const preference=win.matchMedia?.("(prefers-reduced-motion: reduce)");
 const states=new WeakMap();
 function settings(){return motionSettings(!!preference?.matches,!!win.matchMedia?.("(min-width: 901px)")?.matches);}
 function restorePosition(s){if(s&&(Math.abs(win.scrollY-s.y)>1||Math.abs(win.scrollX-s.x)>1))win.scrollTo({left:s.x,top:s.y,behavior:"instant"});}
 function open(dialog,trigger){
  if(!dialog||typeof dialog.showModal!=="function"||dialog.open)return;
  const old=states.get(dialog);old?.animation?.cancel();
  const s={x:win.scrollX,y:win.scrollY,trigger:trigger||doc.activeElement,closing:false,animation:null};
  states.set(dialog,s);dialog.showModal();
  restorePosition(s);doc.documentElement.classList.add("motion-modal-open");
 }
 function close(dialog){
  if(!dialog?.open)return;
  let s=states.get(dialog);
  if(!s){dialog.close();return;}
  if(s.closing)return;
  s.closing=true;
  dialog.dispatchEvent(new win.Event("kitsune:beforeclose"));
  const zoom=dialog.id==="zoom-dialog"||dialog.id==="look-dialog";
  const cfg=settings(),duration=zoom?cfg.zoom:cfg.panel;
  const finish=()=>{if(states.get(dialog)!==s||!dialog.open)return;const animation=s.animation;s.animation=null;dialog.close();animation?.cancel();};
  if(!duration||typeof dialog.animate!=="function"){finish();return;}
  try{
   const frames=zoom?[{opacity:1},{opacity:0}]:[{transform:"translateX(0)"},{transform:cfg.slide}];
   s.animation=dialog.animate(frames,{duration,easing:"cubic-bezier(.4,0,.6,1)",fill:"forwards"});
   s.animation.finished.then(finish,finish);
  }catch{finish();}
 }
 for(const dialog of doc.querySelectorAll("dialog")){
  dialog.addEventListener("cancel",e=>{if(states.has(dialog)){e.preventDefault();close(dialog);}});
  dialog.addEventListener("close",()=>{
   const s=states.get(dialog);if(dialog.open)return;
   s?.animation?.cancel();states.delete(dialog);
   if(!doc.querySelector("dialog[open]")){
    doc.documentElement.classList.remove("motion-modal-open");
    if(s?.trigger?.isConnected)s.trigger.focus({preventScroll:true});
    restorePosition(s);
   }
  });
  if(dialog.id==="global-search"||dialog.id==="filter-dialog")dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close(dialog);});
 }
 win.addEventListener("pageshow",()=>{if(!doc.querySelector("dialog[open]"))doc.documentElement.classList.remove("motion-modal-open");});
 return {open,close,settings};
}

/* Shared embroidery-style UI symbols: real vector stitch overlay, no raster or blur filter. */
function stitchIcons(doc,win,header){
 const ns="http://www.w3.org/2000/svg";
 const standard={
  menu:'<path d="M3 7.5h18M3 16.5h18"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m15.5 15.5 5.2 5.2"/>',
  updates:'<path d="M6 9a6 6 0 0 1 12 0v5l2 3H4l2-3zM10 21h4"/>',
  saved:'<path d="M5.5 3.5h13v17l-6.5-4.7-6.5 4.7z"/>',
  account:'<circle cx="12" cy="7" r="4"/><path d="M3.5 21c.4-4.2 4.1-6.5 8.5-6.5s8.1 2.3 8.5 6.5"/>',
  bag:'<path d="M4 8h16v13H4zM8 8V6a4 4 0 0 1 8 0v2"/>'
 };
 for(const [sel,key] of [["#menu-toggle svg","menu"],['a[href="shop.html#shop-query"] svg',"search"],['.ref-left a[href="drop.html"] svg',"updates"],[".wish-nav svg","saved"],['.ref-right a[href="club.html"] svg',"account"],["#bag-open svg","bag"]]){
  for(const svg of header.querySelectorAll(sel)){svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.innerHTML=standard[key];svg.dataset.iconName=key;}
 }
 let seq=0;
 const selector='button svg,a svg,.accuracy-search-icon svg';
 function add(svg){
  if(svg.dataset.stitched||!svg.hasAttribute("viewBox"))return;
  const shapes=[...svg.children].filter(el=>["path","circle","rect","line","polyline","polygon","ellipse"].includes(el.localName));if(!shapes.length)return;
  const id="ui-satin-"+(++seq),defs=doc.createElementNS(ns,"defs"),layer=doc.createElementNS(ns,"g");layer.setAttribute("class","icon-stitches");layer.setAttribute("aria-hidden","true");layer.setAttribute("pointer-events","none");
  defs.innerHTML='<pattern id="'+id+'" width="3" height="2.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)"><path d="M0 1.4H3" stroke="#111" stroke-opacity=".6" stroke-width="1.1"/><path d="M0 .55H3" stroke="#fff" stroke-opacity=".8" stroke-width=".9"/></pattern>';
  function make(d,stroke,width,opacity){const el=doc.createElementNS(ns,"path");el.setAttribute("d",d);el.setAttribute("fill","none");el.setAttribute("stroke",stroke);el.setAttribute("stroke-width",width);el.setAttribute("stroke-opacity",opacity);el.setAttribute("stroke-linecap","round");el.setAttribute("stroke-linejoin","round");return el;}
  for(const el of shapes){const style=win.getComputedStyle(el);
   if(style.fill!=="none"){const copy=el.cloneNode(true);copy.removeAttribute("id");copy.removeAttribute("class");copy.removeAttribute("style");copy.setAttribute("fill","url(#"+id+")");copy.setAttribute("stroke","none");layer.append(copy);}
   if(style.stroke==="none")continue;
   const width=svg.dataset.iconName?2.65:Math.max(2,parseFloat(style.strokeWidth)||1.8);el.style.strokeWidth=String(width);el.style.strokeLinecap="round";el.style.strokeLinejoin="round";
   let len=0;try{len=el.getTotalLength();}catch{}
   let dark="",light="";if(len>0&&Number.isFinite(len)){
    const pt=(x,y)=>x.toFixed(2)+" "+y.toFixed(2);
    for(let t=.8;t<len-.2;t+=1.40){try{const m=el.getPointAtLength(t),a=el.getPointAtLength(Math.max(0,t-.32)),b=el.getPointAtLength(Math.min(len,t+.32));const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy);if(n<.05||n>1.4)continue;const ux=dx/n,uy=dy/n,nx=-uy,ny=ux,w=width*.46;
    dark+="M"+pt(m.x-nx*w,m.y-ny*w)+"Q"+pt(m.x+ux*.35,m.y+uy*.35)+" "+pt(m.x+nx*w,m.y+ny*w);
    light+="M"+pt(m.x-nx*w-ux*.28,m.y-ny*w-uy*.28)+"Q"+pt(m.x-ux*.12,m.y-uy*.12)+" "+pt(m.x+nx*w-ux*.28,m.y+ny*w-uy*.28);
    }catch{}}
   }
   if(dark){layer.append(make(dark,"#080808",.60,.72),make(light,"#fff",.49,.92));}
   else{const copy=el.cloneNode(true);copy.removeAttribute("id");copy.removeAttribute("style");copy.setAttribute("fill","none");copy.setAttribute("stroke","url(#"+id+")");copy.setAttribute("stroke-width",String(width));layer.append(copy);}
  }
  svg.dataset.stitched="true";svg.dataset.stitchStyle="raised-satin";svg.append(defs,layer);
 }
 function scan(root){if(root.matches?.(selector))add(root);for(const svg of root.querySelectorAll?.(selector)||[])add(svg);}
 scan(doc);
 if(typeof win.MutationObserver==="function")new win.MutationObserver(records=>{for(const rec of records)for(const node of rec.addedNodes){if(node.nodeType===1&&node.namespaceURI!==ns)scan(node);else if(node.nodeType===1&&node.localName==="svg"&&node.matches(selector))add(node);}}).observe(doc.body,{childList:true,subtree:true});
}

function navBoot(doc,win){
 const $=id=>doc.getElementById(id),header=$("site-header"),toggle=$("menu-toggle"),menu=$("mobile-menu");
 if(!header||!toggle||!menu)return;
 const mobile=typeof win.matchMedia==="function"?win.matchMedia("(max-width: 900px)"):null;
 const desktop=header.querySelector(".desktop-nav"),inner=menu.querySelector(".mobile-menu-inner"),actions=header.querySelector(".header-actions");if(desktop)desktop.innerHTML="<a href=\"shop.html\" class=\"\"><span data-mn=\"Шинэ загвар\" data-en=\"New Arrivals\">Шинэ загвар</span></a><details class=\"shop-mega\"><summary><span data-mn=\"Дэлгүүр\" data-en=\"Shop\">Дэлгүүр</span></summary><div class=\"shop-mega-panel\"><div class=\"shop-nav-group\"><strong>Clothing</strong><a href=\"shop.html\" class=\"\"><span data-mn=\"Бүгд\" data-en=\"All\">Бүгд</span></a><a href=\"shop.html?category=hoodie\" class=\"\"><span data-mn=\"Хүүдий\" data-en=\"Hoodies\">Хүүдий</span></a><a href=\"shop.html?category=tee\" class=\"\"><span data-mn=\"Футболк\" data-en=\"T-Shirts\">Футболк</span></a><a href=\"shop.html?category=sweatshirt\" class=\"\"><span data-mn=\"Свитшот\" data-en=\"Sweatshirts\">Свитшот</span></a><a href=\"shop.html?category=pants\" class=\"\"><span data-mn=\"Өмд\" data-en=\"Pants\">Өмд</span></a><a href=\"shop.html?category=outerwear\" class=\"\"><span data-mn=\"Хүрэм\" data-en=\"Outerwear\">Хүрэм</span></a><a href=\"shop.html?category=longsleeve\" class=\"\"><span data-mn=\"Урт ханцуйт\" data-en=\"Long Sleeves\">Урт ханцуйт</span></a><a href=\"shop.html?category=headwear\" class=\"\"><span data-mn=\"Малгай\" data-en=\"Caps\">Малгай</span></a></div><div class=\"shop-nav-group\"><strong>Collections</strong><a href=\"shop.html\" class=\"\"><span data-mn=\"Шинэ загвар\" data-en=\"New Arrivals\">Шинэ загвар</span></a><a href=\"drop.html\" class=\"\"><span data-mn=\"Collection 001\" data-en=\"Collection 001\">Collection 001</span></a><a href=\"club.html\" class=\"\"><span data-mn=\"Private Club\" data-en=\"Private Club\">Private Club</span></a></div><div class=\"shop-nav-group\"><strong>Womens</strong><a href=\"shop.html?audience=women\" class=\"\"><span data-mn=\"Бүх загвар\" data-en=\"Shop All\">Бүх загвар</span></a><a href=\"mist.html\" class=\"\"><span data-mn=\"Богино хүүдий\" data-en=\"Cropped Hoodie\">Богино хүүдий</span></a></div><div class=\"shop-nav-group\"><strong>Explore</strong><a href=\"lookbook.html\" class=\"\"><span data-mn=\"Lookbooks\" data-en=\"Lookbooks\">Lookbooks</span></a><a href=\"about.html\" class=\"\"><span data-mn=\"Брэндийн тухай\" data-en=\"Behind the Brand\">Брэндийн тухай</span></a><a href=\"passport.html\" class=\"\"><span data-mn=\"Цахим паспорт\" data-en=\"Digital Passport\">Цахим паспорт</span></a></div></div></details><a href=\"shop.html?audience=women\" class=\"\"><span data-mn=\"Эмэгтэй\" data-en=\"Womens\">Эмэгтэй</span></a><a href=\"lookbook.html\" class=\"\"><span data-mn=\"Explore\" data-en=\"Explore\">Explore</span></a>";if(inner)inner.innerHTML="<div class=\"shop-nav-group\"><strong>Clothing</strong><a href=\"shop.html\" class=\"\"><span data-mn=\"Бүгд\" data-en=\"All\">Бүгд</span></a><a href=\"shop.html?category=hoodie\" class=\"\"><span data-mn=\"Хүүдий\" data-en=\"Hoodies\">Хүүдий</span></a><a href=\"shop.html?category=tee\" class=\"\"><span data-mn=\"Футболк\" data-en=\"T-Shirts\">Футболк</span></a><a href=\"shop.html?category=sweatshirt\" class=\"\"><span data-mn=\"Свитшот\" data-en=\"Sweatshirts\">Свитшот</span></a><a href=\"shop.html?category=pants\" class=\"\"><span data-mn=\"Өмд\" data-en=\"Pants\">Өмд</span></a><a href=\"shop.html?category=outerwear\" class=\"\"><span data-mn=\"Хүрэм\" data-en=\"Outerwear\">Хүрэм</span></a><a href=\"shop.html?category=longsleeve\" class=\"\"><span data-mn=\"Урт ханцуйт\" data-en=\"Long Sleeves\">Урт ханцуйт</span></a><a href=\"shop.html?category=headwear\" class=\"\"><span data-mn=\"Малгай\" data-en=\"Caps\">Малгай</span></a></div><div class=\"shop-nav-group\"><strong>Collections</strong><a href=\"shop.html\" class=\"\"><span data-mn=\"Шинэ загвар\" data-en=\"New Arrivals\">Шинэ загвар</span></a><a href=\"drop.html\" class=\"\"><span data-mn=\"Collection 001\" data-en=\"Collection 001\">Collection 001</span></a><a href=\"club.html\" class=\"\"><span data-mn=\"Private Club\" data-en=\"Private Club\">Private Club</span></a></div><div class=\"shop-nav-group\"><strong>Womens</strong><a href=\"shop.html?audience=women\" class=\"\"><span data-mn=\"Бүх загвар\" data-en=\"Shop All\">Бүх загвар</span></a><a href=\"mist.html\" class=\"\"><span data-mn=\"Богино хүүдий\" data-en=\"Cropped Hoodie\">Богино хүүдий</span></a></div><div class=\"shop-nav-group\"><strong>Explore</strong><a href=\"lookbook.html\" class=\"\"><span data-mn=\"Lookbooks\" data-en=\"Lookbooks\">Lookbooks</span></a><a href=\"about.html\" class=\"\"><span data-mn=\"Брэндийн тухай\" data-en=\"Behind the Brand\">Брэндийн тухай</span></a><a href=\"passport.html\" class=\"\"><span data-mn=\"Цахим паспорт\" data-en=\"Digital Passport\">Цахим паспорт</span></a></div><a href=\"wishlist.html\" class=\"\"><span data-mn=\"Хадгалсан загвар\" data-en=\"Wishlist\">Хадгалсан загвар</span></a>";if(actions&&!doc.body?.classList.contains("reference-home"))actions.insertAdjacentHTML("afterbegin","<a class=\"quiet store-search\" href=\"shop.html#shop-query\" aria-label=\"Search products\"><svg width=\"19\" height=\"19\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><circle cx=\"10\" cy=\"10\" r=\"6.5\"/><path d=\"m15 15 6 6\"/></svg></a>");for(const el of header.querySelectorAll("[data-mn][data-en]"))el.textContent=el.dataset[doc.documentElement.lang==="en"?"en":"mn"];const mega=header.querySelector(".shop-mega");doc.addEventListener("click",e=>{if(mega&&!mega.contains(e.target))mega.open=false;});doc.addEventListener("keydown",e=>{if(e.key==="Escape"&&mega?.open){mega.open=false;mega.querySelector("summary")?.focus();}});$("bag-open")?.addEventListener("click",()=>{if(mega)mega.open=false;});
 const icon=body=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
 const makeLink=(href,label,body)=>{const a=doc.createElement("a");a.href=href;a.className="ref-icon";a.setAttribute("aria-label",label);a.innerHTML=icon(body);return a;};
 header.classList.add("unified-header");const brand=header.querySelector(".wordmark");if(brand){brand.innerHTML='<img src="assets/classic-orange.svg?v=5" alt="" width="120" height="108"><span class="brand-word">KITSUNE</span>';brand.classList.add("brand-lockup");}for(const el of doc.querySelectorAll('img[src="assets/classic-orange.svg"],link[href="assets/classic-orange.svg"]')){const attr=el.tagName==="LINK"?"href":"src";el.setAttribute(attr,"assets/classic-orange.svg?v=5");}const isHome=doc.body.classList.contains("reference-home");
 let left=header.querySelector(".ref-left");
 if(!left){left=doc.createElement("div");left.className="ref-left";toggle.before(left);left.append(toggle,makeLink("shop.html#shop-query","Search",'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/>'),makeLink("drop.html","Collection updates",'<path d="M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3zM10 21h4"/>'));actions.querySelector(".store-search")?.remove();const wish=actions.querySelector(".wish-nav");if(wish){wish.classList.add("ref-icon");wish.querySelector("svg").outerHTML=icon('<path d="M5 3h14v18l-7-6-7 6z"/>');$("wish-count").classList.add("sr-only");wish.after(makeLink("club.html","Private Club demo",'<circle cx="12" cy="7" r="4.5"/><path d="M3 22c0-7 18-7 18 0"/>'));}actions.classList.add("ref-right");$("bag-open").classList.add("ref-icon");$("bag-count").classList.add("sr-only");$("bag-open").setAttribute("aria-label","Shopping bag");const language=doc.createElement("div");language.className="ref-menu-language";language.append($("lang-toggle"));menu.append(language);}
 const footer=doc.querySelector(".footer-main");if(footer){footer.classList.add("rebuild-footer");footer.insertAdjacentHTML("beforeend","<div class=\"video-footer-accordions\"><details><summary>Client Services</summary><a href=\"shop.html\">Shop All</a><a href=\"about.html\">About the prototype</a></details><details><summary>Company</summary><a href=\"about.html\">About KITSUNE</a><a href=\"lookbook.html\">Lookbook</a></details><details><summary>Social</summary><p><span data-mn=\"Албан ёсны холбоос нэмэгдээгүй.\" data-en=\"Official social links not configured.\">Албан ёсны холбоос нэмэгдээгүй.</span></p></details><details><summary>Download App</summary><p><span data-mn=\"Аппын хувилбар байхгүй.\" data-en=\"No downloadable app available.\">Аппын хувилбар байхгүй.</span></p></details><details><summary>Country</summary><p>MN / MNT / MN–EN</p></details></div>");}
 const deskSearch=makeLink("shop.html#shop-query","Search",'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/>');deskSearch.classList.add("desktop-search-icon");actions.prepend(deskSearch);
 doc.body.insertAdjacentHTML("beforeend","<dialog id=\"global-search\" aria-label=\"Search products\"><div class=\"dialog-head\"><h2><span data-mn=\"Хайх\" data-en=\"Search\">Хайх</span></h2><button type=\"button\" id=\"global-search-close\" aria-label=\"Close search\">×</button></div><form action=\"shop.html\" method=\"get\" class=\"global-search-form\"><label class=\"sr-only\" for=\"global-search-input\">Search products</label><input type=\"search\" name=\"q\" id=\"global-search-input\" placeholder=\"Search / Хайх\" autocomplete=\"off\" required><button class=\"button\" type=\"submit\"><span data-mn=\"Хайх\" data-en=\"Search\">Хайх</span></button></form><p><span data-mn=\"Ангиллаар үзэх\" data-en=\"Shop by category\">Ангиллаар үзэх</span></p><div class=\"global-search-links\"><a href=\"shop.html?category=hoodie\">Hoodies</a><a href=\"shop.html?category=tee\">T-Shirts</a><a href=\"shop.html?category=outerwear\">Outerwear</a><a href=\"shop.html?category=pants\">Pants</a></div></dialog>");const search=$("global-search");const close=$("global-search-close");close.innerHTML='<span aria-hidden="true">←</span> <span data-mn="Хаах" data-en="Close">Хаах</span>';const searchHead=search.querySelector(".dialog-head");const searchTitle=searchHead?.querySelector("h2");if(searchTitle)searchTitle.classList.add("sr-only");const searchIcon=doc.createElement("span");searchIcon.className="accuracy-search-icon";searchIcon.innerHTML=icon('<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>');search.querySelector(".global-search-form").prepend(searchIcon);const searchLinks=search.querySelector(".global-search-links");if(searchLinks)searchLinks.innerHTML='<a href="collection-home.html">Shop KITSUNE <span>›</span></a><a href="shop.html?audience=women">Shop Womens <span>›</span></a><a href="shop.html">Retail <span>›</span></a><a href="lookbook.html">Explore <span>›</span></a><a href="club.html" class="video-search-club">KITSUNE PRIVATE CLUB <small>Demo membership · Join / Learn more</small></a>';for(const a of header.querySelectorAll('a[href="shop.html#shop-query"]'))a.addEventListener("click",e=>{if(typeof search.showModal!=="function")return;e.preventDefault();setMenu(false,false,true);if(mega)mega.open=false;win.KITSUNE_MOTION.open(search,a);$("global-search-input").focus({preventScroll:true});});$("global-search-close").addEventListener("click",()=>win.KITSUNE_MOTION.close(search));win.KITSUNE_MOTION=motionBoot(doc,win);
 for(const el of search.querySelectorAll("[data-mn][data-en]"))el.textContent=el.dataset[doc.documentElement.lang==="en"?"en":"mn"];
 const language=$("lang-toggle");let langHome=language.parentElement;
 function moveLanguage(){if(mobile?.matches){if(language.parentElement!==langHome)langHome.append(language);}else if(language.parentElement!==actions)actions.append(language);}
 let expanded=false,menuAnimation=null;
 function setMenu(open,restore=false,instant=false){
  const next=!!open&&!!mobile?.matches;
  if(menuAnimation){menuAnimation.cancel();menuAnimation=null;}
  const wasOpen=expanded;expanded=next;toggle.setAttribute("aria-expanded",String(expanded));
  header.classList.toggle("motion-menu-open",expanded);
  doc.documentElement.classList.toggle("motion-menu-open",expanded);
  menu.inert=!expanded;
  if(expanded){menu.hidden=false;menu.scrollTop=0;}
  else if(wasOpen&&!instant&&win.KITSUNE_MOTION.settings().menu&&typeof menu.animate==="function"){
   const a=menu.animate([{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(-8px)"}],{duration:win.KITSUNE_MOTION.settings().menu,easing:"ease-in",fill:"forwards"});
   menuAnimation=a;
   const finish=()=>{if(menuAnimation!==a)return;menuAnimation=null;if(!expanded)menu.hidden=true;a.cancel();};
   a.finished.then(finish,finish);
  }else menu.hidden=true;
  if(restore)toggle.focus({preventScroll:true});
 }
 function sync(){toggle.hidden=!mobile?.matches;moveLanguage();if(!mobile?.matches)setMenu(false,false,true);}
 function scrollState(){header.classList.toggle("is-scrolled",win.scrollY>48);}
 toggle.addEventListener("click",()=>setMenu(!expanded));
 menu.addEventListener("click",e=>{if(e.target?.closest?.("a"))setMenu(false,false,true);});
 doc.addEventListener("keydown",e=>{if(e.key==="Escape"&&expanded){e.preventDefault();setMenu(false,true);}});
 doc.addEventListener("click",e=>{if(expanded&&!header.contains(e.target))setMenu(false);});
 $("bag-open")?.addEventListener("click",()=>setMenu(false,false,true));
 mobile?.addEventListener?.("change",sync);win.addEventListener("resize",sync,{passive:true});
 win.addEventListener("scroll",scrollState,{passive:true});win.addEventListener("pageshow",()=>{setMenu(false,false,true);sync();scrollState();});
 sync();scrollState();stitchIcons(doc,win,header);
}
if(typeof document!=="undefined"&&typeof window!=="undefined")navBoot(document,window);
if(typeof module!=="undefined")module.exports={navBoot,motionBoot,motionSettings,swipeDirection};
