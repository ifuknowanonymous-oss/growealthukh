"use client";
import React, { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "next-themes";
import Aoscompo from "@/utils/aos";
import { AuthProvider } from "@/context/AuthContext";
import AppInitializer from "@/components/AppInitializer";
import Topbar from "@/components/Layout/Header/Topbar";
import Footer from "@/components/Layout/Footer";
import ScrollToTop from "@/components/ScrollToTop";

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <>
      <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
      <AppInitializer />
      <AuthProvider>
        <ThemeProvider attribute="class" enableSystem={true} defaultTheme="system">
          <Aoscompo>
            <Topbar />
            {children}
            <Footer />
          </Aoscompo>
          <ScrollToTop />
        </ThemeProvider>
      </AuthProvider>
    </>
  );
}
