import commerce from "../lib/commerce.cjs";
import {json,method,readJson,errorResponse} from "../lib/http.mjs";
export default {async fetch(request){const blocked=method(request,["POST"]);if(blocked)return blocked;try{return json(commerce.quote(await readJson(request)));}catch(e){return errorResponse(e);}}};
