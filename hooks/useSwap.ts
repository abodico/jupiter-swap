"use client"

import { useRef, useState } from "react"

import { useSignSwapTransaction } from "./useSignSwapTransaction"
import { useExecuteSwap } from "./useExecuteSwap"

import type { SwapStatus } from "@/types/swap-status"
import type { SwapExecuteResponse } from "@/types/swap-execute"

interface SwapOrder {
    transaction?: string | null
    requestId?: string
    errorMessage?: string
}

export function useSwap() {
    const [status, setStatus] = useState<SwapStatus>("idle")

    const [error, setError] = useState<string | null>(null)

    const [result, setResult] = useState<SwapExecuteResponse | null>(null)

    const inProgress = useRef(false)
    const unresolvedExecution = useRef(false)

    const { signSwapTransaction, canSign } = useSignSwapTransaction()

    const { mutateAsync: executeSwap } = useExecuteSwap()

    async function swap(order: SwapOrder): Promise<SwapExecuteResponse> {
        if (inProgress.current) {
            throw new Error("A swap is already in progress")
        }

        if (unresolvedExecution.current) {
            throw new Error("Previous swap status is unresolved")
        }

        inProgress.current = true

        let executionStarted = false

        setError(null)
        setResult(null)

        try {
            setStatus("validating")

            if (!canSign) {
                throw new Error("Wallet is not ready")
            }

            if (!order.transaction) {
                throw new Error(
                    order.errorMessage || "Swap transaction is missing",
                )
            }

            if (!order.requestId) {
                throw new Error("Swap request ID is missing")
            }

            setStatus("signing")

            const signedTransaction = await signSwapTransaction(
                order.transaction,
            )

            setStatus("executing")
            executionStarted = true

            const response = await executeSwap({
                signedTransaction,
                requestId: order.requestId,
            })

            setResult(response)
            setStatus("success")

            return response
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "An unexpected error occurred"

            setError(message)

            if (executionStarted) {
                unresolvedExecution.current = true
                setStatus("unknown")
            } else {
                setStatus("error")
            }

            throw err
        } finally {
            inProgress.current = false
        }
    }

    function reset() {
        if (inProgress.current || unresolvedExecution.current) return

        setStatus("idle")
        setError(null)
        setResult(null)
    }

    const isSwapping =
        status === "validating" ||
        status === "signing" ||
        status === "executing"

    return {
        swap,
        reset,
        status,
        error,
        result,
        isSwapping,
        canSign,
    }
}
