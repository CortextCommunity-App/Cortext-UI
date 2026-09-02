import type { Metadata } from "next";
import { Inter, Kantumruy_Pro, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SileoProvider } from "@/components/providers/sileo-provider";
import { TranslationProvider } from "@/providers/TranslationProvider";
import { SWRProvider } from "@/providers/swr-provider";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const kantumruy = Kantumruy_Pro({
  subsets: ["khmer"],
  variable: "--font-khmer",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  display: "swap",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cortex Community",
  description: "Student Q&A and knowledge sharing platform",
  icons: {
    icon: "/Logo_Notext.svg",
    shortcut: "/Logo_Notext.svg",
    apple: "/Logo_Notext.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn("h-full font-sans", inter.variable, kantumruy.variable, plusJakartaSans.variable)}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window !== 'undefined') {
                  const removeBisSkin = (node) => {
                    if (node && node.nodeType === 1) {
                      if (node.hasAttribute('bis_skin_checked')) {
                        node.removeAttribute('bis_skin_checked');
                      }
                      const children = node.getElementsByTagName('*');
                      for (let i = 0; i < children.length; i++) {
                        if (children[i].hasAttribute('bis_skin_checked')) {
                          children[i].removeAttribute('bis_skin_checked');
                        }
                      }
                    }
                  };

                  const observer = new MutationObserver((mutations) => {
                    for (let i = 0; i < mutations.length; i++) {
                      const mutation = mutations[i];
                      if (mutation.type === 'childList') {
                        for (let j = 0; j < mutation.addedNodes.length; j++) {
                          removeBisSkin(mutation.addedNodes[j]);
                        }
                      } else if (mutation.type === 'attributes' && mutation.attributeName === 'bis_skin_checked') {
                        if (mutation.target && mutation.target.nodeType === 1 && mutation.target.hasAttribute('bis_skin_checked')) {
                          mutation.target.removeAttribute('bis_skin_checked');
                        }
                      }
                    }
                  });

                  observer.observe(document.documentElement, {
                    childList: true,
                    subtree: true,
                    attributes: true,
                    attributeFilter: ['bis_skin_checked']
                  });

                  window.addEventListener('DOMContentLoaded', () => {
                    removeBisSkin(document.body);
                  });
                  window.addEventListener('load', () => {
                    removeBisSkin(document.body);
                  });
                }

                if ('${process.env.NODE_ENV}' === 'development') {
                  const originalConsoleError = console.error;
                  console.error = function (...args) {
                    const argString = args.map(arg => {
                      if (typeof arg === 'string') return arg;
                      if (arg instanceof Error) return arg.message + ' ' + arg.stack;
                      try { return JSON.stringify(arg); } catch { return String(arg); }
                    }).join(' ');

                    const isHydrationMismatch = argString.includes("A tree hydrated but some attributes of the server rendered HTML didn't match") || argString.includes("Hydration failed because the initial UI does not match what was rendered on the server.");
                    const hasBisSkinChecked = argString.includes("bis_skin_checked");

                    if (isHydrationMismatch && hasBisSkinChecked) {
                      return;
                    }
                    originalConsoleError.apply(console, args);
                  };
                }
              })();
            `,
          }}
        />
      </head>
      <body
        className={cn(
          inter.variable,
          kantumruy.variable,
          plusJakartaSans.variable,
          "min-h-screen bg-white antialiased font-sans"
        )}
        suppressHydrationWarning
      >
        <SileoProvider />
        <Toaster position="top-right" richColors />
        <SWRProvider>
          <TranslationProvider>{children}</TranslationProvider>
        </SWRProvider>
      </body>
    </html>
  );
}
