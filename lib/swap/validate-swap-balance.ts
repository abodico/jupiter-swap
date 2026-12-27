import { NATIVE_MINT } from "@solana/spl-token"
import type { SwapQuote } from "@/types/swap"
import { getSwapFees } from "../../types/get-swap-fees"

interface ValidateSwapBalanceParams {
    quote: SwapQuote
    walletAddress: string
    inputMint: string
    inputBalance: bigint
    solBalance: bigint
}

export function validateSwapBalance({
    quote,
    walletAddress,
    inputMint,
    inputBalance,
    solBalance,
}: ValidateSwapBalanceParams) {
    const inputAmount = BigInt(quote.inAmount)

    const { totalFee } = getSwapFees(quote, walletAddress)

    const isNativeSol = inputMint === NATIVE_MINT.toBase58()

    const requiredSol = isNativeSol ? inputAmount + totalFee : totalFee

    const hasEnoughInputToken = inputBalance >= inputAmount

    const hasEnoughSol = solBalance >= requiredSol

    return {
        isValid: hasEnoughInputToken && hasEnoughSol,
        hasEnoughInputToken,
        hasEnoughSol,
        requiredSol,
        totalFee,
    }
}
