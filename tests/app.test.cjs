const test=require("node:test");const assert=require("node:assert/strict");const {sanitizeCart,totals,remaining,passport}=require("../app.js");
test("empty and malformed cart",()=>assert.deepEqual(sanitizeCart(null),[]));
test("unknown product, invalid size and quantity are ignored",()=>assert.deepEqual(sanitizeCart([{id:"x",size:"S",qty:1},{id:"shadow",size:"bad",qty:1},{id:"ash",size:"S",qty:-1}]),[]));
test("duplicate items merge and quantity caps",()=>assert.deepEqual(sanitizeCart([{id:"shadow",size:"S",qty:6},{id:"shadow",size:"S",qty:7}]),[{id:"shadow",size:"S",qty:10}]));
test("cart total uses catalog prices",()=>assert.deepEqual(totals([{id:"shadow",size:"S",qty:2},{id:"form",size:"M",qty:1}]),{qty:3,amount:327000}));
test("timer never goes negative",()=>{assert.equal(remaining(100,500),0);assert.equal(remaining(1500,0),2);});
test("passport demo code matches only the fixture",()=>{assert.equal(passport(" kts-001-0001 "),true);assert.equal(passport("INVALID"),false);});

const {validPrice,normalizePrices,applyPrices}=require("../app.js");
test("price validation blocks invalid or nonnumeric values",()=>{for(const v of [NaN,Infinity,"1000",999,10000001,1000.5,null])assert.equal(validPrice(v),false);assert.equal(validPrice(1000),true);assert.equal(validPrice(10000000),true);});
test("local demo price data is sanitized and unknown products ignored",()=>assert.deepEqual(normalizePrices({shadow:150000,ash:-1,extra:1000}),{shadow:150000,ash:129000,form:69000,ember:89000,noir:199000,sand:109000,"fox-cap":49000,stone:119000,mist:119000,dusk:179000,origin:259000}));
test("local price overrides affect cart totals and can be reset",()=>{try{applyPrices({shadow:150000});assert.equal(totals([{id:"shadow",size:"M",qty:2}]).amount,300000)}finally{applyPrices(null)}assert.equal(totals([{id:"shadow",size:"M",qty:2}]).amount,258000);});

const {sanitizeWishlist,toggleWishlist,addCartItems}=require("../app.js");
test("wishlist accepts only catalog IDs and removes duplicates",()=>{assert.deepEqual(sanitizeWishlist(["shadow","x","ash","shadow",null]),["shadow","ash"]);assert.deepEqual(sanitizeWishlist({}),[]);});
test("wishlist toggles valid items only",()=>{assert.deepEqual(toggleWishlist(["shadow"],"shadow"),[]);assert.deepEqual(toggleWishlist(["shadow"],"ash"),["shadow","ash"]);assert.deepEqual(toggleWishlist(["ash"],"x"),["ash"]);});
test("cart add validates size and quantity",()=>{assert.equal(addCartItems([],"shadow","?",1).added,0);assert.equal(addCartItems([],"shadow","M",0).added,0);assert.equal(addCartItems([],"shadow","M",1.5).added,0);assert.equal(addCartItems([],"x","M",1).added,0);});
test("cart addition enforces quantity limit",()=>{const r=addCartItems([{id:"shadow",size:"M",qty:8}],"shadow","M",5);assert.equal(r.added,2);assert.deepEqual(r.rows,[{id:"shadow",size:"M",qty:10}]);assert.equal(addCartItems(r.rows,"shadow","M",1).added,0);});
test("cart adds different sizes independently",()=>{const r=addCartItems([{id:"shadow",size:"M",qty:10}],"shadow","L",2);assert.equal(r.added,2);assert.equal(totals(r.rows).qty,12);});

const {sizesFor,matchesProduct,catalog}=require("../app.js");
test("eleven unique studio products",()=>{assert.equal(catalog.length,11);assert.equal(new Set(catalog.map(p=>p.id)).size,11);});
test("cap uses one-size only",()=>{assert.deepEqual(sizesFor("fox-cap"),["ONE SIZE"]);assert.equal(addCartItems([],"fox-cap","M",1).added,0);assert.equal(addCartItems([],"fox-cap","ONE SIZE",2).added,2);});
test("audience and category filters combine",()=>{assert.equal(catalog.filter(p=>matchesProduct(p,"outerwear","women")).length,1);assert.equal(catalog.filter(p=>matchesProduct(p,"hoodie","men")).length,2);assert.equal(catalog.filter(p=>matchesProduct(p,"hoodie","women")).length,3);});
test("new products persist in wishlist and bag",()=>{assert.deepEqual(toggleWishlist([],"stone"),["stone"]);assert.equal(totals(addCartItems([],"noir","L",2).rows).amount,398000);});
const {browseProducts}=require("../app.js");test("catalog search, filters and sorting",()=>{assert.equal(browseProducts("all","all","noir")[0].id,"noir");assert.equal(browseProducts("outerwear","women").length,1);assert.equal(browseProducts("all","all","","low")[0].id,"fox-cap");assert.equal(browseProducts("all","all","","high")[0].id,"origin");assert.equal(browseProducts("all","all","","default","ONE SIZE").length,1);assert.equal(browseProducts("all","all","not-found").length,0);});
test("reference filters combine price colour and size",()=>{assert.equal(browseProducts("all","all","","default","",{color:"Black"}).length,5);assert.equal(browseProducts("all","all","","default","",{min:150000,max:200000}).length,2);assert.equal(browseProducts("all","all","","default","ONE SIZE",{color:"Black"}).length,1);assert.equal(browseProducts("all","all","","default","",{min:200000,max:100000}).length,0);});
test("Origin is a separate demo outerwear piece",()=>{assert.equal(browseProducts("outerwear","men","origin").length,1);assert.equal(totals(addCartItems([],"origin","M",1).rows).amount,259000);});
