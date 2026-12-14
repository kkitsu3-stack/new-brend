// Shared web handler helpers. No cookies, personal data, credentials or writes.
export function json(data,status=200,extra={}){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...extra}});}
export function method(request,allowed){return allowed.includes(request.method)?null:json({error:"METHOD_NOT_ALLOWED"},405,{Allow:allowed.join(", ")});}
export async function readJson(request){
 if(!(request.headers.get("content-type")||"").toLowerCase().split(";")[0].trim().match(/^application\/json$/))throw Object.assign(new Error("UNSUPPORTED_MEDIA_TYPE"),{code:"UNSUPPORTED_MEDIA_TYPE",status:415});
 const max=8192,declared=Number(request.headers.get("content-length")||0);
 if(declared>max)throw Object.assign(new Error("BODY_TOO_LARGE"),{code:"BODY_TOO_LARGE",status:413});
 const reader=request.body?.getReader();if(!reader)throw Object.assign(new Error("INVALID_JSON"),{code:"INVALID_JSON",status:400});
 let bytes=0,parts=[];try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>max){await reader.cancel();throw Object.assign(new Error("BODY_TOO_LARGE"),{code:"BODY_TOO_LARGE",status:413});}parts.push(value);}}finally{reader.releaseLock();}
 try{return JSON.parse(Buffer.concat(parts).toString("utf8"));}catch{throw Object.assign(new Error("INVALID_JSON"),{code:"INVALID_JSON",status:400});}
}
export function errorResponse(e){return json({error:e.status>=400&&e.status<500?e.code:"INTERNAL_ERROR"},e.status>=400&&e.status<500?e.status:500);}
