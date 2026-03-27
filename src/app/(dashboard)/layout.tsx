import { AppShell } from "@/components/layout/app-shell";
import { requireAuth } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const context = await requireAuth();
  return <AppShell context={context}>{children}</AppShell>;
}
