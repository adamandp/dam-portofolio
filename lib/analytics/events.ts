export const visitorIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const allowedEvent = (value:unknown): value is "page_view"|"heartbeat" => value==="page_view"||value==="heartbeat";
export function publicPath(path:unknown): path is string {
 return typeof path==="string" && path.length<=200 && (path==="/"||/^\/projects\/\d+-[a-z0-9-]+$/.test(path));
}
export function normalizeSource(value:unknown):string{
 if(typeof value!=="string"||value.length>150)return "other";
 const s=value.toLowerCase().replace(/^www\./,"");
 if(s==="direct")return s;
 if(!/^[a-z0-9.-]+$/.test(s))return "other";
 if(s==="gemini.google.com")return "Gemini";
 if(/(^|\.)google\.[a-z.]+$/.test(s))return "Google";
 if(/(^|\.)bing\.com$/.test(s))return "Bing";
 if(/(^|\.)linkedin\.com$/.test(s))return "LinkedIn";
 if(/(^|\.)github\.com$/.test(s))return "GitHub";
 if(/(^|\.)(chatgpt\.com|openai\.com)$/.test(s))return "ChatGPT";
 if(s==="adamandp.com"||s.endsWith(".adamandp.com"))return "internal";
 return "other";
}
export type VisitorEvent={event:"page_view"|"heartbeat";path:string;visitor:string;session:string;source:string;device:"mobile"|"tablet"|"desktop";active_seconds:number};
export function parseVisitorEvent(value:unknown):VisitorEvent|null{
 if(!value||typeof value!=="object")return null;
 const v=value as Record<string,unknown>;
 if(!allowedEvent(v.event)||!publicPath(v.path)||typeof v.visitor!=="string"||!visitorIdPattern.test(v.visitor)||typeof v.session!=="string"||!visitorIdPattern.test(v.session)||(v.device!=="mobile"&&v.device!=="tablet"&&v.device!=="desktop"))return null;
 const active=v.event==="heartbeat"&&typeof v.active_seconds==="number"&&Number.isFinite(v.active_seconds)?Math.max(0,Math.min(60,Math.floor(v.active_seconds))):0;
 return {event:v.event,path:v.path,visitor:v.visitor,session:v.session,source:normalizeSource(v.source),device:v.device,active_seconds:active};
}

/** Faro custom event attributes use string values. Validate before forwarding. */
export function parseFaroVisitorEvent(name:unknown, attributes:unknown):VisitorEvent|null {
 if(!attributes||typeof attributes!=="object")return null;
 const attrs=attributes as Record<string,unknown>;
 return parseVisitorEvent({...attrs,event:name,active_seconds:typeof attrs.active_seconds==="string"?Number(attrs.active_seconds):attrs.active_seconds});
}
