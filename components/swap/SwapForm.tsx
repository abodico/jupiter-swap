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
import { useSwap } from "@/hooks/useSwap"
import { getSwapButtonState } from "@/lib/swap/get-swap-button-state"
import { useSolBalance } from "@/hooks/useSolBalance"
import { validateSwapBalance } from "@/lib/swap/validate-swap-balance"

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

    const {
        swap,
        reset,
        status,
        error: swapError,
        result,
        isSwapping,
        canSign,
    } = useSwap()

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

    const isValid = Boolean(
        inputToken &&
        outputToken &&
        rawAmount &&
        BigInt(rawAmount) > 0n &&
        !error,
    )

    const { connected, publicKey } = useWallet()

    const { balance, isSuccess: isBalanceReady } = useTokenBalance(
        inputToken?.id,
    )

    const solBalance = useSolBalance()

    const solBalanceLamports = BigInt(solBalance.data?.lamports ?? "0")

    const isCurrentQuote = Boolean(
        quote &&
        publicKey &&
        quote.taker === publicKey.toBase58() &&
        quote.inputMint === inputToken?.id &&
        quote.outputMint === outputToken?.id &&
        quote.inAmount === rawAmount,
    )

    const balanceValidation =
        quote &&
        publicKey &&
        inputToken &&
        isCurrentQuote &&
        isBalanceReady &&
        solBalance.isSuccess
            ? validateSwapBalance({
                  quote,
                  walletAddress: publicKey.toBase58(),
                  inputMint: inputToken.id,
                  inputBalance: balance,
                  solBalance: solBalanceLamports,
              })
            : null

    const hasInsufficientBalance =
        connected &&
        isBalanceReady &&
        rawAmount !== null &&
        BigInt(rawAmount) > balance

    const hasSufficientBalance = balanceValidation?.isValid ?? false

    const buttonState = getSwapButtonState({
        connected,
        canSign,
        hasValidAmount: isValid,
        isLoadingQuote: isPending,
        hasSufficientBalance,
        isQuoteExpired: isExpired,
        hasValidOrder: Boolean(
            isCurrentQuote &&
            quote?.transaction &&
            quote?.requestId &&
            !quote?.errorMessage,
        ),
        status,
    })

    function handleGetQuote() {
        if (!isValid || !inputToken || !outputToken || !rawAmount) {
            return
        }

        getQuote({
            inputMint: inputToken.id,
            outputMint: outputToken.id,
            amount: rawAmount,
            taker: publicKey?.toBase58(),
        })
    }

    async function handleSwap() {
        if (!quote || buttonState.disabled || isSwapping) {
            return
        }

        try {
            await swap(quote)
        } catch (error) {
            console.error("Swap execution error:", error)
        }
    }

    const isFormLocked = isSwapping || status === "unknown"

    return (
        <div className="max-w-md space-y-4 rounded-2xl border p-5">
            <div className="space-y-2">
                <p>You pay</p>

                <TokenSelector
                    selectedToken={inputToken}
                    onSelect={(token) => {
                        if (isFormLocked) return

                        setInputToken(token)
                        resetQuote()
                    }}
                />

                <input
                    disabled={isFormLocked}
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
                        if (isFormLocked) return

                        setOutputToken(token)
                        resetQuote()
                    }}
                />
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <button
                disabled={!isValid || isPending || isFormLocked}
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

                    {balanceValidation && (
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span>Estimated network fees & rent</span>

                                <span>
                                    {formatTokenAmount(
                                        balanceValidation.totalFee.toString(),
                                        9,
                                    )}{" "}
                                    SOL
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span>Total SOL required</span>

                                <span>
                                    {formatTokenAmount(
                                        balanceValidation.requiredSol.toString(),
                                        9,
                                    )}{" "}
                                    SOL
                                </span>
                            </div>

                            {!balanceValidation.hasEnoughSol && (
                                <p className="text-red-500">
                                    Insufficient SOL to cover the swap and
                                    required fees.
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}

            {quote && (
                <button
                    type="button"
                    onClick={handleSwap}
                    disabled={buttonState.disabled}
                    className="
            w-full rounded-xl
            bg-purple-600 p-3
            font-semibold text-white
            transition-colors
            hover:bg-purple-700
            disabled:cursor-not-allowed
            disabled:opacity-50
        "
                >
                    {buttonState.label}
                </button>
            )}

            {quoteError && <p className="text-red-500">{quoteError.message}</p>}
            {status === "error" && swapError && (
                <div className="rounded-xl bg-red-500/10 p-3 text-red-500">
                    {swapError}
                </div>
            )}

            {status === "unknown" && (
                <div className="rounded-xl bg-yellow-500/10 p-3 text-yellow-500">
                    Transaction status is unknown. Please verify the original
                    transaction before attempting another swap.
                </div>
            )}

            {status === "success" && result?.signature && (
                <div className="space-y-2 rounded-xl bg-green-500/10 p-3 text-green-500">
                    <p>Swap completed successfully!</p>

                    <a
                        href={`https://explorer.solana.com/tx/${result.signature}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                    >
                        View transaction
                    </a>
                </div>
            )}
        </div>
    )
}
