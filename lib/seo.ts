export const siteUrl = "https://adamandp.com";
export const personName = "Adam Ananda Putra";
export const siteTitle = "Dam.Dev | Fullstack Developer";
export const siteDescription = "Fullstack developer portfolio featuring web applications, APIs, AI-powered projects, and software architecture.";
export function isIndexableEnvironment() {
  return process.env.PORTFOLIO_PLAYGROUND !== "1" && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
}
export function projectPath(project: {id:number;title:string}) {
  const slug=project.title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,100);
  return "/projects/"+project.id+"-"+(slug||"project");
}
export function jsonLd(value:unknown) {
  return JSON.stringify(value).replace(/</g,"\\u003c");
}
