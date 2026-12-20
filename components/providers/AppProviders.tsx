"use client"

import { SolanaProvider } from "./SolanaProvider"
import { QueryProvider } from "./QueryProvider"

export function AppProviders({ children }: { children: React.ReactNode }) {
    return (
        <QueryProvider>
            <SolanaProvider>{children}</SolanaProvider>
        </QueryProvider>
    )
}
