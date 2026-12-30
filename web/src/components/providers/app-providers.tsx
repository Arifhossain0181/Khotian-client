"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import { useState } from "react";
import bnMessages from "@/messages/bn.json";
import enMessages from "@/messages/en.json";
import { AuthProvider } from "@/store/auth-context";
import { useWorkspaceStore } from "@/store/workspace-store";
import { Toaster } from "@/components/ui/toaster";

const MESSAGES = {
  bn: bnMessages,
  en: enMessages,
} as const;

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  const locale = useWorkspaceStore((state) => state.locale);

  return (
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]} timeZone="Asia/Dhaka">
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}
