'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { ThemeProvider } from 'next-themes';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  // const [trpcClient] = useState(() => trpc.createClient({
  //   links: [
  //     trpc.httpBatchLink({
  //       url: '/api/trpc',
  //     }),
  //   ],
  // }));

  return (
    // <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </QueryClientProvider>
    // </trpc.Provider>
  );
}
