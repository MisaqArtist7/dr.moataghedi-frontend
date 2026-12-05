import { FloatingAssistantButton } from "@/components/shared/FloatingAssistantButton";
import { FloatingContactDial } from "@/components/shared/FloatingContactDial";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FloatingContactDial />
      <FloatingAssistantButton />
    </div>
  );
}
