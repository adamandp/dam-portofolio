import type { ReactNode } from "react";
import { AdminNavigation } from "@/components/admin-dashboard/admin-navigation";
export default function Layout({children}:{children:ReactNode}) {
  return <div className="flex min-h-dvh flex-col bg-background lg:flex-row"><AdminNavigation/><div className="min-w-0 flex-1">{children}</div></div>;
}
