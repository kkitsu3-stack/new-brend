"use strict";
// V2.0 preview only. Server-controlled, immutable catalog; browser price overrides never enter this module.
const products=Object.freeze([
  {
    "id": "shadow",
    "name": "SHADOW / 001",
    "category": "hoodie",
    "color": "#242326",
    "price": 129000,
    "desc": "Obsidian · Oversized hoodie",
    "mn": "Хар · Сул загварын хүүдий",
    "audience": "unisex",
    "tile": 0,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "ash",
    "name": "ASH / 002",
    "category": "hoodie",
    "color": "#65605e",
    "price": 129000,
    "desc": "Graphite · Oversized hoodie",
    "mn": "Саарал · Сул загварын хүүдий",
    "audience": "unisex",
    "tile": 1,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "form",
    "name": "FORM / 003",
    "category": "tee",
    "color": "#d6d0c5",
    "price": 69000,
    "desc": "Ivory · Relaxed tee",
    "mn": "Крем · Сул загварын футболк",
    "audience": "unisex",
    "tile": 2,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "ember",
    "name": "EMBER / 004",
    "category": "longsleeve",
    "color": "#493327",
    "price": 89000,
    "desc": "Espresso · Long sleeve",
    "mn": "Бор · Урт ханцуйтай цамц",
    "audience": "unisex",
    "tile": 3,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "noir",
    "name": "NOIR / 005",
    "category": "outerwear",
    "color": "#242322",
    "price": 199000,
    "desc": "Obsidian · Bomber jacket",
    "mn": "Хар · Бомбер күртэг",
    "audience": "men",
    "tile": 4,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "sand",
    "name": "SAND / 006",
    "category": "sweatshirt",
    "color": "#e0d1b9",
    "price": 109000,
    "desc": "Sand · Crewneck",
    "mn": "Элсэн шаргал · Дугуй захтай цамц",
    "audience": "unisex",
    "tile": 5,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "fox-cap",
    "name": "FOX CAP / 007",
    "category": "headwear",
    "color": "#242326",
    "price": 49000,
    "desc": "Obsidian · Signature cap",
    "mn": "Хар · Саравчтай малгай",
    "audience": "unisex",
    "tile": 6,
    "sizes": [
      "ONE SIZE"
    ]
  },
  {
    "id": "stone",
    "name": "STONE / 008",
    "category": "pants",
    "color": "#66615b",
    "price": 119000,
    "desc": "Stone · Wide cargo pants",
    "mn": "Саарал · Сул карго өмд",
    "audience": "unisex",
    "tile": 7,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "mist",
    "name": "MIST / 009",
    "category": "hoodie",
    "color": "#242326",
    "price": 119000,
    "desc": "Obsidian · Cropped hoodie",
    "mn": "Хар · Богино загварын эмэгтэй хүүдий",
    "audience": "women",
    "tile": 8,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "dusk",
    "name": "DUSK / 010",
    "category": "outerwear",
    "color": "#494b35",
    "price": 179000,
    "desc": "Olive · Utility jacket",
    "mn": "Олив · Хөнгөн хүрэм",
    "audience": "unisex",
    "tile": 9,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  },
  {
    "id": "origin",
    "name": "ORIGIN / 011",
    "category": "outerwear",
    "color": "#292326",
    "price": 259000,
    "desc": "Obsidian / oxblood · Fur-trim utility jacket",
    "mn": "Хар / хүрэн улаан · Үслэг захтай utility хүрэм",
    "audience": "men",
    "tile": 10,
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ]
  }
].map(p=>Object.freeze({...p,sizes:Object.freeze(p.sizes)})));
const byId=new Map(products.map(p=>[p.id,p]));
const fail=(code,status=400)=>Object.assign(new Error(code),{code,status});
function publicCatalog(){return products.map(({tile,...p})=>({...p,sizes:[...p.sizes],currency:"MNT",priceType:"demo",availableForPurchase:false}));}
function quote(input){
 if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).some(k=>k!=="items")||!Array.isArray(input.items)||input.items.length<1||input.items.length>55)throw fail("INVALID_CART");
 const lines=new Map();
 for(const item of input.items){
  if(!item||typeof item!=="object"||Array.isArray(item)||Object.keys(item).some(k=>!["id","size","qty"].includes(k)))throw fail("INVALID_ITEM");
  const p=byId.get(item.id);
  if(!p||!p.sizes.includes(item.size)||!Number.isSafeInteger(item.qty)||item.qty<1||item.qty>10)throw fail("INVALID_ITEM");
  const key=p.id+":"+item.size,old=lines.get(key),qty=(old?.qty||0)+item.qty;
  if(qty>10)throw fail("QUANTITY_LIMIT");
  lines.set(key,{id:p.id,name:p.name,size:item.size,qty,unitPrice:p.price,lineTotal:qty*p.price});
 }
 const items=[...lines.values()],subtotal=items.reduce((n,x)=>n+x.lineTotal,0);
 return {mode:"preview",currency:"MNT",items,subtotal,shipping:null,tax:null,payableTotal:null,canCheckout:false,stockVerified:false};
}
function status(){return {version:"2.0.0",mode:"preview",catalogCount:products.length,databaseConnected:false,authEnabled:false,inventoryVerified:false,ordersEnabled:false,paymentsEnabled:false};}
module.exports={publicCatalog,quote,status};
