import {NextRequest,NextResponse} from "next/server";
import {parseVisitorEvent} from "@/lib/analytics/events";
export const runtime="nodejs";
export const dynamic="force-dynamic";
let minute=0, total=0;
const perSession=new Map<string,number>();
function response(status:number){return new NextResponse(null,{status,headers:{"Cache-Control":"no-store"}});}
export async function POST(request:NextRequest){
 const endpoint=process.env.VISITOR_ANALYTICS_LOKI_URL,auth=process.env.VISITOR_ANALYTICS_AUTHORIZATION,app=process.env.VISITOR_ANALYTICS_APP;
 if(!endpoint||!auth||!app||process.env.PORTFOLIO_PLAYGROUND==="1"||process.env.VERCEL_ENV!=="production")return response(204);
 const origin=request.headers.get("origin");
 if(origin!=="https://adamandp.com"&&origin!=="https://www.adamandp.com")return response(403);
 if(request.headers.get("sec-fetch-site")==="cross-site")return response(403);
 if(request.headers.get("dnt")==="1"||request.headers.get("sec-gpc")==="1"||/bot|crawler|spider|headless|preview/i.test(request.headers.get("user-agent")||""))return response(204);
 if(!request.headers.get("content-type")?.startsWith("application/json"))return response(415);
 if(Number(request.headers.get("content-length")||0)>2048)return response(413);
 try{
  const reader=request.body?.getReader();if(!reader)return response(400);
  const decoder=new TextDecoder();let body="",bytes=0;
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>2048){await reader.cancel();return response(413);}body+=decoder.decode(value,{stream:true});}
  body+=decoder.decode();
  let input:unknown;try{input=JSON.parse(body);}catch{return response(400);}
  const event=parseVisitorEvent(input);if(!event)return response(400);
  const now=Math.floor(Date.now()/60000);if(now!==minute){minute=now;total=0;perSession.clear();}
  const n=perSession.get(event.session)||0;if(total>=300||n>=12)return response(429);total++;perSession.set(event.session,n+1);
  const country=request.headers.get("x-vercel-ip-country")||"";
  const payload={streams:[{stream:{job:"visitor_analytics",app,environment:"production"},values:[[(BigInt(Date.now())*BigInt(1000000)).toString(),JSON.stringify({...event,country:/^[A-Z]{2}$/.test(country)?country:"unknown"})]]}]};
  const target=new URL(endpoint);if(target.protocol!=="https:"||target.hostname!=="loki.adamandp.com"||target.pathname!=="/loki/api/v1/push")return response(503);
  const r=await fetch(target,{method:"POST",headers:{"Content-Type":"application/json",Authorization:auth},body:JSON.stringify(payload),signal:AbortSignal.timeout(2500),cache:"no-store"});
  if(!r.ok){console.error("[visitor-analytics] ingestion status",r.status);return response(502);}
  return response(204);
 }catch{ return response(502); }
}
