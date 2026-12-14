"use strict";
(function(){
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),states=new Map();
const visible=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;};
const label=(mn,en)=>document.documentElement.lang==="en"?en:mn;
function button(text,title){const b=document.createElement("button");b.type="button";b.textContent=text;b.setAttribute("aria-label",title);return b;}
function move(row,delta,animate=true){const max=Math.max(0,row.scrollWidth-row.clientWidth);if(max<2)return;const children=[...row.children];const step=children.length>1?children[1].offsetLeft-children[0].offsetLeft:row.clientWidth;const current=row.scrollLeft;let next=delta>0?(current>=max-3?0:Math.min(max,current+step)):(current<=3?max:Math.max(0,current-step));row.scrollTo({left:next,behavior:animate&&!reduced.matches?"smooth":"auto"});}
function add(row){
 if(states.has(row))return;
 row.classList.add("rail-scroll");
 if(!row.hasAttribute("tabindex"))row.tabIndex=0;
 if(!row.hasAttribute("aria-label"))row.setAttribute("aria-label",label("Бүтээгдэхүүний гүйлгэлт","Product carousel"));
 const controls=document.createElement("div");controls.className="rail-controls";const prev=button("‹",label("Өмнөх","Previous")),pause=button("Ⅱ",label("Автомат гүйлгэлтийг түр зогсоох","Pause autoplay")),next=button("›",label("Дараах","Next"));pause.className="rail-pause";controls.append(prev,pause,next);row.after(controls);
 const s={row,controls,prev,pause,next,paused:false,until:0,hover:false};states.set(row,s);
 const update=()=>{const can=row.scrollWidth-row.clientWidth>2;controls.hidden=!can;pause.textContent=s.paused||reduced.matches?"▶":"Ⅱ";pause.setAttribute("aria-label",s.paused?label("Автомат гүйлгэлтийг асаах","Resume autoplay"):label("Автомат гүйлгэлтийг түр зогсоох","Pause autoplay"));pause.disabled=reduced.matches;};s.update=update;
 const hold=()=>{s.until=Date.now()+8000;};
 prev.addEventListener("click",()=>{hold();move(row,-1);});next.addEventListener("click",()=>{hold();move(row,1);});pause.addEventListener("click",()=>{s.paused=!s.paused;s.until=Date.now()+1000;update();});
 row.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")s.hover=true;});row.addEventListener("pointerleave",()=>{s.hover=false;});for(const event of ["pointerdown","touchstart","wheel"])row.addEventListener(event,hold,{passive:true});
 row.addEventListener("keydown",e=>{if(e.target===row&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();hold();move(row,e.key==="ArrowRight"?1:-1);}});
 update();
}
function scan(){for(const [row,s] of states){if(!row.isConnected){s.controls.remove();states.delete(row);}}for(const row of document.querySelectorAll(".horizontal-products,.related-grid,.video-bag-recs"))add(row);for(const s of states.values())s.update();}
let queued=false;function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;scan();});}
scan();new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.classList.contains("rail-controls")&&!n.classList.contains("premium-photo"))))queue();}).observe(document.body,{childList:true,subtree:true});
new MutationObserver(queue).observe(document.body,{subtree:true,attributes:true,attributeFilter:["data-columns","open","lang"]});window.addEventListener("resize",queue);reduced.addEventListener?.("change",queue);
setInterval(()=>{if(document.hidden||reduced.matches)return;for(const s of states.values()){const {row,controls}=s;if(!row.isConnected||!visible(row)||s.paused||s.hover||Date.now()<s.until||row.contains(document.activeElement)||controls.contains(document.activeElement)||row.querySelector(".store-quick:not([hidden])"))continue;const dialog=document.querySelector("dialog[open]");if(dialog&&!dialog.contains(row))continue;move(row,1);}},4000);
})();
