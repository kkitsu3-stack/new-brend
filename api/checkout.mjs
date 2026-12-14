import {json,method} from "../lib/http.mjs";
// Fail closed until authenticated transactional order creation and verified payments exist.
export default {fetch(request){return method(request,["POST"])||json({error:"CHECKOUT_DISABLED",mode:"preview",canCheckout:false},503);}};
