// V1.5: real browser visual evidence and local-server timing, no live traffic or user data.
const {chromium,webkit}=require("playwright");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),pages=fs.readdirSync(root).filter(x=>x.endsWith(".html")).sort();
const out=path.join(root,"qa-output");fs.mkdirSync(out,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".webp":"image/webp"};
const server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,"http://localhost").pathname).replace(/^\//,"")||"index.html");if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");fs.createReadStream(file).pipe(res);});
async function run(){assert.equal(pages.length,20);await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port+"/";const rows=[],errors=[];let decoded=0;
for(const [engine,kind,viewport] of [["Chromium",chromium,{width:390,height:844}],["Chromium",chromium,{width:1440,height:900}],["WebKit",webkit,{width:390,height:844}],["WebKit",webkit,{width:1440,height:900}]]){
 const browser=await kind.launch({headless:true});
 try{for(const name of pages){
 const context=await browser.newContext({viewport,reducedMotion:"reduce",hasTouch:viewport.width===390});const page=await context.newPage();page.setDefaultTimeout(12000);const label=engine+"-"+viewport.width+"-"+name.replace(".html","");let issues=[];page.on("pageerror",e=>issues.push(e.message));page.on("response",r=>{if(r.status()>=400)issues.push("HTTP "+r.status()+" "+r.url());});
 try{
 await page.goto(base+name,{waitUntil:"load"});await page.waitForFunction(()=>document.documentElement.dataset.premiumAssets==="ready");
 await page.evaluate(async()=>{const ims=[...document.images].filter(im=>{const r=im.getBoundingClientRect();return r.width&&r.height&&r.bottom>0&&r.top<innerHeight;});await Promise.allSettled(ims.map(im=>{im.loading="eager";return im.decode();}));});
 const m=await page.evaluate(()=>{const nav=performance.getEntriesByType("navigation")[0],rs=performance.getEntriesByType("resource"),paint=performance.getEntriesByType("paint"),hero=document.querySelector(".ref-primary .premium-photo,.video-campaign:first-child .premium-photo"),box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(x=>Math.round(x));};return {domMs:Math.round(nav.domContentLoadedEventEnd),loadMs:Math.round(nav.loadEventEnd),readyMs:Math.round(performance.now()),fcpMs:Math.round(paint.find(x=>x.name==="first-contentful-paint")?.startTime||0)||null,bytes:nav.transferSize+rs.reduce((s,r)=>s+r.transferSize,0),packBytes:rs.filter(x=>x.name.includes("premium-images.js")).reduce((s,r)=>s+r.transferSize,0),overflow:document.documentElement.scrollWidth-innerWidth,header:box(document.querySelector("#site-header")),banner:box(document.querySelector(".ref-primary")),card:box(document.querySelector("#products .product-art")),detail:box(document.querySelector("#zoom-open")),heroLoaded:hero?hero.complete&&hero.naturalWidth>0:null,broken:[...document.images].filter(im=>im.complete&&im.naturalWidth===0&&im.getAttribute("src")).length,pack:Object.keys(window.KITSUNE_PREMIUM||{}).length};});
 rows.push({label,...m});if(m.overflow>2||m.broken||m.pack!==42||m.heroLoaded===false||issues.length)errors.push({label,...m,issues});
 await page.screenshot({path:path.join(out,label+".jpg"),type:"jpeg",quality:65,animations:"disabled"});
 if(engine==="Chromium"&&viewport.width===390&&["index.html","collection-home.html","shop.html","shadow.html"].includes(name)){
 const pic=await page.screenshot({type:"jpeg",quality:40,animations:"disabled"});console.log("QA_VISUAL "+label+" "+pic.toString("base64"));
 }
 if(name==="shop.html"){
 const ok=await page.evaluate(async()=>Promise.all(Object.values(window.KITSUNE_PREMIUM).map(async a=>{try{const im=new Image();im.src=a.src;await im.decode();return im.naturalWidth===a.width&&im.naturalHeight===a.height;}catch{return false;}})));decoded+=ok.filter(Boolean).length;if(ok.length!==42||!ok.every(Boolean))errors.push({label,decode:ok});
 if(engine==="Chromium"&&viewport.width===390){for(const [id,loc,close] of [["search",".ref-left a[href='shop.html#shop-query']","#global-search-close"],["bag","#bag-open","#bag-close"]]){await page.locator(loc).click();const shot=await page.screenshot({type:"jpeg",quality:40,animations:"disabled",path:path.join(out,label+"-"+id+".jpg")});console.log("QA_VISUAL "+label+"-"+id+" "+shot.toString("base64"));await page.locator(close).click();}}
 }
 }catch(e){errors.push({label,error:e.message});}finally{await context.close();}
 }}finally{await browser.close();}
}
const nums=rows.map(r=>r.readyMs).sort((a,b)=>a-b),median=nums[Math.floor(nums.length/2)];const report={pages:pages.length,views:rows.length,decoded,localColdReadyMedianMs:median,localColdReadyMaxMs:Math.max(...nums),payloadMin:Math.min(...rows.map(r=>r.bytes)),payloadMax:Math.max(...rows.map(r=>r.bytes)),packBytes:rows[0]?.packBytes,errors,rows};fs.writeFileSync(path.join(out,"metrics.json"),JSON.stringify(report,null,2));console.log("QA_SUMMARY "+JSON.stringify({...report,rows:undefined}));console.log("QA_METRICS "+JSON.stringify(rows.filter(r=>r.label.endsWith("-index")||r.label.endsWith("-shop")||r.label.endsWith("-shadow"))));if(errors.length||rows.length!==80||decoded!==168)process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
