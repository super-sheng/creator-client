"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Web3AuthProvider } from "@web3auth/modal/react";
import { WagmiProvider } from "@web3auth/modal/react/wagmi";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type * as React from "react";
import web3AuthContextConfig from "@/lib/web3auth";

export function Providers({ children }: { children: React.ReactNode }) {
	const queryClient = new QueryClient();

	return (
		<NextThemesProvider
			attribute="class"
			defaultTheme="system"
			enableSystem
			disableTransitionOnChange
			enableColorScheme
		>
			<Web3AuthProvider config={web3AuthContextConfig}>
				<QueryClientProvider client={queryClient}>
					<WagmiProvider>{children}</WagmiProvider>
				</QueryClientProvider>
			</Web3AuthProvider>
		</NextThemesProvider>
	);
}
