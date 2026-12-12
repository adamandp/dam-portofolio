"use client";
import {useEffect,useRef} from "react";
import {usePathname} from "next/navigation";
import {publicPath} from "@/lib/analytics/events";

const key="dam_visitor_v1",sessionKey="dam_visit_session_v1",optOut="dam_analytics_opt_out";
function identity(){
 const now=Date.now();let visitor:{id:string;expires:number}|null=null;
 try{visitor=JSON.parse(localStorage.getItem(key)||"null");}catch{}
 if(!visitor||visitor.expires<=now){visitor={id:crypto.randomUUID(),expires:now+30*86400000};localStorage.setItem(key,JSON.stringify(visitor));}
 let session:{id:string;seen:number;source:string}|null=null;
 try{session=JSON.parse(sessionStorage.getItem(sessionKey)||"null");}catch{}
 if(!session||now-session.seen>30*60000){
  let source="direct";try{if(document.referrer)source=new URL(document.referrer).hostname;}catch{}
  session={id:crypto.randomUUID(),seen:now,source};
 }
 session.seen=now;sessionStorage.setItem(sessionKey,JSON.stringify(session));
 return {visitor:visitor.id,session:session.id,source:session.source};
}
function enabled(){
 try{return ["adamandp.com","www.adamandp.com"].includes(location.hostname)&&navigator.doNotTrack!=="1"&&!(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl&&localStorage.getItem(optOut)!=="1";}catch{return false;}
}
export default function VisitorAnalytics(){
 const path=usePathname(),lastPath=useRef("");
 useEffect(()=>{
  if(!publicPath(path)||!enabled()){lastPath.current="";return;}
  let last=performance.now();
  function send(event:"page_view"|"heartbeat",active_seconds=0){
   if(!enabled()||!publicPath(path))return;
   try{const ids=identity();const width=window.innerWidth;const device=width<640?"mobile":width<1024?"tablet":"desktop";
    const body=JSON.stringify({...ids,event,path,device,active_seconds});
    if(navigator.sendBeacon?.("/api/analytics",new Blob([body],{type:"application/json"})))return;
    void fetch("/api/analytics",{method:"POST",headers:{"Content-Type":"application/json"},body,keepalive:true}).catch(()=>{});
   }catch{/* Analytics must not interrupt the site. */}
  }
  if(lastPath.current!==path){lastPath.current=path;send("page_view");}
  const flush=()=>{const now=performance.now(),seconds=Math.round((now-last)/1000);last=now;if(seconds>0)send("heartbeat",Math.min(60,seconds));};
  const timer=window.setInterval(()=>{if(document.visibilityState==="visible")flush();},60000);
  const visibility=()=>{if(document.visibilityState==="hidden")flush();else last=performance.now();};
  const pagehide=()=>{if(document.visibilityState==="visible")flush();};
  document.addEventListener("visibilitychange",visibility);window.addEventListener("pagehide",pagehide);
  return()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("pagehide",pagehide);};
 },[path]);
 return null;
}
