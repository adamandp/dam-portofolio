"use client";
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){
 return <main className="mx-auto max-w-lg p-8"><h1 className="text-2xl font-bold">Something went wrong</h1><p className="mt-3 text-muted-foreground">The page could not be loaded. Please try again.</p><button type="button" className="mt-5 rounded-md border px-4 py-2" onClick={reset}>Try again</button></main>;
}
