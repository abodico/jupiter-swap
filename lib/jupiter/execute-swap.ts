import type {
    SwapExecuteRequest,
    SwapExecuteResponse,
} from "@/types/swap-execute"

export async function executeSwap(
    payload: SwapExecuteRequest,
): Promise<SwapExecuteResponse> {
    const response = await fetch("/api/swap/execute", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    })

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.error || "Failed to execute swap")
    }

    if (data.status !== "Success") {
        throw new Error(data.error || "Swap execution failed")
    }

    return data
}
