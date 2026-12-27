"use client"

import { useMutation } from "@tanstack/react-query"

import { executeSwap } from "@/lib/jupiter/execute-swap"

import type {
    SwapExecuteRequest,
    SwapExecuteResponse,
} from "@/types/swap-execute"

export function useExecuteSwap() {
    return useMutation<SwapExecuteResponse, Error, SwapExecuteRequest>({
        mutationKey: ["execute-swap"],
        mutationFn: executeSwap,
        retry: false,
    })
}
