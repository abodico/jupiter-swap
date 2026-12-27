export interface SwapExecuteRequest {
    signedTransaction: string
    requestId: string
}

export interface SwapExecuteResponse {
    status: "Success" | "Failed"
    signature?: string
    code: number
    error?: string
    inputAmountResult?: string
    outputAmountResult?: string
}
