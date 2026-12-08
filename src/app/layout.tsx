import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_SC } from "next/font/google";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  preload: false,
  display: "swap",
  adjustFontFallback: false,
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Moomoo Account — Account Page Redesign",
  description: "以渐进披露、资产分组与双模式设计系统，打造专业但不压迫的账户体验。",
};

export const viewport: Viewport = {
  themeColor: "#0f1112",
};

const CRITICAL_CSS = `html{background:#0f1112;color:#e8eaed;color-scheme:dark}a{color:inherit}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${inter.variable} ${notoSansSC.variable} dark h-full antialiased`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: CRITICAL_CSS }} />
      </head>
      <body className="min-h-full" suppressHydrationWarning>
        <SmoothScroll>
          <div id="content" className="relative flex min-h-full flex-col">
            {children}
          </div>
        </SmoothScroll>
      </body>
    </html>
  );
}
