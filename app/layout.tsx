import type { Metadata } from "next";
import { isIndexableEnvironment, personName, siteDescription, siteTitle, siteUrl } from "@/lib/seo";
import VisitorAnalytics from "@/components/visitor-analytics";
import FaroMonitoring from "@/components/faro-monitoring";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "../assets/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {default:siteTitle,template:"%s | Adam Ananda Putra"},
  description:siteDescription,
  authors:[{name:personName,url:siteUrl}],
  creator:personName,
  robots:isIndexableEnvironment()?{index:true,follow:true,googleBot:{index:true,follow:true,"max-image-preview":"large","max-snippet":-1,"max-video-preview":-1}}:{index:false,follow:false},
  openGraph:{title:siteTitle,description:siteDescription,siteName:"adamandp",url:siteUrl,locale:"en_US",type:"website",images:[{url:"/opengraph-image",width:1200,height:630,alt:siteTitle}]},
  twitter:{card:"summary_large_image",title:siteTitle,description:siteDescription,images:["/opengraph-image"]},
  icons:{icon:"/favicon.ico"},
  ...(process.env.GOOGLE_SITE_VERIFICATION?{verification:{google:process.env.GOOGLE_SITE_VERIFICATION}}:{}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <VisitorAnalytics />
          <FaroMonitoring />
        </ThemeProvider>
      </body>
    </html>
  );
}
