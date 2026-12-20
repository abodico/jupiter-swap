import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { useQuery } from "@tanstack/react-query"
import { LAMPORTS_PER_SOL } from "@solana/web3.js"

export function useSolBalance() {
    const { connection } = useConnection()
    const { publicKey, connected } = useWallet()

    return useQuery({
        queryKey: [
            "sol-balance",
            connection.rpcEndpoint,
            publicKey?.toBase58(),
        ],
        enabled: connected && !!publicKey,
        queryFn: async () => {
            const balance = await connection.getBalance(publicKey!)

            return {
                lamports: balance.toString(),
                uiAmount: balance / LAMPORTS_PER_SOL,
            }
        },
    })
}
