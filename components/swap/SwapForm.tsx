"use client"

import { useState } from "react"
import { TokenSelector } from "./TokenSelector"
import { parseTokenAmount } from "@/lib/token"
import type { Token } from "@/types/token"
import { useSwapQuote } from "@/hooks/useSwapQuote"
import { formatTokenAmount } from "@/lib/token"
import { useQuoteExpiration } from "@/hooks/useQuoteExpiration"
import { useWallet } from "@solana/wallet-adapter-react"
import { useTokenBalance } from "@/hooks/useTokenBalance"

export function SwapForm() {
    const [inputToken, setInputToken] = useState<Token | null>(null)

    const [outputToken, setOutputToken] = useState<Token | null>(null)

    const [amount, setAmount] = useState("")

    const {
        mutate: getQuote,
        data: quote,
        isPending,
        error: quoteError,
        reset: resetQuote,
        submittedAt,
    } = useSwapQuote()

    const { remainingSeconds, isExpired } = useQuoteExpiration(
        quote ? submittedAt : undefined,
    )

    let rawAmount: string | null = null
    let error: string | null = null

    if (inputToken && amount) {
        try {
            rawAmount = parseTokenAmount(amount, inputToken.decimals).toString()
        } catch {
            error = "Invalid token amount"
        }
    }

    if (inputToken && inputToken.id === outputToken?.id) {
        error = "Select different tokens"
    }

    const isValid = Boolean(inputToken && outputToken && rawAmount && !error)

    const { connected } = useWallet()

    const { balance, isSuccess: isBalanceReady } = useTokenBalance(
        inputToken?.id,
    )

    const hasInsufficientBalance =
        connected &&
        isBalanceReady &&
        rawAmount !== null &&
        BigInt(rawAmount) > balance

    function handleGetQuote() {
        if (!isValid || !inputToken || !outputToken || !rawAmount) {
            return
        }

        getQuote({
            inputMint: inputToken.id,
            outputMint: outputToken.id,
            amount: rawAmount,
        })
    }

    return (
        <div className="max-w-md space-y-4 rounded-2xl border p-5">
            <div className="space-y-2">
                <p>You pay</p>

                <TokenSelector
                    selectedToken={inputToken}
                    onSelect={(token) => {
                        setInputToken(token)
                        resetQuote()
                    }}
                />

                <input
                    value={amount}
                    onChange={(e) => {
                        setAmount(e.target.value)
                        resetQuote()
                    }}
                    inputMode="decimal"
                    placeholder="0.00"
                    className="w-full rounded-xl border p-3"
                />
            </div>

            <div className="space-y-2">
                <p>You receive</p>

                <TokenSelector
                    selectedToken={outputToken}
                    onSelect={(token) => {
                        setOutputToken(token)
                        resetQuote()
                    }}
                />
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <button
                disabled={!isValid || isPending}
                onClick={handleGetQuote}
                className="w-full rounded-xl bg-blue-600 p-3 text-white disabled:opacity-50"
            >
                {isPending ? "Getting quote..." : "Get Quote"}
            </button>

            {quote && inputToken && outputToken && (
                <div className="space-y-2 rounded-xl border p-4">
                    {isExpired ? (
                        <p className="text-red-500">
                            Quote expired. Please refresh.
                        </p>
                    ) : (
                        <p className="text-sm text-gray-500">
                            Refresh in {remainingSeconds}s
                        </p>
                    )}

                    {connected && inputToken && isBalanceReady && (
                        <p className="text-sm text-gray-500">
                            Balance:{" "}
                            {formatTokenAmount(
                                balance.toString(),
                                inputToken.decimals,
                            )}{" "}
                            {inputToken.symbol}
                        </p>
                    )}

                    {hasInsufficientBalance && (
                        <p className="text-sm text-red-500">
                            Insufficient balance
                        </p>
                    )}

                    <p>
                        Expected output:{" "}
                        {formatTokenAmount(
                            quote.outAmount,
                            outputToken.decimals,
                        )}{" "}
                        {outputToken.symbol}
                    </p>

                    <p>
                        Minimum received:{" "}
                        {formatTokenAmount(
                            quote.otherAmountThreshold,
                            outputToken.decimals,
                        )}{" "}
                        {outputToken.symbol}
                    </p>

                    <p>Price impact: {quote.priceImpact.toFixed(4)}%</p>
                    <p>Fee rate: {quote.feeBps / 100}%</p>
                    <p>Slippage: {quote.slippageBps / 100}%</p>
                    <p>Router: {quote.router}</p>
                </div>
            )}

            {quoteError && <p className="text-red-500">{quoteError.message}</p>}
        </div>
    )
}
