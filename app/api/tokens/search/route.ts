import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    const query = request.nextUrl.searchParams.get("query")?.trim()

    if (!query || query.length > 100) {
        return NextResponse.json(
            { error: "Invalid search query" },
            { status: 400 },
        )
    }

    const response = await fetch(
        `https://api.jup.ag/tokens/v2/search?query=${encodeURIComponent(query)}`,
        {
            headers: {
                "x-api-key": process.env.JUPITER_API_KEY!,
            },
        },
    )

    if (!response.ok) {
        return NextResponse.json(
            { error: "Failed to fetch tokens" },
            { status: response.status },
        )
    }

    const data = await response.json()

    return NextResponse.json(data)
}
