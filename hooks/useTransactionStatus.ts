"use client"

import { useConnection } from "@solana/wallet-adapter-react"
import { useQuery } from "@tanstack/react-query"

import { getTransactionStatus } from "@/lib/solana/get-transaction-status"

export function useTransactionStatus(signature: string | null) {
    const { connection } = useConnection()

    return useQuery({
        queryKey: ["transaction-status", connection.rpcEndpoint, signature],

        queryFn: () => {
            if (!signature) {
                throw new Error("Transaction signature is missing")
            }

            return getTransactionStatus(connection, signature)
        },

        enabled: Boolean(signature),

        refetchInterval: (query) => {
            const status = query.state.data

            if (status === "finalized" || status === "failed") {
                return false
            }

            return 2000
        },

        refetchOnWindowFocus: false,
        retry: 2,
    })
}
