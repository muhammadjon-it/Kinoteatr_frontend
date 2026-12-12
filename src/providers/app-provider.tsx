"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { usePathname } from "next/navigation";
import { usePreferences } from "@/components/preferences";

// Як QueryClient барои навсозии ҷойҳо ва билетҳо истифода мешавад.
export function AppProvider({ children }: { children: React.ReactNode }) {
  const { theme } = usePreferences();
  const path = usePathname();
  const toastTheme = theme || (path.startsWith("/admin") || path === "/login" ? "light" : "dark");
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 1 } } }));
  return <QueryClientProvider client={client}>{children}<Toaster richColors theme={toastTheme} position="top-right" /></QueryClientProvider>;
}
