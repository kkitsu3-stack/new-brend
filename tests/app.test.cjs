const test=require("node:test");const assert=require("node:assert/strict");const {sanitizeCart,totals,remaining,passport}=require("../app.js");
test("empty and malformed cart",()=>assert.deepEqual(sanitizeCart(null),[]));
test("unknown product, invalid size and quantity are ignored",()=>assert.deepEqual(sanitizeCart([{id:"x",size:"S",qty:1},{id:"shadow",size:"bad",qty:1},{id:"ash",size:"S",qty:-1}]),[]));
test("duplicate items merge and quantity caps",()=>assert.deepEqual(sanitizeCart([{id:"shadow",size:"S",qty:6},{id:"shadow",size:"S",qty:7}]),[{id:"shadow",size:"S",qty:10}]));
test("cart total uses catalog prices",()=>assert.deepEqual(totals([{id:"shadow",size:"S",qty:2},{id:"form",size:"M",qty:1}]),{qty:3,amount:327000}));
test("timer never goes negative",()=>{assert.equal(remaining(100,500),0);assert.equal(remaining(1500,0),2);});
test("passport demo code matches only the fixture",()=>{assert.equal(passport(" kts-001-0001 "),true);assert.equal(passport("INVALID"),false);});
