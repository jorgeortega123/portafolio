import { Suspense, lazy, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import SiteNav from "@/components/site/SiteNav";
import Footer from "@/components/site/Footer";
import ClientOnly from "@/components/compat/ClientOnly";

// Solo en el navegador (antes: next/dynamic con ssr: false).
const ChatBot = lazy(() => import("@/components/Ai/ChatBot"));

function Layout({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SiteNav />
      <main id="main">{children}</main>
      <Footer />
      <ClientOnly>
        {() => (
          <Suspense fallback={null}>
            <ChatBot />
          </Suspense>
        )}
      </ClientOnly>
    </MotionConfig>
  );
}

export default Layout;
