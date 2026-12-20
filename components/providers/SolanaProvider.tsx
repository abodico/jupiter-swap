"use client"

import {
    ConnectionProvider,
    WalletProvider,
} from "@solana/wallet-adapter-react"

import { WalletModalProvider } from "@solana/wallet-adapter-react-ui"

import "@solana/wallet-adapter-react-ui/styles.css"

export function SolanaProvider({ children }: { children: React.ReactNode }) {
    const endpoint = process.env.NEXT_PUBLIC_SOLANA_RPC_URL!

    return (
        <ConnectionProvider endpoint={endpoint}>
            {/* passed wallets equal to `[]` because wallets that support Wallet Standard are discovered automatically */}
            <WalletProvider wallets={[]} autoConnect>
                <WalletModalProvider>{children}</WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    )
}
