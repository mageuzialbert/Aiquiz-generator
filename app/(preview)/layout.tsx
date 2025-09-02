import "./globals.css";
import { Metadata } from "next";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import ClientOnly from "@/components/client-only";
import { Geist } from "next/font/google";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://ai-sdk-preview-pdf-support.vercel.app"),
  title: "PDF Support Preview",
  description: "Experimental preview of PDF support with the AI SDK",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.className}`}
      data-gramm="false"
      data-new-gr-c-s-check-loaded="false"
      data-gr-ext-installed="false"
    >
      <body suppressHydrationWarning>
        <ClientOnly>
          <ThemeProvider attribute="class" enableSystem forcedTheme="dark">
            <Toaster position="top-center" richColors />
            {children}
          </ThemeProvider>
        </ClientOnly>
      </body>
    </html>
  );
}
