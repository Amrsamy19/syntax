import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../../index.css";

export const metadata: Metadata = {
  title: "Syntax — Programming, explained simply",
  description:
    "Focused, practical documentation that helps you understand the code — not just copy it.",
};

export default function FrontendRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem("syntax-theme");var p=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=(s==="dark"||s==="light")?s:p;}catch(e){}})();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
