import { NextRequest, NextResponse } from "next/server"

import type { SwapExecuteRequest } from "@/types/swap-execute"

export async function POST(request: NextRequest) {
    try {
        const body: SwapExecuteRequest = await request.json()

        const { signedTransaction, requestId } = body

        if (
            typeof signedTransaction !== "string" ||
            !signedTransaction.trim() ||
            typeof requestId !== "string" ||
            !requestId.trim()
        ) {
            return NextResponse.json(
                {
                    error: "Missing or invalid execution parameters",
                },
                { status: 400 },
            )
        }

        const apiKey = process.env.JUPITER_API_KEY
        const apiUrl = process.env.JUPITER_API_URL

        if (!apiKey || !apiUrl) {
            return NextResponse.json(
                {
                    error: "Jupiter configuration is missing",
                },
                { status: 500 },
            )
        }

        const response = await fetch(`${apiUrl}/execute`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": apiKey,
            },
            body: JSON.stringify({
                signedTransaction,
                requestId,
            }),
            cache: "no-store",
        })

        const data = await response.json()

        return NextResponse.json(data, {
            status: response.status,
        })
    } catch (error) {
        console.error("Swap execution error:", error)

        return NextResponse.json(
            {
                error: "Failed to execute swap",
            },
            { status: 500 },
        )
    }
}
