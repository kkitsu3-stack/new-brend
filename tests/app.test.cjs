const test=require("node:test");const assert=require("node:assert/strict");const {sanitizeCart,totals,remaining,passport}=require("../app.js");
test("empty and malformed cart",()=>assert.deepEqual(sanitizeCart(null),[]));
test("unknown product, invalid size and quantity are ignored",()=>assert.deepEqual(sanitizeCart([{id:"x",size:"S",qty:1},{id:"shadow",size:"bad",qty:1},{id:"ash",size:"S",qty:-1}]),[]));
test("duplicate items merge and quantity caps",()=>assert.deepEqual(sanitizeCart([{id:"shadow",size:"S",qty:6},{id:"shadow",size:"S",qty:7}]),[{id:"shadow",size:"S",qty:10}]));
test("cart total uses catalog prices",()=>assert.deepEqual(totals([{id:"shadow",size:"S",qty:2},{id:"form",size:"M",qty:1}]),{qty:3,amount:327000}));
test("timer never goes negative",()=>{assert.equal(remaining(100,500),0);assert.equal(remaining(1500,0),2);});
test("passport demo code matches only the fixture",()=>{assert.equal(passport(" kts-001-0001 "),true);assert.equal(passport("INVALID"),false);});

const {validPrice,normalizePrices,applyPrices}=require("../app.js");
test("price validation blocks invalid or nonnumeric values",()=>{for(const v of [NaN,Infinity,"1000",999,10000001,1000.5,null])assert.equal(validPrice(v),false);assert.equal(validPrice(1000),true);assert.equal(validPrice(10000000),true);});
test("local demo price data is sanitized and unknown products ignored",()=>assert.deepEqual(normalizePrices({shadow:150000,ash:-1,extra:1000}),{shadow:150000,ash:129000,form:69000}));
test("local price overrides affect cart totals and can be reset",()=>{try{applyPrices({shadow:150000});assert.equal(totals([{id:"shadow",size:"M",qty:2}]).amount,300000)}finally{applyPrices(null)}assert.equal(totals([{id:"shadow",size:"M",qty:2}]).amount,258000);});
