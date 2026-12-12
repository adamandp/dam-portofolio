import { Pool } from "pg";
import { Client } from "minio";
const env=process.env;
if(!env.DATABASE_URL||!env.PORTFOLIO_STORAGE_ENDPOINT||!env.PORTFOLIO_STORAGE_BUCKET||!env.PORTFOLIO_STORAGE_ACCESS_KEY||!env.PORTFOLIO_STORAGE_SECRET_KEY)throw Error("Missing database/storage environment");
const endpoint=new URL(env.PORTFOLIO_STORAGE_ENDPOINT);
const bucket=env.PORTFOLIO_STORAGE_BUCKET;
const base=endpoint.origin+"/"+bucket+"/";
const db=new Pool({connectionString:env.DATABASE_URL,max:1});
try {
 const rows=(await db.query("SELECT COALESCE(to_jsonb(p)->'images',to_jsonb(p)->'payload'->'images') AS images FROM portfolio_projects p")).rows as {images:string[]}[];
 const refs=new Set(rows.flatMap(r=>r.images??[]).filter(u=>u.startsWith(base)).map(u=>decodeURIComponent(u.slice(base.length))));
 const storage=new Client({endPoint:endpoint.hostname,port:Number(endpoint.port||(endpoint.protocol==="https:"?443:80)),useSSL:endpoint.protocol==="https:",accessKey:env.PORTFOLIO_STORAGE_ACCESS_KEY,secretKey:env.PORTFOLIO_STORAGE_SECRET_KEY,region:env.PORTFOLIO_STORAGE_REGION,pathStyle:true});
 const objects=new Set<string>();
 for await(const o of storage.listObjectsV2(bucket,"projects/",true)){if(o.name)objects.add(o.name);}
 console.log(JSON.stringify({referenced:refs.size,objects:objects.size,missing:[...refs].filter(k=>!objects.has(k)),unreferencedInThisDatabase:[...objects].filter(k=>!refs.has(k)),warning:"Read-only report. Never delete using only one database when a bucket is shared."},null,2));
}finally{await db.end();}
