import type { ReactNode } from "react";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppButton } from "./WhatsAppButton";
import { ChatWidget } from "./ChatWidget";
import { captureTrafficSource } from "@/lib/social-attribution";

export function Layout({ children }: { children: ReactNode }) {
  useEffect(() => {
    captureTrafficSource(window.location.href, document.referrer);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatWidget />
      <WhatsAppButton />
      <Toaster position="bottom-center" richColors />
    </div>
  );
}