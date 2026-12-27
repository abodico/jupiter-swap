import type { SwapQuote } from "@/types/swap"

export function getSwapFees(quote: SwapQuote, walletAddress: string) {
    const signatureFee =
        quote.signatureFeePayer === walletAddress
            ? BigInt(quote.signatureFeeLamports ?? 0)
            : 0n

    const priorityFee =
        quote.prioritizationFeePayer === walletAddress
            ? BigInt(quote.prioritizationFeeLamports ?? 0)
            : 0n

    const rentFee =
        quote.rentFeePayer === walletAddress
            ? BigInt(quote.rentFeeLamports ?? 0)
            : 0n

    const totalFee = signatureFee + priorityFee + rentFee

    return {
        signatureFee,
        priorityFee,
        rentFee,
        totalFee,
    }
}
