// Run against the repository on a local static server, not the live checkout.
const { chromium, webkit }=require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs"),http=require("node:http"),path=require("node:path");
const root=path.resolve(__dirname,".."),pages=fs.readdirSync(root).filter(x=>x.endsWith(".html"));
const types={".html":"text/html;charset=utf-8",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".webp":"image/webp"};
const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,"http://localhost").pathname).replace(/^\//,"")||"index.html";const p=path.resolve(root,name);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end();}res.setHeader("Content-Type",types[path.extname(p)]||"application/octet-stream");fs.createReadStream(p).pipe(res);});
async function run(){
 assert.equal(pages.length,21);await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port+"/";
 let checks=0,errors=[];const check=(v,msg)=>{checks++;if(!v)errors.push(msg);};
 for(const [engine,kind,views] of [["Chromium",chromium,[{width:320,height:700},{width:390,height:844},{width:768,height:1024},{width:1440,height:900}]],["WebKit",webkit,[{width:390,height:844},{width:1440,height:900}]]]){
  const browser=await kind.launch({headless:true});
  try{for(const viewport of views){const context=await browser.newContext({viewport,reducedMotion:"reduce",hasTouch:viewport.width<=768});const page=await context.newPage();let issue=[];page.on("pageerror",e=>issue.push(e.message));page.on("response",r=>{if(r.status()>=400)issue.push("HTTP "+r.status()+" "+r.url());});
   try{
    for(const name of pages){
     issue=[];const label=engine+" "+viewport.width+" "+name;
     try{
      await page.goto(base+name,{waitUntil:"load"});await page.waitForFunction(()=>document.documentElement.dataset.premiumAssets==="ready",{},{timeout:10000});
      const status=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,ids:[...document.querySelectorAll("[id]")].map(x=>x.id),broken:[...document.images].filter(x=>x.complete&&x.naturalWidth===0&&x.getAttribute("src")).map(x=>x.getAttribute("src")),catalog:document.querySelectorAll("#products .product").length,pack:Object.keys(window.KITSUNE_PREMIUM||{}).length}));
      check(status.overflow<=2,label+" horizontal overflow "+status.overflow);check(new Set(status.ids).size===status.ids.length,label+" duplicate IDs");check(!status.broken.length,label+" broken image");check(status.pack===42,label+" missing pack");check(!issue.length,label+" runtime "+issue.join(";"));if(name==="shop.html")check(status.catalog===11,label+" catalogue");
      if(await page.locator("#product-detail").count()){
       const size=page.locator("[data-size]").first();await size.click();check(await page.locator("#detail-add").isEnabled(),label+" size");await page.locator("[data-gallery-view=back]").click();check(await page.locator("[data-gallery-main=back]").isVisible(),label+" gallery");
       await page.locator("#zoom-open").click();check(await page.locator("#zoom-dialog").isVisible(),label+" zoom");await page.locator("#zoom-close").click();await page.waitForFunction(()=>!document.getElementById("zoom-dialog").open);
      }
      if(viewport.width<901){await page.locator("#menu-toggle").click();check(await page.locator("#mobile-menu").isVisible(),label+" menu");await page.locator("#menu-toggle").click();check(await page.locator("#mobile-menu").isHidden(),label+" menu close");}
      await page.locator("#bag-open").click();check(await page.locator("#bag").isVisible(),label+" bag");await page.locator("#bag-close").click();await page.waitForFunction(()=>!document.getElementById("bag").open);await page.locator("#bag-open").click();check(await page.locator("#bag").isVisible(),label+" bag reopen");await page.locator("#bag-close").click();await page.waitForFunction(()=>!document.getElementById("bag").open);
     }catch(e){errors.push(label+" "+e.message.slice(0,220));}
    }
    await page.goto(base+"shop.html");await page.waitForFunction(()=>document.documentElement.dataset.premiumAssets==="ready");await page.locator("[data-filter=hoodie]").click();check(await page.locator("#products .product").count()===3,engine+" hoodie filter");await page.locator("[data-filter=all]").click();await page.locator("#filter-open").click();await page.locator("#shop-sort").selectOption("low");await page.locator("#filter-apply").click();check(await page.locator("#products .product-art").first().getAttribute("href")==="fox-cap.html",engine+" sort");await page.locator('[data-grid-cols="1"]').click();check(await page.locator("#products").getAttribute("data-columns")==="1",engine+" grid");await page.locator("#shop-model").check();await page.waitForFunction(()=>document.querySelector("#products .studio-tile")?.dataset.premiumKey?.endsWith("-model"));await page.locator("#shop-model").uncheck();await page.locator(".video-quick-toggle").first().click();await page.locator(".store-quick:visible button").first().click();check(await page.locator("#bag-count").textContent()==="1",engine+" cart add");await page.locator("#bag-open").click();await page.locator("#bag-clear").click();check(await page.locator("#bag-count").textContent()==="0",engine+" cart clear");await page.locator("#bag-close").click();
    const search=page.locator(viewport.width<=900?".ref-left a[href='shop.html#shop-query']":".desktop-search-icon");await search.click();await page.locator("#global-search-input").fill("shadow");await page.locator("#global-search .global-search-form button").click();await page.waitForURL("**/shop.html?q=shadow");check(await page.locator("#products .product").count()===1,engine+" search");
    const decoded=await page.evaluate(async()=>{const all=Object.values(window.KITSUNE_PREMIUM||{});return Promise.all(all.map(async a=>{try{const im=new Image();im.src=a.src;await im.decode();return im.naturalWidth===a.width&&im.naturalHeight===a.height;}catch{return false;}}));});check(decoded.length===42&&decoded.every(Boolean),engine+" image decode");
    await page.emulateMedia({reducedMotion:"no-preference"});await page.goto(base+"index.html");for(let i=0;i<2;i++){await page.locator("#bag-open").click();await page.waitForTimeout(260);check(await page.locator("#bag").evaluate(el=>el.getBoundingClientRect().left<innerWidth),engine+" animated bag visible "+i);await page.locator("#bag-close").click();await page.waitForFunction(()=>!document.getElementById("bag").open);}await context.close();console.log(engine+" "+viewport.width+" completed");
   }catch(e){errors.push(engine+" "+viewport.width+" flow: "+e.message.slice(0,240));await context.close();}
  }}finally{await browser.close();}
 }
 console.log(JSON.stringify({pages:pages.length,checks,errors},null,2));if(errors.length)process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
