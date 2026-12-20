import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { useQuery } from "@tanstack/react-query"
import { TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID } from "@solana/spl-token"

export function useTokenBalances() {
    const { connection } = useConnection()
    const { publicKey, connected } = useWallet()

    return useQuery({
        queryKey: [
            "token-balances",
            connection.rpcEndpoint,
            publicKey?.toBase58(),
        ],
        enabled: connected && !!publicKey,
        queryFn: async () => {
            const responses = await Promise.all(
                [TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID].map((programId) =>
                    connection.getParsedTokenAccountsByOwner(publicKey!, {
                        programId,
                    }),
                ),
            )

            return responses.flatMap((response) =>
                response.value.map(({ pubkey, account }) => {
                    const info = account.data.parsed.info

                    return {
                        address: pubkey.toBase58(),
                        mint: info.mint as string,
                        amount: info.tokenAmount.amount as string,
                        decimals: info.tokenAmount.decimals as number,
                        uiAmount: info.tokenAmount.uiAmountString as string,
                    }
                }),
            )
        },
    })
}
