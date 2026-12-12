"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Code2, FolderKanban, Menu, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { href: "/admin-dashboard", label: "Project Overview", Icon: FolderKanban },
  { href: "/admin-dashboard/registry", label: "Project Registry", Icon: Network },
];

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <nav aria-label="Admin navigation" className="flex flex-col gap-1">
    <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">Workspace</p>
    {links.map(({ href, label, Icon }) => <Link key={href} href={href} onClick={onNavigate} aria-current={pathname === href ? "page" : undefined} className={"flex min-w-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors " + (pathname === href ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground")}><Icon className="size-4 shrink-0"/><span className="truncate">{label}</span></Link>)}
  </nav>;
}

export function AdminNavigation() {
  return <aside className="hidden w-60 shrink-0 border-r bg-background lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-4">
    <Link href="/admin-dashboard" className="mb-7 flex min-w-0 items-center gap-3 rounded-lg px-2 py-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Code2 className="size-5"/></span>
      <span className="grid min-w-0"><span className="truncate text-sm font-semibold">Dam Portfolio</span><span className="truncate text-xs text-muted-foreground">Administration</span></span>
    </Link>
    <NavigationLinks/>
  </aside>;
}

export function AdminMobileNavigation() {
  const [open, setOpen] = useState(false);
  return <div className="shrink-0 lg:hidden">
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon-lg" aria-label="Open sidebar"/>}><Menu className="size-5"/></SheetTrigger>
      <SheetContent side="left" className="w-[280px] max-w-[85vw] gap-6 px-4 py-5">
        <div className="flex items-center gap-3 pr-9">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Code2 className="size-5"/></span>
          <div className="min-w-0"><SheetTitle>Dam Portfolio</SheetTitle><SheetDescription>Administration</SheetDescription></div>
        </div>
        <NavigationLinks onNavigate={() => setOpen(false)}/>
      </SheetContent>
    </Sheet>
  </div>;
}
