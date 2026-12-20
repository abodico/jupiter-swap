import { useEffect, useState } from "react"
import { QUOTE_TTL_MS } from "@/lib/constants"

export function useQuoteExpiration(submittedAt: number | undefined) {
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        if (!submittedAt) return

        const interval = setInterval(() => {
            setNow(Date.now())
        }, 1000)

        return () => clearInterval(interval)
    }, [submittedAt])

    const remainingSeconds = submittedAt
        ? Math.min(
              QUOTE_TTL_MS / 1000,
              Math.max(0, Math.ceil((submittedAt + QUOTE_TTL_MS - now) / 1000)),
          )
        : 0

    return {
        remainingSeconds,
        isExpired: remainingSeconds === 0,
    }
}
