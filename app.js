"use strict";
const catalog=[{"id":"shadow","name":"SHADOW / 001","category":"hoodie","color":"#242326","price":129000,"desc":"Obsidian · Oversized hoodie"},{"id":"ash","name":"ASH / 002","category":"hoodie","color":"#65605e","price":129000,"desc":"Graphite · Oversized hoodie"},{"id":"form","name":"FORM / 003","category":"tee","color":"#d6d0c5","price":69000,"desc":"Ivory · Heavyweight tee"}];
const basePrices=Object.freeze(Object.fromEntries(catalog.map(p=>[p.id,p.price])));
function validPrice(value){return typeof value==="number"&&Number.isSafeInteger(value)&&value>=1000&&value<=10000000;}
function normalizePrices(input){return Object.fromEntries(Object.entries(basePrices).map(([id,price])=>[id,validPrice(input?.[id])?input[id]:price]));}
function applyPrices(input){const next=normalizePrices(input);for(const p of catalog)p.price=next[p.id];return next;}
const sizes=["S","M","L","XL","XXL"];
const logoUri="data:image/webp;base64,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";
function sanitizeCart(input){
 if(!Array.isArray(input))return [];
 const result=[];
 for(const row of input){if(!row||!catalog.some(p=>p.id===row.id)||!sizes.includes(row.size)||!Number.isInteger(row.qty)||row.qty<1)continue;
 const old=result.find(x=>x.id===row.id&&x.size===row.size);
 if(old)old.qty=Math.min(10,old.qty+row.qty);else result.push({id:row.id,size:row.size,qty:Math.min(10,row.qty)});
 }return result;
}

function totals(rows){return rows.reduce((t,row)=>({qty:t.qty+row.qty,amount:t.amount+catalog.find(p=>p.id===row.id).price*row.qty}),{qty:0,amount:0});}

function remaining(end,now){return Math.max(0,Math.ceil((end-now)/1000));}

function passport(code){return code.trim().toUpperCase()==="KTS-001-0001";}

