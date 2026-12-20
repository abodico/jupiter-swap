import { useQuery } from "@tanstack/react-query"
import type { Token } from "@/types/token"

export function useTokenSearch(query: string) {
    const search = query.trim()

    return useQuery<Token[]>({
        queryKey: ["token-search", search],
        enabled: search.length >= 2,
        staleTime: 60_000,
        queryFn: async ({ signal }) => {
            const response = await fetch(
                `/api/tokens/search?query=${encodeURIComponent(search)}`,
                { signal },
            )

            if (!response.ok) {
                throw new Error("Failed to search tokens")
            }

            return response.json()
        },
    })
}
