"use client"

import { useWallet } from "@solana/wallet-adapter-react"

import {
    deserializeTransaction,
    validateTransaction,
    serializeTransaction,
} from "@/lib/solana/transaction"

export function useSignSwapTransaction() {
    const { publicKey, connected, signTransaction } = useWallet()

    async function signSwapTransaction(
        serializedTransaction: string,
    ): Promise<string> {
        if (!connected || !publicKey) {
            throw new Error("Wallet is not connected")
        }

        if (!signTransaction) {
            throw new Error("Wallet does not support transaction signing")
        }

        const transaction = deserializeTransaction(serializedTransaction)

        validateTransaction(transaction, publicKey)

        const signedTransaction = await signTransaction(transaction)

        return serializeTransaction(signedTransaction)
    }

    return {
        signSwapTransaction,
        canSign: Boolean(connected && publicKey && signTransaction),
    }
}