function boot(){
 const $=id=>document.getElementById(id);
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem("kitsune-demo:"+key))??fallback}catch{return fallback}};
 const write=(key,val)=>{try{localStorage.setItem("kitsune-demo:"+key,JSON.stringify(val))}catch{}};
 let lang=read("lang","mn")==="en"?"en":"mn";
 const tr=(mn,en)=>lang==="en"?en:mn;
 const money=n=>new Intl.NumberFormat(lang==="en"?"en-US":"mn-MN").format(n)+" ₮";
 applyPrices(read("prices",null));
 let cart=sanitizeCart(read("cart",[])), filter="all", toastTimer, timerId, timerState="idle", passportState=null;
 const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
 const art=p=>`<svg viewBox="0 0 320 320" aria-hidden="true"><ellipse cx="160" cy="291" rx="90" ry="9" fill="#000" opacity=".35"/>${p.category==="hoodie"?`<path d="M119 72 Q88 20 132 12 Q160 2 188 12 Q232 20 201 72L190 90H130Z" fill="${p.color}" stroke="#888" stroke-opacity=".5"/><path d="M130 60Q116 25 160 25Q204 25 190 60L160 78Z" fill="#161517"/><path d="M119 72L66 93 26 235 66 247 101 149 95 264H225L219 149 254 247 294 235 254 93 201 72Q160 119 119 72Z" fill="${p.color}" stroke="#8c8888" stroke-opacity=".5"/><path d="M140 84L146 132M180 84L174 132M127 195H193L208 237H112Z" fill="none" stroke="#888" stroke-opacity=".35"/>`:`<path d="M120 55L58 76 17 146 64 171 94 125 92 273H228L226 125 256 171 303 146 262 76 200 55Q160 100 120 55Z" fill="${p.color}" stroke="#8c8888"/><path d="M120 55Q160 100 200 55" fill="none" stroke="#555" stroke-opacity=".5" stroke-width="6"/>`}<image href="${logoUri}" x="181" y="119" width="22" height="20"/></svg>`;
 function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2200);}
 function save(){write("cart",cart);renderBag();}
 function renderProducts(){
  const grid=$("products");if(!grid)return;grid.replaceChildren();
  for(const p of catalog.filter(p=>filter==="all"||p.category===filter)){
   const card=make("article",undefined,"product"),img=make("div",undefined,"product-art");img.innerHTML=art(p);
   const body=make("div",undefined,"product-body"),name=make("h3",p.name),desc=make("p",lang==="mn"?({shadow:"Обсидиан · Сул загварын хүүдий",ash:"Саарал · Сул загварын хүүдий",form:"Цайвар · Зузаан футболк"}[p.id]):p.desc),price=make("strong",money(p.price)+" · DEMO");
   const label=make("label",tr("Размер","Size"));label.htmlFor="size-"+p.id;
   const select=make("select");select.id=label.htmlFor;
   for(const size of sizes){const o=make("option",size);o.value=size;select.append(o);}
   const add=make("button",tr("САГСАНД НЭМЭХ ↗","ADD TO BAG ↗"),"button");add.type="button";add.addEventListener("click",()=>{
    const found=cart.find(x=>x.id===p.id&&x.size===select.value);
    if(found&&found.qty>=10){toast(tr("Туршилтын дээд хэмжээ: 10","Demo limit: 10"));return;}
    cart=sanitizeCart([...cart,{id:p.id,size:select.value,qty:1}]);save();toast(tr("Сагсанд нэмлээ","Added to bag"));
   });
   if(grid.dataset.homePreview==="true"){const visit=make("a",tr("Коллекц үзэх ↗","Explore collection ↗"),"text-link");visit.href="shop.html";body.append(name,desc,visit);}else{body.append(name,desc,price,label,select,add);}card.append(img,body);grid.append(card);
  }
 }
 function renderBag(){
  const t=totals(cart),items=$("bag-items");$("bag-count").textContent=String(t.qty);$("bag-total").textContent=tr("Нийт: ","Total: ")+money(t.amount)+" · DEMO";items.replaceChildren();
  $("bag-clear").disabled=!cart.length;
  if(!cart.length){items.append(make("p",tr("Сагс хоосон байна.","Your bag is empty."),"muted"));return;}
  for(const row of cart){
   const p=catalog.find(x=>x.id===row.id),line=make("div",undefined,"bag-row"),left=make("div");
   left.append(make("strong",p.name),make("div",row.size+" / "+row.qty+" × "+money(p.price)));
   const remove=make("button","−1");remove.type="button";remove.setAttribute("aria-label",p.name+" "+row.size+tr(" нэгийг хасах"," remove one"));
   remove.addEventListener("click",()=>{cart=sanitizeCart(cart.map(x=>x.id===row.id&&x.size===row.size?{...x,qty:x.qty-1}:x));save();});
   line.append(left,remove);items.append(line);
  }
 }
 document.querySelectorAll("[data-filter]").forEach(btn=>btn.addEventListener("click",()=>{filter=btn.dataset.filter;document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));renderProducts();}));
 $("bag-open").addEventListener("click",()=>{if(!$("bag").open)$("bag").showModal()});
 $("bag-close").addEventListener("click",()=>$("bag").close());
 $("bag-clear").addEventListener("click",()=>{cart=[];save();});
 $("bag").addEventListener("click",e=>{if(e.target===$("bag")){const r=$("bag").getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$("bag").close();}});
 $("timer-start")?.addEventListener("click",()=>{
  clearInterval(timerId);const end=Date.now()+60000;
  function tick(){const s=remaining(end,Date.now());$("countdown").textContent=[0,Math.floor(s/60),s%60].map(n=>String(n).padStart(2,"0")).join(" : ");if(!s){clearInterval(timerId);timerState="done";timerLabel();}}
  timerState="running";timerLabel();tick();timerId=setInterval(tick,250);
 });
 let member=read("member",null);
 function memberView(){if(!$("club-join"))return;if(typeof member==="string"&&/^DEMO-[A-Z0-9]{6}$/.test(member)){$("member-id").textContent="NO. "+member;$("club-status").textContent=tr("Энэ төхөөрөмжид хадгалсан туршилтын карт.","Demo card saved on this device."); $("club-join").textContent=tr("ТУРШИЛТЫН КАРТ УСТГАХ","RESET DEMO MEMBERSHIP");}else{member=null;$("member-id").textContent="NO. ————";$("club-status").textContent="";$("club-join").textContent=tr("ТУРШИЛТЫН КАРТ ↗","DEMO MEMBERSHIP ↗");}}
 $("club-join")?.addEventListener("click",()=>{member=member?null:"DEMO-"+Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,"0");write("member",member);memberView();});
 $("passport-form")?.addEventListener("submit",e=>{e.preventDefault();passportState=passport($("serial").value);passportView();});
 function timerLabel(){if(!$("timer-start"))return;$("timer-start").textContent=timerState==="running"?tr("Таймер дахин эхлүүлэх","Restart demo timer"):timerState==="done"?tr("Дахин турших","Try again"):tr("Туршилтын таймер эхлүүлэх","Start demo timer");}
 function passportView(){if(!$("passport-result"))return;$("passport-result").textContent=passportState===null?"":passportState?tr("DEMO MATCH — SHADOW / 001 · Бодит баталгаажуулалт биш.","DEMO MATCH — SHADOW / 001 · Not real authentication."):tr("Жишээ код олдсонгүй. KTS-001-0001 кодоор туршаарай.","Sample not found. Try KTS-001-0001.");}
 function adminFields(){const target=$("admin-fields");target.replaceChildren();for(const p of catalog){const label=make("label",p.name);label.htmlFor="price-"+p.id;const input=make("input");input.id=label.htmlFor;input.type="number";input.min="1000";input.max="10000000";input.step="1";input.required=true;input.value=String(p.price);target.append(label,input);}}
 function priceField(id){return Array.from($("admin-fields").children).find(e=>e.id==="price-"+id);}
 if($("admin-form"))adminFields();
 $("admin-form")?.addEventListener("submit",e=>{e.preventDefault();const values=Object.fromEntries(catalog.map(p=>[p.id,Number(priceField(p.id).value)]));if(!Object.values(values).every(validPrice)){$("admin-status").textContent=tr("Үнэ 1,000–10,000,000 ₮ хооронд бүхэл тоо байна.","Enter whole prices between 1,000 and 10,000,000 MNT.");return;}write("prices",applyPrices(values));renderProducts();renderBag();$("admin-status").textContent=tr("Энэ төхөөрөмжид хадгаллаа.","Saved on this device.");});
 $("admin-reset")?.addEventListener("click",()=>{write("prices",applyPrices(null));adminFields();renderProducts();renderBag();$("admin-status").textContent=tr("Анхны жишээ үнийг сэргээсэн.","Default demo prices restored.");});
 function applyLanguage(){document.documentElement.lang=lang;for(const el of document.querySelectorAll("[data-mn][data-en]"))el.textContent=el.dataset[lang];$("lang-toggle").textContent=lang==="mn"?"EN":"MN";$("lang-toggle").setAttribute("aria-label",tr("Switch to English","Монгол хэл рүү шилжих"));renderProducts();renderBag();memberView();timerLabel();passportView();}
 $("lang-toggle").addEventListener("click",()=>{lang=lang==="mn"?"en":"mn";write("lang",lang);applyLanguage();});
 applyLanguage();
}
if(typeof document!=="undefined")boot();
if(typeof module!=="undefined")module.exports={sanitizeCart,totals,remaining,passport,validPrice,normalizePrices,applyPrices};
