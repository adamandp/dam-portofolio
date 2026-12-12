"use client";
import {useState} from "react";
const key="dam_analytics_opt_out";
export function AnalyticsPrivacy(){
 const [open,setOpen]=useState(false);
 const [disabled,setDisabled]=useState(false);
 function toggle(){
  try{const next=localStorage.getItem(key)!=="1";if(next){localStorage.setItem(key,"1");localStorage.removeItem("dam_visitor_v1");sessionStorage.removeItem("dam_visit_session_v1");}else localStorage.removeItem(key);setDisabled(next);window.dispatchEvent(new Event("dam-analytics-preference"));}catch{}
 }
 return <div className="mt-2"><button type="button" className="underline underline-offset-2" onClick={()=>{try{setDisabled(localStorage.getItem(key)==="1");}catch{}setOpen(!open);}}>Analytics privacy</button>{open&&<div className="mt-2 max-w-xs rounded-md border border-zinc-500 p-3 text-left text-xs leading-relaxed"><p>We measure public page views using a random browser ID that expires after 30 days, session activity, general traffic source, device size. Country is not collected in the current monitoring pipeline. We do not include IP addresses, account data or full referrer URLs in analytics events. When enabled, frontend monitoring also collects anonymous performance measurements and redacted browser error types. Do Not Track and Global Privacy Control are respected.</p><button type="button" onClick={toggle} className="mt-2 rounded border border-zinc-500 px-2 py-1">{disabled?"Enable analytics":"Disable analytics"}</button></div>}</div>;
}
