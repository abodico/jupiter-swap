export interface SwapQuoteParams {
    inputMint: string
    outputMint: string
    amount: string
    taker?: string
}

export interface SwapQuote {
    inputMint: string
    outputMint: string
    inAmount: string
    outAmount: string
    otherAmountThreshold: string
    slippageBps: number
    priceImpact: number
    feeBps: number
    feeMint: string
    router: string
    swapType: string
    requestId: string
    transaction: string | null
    gasless: boolean
    guaranteedPrice: boolean
    inUsdValue: number
    outUsdValue: number
    taker: string | null
    lastValidBlockHeight?: string
    transactionVersion?: number
    expireAt?: string
    errorCode?: number
    errorMessage?: string
    signatureFeeLamports?: number
    signatureFeePayer?: string | null
    prioritizationFeeLamports?: number
    prioritizationFeePayer?: string | null
    rentFeeLamports?: number
    rentFeePayer?: string | null
}
