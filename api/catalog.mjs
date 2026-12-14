import commerce from "../lib/commerce.cjs";
import {json,method} from "../lib/http.mjs";
export default {fetch(request){return method(request,["GET"])||json({mode:"preview",currency:"MNT",products:commerce.publicCatalog()});}};
