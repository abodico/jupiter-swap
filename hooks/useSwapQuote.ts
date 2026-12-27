import { useMutation } from "@tanstack/react-query"
import type { SwapQuote, SwapQuoteParams } from "@/types/swap"

export function useSwapQuote() {
    return useMutation({
        mutationFn: async (params: SwapQuoteParams): Promise<SwapQuote> => {
            const query = new URLSearchParams({
                inputMint: params.inputMint,
                outputMint: params.outputMint,
                amount: params.amount,
            })

            if (params.taker) {
                query.set("taker", params.taker)
            }

            const response = await fetch(`/api/swap/order?${query}`)

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to get quote")
            }

            if (params.taker && !data.transaction) {
                throw new Error(
                    data.errorMessage || "Failed to build transaction",
                )
            }

            if (!data.outAmount) {
                throw new Error("No valid quote returned")
            }

            return data
        },
    })
}
