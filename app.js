"use strict";
function showPanel(dialog,trigger){if(!dialog||dialog.open)return;if(typeof window!=="undefined"&&window.KITSUNE_MOTION)window.KITSUNE_MOTION.open(dialog,trigger);else dialog.showModal();}
function closePanel(dialog){if(!dialog?.open)return;if(typeof window!=="undefined"&&window.KITSUNE_MOTION)window.KITSUNE_MOTION.close(dialog);else dialog.close();}
const catalog=[{"id":"shadow","name":"SHADOW / 001","category":"hoodie","color":"#242326","price":129000,"desc":"Obsidian · Oversized hoodie","mn":"Хар · Сул загварын хүүдий","audience":"unisex","tile":0},{"id":"ash","name":"ASH / 002","category":"hoodie","color":"#65605e","price":129000,"desc":"Graphite · Oversized hoodie","mn":"Саарал · Сул загварын хүүдий","audience":"unisex","tile":1},{"id":"form","name":"FORM / 003","category":"tee","color":"#d6d0c5","price":69000,"desc":"Ivory · Relaxed tee","mn":"Крем · Сул загварын футболк","audience":"unisex","tile":2},{"id":"ember","name":"EMBER / 004","category":"longsleeve","color":"#493327","price":89000,"desc":"Espresso · Long sleeve","mn":"Бор · Урт ханцуйтай цамц","audience":"unisex","tile":3},{"id":"noir","name":"NOIR / 005","category":"outerwear","color":"#242322","price":199000,"desc":"Obsidian · Bomber jacket","mn":"Хар · Бомбер күртэг","audience":"men","tile":4},{"id":"sand","name":"SAND / 006","category":"sweatshirt","color":"#e0d1b9","price":109000,"desc":"Sand · Crewneck","mn":"Элсэн шаргал · Дугуй захтай цамц","audience":"unisex","tile":5},{"id":"fox-cap","name":"FOX CAP / 007","category":"headwear","color":"#242326","price":49000,"desc":"Obsidian · Signature cap","mn":"Хар · Саравчтай малгай","audience":"unisex","tile":6},{"id":"stone","name":"STONE / 008","category":"pants","color":"#66615b","price":119000,"desc":"Stone · Wide cargo pants","mn":"Саарал · Сул карго өмд","audience":"unisex","tile":7},{"id":"mist","name":"MIST / 009","category":"hoodie","color":"#242326","price":119000,"desc":"Obsidian · Cropped hoodie","mn":"Хар · Богино загварын эмэгтэй хүүдий","audience":"women","tile":8},{"id":"dusk","name":"DUSK / 010","category":"outerwear","color":"#494b35","price":179000,"desc":"Olive · Utility jacket","mn":"Олив · Хөнгөн хүрэм","audience":"unisex","tile":9},{"id":"origin","name":"ORIGIN / 011","category":"outerwear","color":"#292326","price":259000,"desc":"Obsidian / oxblood · Fur-trim utility jacket","mn":"Хар / хүрэн улаан · Үслэг захтай utility хүрэм","audience":"men","tile":10}];
const basePrices=Object.freeze(Object.fromEntries(catalog.map(p=>[p.id,p.price])));
function validPrice(value){return typeof value==="number"&&Number.isSafeInteger(value)&&value>=1000&&value<=10000000;}
function normalizePrices(input){return Object.fromEntries(Object.entries(basePrices).map(([id,price])=>[id,validPrice(input?.[id])?input[id]:price]));}
function applyPrices(input){const next=normalizePrices(input);for(const p of catalog)p.price=next[p.id];return next;}
const sizes=["S","M","L","XL","XXL"];
function sizesFor(id){const p=catalog.find(x=>x.id===id);return !p?[]:p.category==="headwear"?["ONE SIZE"]:sizes;}
function matchesProduct(p,category="all",audience="all"){return (category==="all"||p.category===category)&&(audience==="all"||p.audience==="unisex"||p.audience===audience);}
function browseProducts(category="all",audience="all",query="",sort="default",size="",options={}){const q=String(query).trim().toLowerCase();const colors={shadow:"Black",ash:"Grey",form:"Cream",ember:"Brown",noir:"Black",sand:"Cream","fox-cap":"Black",stone:"Grey",mist:"Black",dusk:"Green",origin:"Black"};const min=Number(options.min||0),max=options.max===""||options.max==null?Infinity:Number(options.max);const list=catalog.filter(p=>p.price>=min&&p.price<=max&&(!options.color||colors[p.id]===options.color)&&matchesProduct(p,category,audience)&&(!size||sizesFor(p.id).includes(size))&&(!q||[p.name,p.desc,p.mn,p.category].join(" ").toLowerCase().includes(q)));if(sort==="low")list.sort((a,b)=>a.price-b.price);if(sort==="high")list.sort((a,b)=>b.price-a.price);return list;}
function sanitizeWishlist(input){return Array.isArray(input)?[...new Set(input.filter(id=>typeof id==="string"&&catalog.some(p=>p.id===id)))]:[];}
function toggleWishlist(input,id){const list=sanitizeWishlist(input);if(!catalog.some(p=>p.id===id))return list;return list.includes(id)?list.filter(x=>x!==id):[...list,id];}
function addCartItems(input,id,size,qty){const rows=sanitizeCart(input);if(!catalog.some(p=>p.id===id)||!sizesFor(id).includes(size)||!Number.isInteger(qty)||qty<1||qty>10)return {rows,added:0};const count=rows.find(r=>r.id===id&&r.size===size)?.qty??0;const added=Math.min(qty,10-count);return {rows:added?sanitizeCart([...rows,{id,size,qty:added}]):rows,added};}
function sanitizeCart(input){
 if(!Array.isArray(input))return [];
 const result=[];
 for(const row of input){if(!row||!catalog.some(p=>p.id===row.id)||!sizesFor(row.id).includes(row.size)||!Number.isInteger(row.qty)||row.qty<1)continue;
 const old=result.find(x=>x.id===row.id&&x.size===row.size);
 if(old)old.qty=Math.min(10,old.qty+row.qty);else result.push({id:row.id,size:row.size,qty:Math.min(10,row.qty)});
 }return result;
}

