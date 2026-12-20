import { NextRequest, NextResponse } from "next/server"
import { PublicKey } from "@solana/web3.js"

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams

    const inputMint = params.get("inputMint")
    const outputMint = params.get("outputMint")
    const amount = params.get("amount")
    const taker = params.get("taker")

    try {
        if (
            !inputMint ||
            !outputMint ||
            !amount ||
            inputMint === outputMint ||
            !/^\d{1,20}$/.test(amount) ||
            BigInt(amount) <= 0n ||
            BigInt(amount) > 18446744073709551615n
        ) {
            throw new Error("Invalid parameters")
        }
        if (taker !== null) {
            new PublicKey(taker)
        }
        new PublicKey(inputMint)
        new PublicKey(outputMint)
    } catch {
        return NextResponse.json(
            { error: "Invalid swap parameters" },
            { status: 400 },
        )
    }

    const query = new URLSearchParams({
        inputMint,
        outputMint,
        amount,
    })

    if (taker) {
        query.set("taker", taker)
    }

    query.set("maxSupportedTransactionVersion", "0")

    const response = await fetch(
        `${process.env.JUPITER_API_URL}/order?${query}`,
        {
            headers: {
                "x-api-key": process.env.JUPITER_API_KEY!,
            },
            cache: "no-store",
        },
    )

    const data = await response.json()

    return NextResponse.json(data, {
        status: response.status,
    })
}
