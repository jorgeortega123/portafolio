import React, { ReactNode, Suspense, lazy } from "react";
import Footer from "./Footer";
import NavBar from "../NavBar";
import ClientOnly from "@/components/compat/ClientOnly";

// Solo en el navegador (antes: next/dynamic con ssr: false).
const ChatBot = lazy(() => import("@/components/Ai/ChatBot"));

function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={` min-h-[calc(100vh_+_350px)] mb-[800px] lg:mb-[550px] `}>
        <NavBar />

        <div className={` `}>{children}</div>

        {/* <div className={`min-h-[${minHeight}px] mt-[100px]`}>{children}</div> */}
      </div>
      <Footer />
      <ClientOnly>
        {() => (
          <Suspense fallback={null}>
            <ChatBot />
          </Suspense>
        )}
      </ClientOnly>
    </>
  );
}

export default Layout;
