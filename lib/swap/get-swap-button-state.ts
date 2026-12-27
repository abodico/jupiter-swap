import type { SwapStatus } from "@/types/swap-status"

interface SwapButtonStateParams {
    connected: boolean
    canSign: boolean
    hasValidAmount: boolean
    isLoadingQuote: boolean
    hasSufficientBalance: boolean
    isQuoteExpired: boolean
    hasValidOrder: boolean
    status: SwapStatus
}

interface SwapButtonState {
    label: string
    disabled: boolean
}

export function getSwapButtonState({
    connected,
    canSign,
    hasValidAmount,
    isLoadingQuote,
    hasSufficientBalance,
    isQuoteExpired,
    hasValidOrder,
    status,
}: SwapButtonStateParams): SwapButtonState {
    switch (status) {
        case "validating":
            return {
                label: "Validating...",
                disabled: true,
            }

        case "signing":
            return {
                label: "Confirm in your wallet...",
                disabled: true,
            }

        case "executing":
            return {
                label: "Executing swap...",
                disabled: true,
            }

        case "unknown":
            return {
                label: "Verification required",
                disabled: true,
            }

        case "success":
            return {
                label: "Swap completed",
                disabled: true,
            }
    }

    if (!connected) {
        return {
            label: "Connect wallet",
            disabled: true,
        }
    }

    if (!canSign) {
        return {
            label: "Wallet signing unavailable",
            disabled: true,
        }
    }

    if (!hasValidAmount) {
        return {
            label: "Enter an amount",
            disabled: true,
        }
    }

    if (isLoadingQuote) {
        return {
            label: "Fetching quote...",
            disabled: true,
        }
    }

    if (!hasSufficientBalance) {
        return {
            label: "Insufficient balance",
            disabled: true,
        }
    }

    if (isQuoteExpired) {
        return {
            label: "Quote expired",
            disabled: true,
        }
    }

    if (!hasValidOrder) {
        return {
            label: "Swap unavailable",
            disabled: true,
        }
    }

    return {
        label: "Swap",
        disabled: false,
    }
}
