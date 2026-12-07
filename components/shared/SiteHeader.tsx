"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SITE_INFO, SITE_NAV_ITEMS } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { HeaderAuthActions } from "./HeaderAuthActions";
import { HeaderNav } from "./HeaderNav";
import { MobileMenu } from "./MobileMenu";

export function SiteHeader() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        isScrolled
          ? "border-b border-white/50 bg-white/60 shadow-lg shadow-primary/10 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-white/55"
          : "border-b border-border/80 bg-card/95 shadow-xs shadow-primary/5 backdrop-blur-md"
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-6xl items-center justify-between px-5 transition-all duration-300 sm:px-6 lg:px-8",
          isScrolled ? "h-17" : "h-20"
        )}
      >
        {/* Brand Logo (auto switches between logo.png and logo-white.png in dark mode) */}
        <Link
          href="/"
          className="flex items-center"
          aria-label={`صفحه اصلی کلینیک ${SITE_INFO.doctorName}`}
        >
          <Image
            src="/logo.png"
            alt={`لوگو ${SITE_INFO.doctorName}`}
            width={160}
            height={60}
            priority
            className="h-12 w-auto object-contain dark:hidden sm:h-13"
          />
          <Image
            src="/logo-white.png"
            alt={`لوگو ${SITE_INFO.doctorName}`}
            width={160}
            height={60}
            priority
            className="hidden h-12 w-auto object-contain dark:block sm:h-13"
          />
        </Link>

        {/* Desktop Nav with Active State & Icons */}
        <HeaderNav items={SITE_NAV_ITEMS} />

        {/* Desktop Auth & Consultation Actions */}
        <HeaderAuthActions />

        {/* Mobile Menu Trigger */}
        <MobileMenu items={SITE_NAV_ITEMS} />
      </div>
    </header>
  );
}