function totals(rows){return rows.reduce((t,row)=>({qty:t.qty+row.qty,amount:t.amount+catalog.find(p=>p.id===row.id).price*row.qty}),{qty:0,amount:0});}

function remaining(end,now){return Math.max(0,Math.ceil((end-now)/1000));}

function passport(code){return code.trim().toUpperCase()==="KTS-001-0001";}

function groupProducts(list){const groups=new Map();for(const p of list){if(!groups.has(p.category))groups.set(p.category,[]);groups.get(p.category).push(p);}return [...groups].map(([category,items])=>({category,items}));}
function boot(){
 const $=id=>document.getElementById(id);
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem("kitsune-demo:"+key))??fallback}catch{return fallback}};
 const write=(key,val)=>{try{localStorage.setItem("kitsune-demo:"+key,JSON.stringify(val))}catch{}};
 let lang=read("lang","mn")==="en"?"en":"mn";
 const tr=(mn,en)=>lang==="en"?en:mn;
 const money=n=>new Intl.NumberFormat(lang==="en"?"en-US":"mn-MN").format(n)+" ₮";
 applyPrices(read("prices",null));
 let cart=sanitizeCart(read("cart",[])), wishlist=sanitizeWishlist(read("wishlist",[])), selectedSize=null, filter="all", audience="all", query="", sort="default", sizeFilter="", extraFilters={min:"",max:"",color:""}, toastTimer, timerId, timerState="idle", passportState=null;
 if(typeof location!=="undefined"&&$("shop-query")){const p=new URLSearchParams(location.search);if(catalog.some(x=>x.category===p.get("category")))filter=p.get("category");if(["men","women"].includes(p.get("audience")))audience=p.get("audience");query=(p.get("q")||"").slice(0,100);$("shop-query").value=query;}
 const make=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;};
 const art=p=>p.id==="origin"?`<div class="studio-tile origin-tile"><img class="origin-photo" src="assets/origin-front.webp" width="1122" height="1402" alt="ORIGIN / 011 — AI styled concept" loading="lazy"></div>`:`<div class="studio-tile" style="--tile-x:${-(p.tile%4)*100}%;--tile-y:${-Math.floor(p.tile/4)*100}%"><img class="studio-atlas" src="assets/studio-atlas.webp" width="1024" height="768" alt="${p.name} — AI concept" loading="lazy"><img class="studio-emblem ${p.category==="headwear"?"cap-emblem":p.category==="pants"?"pants-emblem":""}" src="assets/kitsune-embroidery.webp" width="84" height="74" alt="Classic Orange placement concept" loading="lazy"></div>`;
 function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2200);}
 function save(){write("cart",cart);renderBag();}
 function refreshWishlist(){if($("wish-count"))$("wish-count").textContent=String(wishlist.length);}
 function wishText(p){return wishlist.includes(p.id)?tr("♥ Хадгалсан","♥ Saved"):tr("♡ Хадгалах","♡ Save");}
 function changeWish(p){wishlist=toggleWishlist(wishlist,p.id);write("wishlist",wishlist);refreshWishlist();renderProducts();renderDetail();toast(wishlist.includes(p.id)?tr("Хадгаллаа","Saved to wishlist"):tr("Хадгалснаас хаслаа","Removed from wishlist"));}
 function renderProducts(){const grid=$("products");if(grid)renderProductGrid(grid);for(const rail of document.querySelectorAll("[data-campaign-products]"))renderProductGrid(rail);}
 function renderProductGrid(grid){const positions=new Map([...grid.querySelectorAll("[data-category-rail]")].map(r=>[r.dataset.categoryRail,r.scrollLeft]));grid.replaceChildren();grid.classList.add("category-rails");
  let list=browseProducts(filter,audience,query,sort,sizeFilter,extraFilters).filter(p=>grid.dataset.wishlist!=="true"||wishlist.includes(p.id));if(grid.dataset.homePreview==="true")list=[...list].sort((a,b)=>[0,4,7,8,6,2,1,3,5,9].indexOf(a.tile)-[0,4,7,8,6,2,1,3,5,9].indexOf(b.tile)).slice(0,6);if(grid.dataset.campaignProducts){list=grid.dataset.campaignProducts.split(",").map(id=>catalog.find(p=>p.id===id)).filter(Boolean);}
 if(grid===$("products")&&$("product-count"))$("product-count").textContent=String(list.length);if($("video-catalog-progress"))$("video-catalog-progress").textContent=tr("Нийт ","Viewing ")+list.length+tr(" загвар"," of "+catalog.length+" products");if($("shop-empty"))$("shop-empty").hidden=list.length>0;
  if($("wishlist-empty"))$("wishlist-empty").hidden=list.length>0;
  const names={hoodie:["Хүүдий","Hoodies"],tee:["Футболк","T-shirts"],longsleeve:["Урт ханцуйтай цамц","Long sleeves"],sweatshirt:["Свитшот","Sweatshirts"],outerwear:["Күртэг, хүрэм","Outerwear"],pants:["Өмд","Pants"],headwear:["Малгай","Headwear"]};
  for(const group of groupProducts(list)){
   const section=make("section",undefined,"category-rail-section"),label=names[group.category]||[group.category,group.category],head=make("h2",tr(...label),"category-rail-title"),row=make("div",undefined,"horizontal-products");row.dataset.categoryRail=group.category;row.dataset.railCount=String(group.items.length);row.setAttribute("aria-label",tr(...label));section.append(head,row);grid.append(section);
   for(const p of group.items){
   const card=make("article",undefined,"product"),img=make("a",undefined,"product-art");img.href=p.id+".html";img.setAttribute("aria-label",p.name);img.innerHTML=art(p);if($("shop-model")?.checked&&["noir","mist","stone"].includes(p.id)){const tile=p.id==="mist"?11:10;img.innerHTML=`<div class="studio-tile" style="--tile-x:${-(tile%4)*100}%;--tile-y:${-Math.floor(tile/4)*100}%"><img class="studio-atlas" src="assets/studio-atlas.webp" alt="${p.name} — general styling reference, not verified product photo" width="1024" height="768" loading="lazy"></div><span class="model-concept-label">STYLING CONCEPT</span>`;}
   const body=make("div",undefined,"product-body"),name=make("h3"),nameLink=make("a",p.name);nameLink.href=p.id+".html";name.append(nameLink);
   const desc=make("p",(lang==="mn"?p.mn:p.desc).split(" · ")[0]),price=make("strong",money(p.price)+" · DEMO");const swatch=make("span",undefined,"video-swatch");swatch.style.backgroundColor=p.color;const colorLine=make("div",undefined,"video-color-line");colorLine.append(swatch,make("span",tr("1 өнгө","1 Colour")));
   const visit=make("a",tr("Дэлгэрэнгүй ↗","View piece ↗"),"text-link");visit.href=p.id+".html";
   const wish=make("button",wishText(p),"product-wish");wish.type="button";wish.setAttribute("aria-label",p.name+" "+wishText(p));wish.setAttribute("aria-pressed",String(wishlist.includes(p.id)));wish.addEventListener("click",()=>changeWish(p));
   wish.classList.add("video-bookmark");wish.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="'+(wishlist.includes(p.id)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>';const action=make("div",undefined,"product-links");action.append(visit);
   const quick=make("div",undefined,"store-quick");for(const size of sizesFor(p.id)){const b=make("button",size);b.type="button";b.setAttribute("aria-label",p.name+" "+size+" "+tr("сагсанд нэмэх","add to bag"));b.addEventListener("click",()=>{const r=addCartItems(cart,p.id,size,1);if(r.added){cart=r.rows;save();toast(tr("Сагсанд нэмлээ","Added to bag"));}else toast(tr("Дээд хэмжээнд хүрсэн","Size limit reached"));});quick.append(b);}const toggleQuick=make("button","+","video-quick-toggle");toggleQuick.type="button";toggleQuick.setAttribute("aria-label",p.name+" "+tr("размер сонгох","select size"));toggleQuick.setAttribute("aria-expanded","false");quick.hidden=true;toggleQuick.addEventListener("click",()=>{quick.hidden=!quick.hidden;toggleQuick.setAttribute("aria-expanded",String(!quick.hidden));toggleQuick.textContent=quick.hidden?"+":"−";});body.append(name,desc,colorLine,price,action,quick);card.append(img,wish,toggleQuick,body);row.append(card);
   }
   if(positions.has(group.category))row.scrollLeft=positions.get(group.category);
  }
 }
 function renderDetail(){const root=$("product-detail");if(!root)return;const p=catalog.find(x=>x.id===root.dataset.productId);if(!p)return;
 $("detail-price").textContent=money(p.price)+" · DEMO";$("detail-add").disabled=!selectedSize;
 for(const btn of document.querySelectorAll("[data-size]"))btn.setAttribute("aria-pressed",String(btn.dataset.size===selectedSize));
 $("detail-wish").textContent=wishText(p);$("detail-wish").setAttribute("aria-pressed",String(wishlist.includes(p.id)));
 }
 const detailProduct=catalog.find(p=>p.id===$("product-detail")?.dataset.productId);
 if(detailProduct){
 const copy=document.querySelector("#product-detail .detail-copy"),title=copy?.querySelector("h1"),price=$("detail-price"),colour=copy?.querySelector(".color-label");
 if(title&&price&&colour){const heading=make("div",undefined,"accuracy-product-heading");title.before(heading);heading.append(title,price);const gallery=copy.parentElement.querySelector(".gallery-thumbs");if(gallery){const caption=make("p",undefined,"accuracy-views-label");caption.innerHTML='<span data-mn="Зургийн өнцөг" data-en="Product views">Зургийн өнцөг</span>';colour.after(caption,gallery);}}
 for(const btn of document.querySelectorAll("[data-size]"))btn.addEventListener("click",()=>{selectedSize=sizesFor(detailProduct.id).includes(btn.dataset.size)?btn.dataset.size:null;renderDetail();$("detail-status").textContent="";});
 $("detail-add").addEventListener("click",()=>{const q=Number($("detail-qty").value),r=addCartItems(cart,detailProduct.id,selectedSize,q);if(!r.added){$("detail-status").textContent=tr("Размер сонгоно уу. Нэг размерын дээд хэмжээ 10.","Select a size. Limit: 10 per size.");return;}cart=r.rows;save();$("detail-status").textContent=r.added<q?tr("Дээд хэмжээнд тохируулан нэмлээ.","Added up to the per-size limit."):tr("Сагсанд нэмлээ.","Added to bag.");toast($("detail-status").textContent);});
 $("detail-wish").addEventListener("click",()=>changeWish(detailProduct));
 $("zoom-open").addEventListener("click",()=>showPanel($("zoom-dialog"),$("zoom-open")));$("zoom-close").addEventListener("click",()=>closePanel($("zoom-dialog")));
 }
 function renderBag(){
  const t=totals(cart),items=$("bag-items");$("bag-count").textContent=String(t.qty);$("bag-total").textContent=tr("Нийт: ","Total: ")+money(t.amount)+" · DEMO";items.replaceChildren();
  $("bag-clear").disabled=!cart.length;$("bag-clear").hidden=!cart.length;$("bag-total").hidden=!cart.length;const bagHead=$("bag").querySelector(".dialog-head h2");if(bagHead){bagHead.dataset.mn=cart.length?"ТАНЫ САГС":"ТАНЫ САГС ХООСОН";bagHead.dataset.en=cart.length?"YOUR BAG":"YOUR CART IS EMPTY";bagHead.textContent=bagHead.dataset[lang];}
  if(!cart.length){const empty=make("div",undefined,"video-empty-cart");const explore=make("a",tr("ШИНЭ ЗАГВАР ҮЗЭХ","EXPLORE NEW ARRIVALS"),"button");explore.href="collection-home.html";empty.append(explore,make("h4",tr("САНАЛ БОЛГОХ ЗАГВАР","YOU MAY ALSO LIKE")));const recs=make("div",undefined,"video-bag-recs");for(const id of ["fox-cap","form","sand"]){const p=catalog.find(x=>x.id===id),a=make("a");a.href=id+".html";a.innerHTML=art(p);a.append(make("small",p.name),make("span",money(p.price)));recs.append(a);}empty.append(recs);const club=make("a",tr("KITSUNE PRIVATE CLUB · Туршилтын гишүүнчлэл","KITSUNE PRIVATE CLUB · Demo membership"),"video-bag-club");club.href="club.html";empty.append(club);items.append(empty);return;}
  for(const row of cart){
   const p=catalog.find(x=>x.id===row.id),line=make("div",undefined,"bag-row"),left=make("div");
   left.append(make("strong",p.name),make("div",row.size+" / "+row.qty+" × "+money(p.price)));
   const remove=make("button","−1");remove.type="button";remove.setAttribute("aria-label",p.name+" "+row.size+tr(" нэгийг хасах"," remove one"));
   remove.addEventListener("click",()=>{cart=sanitizeCart(cart.map(x=>x.id===row.id&&x.size===row.size?{...x,qty:x.qty-1}:x));save();});
   const image=make("a",undefined,"bag-product-image");image.href=p.id+".html";image.innerHTML=art(p);const controls=make("div",undefined,"bag-qty"),plus=make("button","+");plus.type="button";plus.disabled=row.qty>=10;plus.setAttribute("aria-label",p.name+" add one");plus.addEventListener("click",()=>{cart=addCartItems(cart,row.id,row.size,1).rows;save();});controls.append(remove,plus);line.append(image,left,controls);items.append(line);
  }
 }
 document.querySelectorAll("[data-filter]").forEach(btn=>btn.addEventListener("click",()=>{filter=btn.dataset.filter;document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));renderProducts();}));
 document.querySelectorAll("[data-audience]").forEach(btn=>btn.addEventListener("click",()=>{audience=btn.dataset.audience;document.querySelectorAll("[data-audience]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));renderProducts();}));
 for(const b of document.querySelectorAll("[data-filter]"))b.setAttribute("aria-pressed",String(b.dataset.filter===filter));for(const b of document.querySelectorAll("[data-audience]"))b.setAttribute("aria-pressed",String(b.dataset.audience===audience));
 for(const b of document.querySelectorAll("[data-grid-cols]"))b.addEventListener("click",()=>{const cols=b.dataset.gridCols;if(!["1","2","3"].includes(cols))return;$("products").dataset.columns=cols;for(const x of document.querySelectorAll("[data-grid-cols]"))x.setAttribute("aria-pressed",String(x===b));});
 $("shop-model")?.addEventListener("change",()=>{$("model-note").hidden=!$("shop-model").checked;renderProducts();});
 $("shop-query")?.addEventListener("input",()=>{query=$("shop-query").value;renderProducts();});$("shop-sort")?.addEventListener("change",()=>{sort=$("shop-sort").value;renderProducts();});$("shop-size")?.addEventListener("change",()=>{sizeFilter=$("shop-size").value;renderProducts();});
 if($("filter-dialog")){
 const dialog=$("filter-dialog");$("filter-open").addEventListener("click",()=>showPanel(dialog,$("filter-open")));$("filter-close").addEventListener("click",()=>closePanel(dialog));$("filter-apply").addEventListener("click",()=>closePanel(dialog));
 for(const [id,key] of [["shop-min","min"],["shop-max","max"],["shop-color","color"]])$(id).addEventListener("input",()=>{extraFilters[key]=$(id).value;renderProducts();});
 $("filter-reset").addEventListener("click",()=>{filter=audience="all";query=sizeFilter="";sort="default";extraFilters={min:"",max:"",color:""};for(const id of ["shop-query","shop-size","shop-min","shop-max","shop-color"])$(id).value="";$("shop-sort").value="default";for(const b of document.querySelectorAll("[data-filter]"))b.setAttribute("aria-pressed",String(b.dataset.filter==="all"));for(const b of document.querySelectorAll("[data-audience]"))b.setAttribute("aria-pressed",String(b.dataset.audience==="all"));renderProducts();});
 }
 $("bag-open").addEventListener("click",()=>showPanel($("bag"),$("bag-open")));
 $("bag-close").addEventListener("click",()=>closePanel($("bag")));
 $("bag-clear").addEventListener("click",()=>{cart=[];save();});
 $("bag").addEventListener("click",e=>{if(e.target===$("bag")){const r=$("bag").getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel($("bag"));}});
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
 function applyLanguage(){document.documentElement.lang=lang;for(const el of document.querySelectorAll("[data-mn][data-en]"))el.textContent=el.dataset[lang];$("lang-toggle").textContent=lang==="mn"?"EN":"MN";$("lang-toggle").setAttribute("aria-label",tr("Switch to English","Монгол хэл рүү шилжих"));renderProducts();renderBag();refreshWishlist();renderDetail();memberView();timerLabel();passportView();if($("detail-status"))$("detail-status").textContent="";}
 $("lang-toggle").addEventListener("click",()=>{lang=lang==="mn"?"en":"mn";write("lang",lang);applyLanguage();});
 applyLanguage();
}
if(typeof document!=="undefined")boot();
if(typeof module!=="undefined")module.exports={sanitizeCart,totals,remaining,passport,validPrice,normalizePrices,applyPrices,sanitizeWishlist,toggleWishlist,addCartItems,sizesFor,matchesProduct,catalog,browseProducts,groupProducts};

/* V1.1 optional premium image bundle; existing media remains the fallback. */
if(typeof document!=="undefined"){const premiumScript=document.createElement("script");premiumScript.src="assets/premium-runtime.js?v=2.0.2";premiumScript.defer=true;document.head.append(premiumScript);}

if(typeof document!=="undefined"){const s=document.createElement("script");s.src="rails.js?v=2.0.2";s.defer=true;document.head.append(s);}
