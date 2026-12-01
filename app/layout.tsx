import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MAA KALI | NFT Intelligence",
  description: "NFT project intelligence, giveaway tracking and mint monitoring."
};

const themeScript = `(function(){try{var t=localStorage.getItem('kali-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d)}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:themeScript}} />{children}</body></html>;
}
