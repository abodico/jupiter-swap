"use client"

import { useEffect, useState } from "react"

const QUOTE_EXPIRATION_MS = 30_000

export function useQuoteExpiration(submittedAt: number | undefined) {
    const [now, setNow] = useState<number | null>(null)

    useEffect(() => {
        const interval = setInterval(() => {
            setNow(Date.now())
        }, 1000)

        return () => clearInterval(interval)
    }, [])

    const remainingMs =
        submittedAt === undefined || now === null
            ? QUOTE_EXPIRATION_MS
            : Math.max(0, QUOTE_EXPIRATION_MS - (now - submittedAt))

    const remainingSeconds = Math.ceil(remainingMs / 1000)

    const isExpired =
        submittedAt !== undefined && now !== null && remainingMs === 0

    return {
        remainingSeconds,
        isExpired,
    }
}
