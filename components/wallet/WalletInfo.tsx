"use client"

import { useSolBalance } from "@/hooks/useSolBalance"
import { useTokenBalances } from "@/hooks/useTokenBalances"
import { useWallet } from "@solana/wallet-adapter-react"
import { useEffect } from "react"

export function WalletInfo() {
    const { publicKey, connected, wallet } = useWallet()

    const tokenBalances = useTokenBalances()
    const solBalance = useSolBalance()

    console.log("Wallet:", {
        connected,
        publicKey: publicKey?.toBase58(),
    })

    console.log("SOL Query:", {
        data: solBalance.data,
        status: solBalance.status,
        fetchStatus: solBalance.fetchStatus,
        error: solBalance.error,
    })

    console.log("Token Query:", {
        data: tokenBalances.data,
        status: tokenBalances.status,
        fetchStatus: tokenBalances.fetchStatus,
        error: tokenBalances.error,
    })
    useEffect(() => {
        console.log("Wallet:", {
            connected,
            publicKey: publicKey?.toBase58(),
        })

        console.log("SOL Query:", {
            data: solBalance.data,
            status: solBalance.status,
            fetchStatus: solBalance.fetchStatus,
            error: solBalance.error,
        })

        console.log("Token Query:", {
            data: tokenBalances.data,
            status: tokenBalances.status,
            fetchStatus: tokenBalances.fetchStatus,
            error: tokenBalances.error,
        })
    }, [])

    if (!connected || !publicKey) {
        return <p>Wallet not connected</p>
    }

    return (
        <div className="rounded-xl border p-4 space-y-2">
            <p>Wallet: {wallet?.adapter.name}</p>

            <p className="break-all">Address: {publicKey.toBase58()}</p>
        </div>
    )
}
